'use client'

import { useEffect, useRef, useState } from 'react'
import { hashFile, sha256 } from '@/lib/hash'
import type { SharedRecord, VerifyResult } from '@/lib/types'
import { verifyHash } from '@/lib/verify'
import { Drop } from './drop'
import { External, File as FileIcon, Text } from './icons'
import { mismatches, Tally } from './tally'
import { Time } from './time'
import { Notice, Segmented } from './ui'

type Outcome = { name: string; hash: string; result: VerifyResult }

/** Checks a file or text against everything on record. */
export function Checker({ apiUrl }: { apiUrl: string }) {
  const [mode, setMode] = useState<'file' | 'text'>('file')
  const [text, setText] = useState('')
  const [proof, setProof] = useState<{ name: string; value: SharedRecord['proof'] } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  // Moves to the answer, which is also how screen readers hear it
  useEffect(() => {
    if (outcome) heading.current?.focus()
  }, [outcome])

  async function check(name: string, getHash: () => Promise<string>) {
    setBusy(true)
    setError(null)
    setOutcome(null)
    try {
      const hash = await getHash()
      setOutcome({ name, hash, result: await verifyHash(apiUrl, hash, proof?.value) })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function readProof(file: File) {
    setError(null)
    try {
      const { proof: value } = JSON.parse(await file.text())
      if (typeof value.contract !== 'string' || !Array.isArray(value.path)) throw new Error()
      setProof({ name: file.name, value })
    } catch {
      setError(`${file.name} is not a proof file. Download one from a record’s page.`)
    }
  }

  return (
    <div className="checker">
      <Segmented
        legend="What to check"
        name="mode"
        value={mode}
        onChange={(m) => {
          setMode(m)
          setOutcome(null)
          setError(null)
        }}
        options={[
          { value: 'file', label: 'File', icon: <FileIcon size={16} /> },
          { value: 'text', label: 'Text', icon: <Text size={16} /> },
        ]}
      />
      {mode === 'file' ? (
        <Drop title="Choose a file to check" onFiles={([f]) => f && check(f.name, () => hashFile(f))} />
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            if (text) check('Your text', () => sha256(text))
            else setError('Type or paste the text first.')
          }}
        >
          <div className="field">
            <label htmlFor="check-text">Text</label>
            <textarea id="check-text" rows={5} value={text} onChange={(e) => setText(e.target.value)} />
            <p className="field-hint">Every character counts, including spaces and line breaks.</p>
          </div>
          <button type="submit" className="button button-primary">
            Check text
          </button>
        </form>
      )}

      <div aria-live="polite" className="checker-out">
        {busy && <p className="working">Checking…</p>}
        {error && <Notice>{error}</Notice>}
      </div>

      {outcome && (
        <section className={`verdict verdict-${outcome.result.status}`} aria-labelledby="verdict">
          <Tally hash={outcome.hash} state={outcome.result.status === 'verified' ? 'joined' : 'waiting'} />
          <h2 id="verdict" tabIndex={-1} ref={heading}>
            {outcome.result.status === 'verified' && 'It matches'}
            {outcome.result.status === 'pending' && 'On its way to the chain'}
            {outcome.result.status === 'not_found' && 'No match on record'}
          </h2>
          {outcome.result.status === 'verified' && outcome.result.anchoredAt && (
            <p>
              <strong>{outcome.name}</strong> is exactly what was recorded on {outcome.result.network.name} at{' '}
              <Time value={outcome.result.anchoredAt} />.
            </p>
          )}
          {outcome.result.status === 'pending' && (
            <p>
              <strong>{outcome.name}</strong> has been added but its record is not on the chain yet. Check
              again in a few minutes.
            </p>
          )}
          {outcome.result.status === 'not_found' && (
            <p>
              Nothing on {outcome.result.network.name} matches <strong>{outcome.name}</strong>. Either it was
              never recorded, or it has changed since. Opening and re-saving a file can change it.
            </p>
          )}
          {outcome.result.network.testnet && outcome.result.status === 'verified' && (
            <p className="field-hint">This is a test network. Treat it as a trial, not as evidence.</p>
          )}
          {outcome.result.network.txUrl && (
            <a className="button" href={outcome.result.network.txUrl} target="_blank" rel="noreferrer">
              View the transaction <External size={16} title="Opens in a new tab" />
            </a>
          )}
          <details className="fingerprint">
            <summary>Fingerprint (SHA-256)</summary>
            <code>{outcome.hash}</code>
          </details>
        </section>
      )}

      <details className="proof-file">
        <summary>I have a proof file</summary>
        <p>
          A proof file lets the check go straight to the blockchain, without looking anything up in our
          database. Choose it here, then check your file or text above.
        </p>
        <label className="button button-file">
          {proof ? 'Choose a different proof' : 'Choose proof file'}
          <input
            type="file"
            accept="application/json,.json"
            onChange={(e) => e.target.files?.[0] && readProof(e.target.files[0])}
          />
        </label>
        {proof && (
          <p role="status">
            Using <strong>{proof.name}</strong>.{' '}
            <button type="button" className="text-button" onClick={() => setProof(null)}>
              Remove
            </button>
          </p>
        )}
      </details>
    </div>
  )
}

/** Compares a file with one known record. Nothing leaves the page. */
export function CompareFile({ hash, state }: { hash: string; state: 'joined' | 'waiting' }) {
  const [result, setResult] = useState<{ name: string; hash: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const same = result?.hash === hash
  return (
    <div className="compare">
      <Tally
        hash={result?.hash ?? hash}
        against={hash}
        state={result ? (same ? 'joined' : 'apart') : state}
      />
      <div aria-live="polite" className="compare-out">
        {error && <Notice>{error}</Notice>}
        {result && !error && (
          <Notice tone={same ? 'good' : 'bad'}>
            {same ? (
              <p>
                <strong>{result.name} matches.</strong> It is identical to the recorded original.
              </p>
            ) : (
              <p>
                <strong>{result.name} does not match.</strong> {mismatches(result.hash, hash)} of 32 notches
                differ, so it is a different file or it has been changed.
              </p>
            )}
          </Notice>
        )}
      </div>
      <Drop
        title={result ? 'Check another file' : 'Check your copy'}
        onFiles={async ([file]) => {
          if (!file) return
          setError(null)
          try {
            setResult({ name: file.name, hash: await hashFile(file) })
          } catch (err) {
            setResult(null)
            setError((err as Error).message)
          }
        }}
      />
    </div>
  )
}
