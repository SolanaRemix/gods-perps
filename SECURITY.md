# Security

Status: partial. Not a completed review.

- Live server functions that touch user rows use `authMiddleware` and `context.userId`.
- `refuseLiveTrade` ignores a client environment and never returns a signature.
- Instruction policy in the paper engine denies transfer, withdraw, owner change, and size increases.
- No RPC URL or signing secret is shipped to the browser by this change.
- Cross-tenant tests for the new tables are not written. Queries use the verified user id, not a client id.
- The published perpetuals program is upgradeable. Its upgrade authority was not read. An executable account is not an authorization to trade.

## GHSA-44jh-23m7-hpcf

Installed lockfile: `better-auth@1.6.35`, which depends on `@better-auth/drizzle-adapter@1.6.35` and `@better-auth/kysely-adapter@1.6.35`. Direct range in `package.json` is `~1.6.30`.

npm audit --omit=dev --audit-level=critical exited 1 on 2026-12-24. The text report lists `@better-auth/drizzle-adapter` 1.6.17–1.7.6, `@better-auth/kysely-adapter` >=1.6.17 <1.7.0, and `better-auth` 0.4.12-beta.7–1.7.15 because it depends on those adapters. The offered fix is `better-auth@1.7.32`, outside `~1.6.30`. The older GitHub sentence that stops the range at 1.7.7 is not used as the patch target.

The app database is a Postgres pool or a Kysely PGLite dialect (`src/lib/auth/server.ts`). `betterAuth({...})` does not set `rateLimit` or `secondaryStorage`. In `better-auth@1.6.35`, omitted storage resolves to `"memory"` (`dist/context/create-context.mjs`). The database storage branch in `dist/api/rate-limiter/index.mjs` is not selected. The PostgreSQL rate-limit race is therefore not on the configured path. Rate limiting itself is enabled when `isProduction` is true.

No upgrade was applied. `1.7.32` is outside the pinned 1.6 range, and this review did not regression-test sign-in, sessions, or the PGLite dialect against it. The advisory is not suppressed. `.github/workflows/ci.yml` runs `npm audit --omit=dev --audit-level=critical` without `continue-on-error`, so an unresolved critical finding fails the workflow.
