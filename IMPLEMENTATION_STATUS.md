# Implementation status

Statuses: PLANNED, IMPLEMENTED, INTEGRATED, TESTED, VERIFIED, BLOCKED.

PR head under review before this pass: `c70bdf625f62a0e94ec3f5f32df561a24cc41be5`.
`7928e68` is an ancestor, not the tip.

| Area | Status | Evidence |
| --- | --- | --- |
| Paper engine | TESTED | `src/lib/gods/engine.test.ts` runs inside `npm test`. Not a mainnet result. |
| Balanced ceilings | TESTED | Probe "Balanced ceiling refuses a looser profile". |
| Environment lock | TESTED | `src/lib/gods/production.test.ts`. Client `MAINNET` stays `PAPER`. |
| Live execution | BLOCKED | `liveExecutionDecision` returns `allow: false` only. |
| Jupiter HTTP reads | INTEGRATED | Not called by the app. Manual GETs on 2026-12-24 answered. See JUPITER_INTEGRATION.md. |
| Jupiter execution | BLOCKED | Write routes were not called. IDL, simulation, confirmation, and position read-back are not in this repo. |
| Program account | INTEGRATED | Published id's mainnet account is executable. No IDL or position read-back. |
| Delegated signer | BLOCKED | No key, no KMS, no Squads policy attached. |
| Cloud worker | BLOCKED | `claimLease` is a pure helper. `vercel.json` has no cron. No worker process. |
| Account audit of a refusal | INTEGRATED | `refuseLiveTrade` after sign-in. Not exercised against a live user in this review. |
| Price disagreement | TESTED | `pricesDisagree`. Wired in `loadCandles`. |
| Production tables | IMPLEMENTED | `migrations/0003_gods_production.sql`. These rows are not positions. |
| Better Auth advisory | TESTED | `better-auth@1.7.32` installed. `npm audit --omit=dev` reported zero vulnerabilities. Local schema, session, and rate-limit test passed. Broker OAuth was not executed. |
| Build provenance | IMPLEMENTED | `GET /api/version` returns `VERCEL_GIT_COMMIT_SHA` only when it is a hex SHA. The live URL does not serve this route yet. |
| Paper settings | IMPLEMENTED | Time zone, close confirmation, risk ceilings, export, and emergency stop are wired to the paper book. Account save uses `gods_trading_profiles` and `gods_cloud`. Email and push notifications are not integrated. |
| Desk health | IMPLEMENTED | Signed-in `readDeskHealth` checks the database and one Jupiter read URL. Worker and mainnet stay BLOCKED. |
| Performance stats | IMPLEMENTED | Win, loss, profit factor, and drawdown are calculated from paper CLOSE records. |
| Deployed commit | BLOCKED | No Vercel credentials or GitHub deployment. Public `/api/version` returned 404 on 2026-12-25. See DEPLOYMENT_PROVENANCE.md. |
| Stable v1.0.0 | BLOCKED | Live execution, signer, worker, and deployed-commit gates are open. No stable tag is cut. |

Nothing in this table is VERIFIED against a Jupiter position account.
