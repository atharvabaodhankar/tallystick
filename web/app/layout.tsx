import '@fontsource-variable/schibsted-grotesk'
import '@fontsource-variable/spline-sans-mono'
import './styles/base.css'
import './styles/components.css'
import './styles/site.css'
import './styles/app.css'
import type { Metadata, Viewport } from 'next'
import { cookies } from 'next/headers'
import type { ReactNode } from 'react'
import { PrefsProvider } from '@/components/prefs'
import { readPrefs } from '@/lib/prefs'

export async function generateMetadata(): Promise<Metadata> {
  return {
    // Absent only while building; pages are rendered per request
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
    title: { default: 'Tallystick: prove your data never changed', template: '%s · Tallystick' },
    description:
      'Record a fingerprint of any file or data on a public blockchain, and let anyone check later that a copy still matches.',
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F4F7' },
    { media: '(prefers-color-scheme: dark)', color: '#1B0E18' },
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
      </body>
    </html>
  )
}
