/** Complete programs: each one runs as it is, given invoice.pdf and an API key in TALLYSTICK_KEY. */
export const samples = (api: string) => [
  {
    id: 'node',
    label: 'Node.js',
    code: `import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

const file = await readFile('invoice.pdf')
const hash = createHash('sha256').update(file).digest('hex')

// Freeze it
await fetch('${api}/v1/records', {
  method: 'POST',
  headers: {
    Authorization: \`Bearer \${process.env.TALLYSTICK_KEY}\`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ hash, label: 'Invoice 2041' }),
})

// Check it, any time later. No key needed
const res = await fetch('${api}/v1/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ hash }),
})
const { status } = await res.json()
console.log(status) // "pending", then "verified" in a few minutes`,
  },
  {
    id: 'python',
    label: 'Python',
    code: `import hashlib, os, requests

with open("invoice.pdf", "rb") as f:
    hash = hashlib.sha256(f.read()).hexdigest()

# Freeze it
requests.post(
    "${api}/v1/records",
    headers={"Authorization": f"Bearer {os.environ['TALLYSTICK_KEY']}"},
    json={"hash": hash, "label": "Invoice 2041"},
).raise_for_status()

# Check it, any time later. No key needed
res = requests.post("${api}/v1/verify", json={"hash": hash})
print(res.json()["status"])  # "pending", then "verified" in a few minutes`,
  },
  {
    id: 'curl',
    label: 'cURL',
    code: `# On a Mac, use: shasum -a 256 invoice.pdf
HASH=$(sha256sum invoice.pdf | cut -d ' ' -f 1)

# Freeze it
curl ${api}/v1/records \\
  -H "Authorization: Bearer $TALLYSTICK_KEY" \\
  -H "Content-Type: application/json" \\
  -d "{\\"hash\\": \\"$HASH\\", \\"label\\": \\"Invoice 2041\\"}"

# Check it, any time later. No key needed
curl ${api}/v1/verify \\
  -H "Content-Type: application/json" \\
  -d "{\\"hash\\": \\"$HASH\\"}"`,
  },
]
