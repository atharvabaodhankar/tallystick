'use server'

import type { AuthError } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { env } from './env'
import { supabase } from './supabase'

export type FormState = {
  error?: string
  fields?: Record<string, string>
  values?: Record<string, string>
  done?: string
}

const messages: Record<string, string> = {
  invalid_credentials: 'That email and password don’t match an account.',
  email_not_confirmed: 'Confirm your email first. The link is in the message we sent you.',
  user_already_exists: 'An account with this email already exists. Sign in instead.',
  email_exists: 'An account with this email already exists. Sign in instead.',
  weak_password: 'That password is too easy to guess. Try a longer one.',
  same_password: 'That is already your password. Choose a different one.',
  over_request_rate_limit: 'Too many tries. Wait a few minutes and try again.',
  over_email_send_rate_limit: 'Too many emails sent. Wait a few minutes and try again.',
}
const explain = (error: AuthError) =>
  messages[error.code ?? ''] ?? 'Sign-in is not responding. Try again in a minute.'

const text = (form: FormData, name: string) => String(form.get(name) ?? '').trim()

/** Only paths inside this site, so a crafted link can't send people elsewhere after sign-in. */
const safeNext = (value: string) => (/^\/app(?:[/?]|$)/.test(value) ? value : '/app')

function emailProblem(email: string) {
  return /^\S+@\S+\.\S+$/.test(email) ? undefined : 'Enter an email address, like name@example.com.'
}
const passwordProblem = (password: string) =>
  password.length >= 8 ? undefined : 'Use at least 8 characters.'

function problems(fields: Record<string, string | undefined>) {
  const found = Object.entries(fields).filter((entry): entry is [string, string] => Boolean(entry[1]))
  return found.length ? Object.fromEntries(found) : null
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, 'email')
  const password = String(form.get('password') ?? '')
  const fields = problems({
    email: emailProblem(email),
    password: password ? undefined : 'Enter your password.',
  })
  if (fields) return { fields, values: { email } }

  const { error } = await (await supabase()).auth.signInWithPassword({ email, password })
  if (error) return { error: explain(error), values: { email } }
  redirect(safeNext(text(form, 'next')))
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const name = text(form, 'name')
  const email = text(form, 'email')
  const password = String(form.get('password') ?? '')
  const fields = problems({
    name: name ? undefined : 'Enter your name.',
    email: emailProblem(email),
    password: passwordProblem(password),
  })
  if (fields) return { fields, values: { name, email } }

  const { data, error } = await (await supabase()).auth.signUp({
    email,
    password,
    options: { data: { name }, emailRedirectTo: `${env.siteUrl}/auth/callback` },
  })
  if (error) return { error: explain(error), values: { name, email } }
  if (!data.session) return { done: email }
  redirect('/app')
}

export async function signInWithGitHub() {
  const { data, error } = await (await supabase()).auth.signInWithOAuth({
    provider: 'github',
    options: { redirectTo: `${env.siteUrl}/auth/callback` },
  })
  redirect(error ? '/sign-in?failed=1' : data.url)
}

export async function sendReset(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, 'email')
  const fields = problems({ email: emailProblem(email) })
  if (fields) return { fields, values: { email } }
  const { error } = await (await supabase()).auth.resetPasswordForEmail(email, {
    redirectTo: `${env.siteUrl}/auth/callback?next=/app/settings`,
  })
  return error ? { error: explain(error), values: { email } } : { done: email }
}

export async function saveName(_: FormState, form: FormData): Promise<FormState> {
  const name = text(form, 'name')
  if (!name || name.length > 80)
    return { fields: { name: 'Enter a name of up to 80 characters.' }, values: { name } }
  const client = await supabase()
  const { error } = await client.auth.updateUser({ data: { name } })
  if (error) return { error: explain(error), values: { name } }
  await client.auth.refreshSession() // the API reads the name from the session token
  return { done: 'Saved', values: { name } }
}

export async function savePassword(_: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get('password') ?? '')
  const problem = passwordProblem(password)
  if (problem) return { fields: { password: problem } }
  const { error } = await (await supabase()).auth.updateUser({ password })
  return error ? { error: explain(error) } : { done: 'Password changed' }
}

export async function signOut() {
  await (await supabase()).auth.signOut({ scope: 'local' })
  redirect('/')
}
