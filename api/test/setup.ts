import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { createApp } from '../src/app.js'
import { createKey, sessionVerifier } from '../src/auth.js'
import { startFakeSupabase } from './fake-supabase.js'
import { startLocal } from './local.js'

const SECRET = 'test-secret-that-is-long-enough'

/** Real Postgres, real EVM node, real HTTP. Needs TEST_DATABASE_URL. */
export async function start() {
  const databaseUrl = process.env.TEST_DATABASE_URL
  if (!databaseUrl)
    throw new Error('Set TEST_DATABASE_URL to a local Postgres database. Its tables are dropped.')

  const local = await startLocal({ port: 8546, databaseUrl })
  const supabase = await startFakeSupabase(4011)
  const later = { calls: 0 }
  const app = createApp({
    db: local.db,
    chain: local.chain,
    verifySession: sessionVerifier(supabase.url),
    anchorSecret: SECRET,
    batchSeconds: 600,
    anchorLater: async () => {
      later.calls++
    },
  })
  const server = app.listen(0)
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

  const as =
    (token: string) =>
    async (method: string, path: string, body?: unknown, headers = {}) => {
      const res = await fetch(base + path, {
        method,
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
      const text = await res.text()
      const json = res.headers.get('content-type')?.includes('json')
      return { status: res.status, headers: res.headers, body: json ? JSON.parse(text) : text }
    }

  /** A new account with a dashboard session and one API key. */
  async function account(email: string, data = {}) {
    const { id, token } = await supabase.signUp(email, data)
    const session = as(token)
    await session('GET', '/v1/me')
    const { key } = await createKey(local.db, id, 'Server')
    return { id, token, session, key: as(key) }
  }

  return {
    ...local,
    base,
    later,
    supabase,
    as,
    account,
    anchor: () => as('none')('POST', '/internal/anchor', {}, { 'x-anchor-secret': SECRET }),
    async stop() {
      server.close()
      server.closeAllConnections()
      supabase.stop()
      await local.db.end()
      local.stopChain()
    },
  }
}
