'use client'

import { Moon, Sun, System } from './icons'
import { usePrefs } from './prefs'
import { Segmented } from './ui'

export function ThemeSwitch({ iconsOnly = false }: { iconsOnly?: boolean }) {
  const { prefs, setPref } = usePrefs()
  return (
    <Segmented
      legend="Theme"
      name="theme"
      iconsOnly={iconsOnly}
      value={prefs.theme}
      onChange={(theme) => setPref('theme', theme)}
      options={[
        { value: 'system', label: 'System', icon: <System size={16} /> },
        { value: 'light', label: 'Light', icon: <Sun size={16} /> },
        { value: 'dark', label: 'Dark', icon: <Moon size={16} /> },
      ]}
    />
  )
}
