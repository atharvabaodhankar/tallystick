import Link from 'next/link'
import { AddButton } from '@/components/app-shell'
import { AutoRefresh } from '@/components/auto-refresh'
import { Download } from '@/components/icons'
import { RecordList } from '@/components/record-list'
import { RecordSearch } from '@/components/record-search'
import { Notice } from '@/components/ui'
import { api } from '@/lib/api'
import type { ProofRecord } from '@/lib/types'

export const metadata = { title: 'My files' }

const filters = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Freezing' },
  { value: 'anchored', label: 'Frozen' },
]

const one = (value: string | string[] | undefined) => (typeof value === 'string' ? value : '')

export default async function RecordsPage({ searchParams }: PageProps<'/app/records'>) {
  const params = await searchParams
  const status = filters.some((f) => f.value === params.status) ? one(params.status) : ''
  const q = one(params.q).trim()
  const before = one(params.before)
  const added = Number(one(params.added)) || 0

  const link = (change: Record<string, string>, path = '/app/records') => {
    const entries = Object.entries({ status, q, ...change }).filter(([, value]) => value)
    const query = new URLSearchParams(entries).toString()
    return query ? `${path}?${query}` : path
  }
  const { records, nextBefore } = await api<{ records: ProofRecord[]; nextBefore: string | null }>(
    link({ before, limit: '25' }, '/v1/records')
  )
  const filtered = Boolean(status || q)

  return (
    <>
      {records.some((r) => r.status === 'pending') && <AutoRefresh />}
      <header className="page-head">
        <h1>My files</h1>
        <AddButton />
      </header>
      {added > 0 && (
        <Notice tone="good">
          {added === 1 ? 'Your file is' : `Your ${added} files are`} saved and will be frozen in a few
          minutes.
        </Notice>
      )}
      <div className="toolbar">
        <RecordSearch q={q} />
        <nav className="tabs" aria-label="Filter by status">
          {filters.map((f) => (
            <Link
              key={f.value}
              href={link({ status: f.value })}
              aria-current={status === f.value ? 'true' : undefined}
            >
              {f.label}
            </Link>
          ))}
        </nav>
        {records.length > 0 && (
          <a className="button" href={link({}, '/app/records/export')} download>
            <Download /> Export <span className="sr-only">as CSV</span>
          </a>
        )}
      </div>
      {records.length > 0 ? (
        <RecordList records={records} caption="My files" />
      ) : filtered ? (
        <div className="empty">
          <h2>No matching files</h2>
          <p>Try part of the file’s name{status ? ', or look under All' : ''}.</p>
          <Link className="button" href="/app/records">
            Clear search and filters
          </Link>
        </div>
      ) : (
        <div className="empty">
          <h2>No files yet</h2>
          <p>Freeze a file or some text, and its proof will show up here.</p>
        </div>
      )}
      {(before || nextBefore) && (
        <nav className="pager" aria-label="Pages">
          {before && (
            <Link className="button" href={link({})}>
              Back to newest
            </Link>
          )}
          {nextBefore && (
            <Link className="button" href={link({ before: nextBefore })}>
              Older files
            </Link>
          )}
        </nav>
      )}
    </>
  )
}
