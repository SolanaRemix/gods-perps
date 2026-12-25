# API

Server functions in `src/lib/gods/api.ts`:

| Function | Auth | Behavior |
| --- | --- | --- |
| `loadMarkets` | Public read | Coinbase candles, Kraken comparison, OKX funding proxy. Not a Jupiter oracle. |
| `interpretDesk` | User | Short comment. Cannot trade. |
| `pushCloudBook` / `pullCloudBook` | User | Paper book JSON, scoped by `context.userId`. |
| `refuseLiveTrade` | User | Writes a BLOCKED job, risk row, and audit row. Builds no transaction. |

`resolveEnvironment` drops any client environment other than PAPER.

The app does not call `https://perps-api.jup.ag`. Manual read observations are in JUPITER_INTEGRATION.md. Those observations are not wired into an order path.
