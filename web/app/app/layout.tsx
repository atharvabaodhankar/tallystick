import { type ReactNode, Suspense } from 'react'
import { AppShell } from '@/components/app-shell'
import { SlowNote } from '@/components/wake'
import { api, getMe } from '@/lib/api'

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <p className="waking" role="status">
          <SlowNote />
        </p>
      }
    >
      <Shell>{children}</Shell>
    </Suspense>
  )
}

async function Shell({ children }: { children: ReactNode }) {
  const [me, settings] = await Promise.all([getMe(), api<{ shareByDefault: boolean }>('/v1/settings')])
  return (
    <AppShell me={me} shareByDefault={settings.shareByDefault}>
      {children}
    </AppShell>
  )
}
