# Cloud operations

Status: BLOCKED for unattended trading.

`claimLease` in `src/lib/gods/production.ts` is the rule a future worker must use: do not take a lease another worker still holds. Nothing calls it on a schedule.

Closing the browser stops scanning. A refresh disarms new entries. That is intentional until a real worker exists.

Do not describe a serverless request as a 24/7 process.
