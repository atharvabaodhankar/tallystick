import { ResetForm } from '@/components/auth-forms'
import { AuthShell } from '@/components/auth-shell'

export const metadata = { title: 'Reset your password' }

export default function ForgotPassword() {
  return (
    <AuthShell>
      <ResetForm />
    </AuthShell>
  )
}
