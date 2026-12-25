import Link from 'next/link'
import { SiteShell } from '@/components/site-shell'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <SiteShell>
      <div className="narrow page empty">
        <h1>There’s nothing at this address</h1>
        <p>The link may be mistyped, or the owner may have stopped sharing this proof.</p>
        <Link className="button button-primary" href="/verify">
          Check a file
        </Link>
      </div>
    </SiteShell>
  )
}
