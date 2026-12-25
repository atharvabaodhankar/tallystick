-- id is the Supabase user ID
create table if not exists accounts (
  id uuid primary key,
  email text,
  name text,
  share_by_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists api_keys (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references accounts (id),
  name text not null,
  prefix text not null,
  key_hash text not null unique,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);

create table if not exists batches (
  id bigint generated always as identity primary key,
  chain_id integer not null,
  contract text not null,
  root text not null,
  tx_hash text,
  block_number bigint,
  anchored_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists batches_open on batches (id) where anchored_at is null;

create table if not exists records (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references accounts (id),
  api_key_id uuid references api_keys (id), -- null: added in the dashboard
  chain_id integer not null,
  hash text not null check (hash ~ '^0x[0-9a-f]{64}$'),
  label text check (length(label) <= 120),
  shared boolean not null default false,
  batch_id bigint references batches (id),
  path text[],
  created_at timestamptz not null default now(),
  unique (account_id, chain_id, hash)
);
create index if not exists records_hash on records (hash);
create index if not exists records_waiting on records (created_at) where batch_id is null;
create index if not exists records_by_account on records (account_id, created_at desc, id desc);
create index if not exists api_keys_by_account on api_keys (account_id);

-- One row. Holding it means "I am the only process sending transactions".
create table if not exists anchor_lock (
  id integer primary key check (id = 1),
  locked_until timestamptz not null
);
insert into anchor_lock values (1, now()) on conflict do nothing;

-- Supabase exposes public tables over its REST API. RLS with no policies blocks
-- that; this service connects as the table owner, which RLS does not apply to.
alter table accounts enable row level security;
alter table api_keys enable row level security;
alter table batches enable row level security;
alter table records enable row level security;
alter table anchor_lock enable row level security;
