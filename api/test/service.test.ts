import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { after, before, beforeEach, test } from 'node:test'
import type { Hex } from 'viem'
import { anchorPending, startTimer } from '../src/anchor.js'
import { abi } from '../src/contract.js'
import { start } from './setup.js'

let s: Awaited<ReturnType<typeof start>>
let request: ReturnType<(typeof s)['as']>
let a: Awaited<ReturnType<(typeof s)['account']>>
let b: typeof a
const sha = (text: string) => `0x${createHash('sha256').update(text).digest('hex')}` as Hex

before(async () => {
  s = await start()
  a = await s.account('ada@example.com', { name: 'Ada' })
  b = await s.account('bo@example.com')
  request = a.key
})
after(() => s.stop())
beforeEach(() => s.db.query('truncate records, batches cascade'))

test('store, anchor, then verify', async () => {
  const created = await request('POST', '/v1/records', { hash: sha('invoice'), label: 'Invoice 7' })
  assert.equal(created.status, 201)
  assert.equal(created.body.status, 'pending')
  assert.equal(created.body.proof, null)
  assert.equal((await request('POST', '/v1/verify', { hash: sha('invoice') })).body.status, 'pending')

  assert.deepEqual((await s.anchor()).body, { anchored: 1, busy: false })

  const record = (await request('GET', `/v1/records/${created.body.id}`)).body
  assert.equal(record.status, 'anchored')
  assert.equal(record.label, 'Invoice 7')

  const verified = (await request('POST', '/v1/verify', { hash: sha('invoice') })).body
  assert.equal(verified.status, 'verified')
  assert.equal(verified.anchoredAt, record.anchoredAt)
  assert.equal((await request('POST', '/v1/verify', { hash: sha('invoice ') })).body.status, 'not_found')
})

test('many records share one transaction and each proof works without the database', async () => {
  const from = s.wallet.account.address
  const nonce = await s.client.getTransactionCount({ address: from })
  const texts = Array.from({ length: 7 }, (_, i) => `doc ${i}`)
  for (const text of texts) await request('POST', '/v1/records', { hash: sha(text) })
  assert.equal((await s.anchor()).body.anchored, 7)
  assert.equal(await s.client.getTransactionCount({ address: from }), nonce + 1)

  const { records } = (await request('GET', '/v1/records')).body
  await s.db.query('truncate records, batches cascade')
  for (const { hash, proof } of records) {
    assert.equal((await request('POST', '/v1/verify', { hash, proof })).body.status, 'verified')
    const other = await request('POST', '/v1/verify', { hash: sha('forged'), proof })
    assert.equal(other.body.status, 'not_found')
  }
})

test('a crash after sending is recovered without sending twice', async () => {
  const { body } = await request('POST', '/v1/records', { hash: sha('crash') })
  const dying = {
    ...s.chain,
    async anchor(root: Hex) {
      await s.chain.anchor(root)
      throw new Error('process died before saving')
    },
  }
  await assert.rejects(anchorPending(s.db, dying))
  assert.equal((await request('GET', `/v1/records/${body.id}`)).body.status, 'pending')

  const address = s.wallet.account.address
  const nonce = await s.client.getTransactionCount({ address })
  assert.equal((await s.anchor()).body.anchored, 1)
  assert.equal(await s.client.getTransactionCount({ address }), nonce)
  const { rows } = await s.db.query('select tx_hash from batches')
  assert.match(rows[0].tx_hash, /^0x[0-9a-f]{64}$/)
})

test('two runs at once: one works, the other steps aside', async () => {
  await request('POST', '/v1/records', { hash: sha('race') })
  const runs = await Promise.all([anchorPending(s.db, s.chain), anchorPending(s.db, s.chain)])
  assert.deepEqual(runs.map((r) => r.busy).sort(), [false, true])
  assert.equal((await s.db.query('select 1 from batches')).rowCount, 1)
})

test('a waiting record asks for a later run, an anchored one does not', async () => {
  s.later.calls = 0
  await request('POST', '/v1/records', { hash: sha('later') })
  await request('POST', '/v1/records', { hash: sha('later') })
  assert.equal(s.later.calls, 2)
  await s.anchor()
  await request('POST', '/v1/records', { hash: sha('later') })
  assert.equal(s.later.calls, 2)
})

test('a caller is told to try again while another run is under way', async () => {
  await s.db.query(`update anchor_lock set locked_until = now() + interval '1 minute' where id = 1`)
  try {
    assert.equal((await s.anchor()).status, 503)
  } finally {
    await s.db.query('update anchor_lock set locked_until = now() where id = 1')
  }
  assert.equal((await s.anchor()).status, 200)
})

test('the timer leaves new records waiting and anchors them once they are due', async () => {
  const status = async () => (await request('POST', '/v1/verify', { hash: sha('timed') })).body.status
  await request('POST', '/v1/records', { hash: sha('timed') })
  const stop = startTimer(s.db, s.chain, 600, 50)
  try {
    await new Promise((r) => setTimeout(r, 500))
    assert.equal(await status(), 'pending')
    await s.db.query(`update records set created_at = now() - interval '11 minutes'`)
    for (let i = 0; i < 50 && (await status()) !== 'verified'; i++) {
      await new Promise((r) => setTimeout(r, 100))
    }
    assert.equal(await status(), 'verified')
  } finally {
    await stop()
  }
})

test('storing the same hash twice returns the first record', async () => {
  const first = await request('POST', '/v1/records', { hash: sha('same') })
  const second = await request('POST', '/v1/records', { hash: sha('same').slice(2).toUpperCase() })
  assert.equal(second.status, 200)
  assert.equal(second.body.id, first.body.id)
})

test('pages through records without gaps or repeats', async () => {
  for (let i = 0; i < 5; i++) await request('POST', '/v1/records', { hash: sha(`page ${i}`) })
  const seen: string[] = []
  let before = ''
  do {
    const { body } = await request('GET', `/v1/records?limit=2${before && `&before=${before}`}`)
    seen.push(...body.records.map((r: { hash: string }) => r.hash))
    before = body.nextBefore ?? ''
  } while (before)
  assert.deepEqual(
    seen,
    [4, 3, 2, 1, 0].map((i) => sha(`page ${i}`))
  )
})

test('rejects bad input and bad credentials', async () => {
  assert.equal((await request('POST', '/v1/records', { hash: 'nope' })).status, 400)
  assert.equal((await request('POST', '/v1/records', undefined)).status, 400)
  assert.equal((await request('GET', '/v1/records?status=lost')).status, 400)
  assert.equal((await request('GET', '/v1/records/not-an-id')).status, 404)
  assert.equal((await s.as('tally_wrong')('GET', '/v1/records')).status, 401)
  assert.equal((await request('POST', '/internal/anchor', {}, { 'x-anchor-secret': 'wrong' })).status, 401)
  const foreign = { chainId: 31337, contract: '0x2222222222222222222222222222222222222222', path: [] }
  assert.equal((await request('POST', '/v1/verify', { hash: sha('x'), proof: foreign })).status, 400)
})

test('contract: only the owner anchors, and a root is anchored once', async () => {
  const contract = { address: s.contract, abi } as const
  const args = [sha('root')] as const
  const stranger = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'
  const attempt = (account: Hex) =>
    s.client.simulateContract({ ...contract, functionName: 'anchor', args, account })
  await assert.rejects(attempt(stranger), /NotOwner/)
  await s.chain.anchor(args[0])
  await assert.rejects(attempt(s.wallet.account.address), /AlreadyAnchored/)
})

test('sessions: valid ones work, expired and forged ones do not', async () => {
  const { body } = await a.session('GET', '/v1/me')
  assert.deepEqual([body.name, body.email, body.auth], ['Ada', 'ada@example.com', 'session'])
  assert.equal((await a.key('GET', '/v1/me')).body.auth, 'key')

  const expired = await s.supabase.signUp('late@example.com', {}, -60)
  assert.equal((await s.as(expired.token)('GET', '/v1/me')).status, 401)
  const [head, , signature] = a.token.split('.')
  const claims = { sub: b.id, aud: 'authenticated', iss: `${s.supabase.url}/auth/v1`, exp: 9999999999 }
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url')
  assert.equal((await s.as(`${head}.${payload}.${signature}`)('GET', '/v1/me')).status, 401)
  const none = Buffer.from('{"alg":"none"}').toString('base64url')
  assert.equal((await s.as(`${none}.${payload}.`)('GET', '/v1/me')).status, 401)
})

test('keys: shown once, tracked, revocable, and unable to manage the account', async () => {
  const created = await a.session('POST', '/v1/keys', { name: ' Backup job ' })
  assert.equal(created.status, 201)
  assert.ok(created.body.key.startsWith(created.body.prefix))
  const key = s.as(created.body.key)
  const record = await key('POST', '/v1/records', { hash: sha('from key') })
  assert.equal(record.body.source, 'Backup job')

  const listed = await a.session('GET', '/v1/keys')
  assert.ok(!JSON.stringify(listed.body).includes(created.body.key))
  const row = listed.body.keys.find((k: { id: string }) => k.id === created.body.id)
  assert.equal(row.name, 'Backup job')
  assert.ok(row.lastUsedAt)

  for (const path of ['/v1/keys', '/v1/settings']) assert.equal((await key('GET', path)).status, 403)
  assert.equal((await key('POST', '/v1/keys', { name: 'x' })).status, 403)
  assert.equal((await a.session('POST', '/v1/keys', { name: ' ' })).status, 400)

  assert.equal((await b.session('DELETE', `/v1/keys/${created.body.id}`)).status, 404)
  assert.equal((await key('GET', '/v1/me')).status, 200)
  assert.equal((await a.session('DELETE', `/v1/keys/${created.body.id}`)).status, 204)
  assert.equal((await key('GET', '/v1/me')).status, 401)
})

test('accounts are isolated from each other on every route', async () => {
  const { body } = await a.session('POST', '/v1/records', { hash: sha('private'), label: 'Secret plan' })
  assert.equal(body.source, 'Dashboard')
  assert.equal((await a.key('GET', `/v1/records/${body.id}`)).status, 200)

  for (const other of [b.session, b.key]) {
    assert.equal((await other('GET', `/v1/records/${body.id}`)).status, 404)
    assert.equal((await other('PATCH', `/v1/records/${body.id}`, { shared: true })).status, 404)
    assert.deepEqual((await other('GET', '/v1/records')).body.records, [])
    assert.deepEqual((await other('GET', '/v1/records?q=secret')).body.records, [])
    assert.ok(!(await other('GET', '/v1/records.csv')).body.includes('Secret'))
    assert.equal((await other('GET', '/v1/stats')).body.total, 0)
  }
  assert.ok(!JSON.stringify((await b.session('GET', '/v1/keys')).body).includes(a.id))
  // The same hash is a separate record for each account
  const mine = await b.key('POST', '/v1/records', { hash: sha('private') })
  assert.equal(mine.status, 201)
  assert.equal(mine.body.label, null)
})

test('sharing is off by default, follows the setting, and hides the source', async () => {
  const open = (id: string) => fetch(`${s.base}/v1/shared/${id}`)
  const { body } = await a.key('POST', '/v1/records', { hash: sha('share'), label: 'Deed' })
  assert.equal(body.shared, false)
  assert.equal((await open(body.id)).status, 404)

  assert.equal((await a.session('PATCH', `/v1/records/${body.id}`, { shared: true })).body.label, 'Deed')
  const shared = await (await open(body.id)).json()
  assert.equal(shared.label, 'Deed')
  assert.ok(!('source' in shared))
  assert.equal(
    (await a.session('PATCH', `/v1/records/${body.id}`, { shared: false, label: '' })).body.label,
    null
  )
  assert.equal((await open(body.id)).status, 404)

  assert.deepEqual((await a.session('PATCH', '/v1/settings', { shareByDefault: true })).body, {
    shareByDefault: true,
  })
  assert.deepEqual((await a.session('GET', '/v1/settings')).body, { shareByDefault: true })
  assert.deepEqual((await b.session('GET', '/v1/settings')).body, { shareByDefault: false })
  assert.equal((await a.key('POST', '/v1/records', { hash: sha('auto') })).body.shared, true)
  assert.equal(
    (await a.key('POST', '/v1/records', { hash: sha('opt out'), shared: false })).body.shared,
    false
  )
  await a.session('PATCH', '/v1/settings', { shareByDefault: false })
})

test('search and filters', async () => {
  await request('POST', '/v1/records', { hash: sha('one'), label: '100% cotton_v2' })
  await s.anchor()
  await request('POST', '/v1/records', { hash: sha('two'), label: 'Wool' })
  const find = async (query: string) =>
    (await request('GET', `/v1/records?${query}`)).body.records.map((r: { hash: string }) => r.hash)

  assert.deepEqual(await find('q=COTTON'), [sha('one')])
  assert.deepEqual(await find(`q=${encodeURIComponent('100%')}`), [sha('one')])
  assert.deepEqual(await find('q=%25'), [sha('one')], 'a typed % is literal')
  assert.deepEqual(await find('q=n_v'), [sha('one')])
  assert.deepEqual(await find('q=o_l'), [], 'a typed _ is literal')
  assert.deepEqual(await find(`q=${sha('two').slice(0, 12)}`), [sha('two')])
  assert.deepEqual(await find(`q=${sha('two').slice(2, 12).toUpperCase()}`), [sha('two')])
  assert.deepEqual(await find('status=pending'), [sha('two')])
  assert.deepEqual(await find('status=anchored'), [sha('one')])
})

test('CSV export follows filters and cannot run formulas', async () => {
  await request('POST', '/v1/records', { hash: sha('f'), label: '=HYPERLINK("http://x")' })
  await request('POST', '/v1/records', { hash: sha('g'), label: 'Plain, with comma' })
  const { headers, body } = await request('GET', '/v1/records.csv')
  assert.match(headers.get('content-type') ?? '', /text\/csv/)
  const lines = body.trim().split('\r\n')
  assert.equal(lines.length, 3)
  assert.ok(lines[2].includes(`"'=HYPERLINK(""http://x"")"`))
  assert.ok(lines[1].includes('"Plain, with comma"'))
  assert.ok(!(await request('GET', '/v1/records.csv?q=plain')).body.includes('HYPERLINK'))
})

test('stats', async () => {
  await request('POST', '/v1/records', { hash: sha('s1') })
  await s.anchor()
  await request('POST', '/v1/records', { hash: sha('s2') })
  const { body } = await request('GET', '/v1/stats')
  assert.deepEqual([body.total, body.anchored, body.pending, body.batchSeconds], [2, 1, 1, 600])
  assert.ok(body.oldestPendingAt)
  assert.equal(body.last30Days.length, 30)
  assert.deepEqual(body.last30Days.at(-1), { date: new Date().toISOString().slice(0, 10), count: 2 })
  assert.equal(body.last30Days[0].count, 0)
})

test('browsers on other sites can call the API with a token', async () => {
  const res = await fetch(`${s.base}/v1/records`, { method: 'OPTIONS' })
  assert.equal(res.status, 204)
  assert.equal(res.headers.get('access-control-allow-origin'), '*')
  assert.match(res.headers.get('access-control-allow-headers') ?? '', /Authorization/)
})
