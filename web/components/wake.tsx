'use client'

import { useEffect, useState } from 'react'

const NAP = 10 * 60_000 // the free API server sleeps after 15 quiet minutes

/** Starts the API while the visitor is still reading, so it is ready by the time they need it. */
export function Wake({ apiUrl }: { apiUrl: string }) {
  useEffect(() => {
    let last = 0
    const wake = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < NAP) return
      last = Date.now()
      // The answer doesn't matter, only that the request arrives
      fetch(`${apiUrl}/health`, { mode: 'no-cors', cache: 'no-store' }).catch(() => {})
    }
    wake()
    document.addEventListener('visibilitychange', wake)
    return () => document.removeEventListener('visibilitychange', wake)
  }, [apiUrl])
  return null
}

/** Says why it is slow, but only once it is. */
export function SlowNote() {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 3000)
    return () => clearTimeout(timer)
  }, [])
  return slow ? <span>Waking up our server. This can take up to a minute.</span> : null
}
