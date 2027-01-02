'use client'

import { useRouter } from 'next/navigation'
import { useActionState, useEffect, useState } from 'react'
import { saveName, savePassword } from '@/lib/auth-actions'
import { saveShareByDefault } from '@/lib/record-actions'
import { ActionForm } from './auth-forms'
import { Check } from './icons'
import { usePrefs } from './prefs'
import { ThemeSwitch } from './theme-switch'
import { Field, Notice, Segmented, Submit, Switch } from './ui'

function Done({ children }: { children?: string }) {
  return (
    <span role="status" className="saved">
      {children && (
        <>
          <Check size={16} /> {children}
        </>
      )}
    </span>
  )
}

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, action] = useActionState(saveName, {})
  return (
    <ActionForm action={action} state={state}>
      <Field
        label="Name"
        name="name"
        autoComplete="name"
        defaultValue={state.values?.name ?? name}
        error={state.fields?.name}
      />
      <div>
        <span className="label">Email</span>
        <p>{email}</p>
      </div>
      <div className="actions">
        <Submit className="button" busy="Saving…">
          Save name
        </Submit>
        <Done>{state.done}</Done>
      </div>
    </ActionForm>
  )
}

export function PasswordForm() {
  const [state, action] = useActionState(savePassword, {})
  return (
    <ActionForm action={action} state={state}>
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters."
        error={state.fields?.password}
      />
      <div className="actions">
        <Submit className="button" busy="Changing…">
          Change password
        </Submit>
        <Done>{state.done}</Done>
      </div>
    </ActionForm>
  )
}

export function Appearance() {
  const { prefs, setPref } = usePrefs()
  const [zones, setZones] = useState<string[]>([])
  // The browser's list, loaded after render because the server's can differ
  useEffect(() => setZones(Intl.supportedValuesOf('timeZone')), [])
  return (
    <div className="stack">
      <ThemeSwitch />
      <Segmented
        legend="List density"
        name="density"
        value={prefs.density}
        onChange={(value) => setPref('density', value)}
        options={[
          { value: 'comfortable', label: 'Comfortable' },
          { value: 'compact', label: 'Compact' },
        ]}
      />
      <div className="field">
        <label htmlFor="tz">Time zone</label>
        <select
          id="tz"
          value={prefs.timeZone ?? ''}
          onChange={(e) => setPref('timeZone', e.target.value || null)}
        >
          <option value="">Same as this device</option>
          {prefs.timeZone && !zones.includes(prefs.timeZone) && (
            <option value={prefs.timeZone}>{prefs.timeZone}</option>
          )}
          {zones.map((zone) => (
            <option key={zone} value={zone}>
              {zone.replaceAll('_', ' ')}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

export function Sharing({ initial }: { initial: boolean }) {
  const router = useRouter()
  const [on, setOn] = useState(initial)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string>()
  return (
    <>
      <Switch
        checked={on}
        label="Share new proofs by default"
        hint="For files you freeze here. You can change it for each one."
        saved={saved && 'Saved'}
        onChange={async (value) => {
          setOn(value)
          setSaved(false)
          const result = await saveShareByDefault(value).catch(() => ({
            error: 'Could not reach the service. Try again.',
          }))
          setError(result.error)
          if (result.error) setOn(!value)
          else {
            setSaved(true)
            router.refresh()
          }
        }}
      />
      {error && <Notice>{error}</Notice>}
    </>
  )
}

export function Shortcuts() {
  const { prefs, setPref } = usePrefs()
  return (
    <Switch
      checked={prefs.shortcuts}
      label="Single-key shortcuts"
      hint="N to freeze a file, / to search, ? for the list. Turn off if they get in the way of speech input."
      onChange={(value) => setPref('shortcuts', value)}
    />
  )
}
