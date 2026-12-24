# Release checklist

Stable tag `v1.0.0` is not authorized.

| Gate | Status |
| --- | --- |
| Repository audit | IMPLEMENTED in PRODUCTION_GAP_AUDIT.md. Not an external security review. |
| Critical findings closed | BLOCKED. GAP-01 through GAP-04. |
| Wallet permissions on chain | BLOCKED. |
| Jupiter instructions | BLOCKED. |
| Test environment | BLOCKED. |
| Paper behavior | TESTED. |
| Chain reconciliation | BLOCKED. |
| Cloud recovery | BLOCKED. Lease helper only. |
| Owner mainnet approval | BLOCKED. Not requested. |
| Small-capital pilot | BLOCKED. |
| CI workflow | IMPLEMENTED at `.github/workflows/ci.yml`. It has not run on GitHub yet. |

Do not tag `v1.0.0` while any critical gate is BLOCKED.
