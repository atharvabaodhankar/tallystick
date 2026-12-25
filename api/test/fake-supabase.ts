// A stand-in for Supabase Auth, for tests and local development only.
// Users live in memory and passwords are not protected. Never deploy it.
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import express, { type Request, type Response } from 'express'
import { exportJWK, generateKeyPair, jwtVerify, SignJWT } from 'jose'

type User = { id: string; email: string; password: string; data: Record<string, unknown>; createdAt: string }

export async function startFakeSupabase(port = 4010) {
  const url = `http://127.0.0.1:${port}`
  const issuer = `${url}/auth/v1`
  const { publicKey, privateKey } = await generateKeyPair('ES256', { extractable: true })
  const jwk = { ...(await exportJWK(publicKey)), kid: 'test', alg: 'ES256', use: 'sig', key_ops: ['verify'] }
  const users = new Map<string, User>()
  const refreshTokens = new Map<string, string>()

  const present = (u: User) => ({
    id: u.id,
    aud: 'authenticated',
    role: 'authenticated',
    email: u.email,
    email_confirmed_at: u.createdAt,
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: u.data,
    identities: [
      { id: u.id, user_id: u.id, identity_id: u.id, provider: 'email', identity_data: { email: u.email } },
    ],
    created_at: u.createdAt,
    updated_at: u.createdAt,
  })
  async function session(user: User, expiresIn = 3600) {
    const now = Math.floor(Date.now() / 1000)
    const refresh = randomUUID()
    refreshTokens.set(refresh, user.id)
    const token = await new SignJWT({
      email: user.email,
      role: 'authenticated',
      session_id: randomUUID(),
      user_metadata: user.data,
    })
      .setProtectedHeader({ alg: 'ES256', kid: 'test', typ: 'JWT' })
      .setSubject(user.id)
      .setIssuer(issuer)
      .setAudience('authenticated')
      .setIssuedAt(now)
      .setExpirationTime(now + expiresIn)
      .sign(privateKey)
    return {
      access_token: token,
      token_type: 'bearer',
      expires_in: expiresIn,
      expires_at: now + expiresIn,
      refresh_token: refresh,
      user: present(user),
    }
  }
  const fail = (res: Response, status: number, code: string, msg: string) =>
    void res.status(status).json({ code: status, error_code: code, msg })
  const byEmail = (email: unknown) => [...users.values()].find((u) => u.email === String(email).toLowerCase())
  async function current(req: Request) {
    try {
      const token = req.headers.authorization?.replace(/^Bearer /, '') ?? ''
      return users.get((await jwtVerify(token, publicKey, { issuer })).payload.sub ?? '')
    } catch {
      return undefined
    }
  }

  const app = express()
  app.use((req, res, next) => {
    res.set({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': req.get('access-control-request-headers') ?? '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT',
    })
    if (req.method === 'OPTIONS') res.sendStatus(204)
    else next()
  })
  app.use(express.json())

  app.get('/auth/v1/.well-known/jwks.json', (_req, res) => void res.json({ keys: [jwk] }))
  app.post('/auth/v1/signup', async (req, res) => {
    const { email, password, data } = req.body
    if (!/^\S+@\S+$/.test(email ?? ''))
      return fail(res, 400, 'validation_failed', 'Unable to validate email address')
    if (String(password ?? '').length < 6) {
      return fail(res, 422, 'weak_password', 'Password should be at least 6 characters.')
    }
    if (byEmail(email)) return fail(res, 422, 'user_already_exists', 'User already registered')
    const id = randomUUID()
    const user = {
      id,
      email: email.toLowerCase(),
      password,
      data: data ?? {},
      createdAt: new Date().toISOString(),
    }
    users.set(id, user)
    res.json(await session(user))
  })
  app.post('/auth/v1/token', async (req, res) => {
    if (req.query.grant_type === 'refresh_token') {
      const user = users.get(refreshTokens.get(req.body.refresh_token) ?? '')
      if (!user)
        return fail(res, 400, 'refresh_token_not_found', 'Invalid Refresh Token: Refresh Token Not Found')
      res.json(await session(user))
      return
    }
    const user = byEmail(req.body.email)
    if (!user || user.password !== req.body.password) {
      return fail(res, 400, 'invalid_credentials', 'Invalid login credentials')
    }
    res.json(await session(user))
  })
  app.get('/auth/v1/user', async (req, res) => {
    const user = await current(req)
    if (!user) return fail(res, 403, 'bad_jwt', 'invalid JWT')
    res.json(present(user))
  })
  app.put('/auth/v1/user', async (req, res) => {
    const user = await current(req)
    if (!user) return fail(res, 403, 'bad_jwt', 'invalid JWT')
    const { password, data } = req.body
    if (password !== undefined) {
      if (password.length < 6)
        return fail(res, 422, 'weak_password', 'Password should be at least 6 characters.')
      if (password === user.password) {
        return fail(res, 422, 'same_password', 'New password should be different from the old password.')
      }
      user.password = password
    }
    Object.assign(user.data, data)
    res.json(present(user))
  })
  app.post('/auth/v1/logout', async (req, res) => {
    const user = await current(req)
    for (const [token, id] of refreshTokens) if (id === user?.id) refreshTokens.delete(token)
    res.sendStatus(204)
  })

  const server = await new Promise<ReturnType<typeof app.listen>>((resolve, reject) => {
    const s = app.listen(port, () => resolve(s))
    s.on('error', reject)
  })
  return {
    url,
    /** Test shortcut: a signed-up user's access token */
    async signUp(email: string, data: Record<string, unknown> = {}, expiresIn?: number) {
      const user = {
        id: randomUUID(),
        email,
        password: 'password',
        data,
        createdAt: new Date().toISOString(),
      }
      users.set(user.id, user)
      return { id: user.id, token: (await session(user, expiresIn)).access_token }
    },
    stop() {
      server.close()
      server.closeAllConnections()
    },
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await startFakeSupabase(Number(process.env.PORT ?? 4010))
  console.log(`Fake Supabase listening on ${url}`)
}
