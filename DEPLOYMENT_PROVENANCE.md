# Deployment provenance

Status: BLOCKED

`GET /api/version` returns `{ commit, ref }` from `VERCEL_GIT_COMMIT_SHA` and `VERCEL_GIT_COMMIT_REF` when those values are a hex SHA or a simple ref. It does not return other environment variables.

The public site `https://gods-perps.grok.me/api/version` returned HTTP 404 on 2026-12-25. A later audit on the same date did not obtain Vercel project access. The 404 stands. That response is not commit `308ef54` and not the audit commit.

This workspace has no Vercel token and no `.vercel/project.json`. GitHub lists zero deployments for `SolanaRemix/gods-perps`. No second project was created. PR #2 was not merged.

Do not mark this VERIFIED until the existing Vercel project serves the exact commit on the public domain.
