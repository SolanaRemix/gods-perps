# Test plan

`npm test` runs the existing script tests plus `src/lib/gods/engine.test.ts` and `src/lib/gods/production.test.ts`.

Covered: paper probes, Balanced clamp, environment lock, live refusal, price disagreement, lease, duplicate intent key.

Not covered, and not claimed: Jupiter instruction bytes, simulation, Solana confirmation, cross-tenant SQL, worker restart against a real queue, migration rollback.
