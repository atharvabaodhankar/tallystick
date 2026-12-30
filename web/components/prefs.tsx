'use client'

import { useRouter } from 'next/navigation'
import { createContext, type ReactNode, useContext, useState } from 'react'
import type { Prefs } from '@/lib/prefs'

type Value = { prefs: Prefs; setPref: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void }
const Context = createContext<Value | null>(null)

const cookieName = { theme: 'theme', density: 'density', timeZone: 'tz', shortcuts: 'shortcuts' } as const

export function PrefsProvider({ initial, children }: { initial: Prefs; children: ReactNode }) {
  const [prefs, setPrefs] = useState(initial)
  const router = useRouter()

  const setPref: Value['setPref'] = (key, value) => {
    const next = { ...prefs, [key]: value }
    setPrefs(next)
    document.documentElement.dataset.theme = next.theme
    document.documentElement.dataset.density = next.density
    const stored = value === null ? '' : value === false ? 'off' : value === true ? 'on' : String(value)
    // Cookies, so the server can render the right theme straight away
    // biome-ignore lint/suspicious/noDocumentCookie: Cookie Store API is not in Firefox yet
    document.cookie = `${cookieName[key]}=${encodeURIComponent(stored)}; path=/; max-age=${stored ? 31536000 : 0}; samesite=lax`
    router.refresh()
  }
  return <Context value={{ prefs, setPref }}>{children}</Context>
}

export function usePrefs() {
  const value = useContext(Context)
  if (!value) throw new Error('usePrefs needs PrefsProvider')
  return value
}
