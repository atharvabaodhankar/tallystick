import { SignUpForm } from '@/components/auth-forms'
import { AuthShell } from '@/components/auth-shell'

export const metadata = { title: 'Create your account' }

export default function SignUp() {
  return (
    <AuthShell>
      <SignUpForm />
    </AuthShell>
  )
}
