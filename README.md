# Tallystick

Prove that a file or piece of data existed at a certain time and has not changed since. Send a
SHA-256 hash; get back a proof on a public blockchain. No wallet, keys or gas for your users.

Tallystick is a working name.

```bash
curl -X POST https://your-api.example/v1/records \
  -H "Authorization: Bearer $TALLY_KEY" -H "Content-Type: application/json" \
  -d '{"hash":"<sha-256 of your data>","label":"Invoice 7"}'

curl -X POST https://your-api.example/v1/verify \
  -H "Content-Type: application/json" -d '{"hash":"<sha-256 of your data>"}'
```

## How it works

1. The API saves the hash in Postgres and answers at once with status `pending`.
2. After about 5 minutes, all waiting hashes are combined into one Merkle tree, and only its root is
   written to `contracts/AnchorRegistry.sol`. One transaction covers up to 1,000 records.
3. Each record then has a `proof`: the contract address and the path from its hash to the root.
   `verify` asks the contract, so a changed database cannot produce a false "verified".

**If the server stops halfway**, nothing is lost. The tree is saved before the transaction is sent,
and the next run finds and finishes it without paying twice.

**If this service disappears**, a saved proof still works. Call `verify(hash, path)` on the contract
from any block explorer. It returns the time the record was stored, or 0.

A proof shows when data existed. It does not show who made it or that it is true. Hashes of
guessable data, such as a phone number, can be guessed: add random text to it before hashing.

## Run it locally

Needs Node 22 and Postgres.

```bash
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=tally_e2e postgres:16
npm install
npm run dev
```

This starts a local blockchain, a stand-in for Supabase sign-in, the API on port 4000 and the web app
on port 3000. Nothing needs an account or a key. Each start empties the local database.

| Command                                              |                                                                                  |
| ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| `npm test`                                           | API and contract tests. Set `TEST_DATABASE_URL` to a local database it may empty |
| `npm run e2e`                                        | Browser tests                                                                    |
| `npm run lint`, `npm run typecheck`, `npm run build` | The other checks CI runs                                                         |
| `npm run compile -w api`                             | Rebuild `api/src/contract.ts` after changing the contract                        |

## Deploy

Start on Base Sepolia, a free test network.

1. **Supabase.** Create a project. Copy its URL, publishable key and session pooler connection
   string. Under Authentication, set the site URL and turn on GitHub if you want it. The API needs
   asymmetric JWT signing keys, which older projects must switch to in the JWT settings.
2. **Contract.** Copy `api/.env.example` to `api/.env` and fill in the network values. Create a new
   private key for this only, and send its address a little Base Sepolia ETH from a faucet. Then run
   `npm run deploy-contract -w api` and copy the address it prints.
3. **API on Render.** Create a Blueprint from this repository. `render.yaml` sets it up and asks for
   the values above. It creates the database tables on start.
4. **Web on Vercel.** Import the repository with `web` as the root directory. Set
   `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and
   `NEXT_PUBLIC_SITE_URL`.
5. **Daily backup.** The API anchors records on its own while it is awake. A GitHub workflow also
   calls it once a day, for anything left waiting when a free server went to sleep. In the GitHub
   repository settings, add the variable `API_URL` and the secret `ANCHOR_SECRET` (copy it from
   Render). The workflow is skipped until `API_URL` exists. GitHub can run it late, and turns it off
   after 60 days without activity in a public repository.
6. **Protect `main`.** Require the `check` and `e2e` jobs before merging. Render deploys only after
   checks pass; Vercel deploys every push to `main`, so this rule is what guards the web app.

### Move from Base Sepolia to a real network

Polygon (`137`, fees in POL) and Base (`8453`, fees in ETH) both work.

1. Run the "Put waiting records on chain" workflow once so nothing is left waiting on the test
   network.
2. Create a new private key and send its address a little POL on Polygon, or ETH on Base.
3. Set `PRIVATE_KEY`, `CHAIN_ID`, `RPC_URL` and, on Polygon, `CONFIRMATIONS=10`. Then run
   `npm run deploy-contract -w api`.
4. Update the same values and `CONTRACT_ADDRESS` on Render.

Old records stay in the dashboard, marked as test network. They are not copied, and `verify` only
answers for the current network.

## Security

- The server's private key can add records but never change or remove one. If it leaks, call
  `transferOwnership` from it at once. Keep only gas money on it. For real use, move it from an
  environment variable to a key management service.
- API keys are stored as hashes and cannot manage the account. Files never reach the server, only
  hashes and the labels people type.
- The database tables have row level security on with no policies, so Supabase's public REST API
  cannot read them.
