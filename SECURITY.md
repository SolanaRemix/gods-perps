# Security

Status: partial. Not a completed review.

- Live server functions that touch user rows use `authMiddleware` and `context.userId`.
- `refuseLiveTrade` ignores a client environment and never returns a signature.
- Instruction policy in the paper engine denies transfer, withdraw, owner change, and size increases.
- No RPC URL or signing secret is shipped to the browser by this change.
- Cross-tenant tests for the new tables are not written. Queries use the verified user id, not a client id.
- The published perpetuals program is upgradeable. Its upgrade authority was not read. An executable account is not an authorization to trade.
- `pushCloudBook` clamps risk settings on the server, drops secret-like fields, forces paper intents, and rejects a write when the stored revision does not match. The UI ceiling is not the only check.
- Preference audit ids use a random suffix. The saved preference JSON is the clamped timezone and close-confirmation flag, not a password or key.
- `readDeskHealth` returns database reachability, one Jupiter HTTP status, and a worker state that stays BLOCKED. It does not return credentials or change the trading mode.


## GHSA-44jh-23m7-hpcf

Lockfile and installed modules after `npm ci` on 2026-12-24: `better-auth@1.7.32`, `@better-auth/drizzle-adapter@1.7.32`, `@better-auth/kysely-adapter@1.7.32`. Direct range in `package.json` is `~1.7.16`.

`npm audit --omit=dev --json` exited 0. Vulnerability metadata: info 0, low 0, moderate 0, high 0, critical 0.

The previous audit said the fix was `better-auth@1.7.32`. That version is now installed. The advisory is not suppressed. CI still runs `npm audit --omit=dev --audit-level=critical` with no `continue-on-error`.

Compatibility that was executed, in `src/lib/auth/patched-auth.test.ts`:

- The existing `migrations/0001_auth.sql` schema accepted a 1.7.32 email sign-up. No new column and no `rateLimit` table were required.
- `get-session` returned the signed-up user.
- With `rateLimit.enabled` and no `secondaryStorage`, five bad sign-ins returned `401, 401, 401, 429, 429`. The public tables stayed `account`, `session`, `user`, `verification`.
- `auth.api.signInSocial` is a function. `signInWithOAuth2` is absent, which matches the client and popup change in `6a6ef87`.

The default in `better-auth@1.7.32` `dist/context/create-context.mjs` is still memory storage when `secondaryStorage` is unset. This app still does not set either. A live Grok broker OAuth round trip was not executed.
