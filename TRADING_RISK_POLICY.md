# Trading risk policy

Balanced is an engineering ceiling, not a promise of profit or safety.

- Risk per trade at most 0.5% of paper equity.
- Daily realized loss stop 2%.
- Drawdown stop 6%.
- Leverage at most 3×.
- One open paper position by default, two only inside the hard cap.
- No martingale, no averaging down, no automatic size increase.
- Fees, slippage, and the funding proxy are included in the paper model. Jupiter borrow interest is not.
- Stale feeds and venue disagreement block entries.
- Emergency flatten is paper-only. It cannot prevent a liquidation on a position this app does not hold.
