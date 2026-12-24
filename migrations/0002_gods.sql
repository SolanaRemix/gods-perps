create table if not exists gods_cloud (
  user_id text primary key,
  book text not null,
  settings text not null,
  journal text not null,
  updated_at timestamptz not null default now()
);
