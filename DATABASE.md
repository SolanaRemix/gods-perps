# Database

`migrations/0001_auth.sql` and `migrations/0002_gods.sql` are unchanged.

`migrations/0003_gods_production.sql` adds user-scoped tables for wallets, policies, intents, risk assessments, execution jobs, transactions, positions, events, pnl, and audit. `gods_worker_heartbeats` is operational and unused.

No table stores a seed or private key. A row in `gods_positions` is not an on-chain position. Solana remains authoritative, and this build does not read it yet.
