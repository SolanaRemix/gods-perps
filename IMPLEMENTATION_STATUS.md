# Implementation status

Statuses: PLANNED, IMPLEMENTED, INTEGRATED, TESTED, VERIFIED, BLOCKED.

Review tip before this documentation pass: `5515cf8f4a67523eef21f7e15296e2c595f1c4b2`.
Code under review: `77c2c3b2f57b1021c0c8bb588de093139e46822b`.
Export commits `64e304f` and `5515cf8` only change `.grok/status` and temporarily add then delete research artifacts. They do not change the application.

| Area | Status | Evidence |
| --- | --- | --- |
| Paper engine | TESTED | `src/lib/gods/engine.test.ts` is in the `npm test` script. Not a mainnet result. |
| Balanced ceilings | TESTED | Probe "Balanced ceiling refuses a looser profile". |
| Environment lock | TESTED | `src/lib/gods/production.test.ts`. Client `MAINNET` stays `PAPER`. |
| Live execution | BLOCKED | `liveExecutionDecision` returns `allow: false` only. |
| Jupiter HTTP reads | INTEGRATED | Not called by the app. Manual GETs on 2026-12-24 answered. See JUPITER_INTEGRATION.md. |
| Jupiter execution | BLOCKED | Write routes were not called. `serializedTxBase64` is not a fill. |
| Program account | INTEGRATED | Published id's mainnet account is executable. No IDL or position read-back in this repo. |
| Delegated signer | BLOCKED | No key, no KMS, no Squads policy attached. |
| Cloud worker | BLOCKED | `claimLease` is a pure helper. `vercel.json` has no cron. No worker process. |
| Account audit of a refusal | INTEGRATED | `refuseLiveTrade` after sign-in. Not exercised against a live user in this review. |
| Price disagreement | TESTED | `pricesDisagree`. Wired in `loadCandles`. |
| Production tables | IMPLEMENTED | `migrations/0003_gods_production.sql`. These rows are not positions. |
| Better Auth advisory | BLOCKED | Installed `better-auth@1.6.35`. Runtime rate-limit storage is memory. Package remains in npm's affected range. Not upgraded. |
| Stable v1.0.0 | BLOCKED | Critical gates above are open. No stable tag is cut. |

Nothing in this table is VERIFIED against a Jupiter position account.
