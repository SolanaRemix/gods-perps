# Jupiter integration

Status: BLOCKED.

Current official position, checked 2026-12-24:

- Developer docs: the Perps API is a work in progress. Account pages exist for Pool, Custody, Position, and PositionRequest. They are not a transaction API.
- Jupiter agent skill commit `b4832c934713009126c1c42d8d20f6e914e2c945`: "No REST endpoints yet. Interact on-chain via Anchor IDL." Community reference: `julianfssen/jupiter-perps-anchor-idl-parsing`.
- User docs updated 2026-12-21: SOL, ETH, and BTC JLP markets. USDC collateral for shorts and for beta markets. Long JLP collateral is the traded asset. Up to six positions, one per market and side. Minimum collateral $10. Maximum protocol leverage is far above this desk.

This repository does not hardcode a program id. A widely repeated id was not re-read from a current Jupiter page in this change, so it is not pinned.

`refuseLiveTrade` records a blocked job. It does not build, simulate, or submit a transaction. An API success is not used, because no execution API is called.
