import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { CompareFile } from '@/components/checker'
import { External } from '@/components/icons'
import { PrintButton } from '@/components/print-button'
import { SiteShell } from '@/components/site-shell'
import { Time } from '@/components/time'
import { Status } from '@/components/ui'
import { apiFetch, toError } from '@/lib/api'
import { env } from '@/lib/env'
import { nameOf } from '@/lib/hash'
import type { SharedRecord } from '@/lib/types'

const getShared = cache(async (id: string): Promise<SharedRecord> => {
  const res = await apiFetch(`/v1/shared/${encodeURIComponent(id)}`)
  if (res.status === 404) notFound()
  if (!res.ok) throw await toError(res)
  return res.json()
})

export async function generateMetadata({ params }: PageProps<'/p/[id]'>): Promise<Metadata> {
  const record = await getShared((await params).id)
  return { title: `Proof of ${nameOf(record)}`, robots: { index: false } }
}

export default async function SharedProof({ params }: PageProps<'/p/[id]'>) {
  const record = await getShared((await params).id)
  const { network } = record
  const done = record.status === 'anchored'
  return (
    <SiteShell>
      <div className="narrow page certificate">
        <h1>Proof for {nameOf(record)}</h1>
        <p className="lead">
          {done && record.anchoredAt ? (
            <>
              The fingerprint below was written to {network.name} at <Time value={record.anchoredAt} />. A
              file that matches it has not changed since.
            </>
          ) : (
            <>This was added and is waiting to be written to {network.name}, usually within a few minutes.</>
          )}
        </p>
        {network.testnet && (
          <p className="testnet">
            {network.name} is a test network. Treat this proof as a trial, not as evidence.
          </p>
        )}
        <CompareFile hash={record.hash} state={done ? 'joined' : 'waiting'} />
        <dl className="facts">
          <div>
            <dt>Status</dt>
            <dd>
              <Status status={record.status} />
            </dd>
          </div>
          <div>
            <dt>Fingerprint (SHA-256)</dt>
            <dd>
              <code>{record.hash}</code>
            </dd>
          </div>
          <div>
            <dt>Added</dt>
            <dd>
              <Time value={record.createdAt} />
            </dd>
          </div>
          {record.proof && (
            <div>
              <dt>Contract</dt>
              <dd>
                <code>{record.proof.contract}</code>
              </dd>
            </div>
          )}
          <div className="print-only">
            <dt>Check this proof at</dt>
            <dd>{`${env.siteUrl}/p/${record.id}`}</dd>
          </div>
        </dl>
        <div className="actions no-print">
          <PrintButton />
          {network.txUrl && (
            <a className="button" href={network.txUrl} target="_blank" rel="noreferrer">
              View the transaction <External size={16} title="Opens in a new tab" />
            </a>
          )}
        </div>
      </div>
    </SiteShell>
  )
}
