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
3. **API on Google Cloud Run.** See [the steps below](#the-api-on-google-cloud-run). For a simpler
   start, or as a backup, create a Render Blueprint from this repository instead: `render.yaml` sets it
   up and asks for the values above. Both can run at once on the same database and wallet, because a
   lock in the database lets only one of them write to the chain at a time.
4. **Web on Vercel.** Import the repository with `web` as the root directory. Set
   `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and
   `NEXT_PUBLIC_SITE_URL`. If you run a second API, set `NEXT_PUBLIC_API_BACKUP_URL` to its address and
   the web app switches to it whenever the first one is down.
5. **Daily backup.** The API anchors records on its own. A GitHub workflow can also call it once a day,
   for anything that was missed. In the GitHub repository settings, add the variable `API_URL` and the
   secret `ANCHOR_SECRET`. The workflow is skipped until `API_URL` exists. GitHub can run it late, and
   turns it off after 60 days without activity in a public repository.
6. **Protect `main`.** Require the `check` and `e2e` jobs before merging. Render deploys only after
   checks pass; Vercel deploys every push to `main`, so this rule is what guards the web app. Cloud Run
   changes only when you deploy to it.

### The API on Google Cloud Run

Cloud Run stops the server when nobody is using it, so it can't keep a timer. Each new record instead
asks a Cloud Tasks queue to call `/internal/anchor` when its `BATCH_SECONDS` window ends. Records in the
same window share one call, and nothing runs when there is nothing to do.

You need a Google Cloud project with billing on, and `gcloud` and Docker on your machine.

```bash
P=your-project-id  R=asia-southeast1
IMAGE=$R-docker.pkg.dev/$P/tallystick/api:v1

gcloud config set project $P
gcloud services enable run.googleapis.com cloudtasks.googleapis.com secretmanager.googleapis.com \
  artifactregistry.googleapis.com
gcloud artifacts repositories create tallystick --location=$R --repository-format=docker
gcloud iam service-accounts create tallystick-api
SA=tallystick-api@$P.iam.gserviceaccount.com

# Retries for up to a week if the chain can't be reached
gcloud tasks queues create anchor --location=$R --max-concurrent-dispatches=1 --max-attempts=-1 \
  --max-retry-duration=604800s --min-backoff=30s --max-backoff=600s
gcloud tasks queues add-iam-policy-binding anchor --location=$R \
  --member=serviceAccount:$SA --role=roles/cloudtasks.enqueuer

# Once for each of: private-key database-url anchor-secret rpc-url. Paste the value, then press Ctrl+D.
gcloud secrets create tallystick-private-key --data-file=-
gcloud secrets add-iam-policy-binding tallystick-private-key \
  --member=serviceAccount:$SA --role=roles/secretmanager.secretAccessor

# Creates or updates the tables, using DATABASE_URL from api/.env
npm run migrate -w api

gcloud auth configure-docker $R-docker.pkg.dev
docker build -t $IMAGE . && docker push $IMAGE

URL=https://tallystick-api-$(gcloud projects describe $P --format='value(projectNumber)').$R.run.app
gcloud run deploy tallystick-api --region=$R --image=$IMAGE --service-account=$SA \
  --allow-unauthenticated --min-instances=0 --max-instances=1 --memory=512Mi --cpu-boost \
  --set-secrets=PRIVATE_KEY=tallystick-private-key:latest,DATABASE_URL=tallystick-database-url:latest,ANCHOR_SECRET=tallystick-anchor-secret:latest,RPC_URL=tallystick-rpc-url:latest \
  --set-env-vars=SUPABASE_URL=...,CHAIN_ID=137,CONTRACT_ADDRESS=...,CONFIRMATIONS=10,ANCHOR_QUEUE=projects/$P/locations/$R/queues/anchor,ANCHOR_URL=$URL/internal/anchor
```

To release a new version, build and push the image under a new tag, then run
`gcloud run deploy tallystick-api --region=$R --image=...` with it. Settings and secrets carry over. If
`api/db/schema.sql` changed, run the migration first.

### Move from Base Sepolia to a real network

Polygon (`137`, fees in POL) and Base (`8453`, fees in ETH) both work.

1. Run the "Put waiting records on chain" workflow once so nothing is left waiting on the test
   network.
2. Create a new private key and send its address a little POL on Polygon, or ETH on Base.
3. Set `PRIVATE_KEY`, `CHAIN_ID`, `RPC_URL` and, on Polygon, `CONFIRMATIONS=10`. Then run
   `npm run deploy-contract -w api`.
4. Update the same values and `CONTRACT_ADDRESS` wherever the API runs.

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
