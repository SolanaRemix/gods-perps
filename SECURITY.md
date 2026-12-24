# Security

Status: partial. Not a completed review.

- Live server functions that touch user rows use `authMiddleware` and `context.userId`.
- `refuseLiveTrade` ignores a client environment and never returns a signature.
- Instruction policy in the paper engine denies transfer, withdraw, owner change, and size increases.
- No RPC URL or signing secret is shipped to the browser by this change.
- Cross-tenant tests for the new tables are not yet written. Queries use the verified user id, not a client id.
- `npm audit --omit=dev --audit-level=critical` currently reports GHSA-44jh-23m7-hpcf in `@better-auth/drizzle-adapter` via `better-auth` 1.6.x. The fix npm offers is `better-auth@1.7.32`, outside the pinned range. It was not upgraded in this change. CI runs the audit and does not hide the finding; that job is allowed to fail until the platform range can move.
