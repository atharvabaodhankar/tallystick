'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { updateRecord } from '@/lib/record-actions'
import { Edit, Link as LinkIcon } from './icons'
import { CopyButton, Notice, Switch } from './ui'

const offline = { error: 'Could not reach the service. Try again.' }

export function RecordTitle({ id, label, name }: { id: string; label: string | null; name: string }) {
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string>()
  const [pending, start] = useTransition()
  if (!editing) {
    return (
      <header className="record-title">
        <h1>{name}</h1>
        <button
          type="button"
          className="icon-button"
          onClick={() => setEditing(true)}
          aria-label="Edit label"
        >
          <Edit />
        </button>
      </header>
    )
  }
  return (
    <form
      className="record-title"
      onSubmit={(e) => {
        e.preventDefault()
        const value = String(new FormData(e.currentTarget).get('label')).trim()
        start(async () => {
          const result = await updateRecord(id, { label: value }).catch(() => offline)
          setError(result.error)
          if (!result.error) setEditing(false)
        })
      }}
      onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
    >
      <h1 className="sr-only">{name}</h1>
      {/* biome-ignore lint/a11y/noAutofocus: the person just pressed Edit */}
      <input name="label" aria-label="Label" defaultValue={label ?? ''} maxLength={120} autoFocus />
      <button type="submit" className="button button-primary" disabled={pending}>
        {pending ? 'Saving…' : 'Save'}
      </button>
      <button type="button" className="button" onClick={() => setEditing(false)}>
        Cancel
      </button>
      {error && <Notice>{error}</Notice>}
    </form>
  )
}

export function ShareProof({ id, shared, url }: { id: string; shared: boolean; url: string }) {
  const [on, setOn] = useState(shared)
  const [error, setError] = useState<string>()
  const [saved, setSaved] = useState(false)
  return (
    <section>
      <h2>Share</h2>
      <Switch
        checked={on}
        label="Share proof by link"
        hint="Shows the label, the fingerprint and the dates."
        saved={saved && 'Saved'}
        onChange={async (value) => {
          setOn(value)
          setSaved(false)
          const result = await updateRecord(id, { shared: value }).catch(() => offline)
          setError(result.error)
          if (result.error) setOn(!value)
          else setSaved(true)
        }}
      />
      {error && <Notice>{error}</Notice>}
      {on && (
        <div className="share-link">
          <LinkIcon size={16} />
          <Link href={`/p/${id}`}>{url.replace(/^https?:\/\//, '')}</Link>
          <CopyButton value={url} label="Copy link" />
        </div>
      )}
    </section>
  )
}
