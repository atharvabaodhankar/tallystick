import { Checker } from '@/components/checker'
import { SiteShell } from '@/components/site-shell'
import { env } from '@/lib/env'

export const metadata = {
  title: 'Check a file',
  description: 'See whether a file or text matches what was recorded on the blockchain. No account needed.',
}

export default function Verify() {
  return (
    <SiteShell>
      <div className="narrow page">
        <h1>Check a file</h1>
        <p className="lead">
          Find out whether your copy is exactly what was recorded, and when. No account needed.
        </p>
        <Checker apiUrl={env.apiUrl} />
      </div>
    </SiteShell>
  )
}
