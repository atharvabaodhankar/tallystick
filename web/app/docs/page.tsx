import Link from 'next/link'
import { Code } from '@/components/code'
import { CodeTabs } from '@/components/code-tabs'
import { SiteShell } from '@/components/site-shell'
import { env } from '@/lib/env'
import { samples } from '@/lib/samples'

export const metadata = {
  title: 'For developers',
  description:
    'Put proofs on a blockchain from your own app with a small HTTP API. No wallet, gas or Solidity.',
}

const contents = [
  ['start', 'Before you start'],
  ['quick', 'The whole thing'],
  ['hash', 'Hash your data'],
  ['record', 'Record it'],
  ['read', 'Read it back'],
  ['check', 'Check a copy'],
  ['independent', 'Check without us'],
  ['errors', 'Errors and limits'],
  ['limits', 'What a proof shows'],
] as const

export default function Docs() {
  const api = env.apiUrl
  return (
    <SiteShell>
      <div className="docs wide page">
        <nav className="docs-nav" aria-label="On this page">
          {contents.map(([id, title]) => (
            <a key={id} href={`#${id}`}>
              {title}
            </a>
          ))}
        </nav>
        <article className="prose">
          <h1>For developers</h1>
          <p className="lead">
            Put proof on a blockchain without touching one. No wallet, no gas, no Solidity: you send a
            fingerprint as JSON over HTTPS, and we do the rest.
          </p>

          <h2 id="start">Before you start</h2>
          <p>
            <Link href="/app/keys">Create an API key</Link>. Send it as a bearer token, and keep it on your
            server: anyone who has it can add records to your account and read them.
          </p>

          <h2 id="quick">The whole thing</h2>
          <p>
            This freezes a file and checks it. Put your key in <code>TALLYSTICK_KEY</code> and run it next to
            a file called <code>invoice.pdf</code>.
          </p>
          <CodeTabs samples={samples(api)} />
          <p>The rest of this page takes it one step at a time.</p>

          <h2 id="hash">Hash your data</h2>
          <p>
            A record is a SHA-256 hash of the exact bytes. Hash it yourself, so the data never leaves your
            systems.
          </p>
          <Code
            label="In a terminal"
            code={`# On a Mac, use: shasum -a 256 contract.pdf
HASH=$(sha256sum contract.pdf | cut -d ' ' -f 1)`}
          />
          <p>
            Changing one byte changes the hash completely. When you record structured data, decide on one way
            to write it out, for example JSON with sorted keys, and always hash that.
          </p>

          <h2 id="record">Record it</h2>
          <Code
            label="POST /v1/records"
            code={`curl ${api}/v1/records \\
  -H "Authorization: Bearer $TALLYSTICK_KEY" \\
  -H "Content-Type: application/json" \\
  -d "{\\"hash\\": \\"$HASH\\", \\"label\\": \\"Contract with Ravi\\", \\"shared\\": true}"`}
          />
          <p>
            <code>label</code> and <code>shared</code> are optional. The answer is <code>201</code> with the
            new record, or <code>200</code> with the existing one if you already recorded this hash, so
            retrying is safe.
          </p>
          <p>
            A record starts as <code>pending</code> and becomes <code>anchored</code> once it is on the chain,
            usually within a few minutes.
          </p>

          <h2 id="read">Read it back</h2>
          <Code
            label="GET /v1/records/:id"
            code={`{
  "id": "0b8e6f0c-…",
  "hash": "0x9f86d081…",
  "label": "Contract with Ravi",
  "status": "anchored",
  "shared": true,
  "createdAt": "2026-12-25T08:30:00.000Z",
  "anchoredAt": "2026-12-25T08:34:12.000Z",
  "network": { "chainId": 137, "name": "Polygon", "testnet": false, "txUrl": "https://…" },
  "proof": { "chainId": 137, "contract": "0x…", "path": ["0x…", "0x…"] }
}`}
          />
          <p>
            Store <code>proof</code> next to your data. List records with <code>GET /v1/records</code>, which
            takes <code>status</code>, <code>q</code>, <code>limit</code> and <code>before</code>. When there
            is a next page, its <code>before</code> value comes back as <code>nextBefore</code>.
          </p>

          <h2 id="check">Check a copy</h2>
          <p>Hash the copy and ask. This needs no key, and browsers can call it from any site.</p>
          <Code
            label="POST /v1/verify"
            code={`curl ${api}/v1/verify \\
  -H "Content-Type: application/json" \\
  -d "{\\"hash\\": \\"$HASH\\"}"`}
          />
          <Code
            label="The answer"
            code={`{
  "status": "verified",
  "anchoredAt": "2026-12-25T08:34:12.000Z",
  "network": { "chainId": 137, "name": "Polygon", "testnet": false, "txUrl": "https://…" }
}`}
          />
          <p>
            <code>status</code> is <code>verified</code>, <code>pending</code> or <code>not_found</code>.
            Include the record’s <code>proof</code> in the body to check it against the chain without a
            lookup.
          </p>

          <h2 id="independent">Check without us</h2>
          <p>
            The contract does the check itself. Call its <code>verify</code> function with the hash and the
            path from the proof. It returns the time of the record in seconds, or 0 if there is no match.
          </p>
          <Code
            label="With viem"
            code={`import { createPublicClient, http, parseAbi } from 'viem'
import { baseSepolia, polygon } from 'viem/chains'

// The record says which network it is on
const { hash, proof } = record
const chain = proof.chainId === polygon.id ? polygon : baseSepolia
const client = createPublicClient({ chain, transport: http() })
const time = await client.readContract({
  address: proof.contract,
  abi: parseAbi(['function verify(bytes32 hash, bytes32[] path) view returns (uint64)']),
  functionName: 'verify',
  args: [hash, proof.path],
})
console.log(time ? new Date(Number(time) * 1000) : 'No match')`}
          />
          <p>
            Use the contract address you know to be ours. Anyone can publish a contract that says yes to
            everything.
          </p>

          <h2 id="errors">Errors and limits</h2>
          <p>
            Errors look like <code>{'{"error": {"code": "invalid_request", "message": "…"}}'}</code>. A{' '}
            <code>429</code> means too many requests in a minute: wait, then retry.
          </p>
          <p>
            The first request after a quiet spell takes a few seconds longer while our server wakes up. Set
            your timeout to 30 seconds.
          </p>

          <h2 id="limits">What a proof shows</h2>
          <p>
            A proof shows that this exact data existed by the recorded time and has not changed since. It does
            not show who made it, who owns it, or that what it says is true. Whether it counts as evidence
            depends on where you are and what it is for, so ask a lawyer before relying on it.
          </p>
          <p>
            Records on a test network are for trying things out. Test networks can be reset or shut down, and
            their records go with them.
          </p>
        </article>
      </div>
    </SiteShell>
  )
}
