'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react'
import { signOut } from '@/lib/auth-actions'
import type { Me } from '@/lib/types'
import { AddDialog } from './add-dialog'
import { CommandMenu } from './command-menu'
import {
  ChevronDown,
  Command,
  Docs,
  Key,
  Overview,
  Plus,
  Records,
  Search,
  Settings,
  SignOut,
  Verify,
} from './icons'
import { Logo } from './logo'
import { usePrefs } from './prefs'
import { ThemeSwitch } from './theme-switch'
import { Dialog, Menu } from './ui'

const nav = [
  { href: '/app', label: 'Home', Icon: Overview },
  { href: '/app/records', label: 'My files', Icon: Records },
  { href: '/app/keys', label: 'For developers', Icon: Key },
  { href: '/app/settings', label: 'Settings', Icon: Settings },
]

const AddContext = createContext<(files?: File[]) => void>(() => {})

export function AddButton({ children = 'Freeze a file' }: { children?: ReactNode }) {
  const add = useContext(AddContext)
  return (
    <button type="button" className="button button-primary" onClick={() => add()}>
      <Plus /> {children}
    </button>
  )
}

export function AppShell({
  me,
  shareByDefault,
  children,
}: {
  me: Me
  shareByDefault: boolean
  children: ReactNode
}) {
  const path = usePathname()
  const router = useRouter()
  const { prefs } = usePrefs()
  const [panel, setPanel] = useState<'add' | 'command' | 'help' | null>(null)
  const [dropped, setDropped] = useState<File[]>([])

  // A closing dialog must not close the one that replaced it
  const close = (which: typeof panel) => () => setPanel((now) => (now === which ? null : now))

  const add = (files: File[] = []) => {
    setDropped(files)
    setPanel('add')
  }

  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  keys.current = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      setPanel(panel === 'command' ? null : 'command')
      return
    }
    const typing = (e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')
    if (!prefs.shortcuts || panel || typing || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === 'n') add()
    else if (e.key === '?') setPanel('help')
    else if (e.key === '/') {
      const search = document.getElementById('record-search')
      if (search) search.focus()
      else router.push('/app/records')
    } else return
    e.preventDefault()
  }
  useEffect(() => {
    const listener = (e: KeyboardEvent) => keys.current(e)
    document.addEventListener('keydown', listener)
    return () => document.removeEventListener('keydown', listener)
  }, [])

  const links = nav.map(({ href, label, Icon }) => {
    const current = href === '/app' ? path === href : path.startsWith(href)
    return (
      <Link key={href} href={href} aria-current={current ? 'page' : undefined}>
        <Icon />
        <span>{label}</span>
      </Link>
    )
  })
  const name = me.name || me.email || 'Your account'

  return (
    <AddContext value={add}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: an extra way to add; the dialog's file picker is the accessible one */}
      <div
        className="app"
        onDragOver={(e) => e.dataTransfer.types.includes('Files') && e.preventDefault()}
        onDrop={(e) => {
          if (e.defaultPrevented || !e.dataTransfer.files.length) return
          e.preventDefault()
          add([...e.dataTransfer.files])
        }}
      >
        <aside className="side">
          <Link href="/app" className="site-logo" aria-label="Home">
            <Logo size={38} />
          </Link>
          <button type="button" className="side-search" onClick={() => setPanel('command')}>
            <Search size={16} /> <span>Search</span> <kbd>Ctrl K</kbd>
          </button>
          <nav className="side-nav" aria-label="App">
            {links}
          </nav>
          <div className="side-foot">
            <nav className="side-nav" aria-label="Help and tools">
              <Link href="/verify">
                <Verify /> <span>Check a file</span>
              </Link>
              <Link href="/docs">
                <Docs /> <span>Developer docs</span>
              </Link>
            </nav>
            <Menu
              className="account"
              button={
                <>
                  <span className="avatar" aria-hidden="true">
                    {name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="sr-only">Account: </span>
                  <span className="account-name">{name}</span>
                  <ChevronDown size={16} />
                </>
              }
            >
              <p className="account-email">{me.email}</p>
              <ThemeSwitch />
              <button type="button" className="menu-item account-help" onClick={() => setPanel('help')}>
                <Command size={18} /> Keyboard shortcuts
              </button>
              <Link className="menu-item account-extra" href="/verify">
                <Verify size={18} /> Check a file
              </Link>
              <Link className="menu-item account-extra" href="/docs">
                <Docs size={18} /> Developer docs
              </Link>
              <form action={signOut}>
                <button type="submit" className="menu-item">
                  <SignOut size={18} /> Sign out
                </button>
              </form>
            </Menu>
          </div>
          <button
            type="button"
            className="icon-button side-search-small"
            onClick={() => setPanel('command')}
            aria-label="Search"
          >
            <Search />
          </button>
        </aside>
        <main id="main" className="app-main">
          {children}
        </main>
        <nav className="bottom" aria-label="App">
          {links}
        </nav>
      </div>

      <Dialog open={panel === 'add'} onClose={close('add')} title="Freeze files">
        <AddDialog initialFiles={dropped} shareByDefault={shareByDefault} onClose={close('add')} />
      </Dialog>
      <CommandMenu open={panel === 'command'} onClose={close('command')} onAdd={() => add()} />
      <Dialog open={panel === 'help'} onClose={close('help')} title="Keyboard shortcuts">
        <dl className="shortcuts">
          <div>
            <dt>Search or jump to a page</dt>
            <dd>
              <kbd>Ctrl K</kbd> or <kbd>⌘ K</kbd>
            </dd>
          </div>
          <div>
            <dt>Freeze a file</dt>
            <dd>
              <kbd>N</kbd>
            </dd>
          </div>
          <div>
            <dt>Search my files</dt>
            <dd>
              <kbd>/</kbd>
            </dd>
          </div>
          <div>
            <dt>Show this list</dt>
            <dd>
              <kbd>?</kbd>
            </dd>
          </div>
        </dl>
        {!prefs.shortcuts && (
          <p className="field-hint">Single-key shortcuts are off. Turn them on in Settings.</p>
        )}
      </Dialog>
    </AddContext>
  )
}
