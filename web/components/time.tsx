'use client'

import { useSyncExternalStore } from 'react'
import { usePrefs } from './prefs'

const never = () => () => {}

/** Shows a time in the chosen zone, or the device's own once the page is live. */
export function Time({ value, dateOnly = false }: { value: string; dateOnly?: boolean }) {
  const { prefs } = usePrefs()
  const live = useSyncExternalStore(
    never,
    () => true,
    () => false
  )
  const timeZone = prefs.timeZone ?? (live ? undefined : 'UTC')
  const date = new Date(value)
  const text = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(dateOnly ? {} : { hour: '2-digit', minute: '2-digit' }),
    timeZone,
  }).format(date)
  return (
    <time dateTime={value} title={`${date.toISOString().slice(0, 19).replace('T', ' ')} UTC`}>
      {text}
    </time>
  )
}
