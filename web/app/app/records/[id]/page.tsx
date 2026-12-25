import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { AutoRefresh } from '@/components/auto-refresh'
import { CompareFile } from '@/components/checker'
import { ArrowLeft, Download, External } from '@/components/icons'
import { RecordTitle, ShareProof } from '@/components/record-edit'
import { Time } from '@/components/time'
import { CopyButton, Status } from '@/components/ui'
import { ApiError, api } from '@/lib/api'
import { env } from '@/lib/env'
import { nameOf } from '@/lib/hash'
import type { ProofRecord } from '@/lib/types'

const getRecord = cache(async (id: string) => {
  try {
    return await api<ProofRecord>(`/v1/records/${encodeURIComponent(id)}`)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound()
    throw err
  }
})

export async function generateMetadata({ params }: PageProps<'/app/records/[id]'>): Promise<Metadata> {
  return { title: nameOf(await getRecord((await params).id)) }
}

export default async function RecordPage({ params }: PageProps<'/app/records/[id]'>) {
  const record = await getRecord((await params).id)
  const { network } = record
  const done = record.status === 'anchored'
  const proofFile = JSON.stringify(
    { hash: record.hash, anchoredAt: record.anchoredAt, proof: record.proof },
    null,
    2
  )
  return (
    <>
      {!done && <AutoRefresh />}
      <Link className="back" href="/app/records">
        <ArrowLeft size={16} /> Records
      </Link>
      <RecordTitle id={record.id} label={record.label} name={nameOf(record)} />
      <div className="record-status">
        <Status status={record.status} />
        <p role="status">
          {done && record.anchoredAt ? (
            <>
              Written to {network.name} at <Time value={record.anchoredAt} />
            </>
          ) : (
            <>Saved. It will be written to {network.name} in a few minutes. You can leave this page.</>
          )}
        </p>
      </div>
      {network.testnet && (
        <p className="testnet">
          {network.name} is a test network. Treat this proof as a trial, not as evidence.
        </p>
      )}

      <div className="record-grid">
        <section aria-labelledby="compare">
          <h2 id="compare" className="sr-only">
            Check a copy
          </h2>
          <CompareFile hash={record.hash} state={done ? 'joined' : 'waiting'} />
        </section>
        <div className="record-side">
          <ShareProof id={record.id} shared={record.shared} url={`${env.siteUrl}/p/${record.id}`} />
          <section>
            <h2>Proof file</h2>
            <p>Keep it beside your original. It lets anyone check the match directly on the chain.</p>
            {done ? (
              <a
                className="button"
                href={`data:application/json;charset=utf-8,${encodeURIComponent(proofFile)}`}
                download={`tallystick-proof-${record.id.slice(0, 8)}.json`}
              >
                <Download /> Download proof
              </a>
            ) : (
              <p className="field-hint">Ready once the record is on the chain.</p>
            )}
          </section>
        </div>
      </div>

      <h2>Details</h2>
      <dl className="facts">
        <div>
          <dt>Fingerprint (SHA-256)</dt>
          <dd>
            <code>{record.hash}</code>
            <CopyButton value={record.hash} />
          </dd>
        </div>
        <div>
          <dt>Added</dt>
          <dd>
            <span>
              <Time value={record.createdAt} />, by {record.source}
            </span>
          </dd>
        </div>
        <div>
          <dt>Network</dt>
          <dd>
            {network.name}
            {network.txUrl && (
              <a href={network.txUrl} target="_blank" rel="noreferrer">
                View the transaction <External size={16} title="Opens in a new tab" />
              </a>
            )}
          </dd>
        </div>
        {record.proof && (
          <div>
            <dt>Contract</dt>
            <dd>
              <code>{record.proof.contract}</code>
              <CopyButton value={record.proof.contract} />
            </dd>
          </div>
        )}
      </dl>
    </>
  )
}
