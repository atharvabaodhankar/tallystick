'use client'

import Link from 'next/link'
import { type ReactNode, useActionState, useEffect, useRef } from 'react'
import { type FormState, sendReset, signIn, signInWithGitHub, signUp } from '@/lib/auth-actions'
import { GitHub } from './icons'
import { Field, Notice, Submit } from './ui'

/** A form whose first invalid field takes focus after a failed submit. */
export function ActionForm({
  action,
  state,
  children,
}: {
  action: (form: FormData) => void
  state: FormState
  children: ReactNode
}) {
  const ref = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (state.fields) ref.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus()
  }, [state])
  return (
    <form ref={ref} action={action} className="stack" noValidate>
      {state.error && <Notice>{state.error}</Notice>}
      {children}
    </form>
  )
}

function GitHubButton() {
  return (
    <>
      <form action={signInWithGitHub}>
        <Submit className="button button-wide" busy="Opening GitHub…">
          <GitHub /> Continue with GitHub
        </Submit>
      </form>
      <p className="or">or use your email</p>
    </>
  )
}

export function SignInForm({ next, message }: { next?: string; message?: string }) {
  const [state, action] = useActionState(signIn, {})
  return (
    <>
      <h1>Sign in</h1>
      {message && !state.error && <Notice tone="info">{message}</Notice>}
      <GitHubButton />
      <ActionForm action={action} state={state}>
        <input type="hidden" name="next" value={next ?? ''} />
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          error={state.fields?.email}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          error={state.fields?.password}
        />
        <Submit className="button button-primary button-wide" busy="Signing in…">
          Sign in
        </Submit>
      </ActionForm>
      <p className="auth-foot">
        <Link href="/forgot-password">Forgot your password?</Link>
      </p>
      <p className="auth-foot">
        New here? <Link href="/sign-up">Create an account</Link>
      </p>
    </>
  )
}

function CheckEmail({ email, children }: { email: string; children: ReactNode }) {
  return (
    <div role="status">
      <h1>Check your email</h1>
      <p>
        We sent a link to <strong>{email}</strong>. {children}
      </p>
    </div>
  )
}

export function SignUpForm() {
  const [state, action] = useActionState(signUp, {})
  if (state.done) return <CheckEmail email={state.done}>Open it to finish creating your account.</CheckEmail>
  return (
    <>
      <h1>Create your account</h1>
      <GitHubButton />
      <ActionForm action={action} state={state}>
        <Field
          label="Name"
          name="name"
          autoComplete="name"
          defaultValue={state.values?.name}
          error={state.fields?.name}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          error={state.fields?.email}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          error={state.fields?.password}
        />
        <Submit className="button button-primary button-wide" busy="Creating account…">
          Create account
        </Submit>
      </ActionForm>
      <p className="auth-foot">
        Already have an account? <Link href="/sign-in">Sign in</Link>
      </p>
    </>
  )
}

export function ResetForm() {
  const [state, action] = useActionState(sendReset, {})
  if (state.done) {
    return (
      <CheckEmail email={state.done}>If it has an account, the link lets you set a new password.</CheckEmail>
    )
  }
  return (
    <>
      <h1>Reset your password</h1>
      <ActionForm action={action} state={state}>
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          error={state.fields?.email}
        />
        <Submit className="button button-primary button-wide" busy="Sending…">
          Email me a link
        </Submit>
      </ActionForm>
      <p className="auth-foot">
        <Link href="/sign-in">Back to sign in</Link>
      </p>
    </>
  )
}
