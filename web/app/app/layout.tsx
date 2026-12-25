import type { ReactNode } from 'react'
import { AppShell } from '@/components/app-shell'
import { api, getMe } from '@/lib/api'

export default async function AppLayout({ children }: { children: ReactNode }) {
  const [me, settings] = await Promise.all([getMe(), api<{ shareByDefault: boolean }>('/v1/settings')])
  return (
    <AppShell me={me} shareByDefault={settings.shareByDefault}>
      {children}
    </AppShell>
  )
}
