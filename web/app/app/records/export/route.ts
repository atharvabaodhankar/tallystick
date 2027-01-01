import { type NextRequest, NextResponse } from 'next/server'
import { ApiError, apiFetch } from '@/lib/api'
import { env } from '@/lib/env'
import { sessionToken } from '@/lib/supabase'

/** Passes the CSV through, because the browser doesn't hold the session token. */
export async function GET(request: NextRequest) {
  const token = await sessionToken()
  if (!token) return NextResponse.redirect(`${env.siteUrl}/sign-in`)
  const query = new URLSearchParams()
  for (const name of ['status', 'q']) {
    const value = request.nextUrl.searchParams.get(name)
    if (value) query.set(name, value)
  }
  try {
    const res = await apiFetch(`/v1/records.csv?${query}`, { token })
    if (!res.ok) return new NextResponse('The export failed. Go back and try again.', { status: res.status })
    return new NextResponse(res.body, {
      headers: {
        'content-type': 'text/csv; charset=utf-8',
        'content-disposition': 'attachment; filename="tallystick-records.csv"',
      },
    })
  } catch (err) {
    if (err instanceof ApiError) return new NextResponse(err.message, { status: err.status })
    throw err
  }
}
