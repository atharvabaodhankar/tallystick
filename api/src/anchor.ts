import type pg from 'pg'
import type { Hex } from 'viem'
import type { Chain } from './chain.js'
import { buildTree } from './merkle.js'

const BATCH_LIMIT = 1000
const LEASE = '5 minutes'

/**
 * Turns waiting records into on-chain proofs.
 *
 * The tree is saved before anything is sent. If the process dies at any point,
 * the next run finds the unfinished batch and completes it.
 *
 * `busy` means records may still be waiting: another run holds the lock, or this one ran out of time.
 */
export async function anchorPending(db: pg.Pool, chain: Chain): Promise<{ anchored: number; busy: boolean }> {
  // A lease in a table, not an advisory lock: Supabase's pooler doesn't keep sessions
  const lock = await db.query(
    `update anchor_lock set locked_until = now() + interval '${LEASE}'
     where id = 1 and locked_until <= now() returning locked_until::text as lease`
  )
  if (lock.rowCount === 0) return { anchored: 0, busy: true }

  let anchored = 0
  let busy = true
  const stopAt = Date.now() + 120_000 // well inside the lease, with room for one slow transaction
  try {
    while (Date.now() < stopAt) {
      const batch = (await openBatch(db, chain)) ?? (await createBatch(db, chain))
      if (!batch) {
        busy = false
        break
      }

      const result = await chain.anchor(batch.root)
      await db.query('update batches set tx_hash = $2, block_number = $3, anchored_at = $4 where id = $1', [
        batch.id,
        result.txHash,
        result.blockNumber.toString(),
        result.anchoredAt,
      ])
      const { rows } = await db.query('select count(*)::int as n from records where batch_id = $1', [
        batch.id,
      ])
      anchored += rows[0].n
    }
  } finally {
    await db.query('update anchor_lock set locked_until = now() where id = 1 and locked_until::text = $1', [
      lock.rows[0].lease,
    ])
  }
  return { anchored, busy }
}

type Batch = { id: string; root: Hex }

async function openBatch(db: pg.Pool, chain: Chain): Promise<Batch | undefined> {
  const { rows } = await db.query(
    `select id, root from batches
     where anchored_at is null and chain_id = $1 and contract = $2 order by id limit 1`,
    [chain.chainId, chain.contract]
  )
  return rows[0]
}

async function createBatch(db: pg.Pool, chain: Chain): Promise<Batch | undefined> {
  const client = await db.connect()
  try {
    await client.query('begin')
    const { rows } = await client.query<{ id: string; hash: Hex }>(
      `select id, hash from records where batch_id is null and chain_id = $1
       order by created_at limit ${BATCH_LIMIT} for update`,
      [chain.chainId]
    )
    if (rows.length === 0) {
      await client.query('rollback')
      return undefined
    }
    const { root, paths } = buildTree(rows.map((r) => r.hash))
    const batch = await client.query<Batch>(
      'insert into batches (chain_id, contract, root) values ($1, $2, $3) returning id, root',
      [chain.chainId, chain.contract, root]
    )
    await client.query(
      `update records r set batch_id = $1, path = v.path
       from jsonb_to_recordset($2::jsonb) as v(id uuid, path text[]) where r.id = v.id`,
      [batch.rows[0]?.id, JSON.stringify(rows.map((r, i) => ({ id: r.id, path: paths[i] })))]
    )
    await client.query('commit')
    return batch.rows[0]
  } catch (err) {
    await client.query('rollback')
    throw err
  } finally {
    client.release()
  }
}

/** Has any record waited longer than `seconds`? */
export async function isOverdue(db: pg.Pool, chain: Chain, seconds: number): Promise<boolean> {
  const { rows } = await db.query(
    `select exists (
       select 1 from records r left join batches b on b.id = r.batch_id
       where r.chain_id = $1 and b.anchored_at is null
         and r.created_at < now() - make_interval(secs => $2)
     ) as overdue`,
    [chain.chainId, seconds]
  )
  return rows[0].overdue
}

/**
 * Checks now and then every minute, and anchors once a record has waited `seconds`.
 * Failures are logged; the next check retries. Returns a stop function that waits for a run in progress.
 */
export function startTimer(db: pg.Pool, chain: Chain, seconds: number, everyMs = 60_000) {
  let running: Promise<void> | undefined
  async function run() {
    try {
      if (await isOverdue(db, chain, seconds)) await anchorPending(db, chain)
    } catch (err) {
      console.error('Anchoring failed:', err)
    }
  }
  function check() {
    running ??= run().finally(() => {
      running = undefined
    })
  }
  check()
  const timer = setInterval(check, everyMs)
  return async () => {
    clearInterval(timer)
    await running
  }
}
