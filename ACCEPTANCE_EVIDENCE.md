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

## Deployment

`curl -sSI` is not repeated here. `GET https://gods-perps.grok.me/api/version` on 2026-12-24 returned HTTP 404. The HTML title is still `GODS Jupiter Perps` and the stylesheet is `/assets/styles-CilBx8FK.css`. This workspace's later build assets are not that file. No git SHA was returned. This pass did not deploy.

`GET /api/version` in this repo returns `{ commit, ref }` from `VERCEL_GIT_COMMIT_SHA` and `VERCEL_GIT_COMMIT_REF` only when those values match a SHA or a simple ref. Other environment variables are not copied into the response.

## Jupiter and wallet

No write call. No signer. Remaining execution requirements are listed in JUPITER_INTEGRATION.md. MAINNET stays locked.

## Still not verified
