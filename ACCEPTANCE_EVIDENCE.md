# Acceptance evidence

Nothing below is a Jupiter fill. The live site has not been shown to be this commit.

## Pull request

https://github.com/SolanaRemix/gods-perps/pull/2

Open. Not merged. `7928e68` is on the branch and is not the tip. The tip before this remediation pass was `c70bdf625f62a0e94ec3f5f32df561a24cc41be5`.

## Test pipeline

The 13 failures seen at `7928e68` were stale scaffold assertions. They expected the template's auth-off env, the template title, and a migrations layout that this app no longer matches. `b0b5b12` pointed those assertions at fixtures instead of deleting the tests.

`npm test` previously stopped at the first suite because of `&&`. `scripts/run-tests.mjs` runs the scaffold suite and the app suite even if one fails, then exits non-zero if either failed.

Observed `npm test` exit 0 on 2026-12-24:

- scaffold TAP: 196 tests, 196 pass, 0 fail
- app TAP: 67 tests, 67 pass, 0 fail

That app count includes the paper probes, production gate, Better Auth 1.7 session test, and build-version test.

## Other commands

- `npx tsc --noEmit` exited 0.
- `npm run lint` exited 0.
- `npm run build` exited 0. Migrate skipped because `DATABASE_URL` is not set. Local stylesheet hash is `styles-W14WFC8P.css`. The live 404 page still references `styles-CilBx8FK.css`.
- `npm audit --omit=dev --json` exited 0. Metadata total 0.
- `node -p "require('better-auth/package.json').version"` printed `1.7.32` after `npm ci`.

## Phase 2 audit, 2026-12-25

Starting commit under review: `308ef54a503dc570c76e42b427bffb168add3bc1`.

Defect found: `pushCloudBook` stored the client settings JSON without `clampSettings`. A direct payload could save leverage above the Balanced ceiling.

Fix: `normalizeCloudPayload` clamps settings, removes secret-like keys, and forces paper intents to an unsigned simulated status. A cloud write whose revision does not match is `stale` and does not replace the row. `src/lib/gods/audit.test.ts` covers that payload, a duplicate close id, a stale mark, emergency refusal, and a signer-ready live request that still returns `allow: false`.

Public deployment was checked again and is unchanged. `GET https://gods-perps.grok.me/api/version` returned HTTP 404. See DEPLOYMENT_PROVENANCE.md.

`npm test` after the fix: scaffold 196 pass, app suite 78 pass, 0 fail. `npx tsc --noEmit` and ESLint on the changed files exited 0. `npm run build` exited 0. `npm audit --omit=dev` reported zero vulnerabilities. The SQL stale update itself was not executed against Postgres in this pass. The disposition function was.

Local preview: 390×844 reported no horizontal overflow. A 768×1024 pass opened Settings and showed the risk ceilings and emergency stop. Desktop navigation was already listed by the earlier smoke. These are preview checks, not deployment proof.

## Desk activation, 2026-12-25

`npm test` exited 0. Scaffold: 196 pass, 0 fail. App suite: 71 pass, 0 fail, including `src/lib/gods/desk-ops.test.ts`.

`npx tsc --noEmit` exited 0. ESLint on the changed desk files exited 0. `npm run build` exited 0. `npm audit --omit=dev` reported zero vulnerabilities.

`node scripts/browser-smoke.mjs` against the local preview returned 200 for desktop and mobile, no console errors, and no horizontal overflow. A follow-up click opened Settings and showed the market selector, close confirmation, and risk sliders. That is local preview evidence, not a production deployment.

These results do not verify a public deployment. Deployment remains BLOCKED. See DEPLOYMENT_PROVENANCE.md.

## Deployment recovery, 2026-12-25

Required commit: `e5c824e7e2bc59fab79194db7f2a3366a486656e`. It is the PR head that was requested. This note is a later documentation commit and is not that deployment.

Inspection, no secrets printed:

- `vercel whoami` failed: no credentials. `~/.local/share/com.vercel.cli/config.json` contains telemetry only.
- The repository has no `.vercel/project.json`. `vercel.json` sets only `installCommand`.
- GitHub deployments for `SolanaRemix/gods-perps`: 0. Default branch is `main`. PR #2 was not merged.
- The only visible GitHub App installation is `grok-by-xai`. Repository webhooks returned 403 to this token.
- No second Vercel project was created. No deploy command was sent.

Public check at 2026-12-25 01:46 UTC:

- `GET https://gods-perps.grok.me/api/version` returned HTTP 404.
- The 404 HTML title is `GODS Jupiter Perps`.
- Assets named in that HTML: `/assets/styles-CilBx8FK.css` and `/assets/index-B_e_tyy5.js`.
- Response headers include `x-vercel-id` and `x-vercel-cache: MISS`. That proves a Vercel response, not which project or commit.
- Local preview `GET /api/version` returned `{"commit":null,"ref":null}` because this process is not a Vercel Git build. That is not production evidence.

Status remains BLOCKED. Deployment is not VERIFIED.

`GET /api/version` in this repo returns `{ commit, ref }` from `VERCEL_GIT_COMMIT_SHA` and `VERCEL_GIT_COMMIT_REF` only when those values match a SHA or a simple ref. Other environment variables are not copied into the response.

## Jupiter and wallet

No write call. No signer. Remaining execution requirements are listed in JUPITER_INTEGRATION.md. MAINNET stays locked.

## Still not verified
