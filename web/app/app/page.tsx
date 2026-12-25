import Link from 'next/link'
import { AddButton } from '@/components/app-shell'
import { AutoRefresh } from '@/components/auto-refresh'
import { RecordList } from '@/components/record-list'
import { Tally } from '@/components/tally'
import { api, getMe } from '@/lib/api'
import type { ProofRecord, Stats } from '@/lib/types'

export const metadata = { title: 'Overview' }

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
        <Tally hash={example} state="waiting" />
        <h2>Add your first record</h2>
        <p>
          Choose any file or type some text. We save its fingerprint, write it to {me.network.name}, and you
          get a proof you can share. The file itself stays on your device.
        </p>
        <div className="actions">
          <AddButton>Add your first record</AddButton>
          <Link className="button" href="/app/keys">
            Use the API instead
          </Link>
        </div>
      </div>
    )
  }

  const busiest = Math.max(1, ...stats.last30Days.map((d) => d.count))
  const recent = stats.last30Days.reduce((sum, d) => sum + d.count, 0)
  const day = (date: string) =>
    new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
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
        <h1>Overview</h1>
        <AddButton />
      </header>
      <section className="summary" aria-label="Summary">
        <dl className="figures">
          <div>
            <dt>On chain</dt>
            <dd>{stats.anchored.toLocaleString('en')}</dd>
          </div>
          <div>
            <dt>Waiting</dt>
            <dd>{stats.pending.toLocaleString('en')}</dd>
            {stats.pending > 0 && (
              <dd className="note">
                Usually on chain within {minutes} {minutes === 1 ? 'minute' : 'minutes'}
              </dd>
            )}
          </div>
        </dl>
        <figure className="chart">
          <figcaption>
            {recent.toLocaleString('en')} added in the last 30 days, {busiest.toLocaleString('en')} on the
            busiest day
          </figcaption>
          <div className="bars" aria-hidden="true">
            {stats.last30Days.map((d) => (
              <span
                key={d.date}
                title={`${day(d.date)}: ${d.count}`}
                data-empty={d.count === 0 || undefined}
                style={{ height: `${Math.max(3, (d.count / busiest) * 100)}%` }}
              />
            ))}
          </div>
          <div className="bars-axis" aria-hidden="true">
            <span>{day(stats.last30Days[0]?.date ?? '')}</span>
            <span>Today</span>
          </div>
        </figure>
      </section>
      <section>
        <header className="section-head">
          <h2>Latest records</h2>
          <Link href="/app/records">See all</Link>
        </header>
        <RecordList records={records} caption="Latest records" />
      </section>
    </>
  )
}
