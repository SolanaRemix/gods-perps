# Implementation status

Statuses: PLANNED, IMPLEMENTED, INTEGRATED, TESTED, VERIFIED, BLOCKED.

| Area | Status | Evidence |
| --- | --- | --- |
| Paper engine | TESTED | `src/lib/gods/engine.test.ts` probes. Not a mainnet result. |
| Balanced ceilings | TESTED | Probe "Balanced ceiling refuses a looser profile". |
| Environment lock | TESTED | `src/lib/gods/production.test.ts`. Client `MAINNET` stays `PAPER`. |
| Live execution | BLOCKED | `liveExecutionDecision` cannot return allow. |
| Jupiter REST | BLOCKED | Official docs: API unfinished, no endpoints. |
| Jupiter chain adapter | BLOCKED | No verified program id or IDL pinned. |
| Delegated signer | BLOCKED | No key, no KMS, no audited session program. |
| Cloud worker | BLOCKED | Lease helper tested. No process. |
| Account audit of a refusal | INTEGRATED | `refuseLiveTrade` after sign-in. |
| Price disagreement | TESTED | `pricesDisagree`. Wired in `loadCandles`. |
| Production tables | IMPLEMENTED | `migrations/0003_gods_production.sql`. Chain is still authoritative; these rows are not positions. |
| Stable v1.0.0 | BLOCKED | Critical gates above are open. No stable tag is cut. |
