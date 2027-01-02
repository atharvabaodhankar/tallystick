'use client'

import { useState, useTransition } from 'react'
import { createKey, revokeKey } from '@/lib/record-actions'
import { Plus } from './icons'
import { CopyButton, Dialog, Field, Notice } from './ui'

const offline = { data: undefined, error: 'Could not reach the service. Try again.' }

export function NewKey() {
  const [open, setOpen] = useState(false)
  const [secret, setSecret] = useState<string>()
  const [error, setError] = useState<string>()
  const [problem, setProblem] = useState<string>()
  const [pending, start] = useTransition()
  const close = () => {
    setOpen(false)
    setSecret(undefined)
    setError(undefined)
    setProblem(undefined)
  }
  return (
    <>
      <button type="button" className="button button-primary" onClick={() => setOpen(true)}>
        <Plus /> Create key
      </button>
      <Dialog open={open} onClose={close} title={secret ? 'Copy your key now' : 'Create an API key'}>
        {secret ? (
          <div className="stack">
            <p>This is the only time it is shown. Store it somewhere safe, like your server’s secrets.</p>
            <div className="secret">
              <code>{secret}</code>
              <CopyButton value={secret} label="Copy key" />
            </div>
            <footer className="dialog-foot">
              <button type="button" className="button button-primary" onClick={close}>
                Done
              </button>
            </footer>
          </div>
        ) : (
          <form
            className="stack"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              const form = e.currentTarget
              const name = String(new FormData(form).get('name')).trim()
              if (!name) {
                setProblem('Give the key a name.')
                form.querySelector('input')?.focus()
                return
              }
              setProblem(undefined)
              start(async () => {
                const result = await createKey(name).catch(() => offline)
                setError(result.error)
                setSecret(result.data?.key)
              })
            }}
          >
            <Field
              label="Name"
              name="name"
              maxLength={80}
              autoComplete="off"
              hint="Where it will be used, like “Billing server”. You’ll see it next to the files it freezes."
              error={problem}
            />
            {error && <Notice>{error}</Notice>}
            <footer className="dialog-foot">
              <button type="button" className="button" onClick={close}>
                Cancel
              </button>
              <button type="submit" className="button button-primary" disabled={pending}>
                {pending ? 'Creating…' : 'Create key'}
              </button>
            </footer>
          </form>
        )}
      </Dialog>
    </>
  )
}

export function RevokeKey({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string>()
  const [pending, start] = useTransition()
  return (
    <>
      <button type="button" className="button" aria-label={`Revoke ${name}`} onClick={() => setOpen(true)}>
        Revoke
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={`Revoke ${name}?`}>
        <div className="stack">
          <p>
            Anything using this key stops working straight away. Files it already froze stay frozen. This
            can’t be undone.
          </p>
          {error && <Notice>{error}</Notice>}
          <footer className="dialog-foot">
            <button type="button" className="button" onClick={() => setOpen(false)}>
              Keep key
            </button>
            <button
              type="button"
              className="button button-danger"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const result = await revokeKey(id).catch(() => offline)
                  setError(result.error)
                  if (!result.error) setOpen(false)
                })
              }
            >
              {pending ? 'Revoking…' : 'Revoke key'}
            </button>
          </footer>
        </div>
      </Dialog>
    </>
  )
}
