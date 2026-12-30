'use client'

import { type ComponentProps, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { Check, Close, Copy, Eye, EyeOff, Frozen, Info, Waiting, Warning } from './icons'

export function Status({ status }: { status: 'pending' | 'anchored' }) {
  return status === 'anchored' ? (
    <span className="status status-good">
      <Frozen size={18} /> Frozen
    </span>
  ) : (
    <span className="status status-wait">
      <Waiting size={18} /> Freezing
    </span>
  )
}

export function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  useEffect(() => {
    if (state === 'idle') return
    const timer = setTimeout(() => setState('idle'), 2000)
    return () => clearTimeout(timer)
  }, [state])
  return (
    <button
      type="button"
      className="button button-small"
      onClick={() =>
        navigator.clipboard.writeText(value).then(
          () => setState('copied'),
          () => setState('failed')
        )
      }
    >
      {state === 'copied' ? <Check size={16} /> : <Copy size={16} />}
      <span aria-live="polite">
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Select it and copy' : label}
      </span>
    </button>
  )
}

export function Field({
  label,
  hint,
  error,
  ...input
}: { label: string; hint?: ReactNode; error?: string } & ComponentProps<'input'>) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const secret = input.type === 'password'
  const note = error ?? hint
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field-box">
        <input
          {...input}
          id={id}
          type={secret && visible ? 'text' : input.type}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
        />
        {secret && (
          <button
            type="button"
            className="icon-button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
      {note && (
        <p id={`${id}-note`} className={error ? 'field-error' : 'field-hint'}>
          {note}
        </p>
      )}
    </div>
  )
}

export function Submit({ children, busy, ...props }: { busy: string } & ComponentProps<'button'>) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className="button button-primary" {...props} disabled={pending}>
      {pending ? busy : children}
    </button>
  )
}

export function Notice({ tone = 'bad', children }: { tone?: 'bad' | 'good' | 'info'; children: ReactNode }) {
  return (
    <div className={`notice notice-${tone}`} role={tone === 'bad' ? 'alert' : 'status'}>
      {tone === 'good' ? <Check /> : tone === 'info' ? <Info /> : <Warning />}
      <div>{children}</div>
    </div>
  )
}

export function Dialog({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    if (open) ref.current?.showModal()
    else ref.current?.close()
  }, [open])
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a native dialog
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={id}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {open && (
        <div className="dialog-body">
          <header className="dialog-head">
            <h2 id={id}>{title}</h2>
            <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
              <Close />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  )
}

export function Switch({
  checked,
  onChange,
  label,
  hint,
  saved,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  hint?: string
  saved?: ReactNode
}) {
  const id = useId()
  return (
    <div className="switch-row">
      <div>
        <span id={id} className="label">
          {label}
        </span>
        {hint && (
          <p id={`${id}-hint`} className="field-hint">
            {hint}
          </p>
        )}
      </div>
      <span className="switch-side">
        <span role="status" className="saved">
          {saved}
        </span>
        <button
          type="button"
          role="switch"
          className="switch"
          aria-checked={checked}
          aria-labelledby={id}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onClick={() => onChange(!checked)}
        />
      </span>
    </div>
  )
}

export function Segmented<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
  iconsOnly = false,
}: {
  legend: string
  name: string
  value: T
  options: { value: T; label: string; icon?: ReactNode }[]
  onChange: (value: T) => void
  iconsOnly?: boolean
}) {
  const id = useId()
  return (
    <fieldset className="segmented-set">
      <legend className={iconsOnly ? 'sr-only' : 'label'}>{legend}</legend>
      <div className="segmented">
        {options.map((o) => (
          <label key={o.value} title={iconsOnly ? o.label : undefined}>
            <input
              type="radio"
              name={`${name}-${id}`}
              value={o.value}
              checked={o.value === value}
              onChange={() => onChange(o.value)}
            />
            {o.icon}
            <span className={iconsOnly ? 'sr-only' : undefined}>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** A button that opens a small panel. Closes on Escape, outside click, or when focus leaves. */
export function Menu({
  label,
  button,
  className,
  children,
}: {
  /** Leave out when the button has visible text */
  label?: string
  button: ReactNode
  className?: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      root.current?.querySelector('button')?.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', onEscape)
    }
  }, [open])
  return (
    <div className={`menu ${className ?? ''}`} ref={root}>
      <button
        type="button"
        className="menu-button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {button}
      </button>
      {open && (
        // biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: closes after a link inside is used
        <div
          id={id}
          className="menu-panel"
          onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}
        >
          {children}
        </div>
      )}
    </div>
  )
}
