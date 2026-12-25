import { createHash } from 'node:crypto'
import Link from 'next/link'
import { Code } from '@/components/code'
import { LiveTally } from '@/components/live-tally'
import { SiteShell } from '@/components/site-shell'

const original = 'Invoice 2041: 12 desks, paid in full on 14 March.'

export default function Home() {
  const hash = `0x${createHash('sha256').update(original).digest('hex')}`
  return (
    <SiteShell>
      <section className="hero">
        <div className="hero-in">
          <h1>Keep the file. Prove it never changed.</h1>
          <p className="hero-lead">
            Tallystick records a fingerprint of your data on a public blockchain. Later, anyone can check that
            a copy still matches. You never touch a wallet, gas fees or a contract.
          </p>
          <div className="actions">
            <Link className="button button-primary button-large" href="/sign-up">
              Create an account
            </Link>
            <Link className="button button-large" href="/verify">
              Check a file
            </Link>
          </div>
          <LiveTally original={original} originalHash={hash} />
        </div>
      </section>

      <section className="band">
        <div className="wide split">
          <div>
            <h2>One record, two halves</h2>
            <p>
              Traders once cut notches across a stick, split it, and each kept a half. Nobody could alter one
              side without it showing. This works the same way.
            </p>
          </div>
          <ol className="steps">
            <li>
              <h3>You keep the data</h3>
              <p>
                A file or piece of text becomes a 32-byte fingerprint on your own device. The original is
                never uploaded.
              </p>
            </li>
            <li>
              <h3>The chain keeps the other half</h3>
              <p>
                Fingerprints are grouped and written to a public blockchain every few minutes. We sign and pay
                for the transaction.
              </p>
            </li>
            <li>
              <h3>Anyone can compare them</h3>
              <p>
                Open the shared proof, or drop a file on the check page. No account is needed, and a proof
                file keeps working even if we don’t.
              </p>
            </li>
          </ol>
        </div>
      </section>

      <section className="band band-code">
        <div className="wide split">
          <div>
            <h2>Two requests from your app</h2>
            <p>
              Hash the data, send the hash. Then ask whether a copy still matches. It is plain HTTP and JSON,
              in any language.
            </p>
            <Link className="button" href="/docs">
              Read the docs
            </Link>
          </div>
          <Code
            label="Record and check with fetch"
            code={`// Record it
await fetch('https://api.example.com/v1/records', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer tally_...',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ hash, label: 'Invoice 2041' }),
})

// Check it, any time later
const res = await fetch('https://api.example.com/v1/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ hash }),
})
const { status } = await res.json() // "verified"`}
          />
        </div>
      </section>

      <section className="band">
        <div className="wide split">
          <h2>Good to know first</h2>
          <dl className="answers">
            <div>
              <dt>What does a proof show?</dt>
              <dd>
                That this exact data existed by a certain time and has not changed since. It does not show who
                made it or whether it is true.
              </dd>
            </div>
            <div>
              <dt>Can someone read my data from the blockchain?</dt>
              <dd>
                No. Only fingerprints are stored, and they can’t be turned back into the data. Very short or
                guessable text, like a phone number, could be found by trying every option, so add something
                random to it first.
              </dd>
            </div>
            <div>
              <dt>What if Tallystick goes away?</dt>
              <dd>
                Download the proof file for each record. With it and your own copy, the check can be made
                directly against the blockchain.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="band closing">
        <div className="wide">
          <h2>Record something now</h2>
          <Link className="button button-primary button-large" href="/sign-up">
            Create an account
          </Link>
        </div>
      </section>
    </SiteShell>
  )
}
