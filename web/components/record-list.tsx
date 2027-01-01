import Link from 'next/link'
import { nameOf } from '@/lib/hash'
import type { ProofRecord } from '@/lib/types'
import { Pop } from './pop'
import { Time } from './time'
import { Status } from './ui'

export function RecordList({ records, caption }: { records: ProofRecord[]; caption: string }) {
  return (
    <table className="records">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">File</th>
          <th scope="col">Status</th>
          <th scope="col">Added by</th>
          <th scope="col">Added</th>
        </tr>
      </thead>
      <tbody>
        {records.map((r) => (
          <tr key={r.id}>
            <td className="cell-name">
              <div>
                <Pop hash={r.hash} size="sm" state={r.status === 'anchored' ? 'joined' : 'waiting'} />
                <span>
                  <Link href={`/app/records/${r.id}`}>{nameOf(r)}</Link>
                  <small>
                    {r.status === 'anchored' ? 'Proof ready to share' : 'Your proof is on its way'}
                  </small>
                </span>
              </div>
            </td>
            <td className="cell-status">
              <Status status={r.status} />
            </td>
            <td className="cell-source">{r.source === 'Dashboard' ? 'You' : r.source}</td>
            <td className="cell-time">
              <Time value={r.createdAt} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
