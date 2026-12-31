import Link from 'next/link'
import type { ReactNode } from 'react'
import { Logo } from './logo'

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <header>
        <Link href="/" className="site-logo" aria-label="Tallystick home">
          <Logo size={46} />
        </Link>
      </header>
      <main id="main" className="auth-box">
        {children}
      </main>
    </div>
  )
}
