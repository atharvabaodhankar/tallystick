import 'server-only'
import { type CookieOptions, createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { env } from './env'

// Nothing in the browser needs the session, so scripts can't read it
export const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
}

export async function supabase() {
  const store = await cookies()
  return createServerClient(env.supabaseUrl, env.supabaseKey, {
    cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          for (const { name, value, options } of list) store.set(name, value, options)
        } catch {
          // Pages can't set cookies; proxy.ts has already refreshed the session
        }
      },
    },
  })
}

export async function sessionToken() {
  const { data } = await (await supabase()).auth.getSession()
  return data.session?.access_token ?? null
}
