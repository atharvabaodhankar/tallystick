import { createServerClient } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'
import { env } from './lib/env'
import { cookieOptions } from './lib/supabase'

/** Refreshes the session cookie and keeps signed-out visitors out of the app. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  const client = createServerClient(env.supabaseUrl, env.supabaseKey, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        for (const { name, value } of list) request.cookies.set(name, value)
        response = NextResponse.next({ request })
        for (const { name, value, options } of list) response.cookies.set(name, value, options)
        for (const [name, value] of Object.entries(headers ?? {})) response.headers.set(name, value)
      },
    },
  })
  const { data } = await client.auth.getClaims()

  const { pathname, search } = request.nextUrl
  const signedIn = Boolean(data?.claims)
  let target: URL | null = null
  if (!signedIn && /^\/app(\/|$)/.test(pathname)) {
    target = new URL('/sign-in', request.url)
    target.searchParams.set('next', pathname + search)
  } else if (signedIn && !request.nextUrl.searchParams.has('expired') && /^\/sign-(in|up)$/.test(pathname)) {
    target = new URL('/app', request.url)
  }
  if (!target) return response

  const redirect = NextResponse.redirect(target)
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie)
  return redirect
}

export const config = {
  matcher: ['/((?!_next/|icon|apple-icon|opengraph-image|favicon).*)'],
}
