import Link from 'next/link'
import { AddButton } from '@/components/app-shell'
import { AutoRefresh } from '@/components/auto-refresh'
import { Frozen, Waiting } from '@/components/icons'
import { Pop } from '@/components/pop'
import { RecordList } from '@/components/record-list'
import { api, getMe } from '@/lib/api'
import type { ProofRecord, Stats } from '@/lib/types'

export const metadata = { title: 'Home' }

// SHA-256 of nothing, so the drawing is a real fingerprint too
const example = '0xe3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'

export default async function OverviewPage() {
  const [me, stats, { records }] = await Promise.all([
    getMe(),
    api<Stats>('/v1/stats'),
    api<{ records: ProofRecord[] }>('/v1/records?limit=6'),
  ])

  if (stats.total === 0) {
    return (
      <div className="first-run">
        <h1>Welcome{me.name ? `, ${me.name}` : ''}</h1>
        <div className="pop-stage">
          <Pop hash={example} state="waiting" />
        </div>
        <h2>Freeze your first file</h2>
        <p>
          Choose a photo, a document or any other file. In a few minutes its fingerprint is on the blockchain
          and you have a proof you can share. The file itself stays on your device.
        </p>
        <div className="actions">
          <AddButton>Freeze your first file</AddButton>
          <Link className="button" href="/app/keys">
            I’m a developer
          </Link>
        </div>
      </div>
    )
  }

  const minutes = stats.oldestPendingAt
    ? Math.max(
        1,
        Math.ceil((Date.parse(stats.oldestPendingAt) + stats.batchSeconds * 1000 - Date.now()) / 60_000)
      )
    : 0

  return (
    <>
      {stats.pending > 0 && <AutoRefresh />}
      <header className="page-head">
        <h1>Hello{me.name ? `, ${me.name.split(' ')[0]}` : ''}</h1>
        <AddButton />
      </header>
      <div className="cards">
        <dl className="card card-frozen paint">
          <div>
            <dt>Frozen</dt>
            <dd className="number">{stats.anchored.toLocaleString('en')}</dd>
            <dd className="note">Locked in for good</dd>
          </div>
          <Frozen size={84} />
        </dl>
        <dl className="card card-freezing paint">
          <div>
            <dt>Freezing</dt>
            <dd className="number">{stats.pending.toLocaleString('en')}</dd>
            <dd className="note">
              {stats.pending > 0
                ? `Usually within ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
                : 'Nothing waiting'}
            </dd>
          </div>
          <Waiting size={84} />
        </dl>
        <Link className="card card-check" href="/verify">
          <strong>Got a copy to check?</strong>
          <span>Check if it’s the original</span>
        </Link>
      </div>
      <section>
        <header className="section-head">
          <h2>Your latest files</h2>
          <Link href="/app/records">See all</Link>
        </header>
        <RecordList records={records} caption="Your latest files" />
      </section>
    </>
  )
}
