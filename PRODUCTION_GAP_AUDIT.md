# Production gap audit

Starting commit: `efc77efca5f5db4536f45a698e2493642e844239` (`Export from Grok`, branch `main`, tracking `origin/main`).

Live URL named by the owner: https://gods-perps.grok.me. This audit did not prove that URL is serving this commit. Publishing this repository does not by itself update that deployment.

| ID | Severity | Status | Evidence | Required |
| --- | --- | --- | --- | --- |
| GAP-01 | Critical | BLOCKED | HTTP docs are OpenAPI 0.0.1 and some GET routes answer. Write routes were not called. Program `PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu` is an executable upgradeable account. No IDL or position read-back is in source. | Instruction build, simulation, submit, confirm, and position read-back before any live order. |
| GAP-02 | Critical | BLOCKED | No KMS, HSM, or audited session-key signer exists. `liveExecutionDecision` in `src/lib/gods/production.ts` always returns `allow: false`. | Owner-approved delegated signer. Do not ship a custom wallet program. |
| GAP-03 | Critical | BLOCKED | No official Perps test deployment was identified. `resolveEnvironment` ignores `TEST` and `MAINNET`. | A documented Jupiter test target, or keep TEST locked. |
| GAP-04 | High | BLOCKED | Scanning is a browser interval in `src/components/gods/desk.tsx`. Vercel request handlers cannot stay alive as a 24/7 worker. | A separate worker process with leases. The lease helper is tested; no process is running. |
| GAP-05 | High | IMPLEMENTED | Paper engine, Balanced ceilings, and probes live in `src/lib/gods/engine.ts`. `npm test` includes `engine.test.ts`. | Keep paper labeled as paper. |
| GAP-06 | Medium | IMPLEMENTED | Coinbase and Kraken marks are compared in `src/lib/gods/api.ts`. A gap above 1.5% sets `feed.error`, which `feedStale` treats as not tradable. | This is still not a Jupiter oracle. |
| GAP-07 | Medium | INTEGRATED | `refuseLiveTrade` writes `gods_execution_jobs`, `gods_audit_events`, and `gods_risk_assessments` for the signed-in user only. | Not a fill. |
| GAP-08 | Low | IMPLEMENTED | `scripts/copy-pglite-assets.mjs` copies `pglite.wasm`, `pglite.data`, and `initdb.wasm` beside the Nitro bundle. `package.json` `build` runs it. | Required because the bundled client loads those files via `import.meta.url`. |

No row above is VERIFIED against a Solana transaction.
