export type Theme = 'system' | 'light' | 'dark'
export type Prefs = {
  theme: Theme
  density: 'comfortable' | 'compact'
  /** null follows the device */
  timeZone: string | null
  shortcuts: boolean
}

type Read = (name: string) => string | undefined

export function readPrefs(cookie: Read): Prefs {
  const theme = cookie('theme')
  const zone = cookie('tz')
  return {
    theme: theme === 'light' || theme === 'dark' ? theme : 'system',
    density: cookie('density') === 'compact' ? 'compact' : 'comfortable',
    timeZone: zone && isTimeZone(zone) ? zone : null,
    shortcuts: cookie('shortcuts') !== 'off',
  }
}

function isTimeZone(zone: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone })
    return true
  } catch {
    return false
  }
}
