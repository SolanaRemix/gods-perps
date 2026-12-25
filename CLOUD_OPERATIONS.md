# Cloud operations

Status: BLOCKED for unattended trading.

`claimLease` in `src/lib/gods/production.ts` is the rule a future worker must use: do not take a lease another worker still holds. Nothing calls it on a schedule. The unit test covers that rule only.

`vercel.json` sets an install command and no cron. The live host responds with `x-vercel-cache` and `x-vercel-id`, which is request/response hosting. A browser timer in `src/components/gods/desk.tsx` stops when the tab closes.

A production worker needs all of the following, and none of them exist here:

- A process or scheduled runner that survives browser close, logout, restart, and deploy.
- A durable job row with the lease helper, idempotency key, and a single owner.
- Transaction simulation, an audited signer, submission, confirmation, and position read-back.
- Restart recovery that reloads jobs from the database rather than from browser memory.
- An emergency stop that rejects new entries even if the worker process is down. Open positions this app does not hold cannot be flattened by that stop.

Do not describe a serverless request as a 24/7 process. Do not enable live execution to "complete" this gap.
