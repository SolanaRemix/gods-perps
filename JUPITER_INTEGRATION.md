# Jupiter integration

Status: BLOCKED for execution. Read-only HTTP responses were observed. No trade was sent.

Checked 2026-12-24 from this workspace, with no API key and no signed transaction.

## HTTP API

- Docs page: https://perps-api.jup.ag/v2/docs
- Spec title on that page: Jupiter Perpetuals API Specification (0.0.1).
- The HTML does not contain the words "work in progress" or a rate-limit section.
- `serializedTxBase64` appears in the docs HTML. A serialized transaction is not an opened position.
- `PortfolioPnl` appears on the wallet PnL docs. Trade routes did not print an auth scheme.
- `GET /v2/openapi.json` returned 404. The error text points at https://perps-api.jup.ag/v1/docs, which is also marked 0.0.1.

Observed GET results, no request body:

| Request | Result |
| --- | --- |
| `GET /v2/market-stats` | 400 `Required at "mint"` |
| `GET /v2/market-stats?mint=So11111111111111111111111111111111111111112` | 200, field `price` present |
| `GET /v2/pool-info` | 400 `Required at "mint"` |
| `GET /v2/jlp-info` | 200, six custody rows named SOL, ETH, WBTC, USDC, USDT, JUPUSD |
| `GET /v2/positions` | 400 `Required at "walletAddress"` |

No `POST /positions/increase`, `/positions/decrease`, `/positions/close-all`, `/tpsl`, or `/transaction/execute` was called. Production support, authentication, and rate limits are not established. Cluster was not selected by a parameter on these reads, so these responses are not a chain reconciliation.

## Program account

Jupiter's program table at https://dev.jup.ag/get-started/overview lists Jupiter Perpetuals as `PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu`.

`getAccountInfo` on `https://api.mainnet-beta.solana.com` returned `executable: true`, owner `BPFLoaderUpgradeab1e11111111111111111111111`, space 36. That shows an upgradeable program account. It does not show the upgrade authority, the IDL, a position PDA, or a confirmed trade.

This repository still does not hardcode that address into a transaction builder.

`refuseLiveTrade` records a blocked job. It does not build, simulate, or submit a transaction.

Account model pages (Pool, Custody, Position, PositionRequest) remain documentation, not an adapter. Position-account docs describe nine slot combinations. User docs updated 2026-12-21 describe six. Neither count was read from a position account here.

## Still required before any execution

Not done, and not authorized by this change:

- Pin the current Anchor IDL and instruction discriminators in source, then check them against the executable program.
- Derive a position PDA and read that account. An HTTP price is not a position.
- Simulate an increase transaction. Do not submit it.
- Require an audited signer, an allowlist, and an owner-approved pilot before submission.
- Confirm the signature, then read the position account again. A submitted transaction is not a reconciled position.

No write route was called. No signer was created. MAINNET stays locked.
