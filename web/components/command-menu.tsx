'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { nameOf } from '@/lib/hash'
import { findRecords } from '@/lib/record-actions'
import { Docs, Key, Overview, Plus, Records, Search, Settings, Verify } from './icons'
import { Tally } from './tally'

type Found = { id: string; hash: string; label: string | null; status: 'pending' | 'anchored' }

export function CommandMenu({
  open,
  onClose,
  onAdd,
}: {
  open: boolean
  onClose: () => void
  onAdd: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) ref.current?.showModal()
    else ref.current?.close()
  }, [open])
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a native dialog
    <dialog
      ref={ref}
      className="command"
      aria-label="Search"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {open && <Palette onClose={onClose} onAdd={onAdd} />}
    </dialog>
  )
}

function Palette({ onClose, onAdd }: { onClose: () => void; onAdd: () => void }) {
  const router = useRouter()
  const id = useId()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [found, setFound] = useState<Found[]>([])
  const [note, setNote] = useState('')

  useEffect(() => {
    const q = query.trim()
    if (!q) {
      setFound([])
      setNote('')
      return
    }
    let current = true
    const timer = setTimeout(async () => {
      const result = await findRecords(q).catch(() => ({
        data: undefined,
        error: 'Search is not responding.',
      }))
      if (!current) return
      setFound(result.data ?? [])
      setNote(result.error ?? '')
    }, 200)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [query])

  const go = (href: string) => () => {
    onClose()
    router.push(href)
  }
  const pages = [
    { label: 'Add records', icon: <Plus />, run: onAdd },
    { label: 'Overview', icon: <Overview />, run: go('/app') },
    { label: 'Records', icon: <Records />, run: go('/app/records') },
    { label: 'API keys', icon: <Key />, run: go('/app/keys') },
    { label: 'Settings', icon: <Settings />, run: go('/app/settings') },
    { label: 'Check a file', icon: <Verify />, run: go('/verify') },
    { label: 'Docs', icon: <Docs />, run: go('/docs') },
  ].filter((p) => p.label.toLowerCase().includes(query.trim().toLowerCase()))
  const options = [
    ...pages.map((p) => ({ ...p, key: p.label })),
    ...found.map((r) => ({
      key: r.id,
      label: nameOf(r),
      icon: <Tally hash={r.hash} size="sm" state={r.status === 'anchored' ? 'joined' : 'waiting'} />,
      run: go(`/app/records/${r.id}`),
    })),
  ]
  const index = Math.min(active, options.length - 1)

  return (
    <div className="command-body">
      <div className="command-input">
        <Search />
        <input
          // biome-ignore lint/a11y/noAutofocus: opening a search dialog should place the cursor in it
          autoFocus
          role="combobox"
          aria-label="Search records and pages"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={options.length ? `${id}-${index}` : undefined}
          placeholder="Search records and pages"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') setActive((index + 1) % options.length)
            else if (e.key === 'ArrowUp') setActive((index - 1 + options.length) % options.length)
            else if (e.key === 'Enter') options[index]?.run()
            else return
            e.preventDefault()
          }}
        />
      </div>
      <div id={`${id}-list`} role="listbox" aria-label="Results" className="command-list">
        {options.map((o, i) => (
          // biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/useFocusableInteractive: the input owns focus and keys
          <div
            key={o.key}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === index}
            className="command-option"
            onClick={o.run}
            onPointerMove={() => setActive(i)}
          >
            {o.icon} <span>{o.label}</span>
          </div>
        ))}
      </div>
      <p className="command-note" role="status">
        {note || (options.length ? '' : 'Nothing matches. Try part of a label, or the start of a hash.')}
      </p>
    </div>
  )
}
