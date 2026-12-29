// Starts everything on this machine: chain, contract, database tables, sign-in, API and web.
// Each start is a clean slate: the local database is emptied.
//   --no-web      only the services the web app needs
//   --web=start   serve the built web app instead of the dev server
// ANCHOR_EVERY    seconds between automatic runs, 0 to turn off (default 10)
import { spawn } from 'node:child_process'
import { anchorPending } from '../src/anchor.js'
import { createApp } from '../src/app.js'
import { sessionVerifier } from '../src/auth.js'
import { startFakeSupabase } from './fake-supabase.js'
import { startLocal } from './local.js'

const databaseUrl = process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/tally_e2e'
const { db, chain, contract } = await startLocal({ port: 8545, databaseUrl })
const supabase = await startFakeSupabase(4010)
const app = createApp({
  db,
  chain,
  verifySession: sessionVerifier(supabase.url),
  anchorSecret: 'local-anchor-secret-only',
  batchSeconds: 600,
})
app.listen(4000, () => {
  console.log(`API       http://localhost:4000
Sign-in   ${supabase.url}
Contract  ${contract}`)
})

const every = Number(process.env.ANCHOR_EVERY ?? 10)
if (every > 0) {
  setInterval(() => anchorPending(db, chain).catch((err) => console.error(err)), every * 1000)
}

process.on('SIGINT', () => process.exit(0))
process.on('SIGTERM', () => process.exit(0))

if (!process.argv.includes('--no-web')) {
  const script = process.argv.includes('--web=start') ? 'start' : 'dev'
  const web = spawn('npm', ['run', script, '-w', 'web'], {
    cwd: new URL('../../', import.meta.url),
    stdio: 'inherit',
    detached: true,
    env: {
      ...process.env,
      NEXT_PUBLIC_API_URL: 'http://localhost:4000',
      NEXT_PUBLIC_SUPABASE_URL: supabase.url,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'local-publishable-key',
      NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
    },
  })
  process.on('exit', () => {
    try {
      if (web.pid) process.kill(-web.pid)
    } catch {
      // already gone
    }
  })
  web.on('exit', (code) => process.exit(code ?? 1))
}
