import { type NextRequest, NextResponse } from 'next/server'
import { env } from '@/lib/env'
import { supabase } from '@/lib/supabase'

/** Where GitHub sign-in and emailed links return to. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const next = request.nextUrl.searchParams.get('next') === '/app/settings' ? '/app/settings' : '/app'
  if (code) {
    const { error } = await (await supabase()).auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(env.siteUrl + next)
  }
  return NextResponse.redirect(`${env.siteUrl}/sign-in?failed=1`)
}
