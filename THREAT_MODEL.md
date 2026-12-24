# Threat model

Assets: paper book, account session, future delegation. There is no treasury key in this app.

| Threat | Current control | Gap |
| --- | --- | --- |
| Client forces mainnet | Server resolves every request to PAPER | TEST/MAINNET still have no real path to lock further |
| Model signs a trade | No signing function exists | A later signer must stay behind the risk gate |
| Cross-user book read | `user_id = context.userId` | New tables need the same tests |
| Fake verified badge | UI copy and acceptance list stay unverified | Do not paint a green check without a signature |
| Stale or split prices | 1.5% Coinbase/Kraken band fails closed | Not an oracle check |
| Browser dies mid-trade | Paper only, so no chain position is open | A future worker must reconcile before re-entry |
