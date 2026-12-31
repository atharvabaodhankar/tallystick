import { SignInForm } from '@/components/auth-forms'
import { AuthShell } from '@/components/auth-shell'

export const metadata = { title: 'Sign in' }

export default async function SignIn({ searchParams }: PageProps<'/sign-in'>) {
  const { next, expired, failed } = await searchParams
  const message = expired
    ? 'Your session ended. Sign in again to continue.'
    : failed
      ? 'That sign-in link didn’t work. Try again.'
      : undefined
  return (
    <AuthShell>
      <SignInForm next={typeof next === 'string' ? next : undefined} message={message} />
    </AuthShell>
  )
}
