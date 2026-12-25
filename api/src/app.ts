import { createHash, timingSafeEqual } from 'node:crypto'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import express, { type NextFunction, type Request, type Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import type pg from 'pg'
import type { Address, Hex } from 'viem'
import { z } from 'zod'
import { anchorPending, isOverdue } from './anchor.js'
import { createKey, type Identity, identify, type VerifySession } from './auth.js'
import { type Chain, network } from './chain.js'
import { csv, filters, hash, label, listRecords, page, present, RECORD, stats } from './records.js'

class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string
  ) {
    super(message)
  }
}

const createBody = z.object({ hash, label: label.optional(), shared: z.boolean().optional() })
const updateBody = z.object({ label: label.optional(), shared: z.boolean().optional() })
const settingsBody = z.object({ shareByDefault: z.boolean() })
const keyBody = z.object({ name: z.string().trim().min(1, 'Give the key a name').max(60) })
const verifyBody = z.object({
  hash,
  proof: z
    .object({
      chainId: z.number(),
      contract: z.string(),
      path: z.array(z.string().regex(/^0x[0-9a-f]{64}$/)).max(64),
    })
    .nullish(),
})

function parse<T extends z.ZodType>(schema: T, value: unknown): z.output<T> {
  const result = schema.safeParse(value ?? {})
  if (result.success) return result.data
  const issue = result.error.issues[0]
  throw new ApiError(400, 'invalid_request', `${issue?.path.join('.') || 'body'}: ${issue?.message}`)
}

/** A malformed ID can't belong to anything, so it is simply not found. */
function idParam(req: Request, message: string) {
  const id = z.uuid().safeParse(req.params.id)
  if (!id.success) throw new ApiError(404, 'not_found', message)
  return id.data
}

const NO_RECORD = 'No record with this ID belongs to your account.'
const NO_KEY = 'No key with this ID belongs to your account.'

const presentKey = (row: pg.QueryResultRow) => ({
  id: row.id,
  name: row.name,
  prefix: row.prefix,
  createdAt: row.created_at,
  lastUsedAt: row.last_used_at,
  revokedAt: row.revoked_at,
})

export function createApp(deps: {
  db: pg.Pool
  chain: Chain
  verifySession: VerifySession
  anchorSecret: string
  batchSeconds: number
}) {
  const { db, chain } = deps
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 1) // Render puts exactly one proxy in front

  // Open to any website: access needs a token in a header, never a cookie
  app.use('/v1', (req, res, next) => {
    res.set({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE',
      'Access-Control-Max-Age': '86400',
      'Cache-Control': 'no-store',
    })
    if (req.method === 'OPTIONS') res.sendStatus(204)
    else next()
  })
  app.use(express.json({ limit: '16kb' }))

  const limit = (max: number, keyGenerator?: (req: Request, res: Response) => string) =>
    rateLimit({
      windowMs: 60_000,
      limit: max,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      ...(keyGenerator && { keyGenerator }),
      handler: () => {
        throw new ApiError(429, 'rate_limited', 'Too many requests. Wait a minute and try again.')
      },
    })

  const me = (res: Response) => res.locals.me as Identity

  async function requireAuth(req: Request, res: Response, next: NextFunction) {
    const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1]
    const found = token && (await identify(db, deps.verifySession, token))
    if (!found) {
      throw new ApiError(401, 'unauthorized', 'Send a valid API key as "Authorization: Bearer <key>".')
    }
    res.locals.me = found
    next()
  }
  function requireSession(_req: Request, res: Response, next: NextFunction) {
    if (me(res).keyId) {
      throw new ApiError(403, 'session_required', 'API keys cannot do this. Sign in to the dashboard.')
    }
    next()
  }
  const authed = [requireAuth, limit(300, (_req, res) => me(res).accountId)]
  const session = [...authed, requireSession]

  let anchoring = false
  /** Runs after the response is sent. Failures are logged; the next run retries. */
  async function anchorIfOverdue() {
    if (anchoring) return
    anchoring = true
    try {
      if (await isOverdue(db, chain, deps.batchSeconds)) await anchorPending(db, chain)
    } catch (err) {
      console.error('Anchoring failed:', err)
    } finally {
      anchoring = false
    }
  }

  app.get('/health', async (_req, res) => {
    await db.query('select 1')
    res.json({ ok: true, network: network(chain.chainId) })
  })

  app.get('/v1/me', authed, (_req: Request, res: Response) => {
    const { name, email, keyId } = me(res)
    res.json({ name, email, auth: keyId ? 'key' : 'session', network: network(chain.chainId) })
  })

  app.get('/v1/settings', session, (_req: Request, res: Response) => {
    res.json({ shareByDefault: me(res).shareByDefault })
  })
  app.patch('/v1/settings', session, async (req: Request, res: Response) => {
    const body = parse(settingsBody, req.body)
    await db.query('update accounts set share_by_default = $2 where id = $1', [
      me(res).accountId,
      body.shareByDefault,
    ])
    res.json(body)
  })

  app.get('/v1/keys', session, async (_req: Request, res: Response) => {
    const { rows } = await db.query('select * from api_keys where account_id = $1 order by created_at desc', [
      me(res).accountId,
    ])
    res.json({ keys: rows.map(presentKey) })
  })
  app.post('/v1/keys', session, async (req: Request, res: Response) => {
    const { key, row } = await createKey(db, me(res).accountId, parse(keyBody, req.body).name)
    res.status(201).json({ ...presentKey(row), key })
  })
  app.delete('/v1/keys/:id', session, async (req: Request, res: Response) => {
    const { rowCount } = await db.query(
      'update api_keys set revoked_at = coalesce(revoked_at, now()) where id = $1 and account_id = $2',
      [idParam(req, NO_KEY), me(res).accountId]
    )
    if (!rowCount) throw new ApiError(404, 'not_found', NO_KEY)
    res.sendStatus(204)
  })

  app.post('/v1/records', authed, async (req: Request, res: Response) => {
    const body = parse(createBody, req.body)
    const { accountId, keyId, shareByDefault } = me(res)
    const inserted = await db.query(
      `insert into records (account_id, api_key_id, chain_id, hash, label, shared)
       values ($1, $2, $3, $4, $5, $6) on conflict (account_id, chain_id, hash) do nothing`,
      [accountId, keyId, chain.chainId, body.hash, body.label ?? null, body.shared ?? shareByDefault]
    )
    const { rows } = await db.query(`${RECORD} where r.account_id = $1 and r.chain_id = $2 and r.hash = $3`, [
      accountId,
      chain.chainId,
      body.hash,
    ])
    res.on('finish', anchorIfOverdue)
    res.status(inserted.rowCount ? 201 : 200).json(present(rows[0]))
  })

  app.get('/v1/records', authed, async (req: Request, res: Response) => {
    res.json(await listRecords(db, me(res).accountId, parse(page, req.query)))
  })

  app.get('/v1/records.csv', authed, async (req: Request, res: Response) => {
    const query = parse(filters, req.query)
    res.set({
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="records.csv"',
    })
    await pipeline(Readable.from(csv(db, me(res).accountId, query)), res)
  })

  app.get('/v1/records/:id', authed, async (req: Request, res: Response) => {
    const { rows } = await db.query(`${RECORD} where r.id = $1 and r.account_id = $2`, [
      idParam(req, NO_RECORD),
      me(res).accountId,
    ])
    if (!rows[0]) throw new ApiError(404, 'not_found', NO_RECORD)
    res.json(present(rows[0]))
  })
  app.patch('/v1/records/:id', authed, async (req: Request, res: Response) => {
    const id = idParam(req, NO_RECORD)
    const body = parse(updateBody, req.body)
    const { rowCount } = await db.query(
      `update records set label = case when $3 then $4 else label end, shared = coalesce($5, shared)
       where id = $1 and account_id = $2`,
      [id, me(res).accountId, body.label !== undefined, body.label ?? null, body.shared ?? null]
    )
    if (!rowCount) throw new ApiError(404, 'not_found', NO_RECORD)
    const { rows } = await db.query(`${RECORD} where r.id = $1`, [id])
    res.json(present(rows[0]))
  })

  app.get('/v1/stats', authed, async (_req: Request, res: Response) => {
    res.json({ ...(await stats(db, me(res).accountId)), batchSeconds: deps.batchSeconds })
  })

  app.get('/v1/shared/:id', limit(300), async (req: Request, res: Response) => {
    const message = 'This proof does not exist or is not shared.'
    const { rows } = await db.query(`${RECORD} where r.id = $1 and r.shared`, [idParam(req, message)])
    if (!rows[0]) throw new ApiError(404, 'not_found', message)
    const { source: _private, ...record } = present(rows[0])
    res.json(record)
  })

  // Public. It reveals that a hash was stored, never who stored it.
  app.post('/v1/verify', limit(60), async (req, res) => {
    const body = parse(verifyBody, req.body)

    if (body.proof) {
      // Only trust our own contract: anyone can deploy one that says yes to everything
      if (body.proof.chainId !== chain.chainId || body.proof.contract.toLowerCase() !== chain.contract) {
        throw new ApiError(400, 'unknown_contract', 'This proof is for a different network or contract.')
      }
      const anchoredAt = await chain.verify(chain.contract, body.hash, body.proof.path as Hex[])
      res.json({ status: anchoredAt ? 'verified' : 'not_found', anchoredAt, network: network(chain.chainId) })
      return
    }

    const { rows } = await db.query(
      `${RECORD} where r.hash = $1 and r.chain_id = $2 order by b.anchored_at nulls last limit 1`,
      [body.hash, chain.chainId]
    )
    const row = rows[0]
    if (!row) {
      res.json({ status: 'not_found', anchoredAt: null, network: network(chain.chainId) })
    } else if (!row.anchored_at) {
      res.json({ status: 'pending', anchoredAt: null, network: network(chain.chainId) })
    } else {
      const anchoredAt = await chain.verify(row.contract as Address, body.hash, row.path)
      if (!anchoredAt) throw new Error(`Record ${row.id} is marked anchored but the contract disagrees`)
      res.json({ status: 'verified', anchoredAt, network: network(chain.chainId, row.tx_hash) })
    }
  })

  app.post('/internal/anchor', limit(30), async (req, res) => {
    const digest = (v: string) => createHash('sha256').update(v).digest()
    if (!timingSafeEqual(digest(req.get('x-anchor-secret') ?? ''), digest(deps.anchorSecret))) {
      throw new ApiError(401, 'invalid_secret', 'Wrong or missing x-anchor-secret header.')
    }
    res.json(await anchorPending(db, chain))
  })

  app.use(() => {
    throw new ApiError(404, 'not_found', 'No such endpoint.')
  })

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(err) // a download already started; Express closes the connection
      return
    }
    if (err instanceof ApiError) {
      res.status(err.status).json({ error: { code: err.code, message: err.message } })
      return
    }
    const status = (err as { status?: number }).status
    if (status && status >= 400 && status < 500) {
      res
        .status(status)
        .json({ error: { code: 'invalid_request', message: 'The request body could not be read.' } })
      return
    }
    console.error(err)
    res
      .status(500)
      .json({ error: { code: 'internal', message: 'Something failed on our side. Try again shortly.' } })
  })

  return app
}
