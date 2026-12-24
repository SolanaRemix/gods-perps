# Acceptance evidence

Nothing below is a Jupiter fill or a deployed-commit proof.

## Pull request

Opened 2026-12-24 with `gh pr create` (not the confirmation form):

https://github.com/SolanaRemix/gods-perps/pull/2

State at open: OPEN, not draft, base `main`, head `5515cf8f4a67523eef21f7e15296e2c595f1c4b2`. Not merged.

## Commits reviewed

| SHA | What it contains |
| --- | --- |
| `efc77efca5f5db4536f45a698e2493642e844239` | `main` |
| `77c2c3b2f57b1021c0c8bb588de093139e46822b` | Production migration, live-trade refusal, price divergence, tests, docs, CI |
| `64e304f33abed55a76232a6c3ca7935139c98a82` | Export. Adds `.grok/status` change and research artifacts |
| `5515cf8f4a67523eef21f7e15296e2c595f1c4b2` | Export. Deletes those artifacts. Net application diff from `77c2c3b` is `.grok/status` only |

`git diff --stat 77c2c3b..5515cf8` reported one file: `.grok/status`.

## Deployment

`curl -sSI https://gods-perps.grok.me` on 2026-12-24 returned HTTP 200, `x-vercel-cache`, and `x-vercel-id`. The HTML title is `GODS Jupiter Perps`. The page loads `/assets/index-cskruVua.js`. No git SHA appears in the headers or HTML. This does not identify `5515cf8` or `77c2c3b` as the deployed commit. This review did not deploy.

## Jupiter reads

Recorded in JUPITER_INTEGRATION.md. No POST. No wallet address was sent to `/v2/positions`.

## Program account

`getAccountInfo` for `PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu` on `https://api.mainnet-beta.solana.com` returned executable true under the upgradeable loader. IDL, PDA, and position read-back were not done.

## Better Auth

`node -p "require('./node_modules/better-auth/package.json').version"` printed `1.6.35`. Source default storage is memory when `rateLimit` and `secondaryStorage` are unset. This app leaves both unset. Not upgraded.

## Commands observed in this review

- `npx tsc --noEmit` exited 0.
- `npm test` exited 1. The script suite reported 197 tests, 184 pass, 13 fail, and stopped before the gods tests because the script uses `&&`. Failures are in scaffold checks (`check-auth-invariant`, root meta injection, `with-app-env`), not in `src/lib/gods`. Example: "the template ships auth off" expected `VITE_AUTH_ENABLED` false and observed the auth-enabled app.
- `node --experimental-strip-types --test src/lib/gods/engine.test.ts src/lib/gods/production.test.ts` exited 0. 5 tests, 5 pass, 0 fail. That includes the paper probes and the production gate.
- `npm run lint` first exited 1: 3 errors and 1 warning. Two `prefer-const` errors and an unused `signOf` were in `src/lib/gods/engine.ts`. One empty `catch` was in `src/lib/app-data/client.server.ts`. After those four edits, `npm run lint` exited 0.
- `npm run build` exited 0. Nitro preset vercel. `db:migrate` skipped because `DATABASE_URL` is not set. Local client bundle is `index-B_e_tyy5.js`. The live page serves `index-cskruVua.js`, so this build is not what https://gods-perps.grok.me is currently serving.
- `npm audit --omit=dev --audit-level=critical` exited 1. See SECURITY.md. Not upgraded.

## Still not verified

Paper probes, production-gate tests, and the reads above do not verify a trade. `refuseLiveTrade` returning BLOCKED is a refusal, not a success path. Verified count for the live Jupiter path stays 0.
