# Database

`migrations/0001_auth.sql` and `migrations/0002_gods.sql` are unchanged.

`migrations/0003_gods_production.sql` adds user-scoped tables for wallets, policies, intents, risk assessments, execution jobs, transactions, positions, events, pnl, and audit. `gods_worker_heartbeats` has no `user_id` and is unused.

No table stores a seed or private key. A row in `gods_positions` is not an on-chain position. Solana remains authoritative. This build does not read a position account yet.

`refuseLiveTrade` inserts into `gods_execution_jobs`, `gods_audit_events`, and `gods_risk_assessments` using `context.userId`. The job unique key is `(user_id, idempotency_key)`. A conflict does not change the stored reason. This path was not executed against a database in the 2026-12-24 review; only the SQL text and the pure decision helpers were inspected and unit-tested.
