import type pg from 'pg'
import type { Hex } from 'viem'
import { z } from 'zod'
import { network } from './chain.js'

export const hash = z
  .string()
  .regex(/^(0x)?[0-9a-fA-F]{64}$/, 'must be a SHA-256 hash: 64 hex characters, with or without 0x')
  .transform((v) => `0x${v.replace(/^0x/, '').toLowerCase()}` as Hex)

export const label = z
  .string()
  .trim()
  .max(120)
  .nullable()
  .transform((v) => v || null)

export const filters = z.object({
  status: z.enum(['pending', 'anchored']).optional(),
  q: z.string().trim().max(120).optional(),
})
export const page = filters.extend({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  before: z.uuid().optional(),
})

export const RECORD = `select r.id, r.hash, r.label, r.shared, r.chain_id, r.path, r.created_at,
  b.contract, b.tx_hash, b.anchored_at, coalesce(k.name, 'Dashboard') as source
  from records r left join batches b on b.id = r.batch_id left join api_keys k on k.id = r.api_key_id`

export function present(row: pg.QueryResultRow) {
  const anchored = row.anchored_at !== null
  return {
    id: row.id as string,
    hash: row.hash as Hex,
    label: row.label as string | null,
    status: anchored ? 'anchored' : 'pending',
    shared: row.shared as boolean,
    source: row.source as string,
    createdAt: row.created_at as Date,
    anchoredAt: row.anchored_at as Date | null,
    network: network(row.chain_id, row.tx_hash),
    // Everything needed to verify without this service
    proof: anchored ? { chainId: row.chain_id, contract: row.contract, path: row.path } : null,
  }
}

export async function listRecords(db: pg.Pool, accountId: string, query: z.output<typeof page>) {
  const text = query.q ?? ''
  const { rows } = await db.query(
    `${RECORD} where r.account_id = $1
       and ($2::uuid is null or (r.created_at, r.id) <
         (select c.created_at, c.id from records c where c.id = $2 and c.account_id = $1))
       and ($3::text is null or (b.anchored_at is not null) = ($3 = 'anchored'))
       and ($4 = '' or r.label ilike '%' || $5 || '%' or ($6 <> '' and r.hash like '0x' || $6 || '%'))
     order by r.created_at desc, r.id desc limit $7`,
    [
      accountId,
      query.before ?? null,
      query.status ?? null,
      text,
      text.replace(/[\\%_]/g, '\\$&'),
      text.match(/^(?:0x)?([0-9a-f]+)$/i)?.[1]?.toLowerCase() ?? '',
      query.limit + 1,
    ]
  )
  const records = rows.slice(0, query.limit).map(present)
  return { records, nextBefore: rows.length > query.limit ? (records.at(-1)?.id ?? null) : null }
}

function cell(value: unknown) {
  let text = value instanceof Date ? value.toISOString() : String(value ?? '')
  // Spreadsheets run cells that start with these as formulas
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replaceAll('"', '""')}"`
}

/** Yields page by page, so a large account doesn't have to fit in memory. */
export async function* csv(db: pg.Pool, accountId: string, query: z.output<typeof filters>) {
  yield 'id,label,hash,status,added_from,added_at,on_chain_at,network,transaction,shared\r\n'
  let before: string | undefined
  do {
    const found = await listRecords(db, accountId, { ...query, limit: 1000, before })
    yield found.records
      .map((r) =>
        [
          r.id,
          r.label,
          r.hash,
          r.status,
          r.source,
          r.createdAt,
          r.anchoredAt,
          r.network.name,
          r.network.txUrl,
          r.shared,
        ].map(cell)
      )
      .map((row) => `${row.join(',')}\r\n`)
      .join('')
    before = found.nextBefore ?? undefined
  } while (before)
}

export async function stats(db: pg.Pool, accountId: string) {
  const totals = await db.query(
    `select count(*)::int as total, count(b.anchored_at)::int as anchored,
       (count(*) - count(b.anchored_at))::int as pending,
       min(r.created_at) filter (where b.anchored_at is null) as "oldestPendingAt"
     from records r left join batches b on b.id = r.batch_id where r.account_id = $1`,
    [accountId]
  )
  const days = await db.query(
    `with days as (
       select generate_series(date_trunc('day', now() at time zone 'utc') - interval '29 days',
         date_trunc('day', now() at time zone 'utc'), '1 day') as day)
     select to_char(day, 'YYYY-MM-DD') as date, count(r.id)::int as count
     from days left join records r on r.account_id = $1
       and r.created_at >= day at time zone 'utc' and r.created_at < (day + interval '1 day') at time zone 'utc'
     group by day order by day`,
    [accountId]
  )
  return { ...totals.rows[0], last30Days: days.rows }
}
