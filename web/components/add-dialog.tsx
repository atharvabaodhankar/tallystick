'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { hashFile, sha256 } from '@/lib/hash'
import { addRecord } from '@/lib/record-actions'
import { Drop } from './drop'
import { Close, File as FileIcon, Text } from './icons'
import { Pop } from './pop'
import { Notice, Segmented, Switch } from './ui'
import { SlowNote } from './wake'

type Item = {
  key: number
  label: string
  hash?: string
  error?: string
  state?: 'saving' | 'added' | 'existed'
}
const MAX_LABEL = 120
const MAX_FILES = 50

export function AddDialog({
  initialFiles,
  shareByDefault,
  onClose,
}: {
  initialFiles: File[]
  shareByDefault: boolean
  onClose: () => void
}) {
  const router = useRouter()
  const [mode, setMode] = useState<'files' | 'text'>('files')
  const [items, setItems] = useState<Item[]>([])
  const [text, setText] = useState('')
  const [label, setLabel] = useState('')
  const [shared, setShared] = useState(shareByDefault)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const nextKey = useRef(0)

  const patch = (key: number, change: Partial<Item>) =>
    setItems((list) => list.map((item) => (item.key === key ? { ...item, ...change } : item)))

  async function take(files: File[]) {
    setError(null)
    const room = MAX_FILES - items.length
    if (files.length > room) setError(`Up to ${MAX_FILES} files at a time. The rest were left out.`)
    const batch = files.slice(0, room).map((file) => ({ file, key: nextKey.current++ }))
    setItems((list) => [
      ...list,
      ...batch.map(({ file, key }) => ({ key, label: file.name.slice(0, MAX_LABEL) })),
    ])
    for (const { file, key } of batch) {
      try {
        patch(key, { hash: await hashFile(file) }) // one at a time, to keep memory use down
      } catch (err) {
        patch(key, { error: (err as Error).message })
      }
    }
  }

  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    if (initialFiles.length) take(initialFiles)
  })

  async function save() {
    let list = items.filter((item) => item.hash && !item.state)
    if (mode === 'text') {
      if (!text) return setError('Type or paste the text first.')
      list = [{ key: nextKey.current++, label: label.trim(), hash: await sha256(text) }]
    } else if (!list.length) {
      return setError(items.length ? 'None of these files can be frozen.' : 'Choose at least one file first.')
    }
    setSaving(true)
    setError(null)
    const ids: string[] = []
    let failed = 0
    for (const item of list) {
      patch(item.key, { state: 'saving', error: undefined })
      const result = await addRecord({ hash: item.hash as string, label: item.label.trim(), shared }).catch(
        () => ({
          data: undefined,
          error: 'Could not reach the service. Try again.',
        })
      )
      if (result.data) {
        ids.push(result.data.id)
        patch(item.key, { state: result.data.existed ? 'existed' : 'added' })
      } else {
        failed++
        patch(item.key, { state: undefined, error: result.error })
        if (mode === 'text') setError(result.error ?? null)
      }
    }
    setSaving(false)
    if (failed) {
      if (mode === 'files') setError(`${failed} of ${list.length} could not be saved. Try those again.`)
      router.refresh()
      return
    }
    onClose()
    router.push(
      ids.length === 1 && items.length < 2 ? `/app/records/${ids[0]}` : `/app/records?added=${ids.length}`
    )
  }

  const ready = items.filter((item) => item.hash && !item.state).length
  const hashing = items.some((item) => !item.hash && !item.error)

  return (
    <div className="stack">
      <Segmented
        legend="What to freeze"
        name="add"
        value={mode}
        onChange={(m) => {
          setMode(m)
          setError(null)
        }}
        options={[
          { value: 'files', label: 'Files', icon: <FileIcon size={16} /> },
          { value: 'text', label: 'Text', icon: <Text size={16} /> },
        ]}
      />
      {mode === 'files' ? (
        <>
          <Drop multiple title={items.length ? 'Add more files' : 'Choose files'} onFiles={take} />
          {items.length > 0 && (
            <ul className="add-list">
              {items.map((item) => (
                <li key={item.key}>
                  {item.hash ? (
                    <Pop hash={item.hash} size="sm" state="waiting" />
                  ) : (
                    <span className="pop-sm bone" />
                  )}
                  <div className="add-name">
                    <input
                      aria-label="Name"
                      maxLength={MAX_LABEL}
                      value={item.label}
                      disabled={Boolean(item.state)}
                      onChange={(e) => patch(item.key, { label: e.target.value })}
                    />
                    {(item.error || item.state) && (
                      <p className={item.error ? 'field-error' : 'field-hint'}>
                        {item.error ??
                          { saving: 'Saving…', added: 'Saved', existed: 'Already frozen' }[
                            item.state ?? 'added'
                          ]}
                      </p>
                    )}
                  </div>
                  {!item.state && (
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Remove ${item.label}`}
                      onClick={() => setItems((list) => list.filter((i) => i.key !== item.key))}
                    >
                      <Close size={16} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <>
          <div className="field">
            <label htmlFor="add-text">Text</label>
            <textarea id="add-text" rows={5} value={text} onChange={(e) => setText(e.target.value)} />
            <p className="field-hint">
              We only save its fingerprint, so keep your own copy. You need the exact same text to prove it
              later.
            </p>
          </div>
          <div className="field">
            <label htmlFor="add-label">Name (optional)</label>
            <input
              id="add-label"
              maxLength={MAX_LABEL}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
        </>
      )}
      <Switch
        checked={shared}
        onChange={setShared}
        label="Share proof by link"
        hint="Anyone with the link sees the file’s name, its fingerprint and the dates. They can’t see the file."
      />
      {error && <Notice>{error}</Notice>}
      <p role="status" className="field-hint slow-note">
        {saving && <SlowNote />}
      </p>
      <footer className="dialog-foot">
        <button type="button" className="button" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="button button-primary" onClick={save} disabled={saving || hashing}>
          {saving
            ? 'Saving…'
            : hashing
              ? 'Reading files…'
              : ready > 1 && mode === 'files'
                ? `Freeze ${ready} files`
                : 'Freeze it'}
        </button>
      </footer>
    </div>
  )
}
