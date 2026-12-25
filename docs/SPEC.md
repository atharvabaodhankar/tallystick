# Tallystick: build spec

Working name. A tally stick was split in two and each party kept half; the halves only fit
if nobody changed the notches. That is the product: you keep the data, the chain keeps the
other half. Public code says "proof", "record", "network", never "merkle" or "anchor" in UI
copy (UI: "Waiting" / "On chain").

## Auth

Supabase Auth (email + password, GitHub). Web uses `@supabase/ssr` with cookies. The API
accepts either `Bearer tally_...` keys or a Supabase access token, checked against
`${SUPABASE_URL}/auth/v1/.well-known/jwks.json`, issuer `${SUPABASE_URL}/auth/v1`, audience
`authenticated`. The account id is the token's `sub`; first use creates the account row.
No project exists yet, so `api/test/fake-supabase.ts` (backend) is a small test-only stand-in:
signup, password token, refresh token, user (GET and PUT), logout, JWKS. Runnable as
`npm run fake-supabase -w api` on port 4010.

## API (JSON; errors are `{error:{code,message}}`)

Records belong to an account, not a key. Unique per account + network + hash.

| Route                      | Auth            | Notes                                                                                                |
| -------------------------- | --------------- | ---------------------------------------------------------------------------------------------------- |
| GET /v1/me                 | any             | `{name, email, auth: "key"\|"session", network}`                                                     |
| GET, PATCH /v1/settings    | session         | `{shareByDefault: boolean}`                                                                          |
| GET /v1/keys               | session         | `{keys:[{id,name,prefix,createdAt,lastUsedAt,revokedAt}]}`                                           |
| POST /v1/keys              | session         | `{name}` → 201, same shape plus `key`, shown once                                                    |
| DELETE /v1/keys/:id        | session         | revokes, 204                                                                                         |
| POST /v1/records           | any             | `{hash,label?,shared?}` → 201 new, 200 existing                                                      |
| GET /v1/records            | any             | `?limit&before&status=pending\|anchored&q=` → `{records,nextBefore}`; q matches label or hash prefix |
| GET /v1/records.csv        | any             | same filters, no paging, spreadsheet-formula safe                                                    |
| GET, PATCH /v1/records/:id | any             | PATCH `{label?,shared?}`                                                                             |
| GET /v1/stats              | any             | `{total,anchored,pending,oldestPendingAt,batchSeconds,last30Days:[{date,count}]}`                    |
| GET /v1/shared/:id         | none            | a shared record, else 404                                                                            |
| POST /v1/verify            | none, CORS *    | `{hash, proof?}` → `{status:"verified"\|"pending"\|"not_found", anchoredAt, network}`                |
| POST /internal/anchor      | x-anchor-secret | cron                                                                                                 |

Record: `{id, hash, label, status:"pending"|"anchored", shared, source, createdAt, anchoredAt,
network:{chainId,name,testnet,txUrl}, proof:{chainId,contract,path}|null}`. `source` is the key
name or "Dashboard", and is left out of shared records.

Ports: API 4000, web 3000, fake Supabase 4010, anvil 8545 dev / 8546 tests.
Databases on localhost:5432 (postgres/postgres): `tally_test` (API tests), `tally_e2e`.

## Web

- Public: `/` landing, `/verify`, `/docs`, `/p/[id]` shared proof (prints as a certificate),
  `/sign-in`, `/sign-up`
- App: `/app` overview, `/app/records` (search, filter, export, add by file, several files, or
  text), `/app/records/[id]`, `/app/keys`, `/app/settings` (profile, password, appearance:
  theme, density, time zone; sharing default)
- Command menu (Ctrl/Cmd K) and a few keyboard shortcuts
- Files are hashed in the browser. The UI says so where it matters.

## Look

Rich, calm, familiar. Layout and behaviour follow conventions people know from GitHub, Claude,
Gemini, Linear and Stripe; the identity comes from colour, type and the tally.

Signature: **the tally**. A hash's 32 bytes drawn as 32 notch depths along a bar split in two:
upper half yours, lower half the chain's. If the data matches, the halves close; if not, they
stay apart and the mismatched notches show. Landing hero is a live version with real SHA-256.
A small one identifies each record in lists. Boldness is spent here; everything else is quiet.

| Token          | Light   | Dark    |
| -------------- | ------- | ------- |
| bg             | #F7F4F7 | #1B0E18 |
| surface        | #FFFFFF | #261521 |
| raised         | #FFFFFF | #321D2C |
| ink            | #24101E | #F6ECF2 |
| muted          | #6C5866 | #BBA3B3 |
| line           | #E0D6DE | #452C3D |
| plum (primary) | #5A1846 | #E3B7D3 |
| on-plum        | #FFFFFF | #2B0A22 |
| brass          | #8A6212 | #E0B252 |
| good           | #1B6B4A | #6FD0A2 |
| bad            | #B3261E | #FF9C92 |

Adjust a value if contrast fails WCAG AA; no gradients as decoration. Type: Schibsted Grotesk
(`@fontsource-variable/schibsted-grotesk`), Spline Sans Mono for hashes and code only.
Sentence case. No all-caps labels, no eyebrows, no arrows glued to button text.

## Icons (ours, not a library)

`icons.tsx` exports React components taking `{size?=20, className?, title?}`, `currentColor`,
decorative (`aria-hidden`) unless `title` is set. Names: Overview, Records, Key, Settings,
Verify, Docs, Search, Plus, Upload, File, Text, Copy, Check, Close, Waiting, OnChain, Mismatch,
Share, Link, Download, Print, External, More, ChevronDown, ChevronRight, ArrowLeft, Menu, Sun,
Moon, System, User, SignOut, Eye, EyeOff, Edit, Trash, Filter, Command, GitHub, Warning, Info,
Lock. `logo.tsx` exports `LogoMark` and `Logo` (mark plus wordmark).
