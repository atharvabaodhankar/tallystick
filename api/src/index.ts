import pg from 'pg'
import { createApp } from './app.js'
import { sessionVerifier } from './auth.js'
import { createChain } from './chain.js'
import { loadConfig } from './config.js'

const config = loadConfig()
const db = new pg.Pool({ connectionString: config.DATABASE_URL, max: 5 })
db.on('error', (err) => console.error('Idle database connection failed:', err.message))

const app = createApp({
  db,
  chain: createChain(config),
  verifySession: sessionVerifier(config.SUPABASE_URL),
  anchorSecret: config.ANCHOR_SECRET,
  batchSeconds: config.BATCH_SECONDS,
})
const server = app.listen(config.PORT, () => console.log(`API listening on port ${config.PORT}`))

process.on('SIGTERM', () => server.close(() => db.end()))
