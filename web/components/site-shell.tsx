import Link from 'next/link'
import type { ReactNode } from 'react'
import { sessionToken } from '@/lib/supabase'
import { Menu as MenuIcon } from './icons'
import { Logo } from './logo'
import { ThemeSwitch } from './theme-switch'
import { Menu } from './ui'

/** Header and footer for public pages. */
export async function SiteShell({ children }: { children: ReactNode }) {
  const signedIn = Boolean(await sessionToken())
  const links = (
    <>
      <Link href="/verify">Check a file</Link>
      <Link href="/docs">Docs</Link>
      {!signedIn && <Link href="/sign-in">Sign in</Link>}
    </>
  )
  return (
    <div className="site">
      <header className="site-head">
        <Link href="/" className="site-logo" aria-label="Tallystick home">
          <Logo size={26} />
        </Link>
        <nav className="site-nav" aria-label="Main">
          {links}
        </nav>
        <Link className="button button-primary button-small" href={signedIn ? '/app' : '/sign-up'}>
          {signedIn ? 'Open app' : 'Get started'}
        </Link>
        <Menu className="site-menu" label="Menu" button={<MenuIcon />}>
          <nav aria-label="Main">{links}</nav>
        </Menu>
      </header>
      <main id="main">{children}</main>
      <footer className="site-foot">
        <p>Tallystick keeps fingerprints, never your files.</p>
        <nav aria-label="Footer">
          <Link href="/verify">Check a file</Link>
          <Link href="/docs">Docs</Link>
          <Link href="/docs#limits">What a proof shows</Link>
        </nav>
        <ThemeSwitch iconsOnly />
      </footer>
    </div>
  )
}
