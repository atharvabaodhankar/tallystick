import '@fontsource/bagel-fat-one/400.css'
import '@fontsource-variable/figtree'
import '@fontsource/dm-mono/400.css'
import './styles/base.css'
import './styles/components.css'
import './styles/site.css'
import './styles/landing.css'
import './styles/app.css'
import type { Metadata, Viewport } from 'next'
import { cookies } from 'next/headers'
import type { ReactNode } from 'react'
import { PrefsProvider } from '@/components/prefs'
import { Wake } from '@/components/wake'
import { env } from '@/lib/env'
import { readPrefs } from '@/lib/prefs'

export async function generateMetadata(): Promise<Metadata> {
  return {
    // Absent only while building; pages are rendered per request
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
    title: { default: 'Tallystick: freeze any file, prove it never changed', template: '%s · Tallystick' },
    description:
      'Blockchain proof for any photo, contract or document, without a wallet or coins. If anyone changes even one letter later, you can show which copy is the original.',
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#120D3B' },
  ],
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const store = await cookies()
  const prefs = readPrefs((name) => store.get(name)?.value)
  return (
    <html lang="en" data-theme={prefs.theme} data-density={prefs.density}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <PrefsProvider initial={prefs}>{children}</PrefsProvider>
        <Wake apiUrl={env.apiUrl} />
      </body>
    </html>
  )
}
