import { Checker } from '@/components/checker'
import { SiteShell } from '@/components/site-shell'
import { env } from '@/lib/env'

export const metadata = {
  title: 'Check a file',
  description: 'See if a file is the original or has been changed. No account needed.',
}

export default function Verify() {
  return (
    <SiteShell>
      <div className="narrow page">
        <h1>Check a file</h1>
        <p className="lead">
          See if your copy is the original, and when it was frozen. You don’t need an account.
        </p>
        <Checker apiUrls={env.apiUrls} />
      </div>
    </SiteShell>
  )
}
