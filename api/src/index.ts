import pg from 'pg'
import { startTimer } from './anchor.js'
import { createApp } from './app.js'
import { sessionVerifier } from './auth.js'
import { createChain } from './chain.js'
import { loadConfig } from './config.js'
import { anchorLater } from './queue.js'

const config = loadConfig()
const db = new pg.Pool({ connectionString: config.DATABASE_URL, max: 5 })
db.on('error', (err) => console.error('Idle database connection failed:', err.message))

const chain = createChain(config)
const { ANCHOR_QUEUE: name, ANCHOR_URL: url, ANCHOR_SECRET: secret, BATCH_SECONDS: seconds } = config
const later = name && url ? anchorLater({ name, url, secret, seconds }) : undefined
const app = createApp({
  db,
  chain,
  verifySession: sessionVerifier(config.SUPABASE_URL),
  anchorSecret: secret,
  batchSeconds: seconds,
  anchorLater: later,
})
const server = app.listen(config.PORT, () => console.log(`API listening on port ${config.PORT}`))

// A server that is paused between requests can't keep a timer, so there a queue calls back instead
const stopTimer = later ? undefined : startTimer(db, chain, seconds)

process.on('SIGTERM', () =>
  server.close(async () => {
    await stopTimer?.()
    await db.end()
  })
)
