import Link from 'next/link'
import { NewKey, RevokeKey } from '@/components/key-forms'
import { Time } from '@/components/time'
import { api } from '@/lib/api'
import type { ApiKey } from '@/lib/types'

export const metadata = { title: 'For developers' }

export default async function KeysPage() {
  const { keys } = await api<{ keys: ApiKey[] }>('/v1/keys')
  const active = keys.filter((k) => !k.revokedAt)
  const revoked = keys.filter((k) => k.revokedAt)
  return (
    <>
      <header className="page-head">
        <div>
          <h1>For developers</h1>
          <p>
            An API key lets your own app or website freeze files. <Link href="/docs">How to use a key</Link>
          </p>
        </div>
        <NewKey />
      </header>
      {active.length ? (
        <ul className="keys">
          {active.map((k) => (
            <li key={k.id}>
              <div>
                <h2>{k.name}</h2>
                <p>
                  <code>{k.prefix}…</code>
                </p>
                <p className="field-hint">
                  Created <Time value={k.createdAt} dateOnly />.{' '}
                  {k.lastUsedAt ? (
                    <>
                      Last used <Time value={k.lastUsedAt} />
                    </>
                  ) : (
                    'Never used'
                  )}
                </p>
              </div>
              <RevokeKey id={k.id} name={k.name} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          <h2>No active keys</h2>
          <p>Create one for each app or server, so you can revoke it without breaking the others.</p>
        </div>
      )}
      {revoked.length > 0 && (
        <details className="revoked">
          <summary>Revoked keys ({revoked.length})</summary>
          <ul>
            {revoked.map((k) => (
              <li key={k.id}>
                {k.name} <code>{k.prefix}…</code> revoked <Time value={k.revokedAt as string} dateOnly />
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  )
}
