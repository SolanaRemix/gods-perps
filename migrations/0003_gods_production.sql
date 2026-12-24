create table if not exists gods_wallet_accounts (
  id text primary key,
  user_id text not null,
  owner_pubkey text not null,
  environment text not null,
  created_at timestamptz not null default now()
);

create table if not exists gods_wallet_delegations (
  id text primary key,
  user_id text not null,
  owner_pubkey text not null,
  environment text not null,
  status text not null,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists gods_wallet_policies (
  id text primary key,
  user_id text not null,
  environment text not null,
  policy text not null,
  created_at timestamptz not null default now()
);

create table if not exists gods_trading_profiles (
  id text primary key,
  user_id text not null,
  name text not null,
  limits text not null,
  created_at timestamptz not null default now()
);

create table if not exists gods_strategy_configs (
  id text primary key,
  user_id text not null,
  version text not null,
  params text not null,
  created_at timestamptz not null default now()
);

create table if not exists gods_market_snapshots (
  id text primary key,
  user_id text not null,
  environment text not null,
  market text not null,
  payload text not null,
  created_at timestamptz not null default now()
);

create table if not exists gods_ai_decisions (
  id text primary key,
  user_id text not null,
  environment text not null,
  summary text not null,
  created_at timestamptz not null default now()
);

create table if not exists gods_trade_intents (
  id text primary key,
  user_id text not null,
  environment text not null,
  idempotency_key text not null,
  payload text not null,
  created_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);

create table if not exists gods_risk_assessments (
  id text primary key,
  user_id text not null,
  environment text not null,
  verdict text not null,
  detail text not null,
  created_at timestamptz not null default now()
);

create table if not exists gods_execution_jobs (
  id text primary key,
  user_id text not null,
  environment text not null,
  idempotency_key text not null,
  status text not null,
  reason text not null,
  created_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);

create table if not exists gods_transactions (
  id text primary key,
  user_id text not null,
  environment text not null,
  signature text,
  status text not null,
  created_at timestamptz not null default now()
);

create table if not exists gods_positions (
  id text primary key,
  user_id text not null,
  environment text not null,
  market text not null,
  payload text not null,
  created_at timestamptz not null default now()
);

create table if not exists gods_position_events (
  id text primary key,
  user_id text not null,
  position_id text not null,
  detail text not null,
  created_at timestamptz not null default now()
);

create table if not exists gods_pnl_snapshots (
  id text primary key,
  user_id text not null,
  environment text not null,
  payload text not null,
  created_at timestamptz not null default now()
);

create table if not exists gods_risk_events (
  id text primary key,
  user_id text not null,
  environment text not null,
  detail text not null,
  created_at timestamptz not null default now()
);

create table if not exists gods_audit_events (
  id text primary key,
  user_id text not null,
  environment text not null,
  kind text not null,
  detail text not null,
  created_at timestamptz not null default now()
);

create index if not exists gods_audit_user_idx on gods_audit_events (user_id, created_at desc);

create table if not exists gods_worker_heartbeats (
  id text primary key,
  worker text not null,
  status text not null,
  seen_at timestamptz not null default now()
);
