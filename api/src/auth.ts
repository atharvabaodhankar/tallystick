import { createHash, randomBytes } from 'node:crypto'
import { createRemoteJWKSet, errors, jwtVerify } from 'jose'
import type pg from 'pg'

export type Identity = {
  accountId: string
  name: string
  email: string | null
  shareByDefault: boolean
  /** null when signed in through the dashboard */
  keyId: string | null
}
export type VerifySession = (
  token: string
) => Promise<{ id: string; email: string | null; name: string | null } | null>

export function sessionVerifier(supabaseUrl: string): VerifySession {
  const issuer = `${supabaseUrl}/auth/v1`
  const jwks = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`))
  return async (token) => {
    try {
      const { payload } = await jwtVerify(token, jwks, {
        issuer,
        audience: 'authenticated',
        algorithms: ['ES256', 'RS256'],
        requiredClaims: ['sub', 'exp'],
      })
      const meta = payload.user_metadata as { name?: unknown; full_name?: unknown } | undefined
      const name = meta?.name ?? meta?.full_name
      return {
        id: payload.sub as string,
        email: typeof payload.email === 'string' ? payload.email : null,
        name: typeof name === 'string' ? name : null,
      }
    } catch (err) {
      // A bad token is the caller's problem; an unreachable key server is ours
      if (err instanceof errors.JWKSTimeout || !(err instanceof errors.JOSEError)) throw err
      return null
    }
  }
}

// Keys carry 256 bits of randomness, so a plain SHA-256 is enough; no slow hash needed
const hashKey = (key: string) => createHash('sha256').update(key).digest('hex')

/** The returned key is shown once. Only its hash is stored. */
export async function createKey(db: pg.Pool, accountId: string, name: string) {
  const key = `tally_${randomBytes(32).toString('base64url')}`
  const { rows } = await db.query(
    `insert into api_keys (account_id, name, prefix, key_hash) values ($1, $2, $3, $4) returning *`,
    [accountId, name, key.slice(0, 12), hashKey(key)]
  )
  return { key, row: rows[0] }
}

export async function identify(
  db: pg.Pool,
  verifySession: VerifySession,
  token: string
): Promise<Identity | null> {
  if (token.startsWith('tally_')) {
    const { rows } = await db.query(
      `select k.id, k.name, k.last_used_at, a.id as account_id, a.email, a.share_by_default
       from api_keys k join accounts a on a.id = k.account_id
       where k.key_hash = $1 and k.revoked_at is null`,
      [hashKey(token)]
    )
    const key = rows[0]
    if (!key) return null
    // Once a minute is precise enough and avoids a write per request
    if (!key.last_used_at || Date.now() - key.last_used_at.getTime() > 60_000) {
      await db.query('update api_keys set last_used_at = now() where id = $1', [key.id])
    }
    return {
      accountId: key.account_id,
      name: key.name,
      email: key.email,
      shareByDefault: key.share_by_default,
      keyId: key.id,
    }
  }

  const user = await verifySession(token)
  if (!user) return null
  const find = () => db.query('select email, name, share_by_default from accounts where id = $1', [user.id])
  let account = (await find()).rows[0]
  if (!account || account.email !== user.email || account.name !== user.name) {
    await db.query(
      `insert into accounts (id, email, name) values ($1, $2, $3)
       on conflict (id) do update set email = excluded.email, name = excluded.name`,
      [user.id, user.email, user.name]
    )
    account = (await find()).rows[0]
  }
  return {
    accountId: user.id,
    name: user.name || user.email || 'Your account',
    email: user.email,
    shareByDefault: account.share_by_default,
    keyId: null,
  }
}
