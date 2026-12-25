# Smart wallet

Status: BLOCKED. No signer is configured. No key was generated or imported in this review.

## Squads Smart Account

Evaluated from the public repository README at https://github.com/Squads-Protocol/smart-account-program (read 2026-12-24). Not integrated.

The README states the program was audited by OtterSec, Offside Labs, and Certora, and formally verified by Certora. Cited scope in that README:

- Core smart account v0.1: Certora and OtterSec, January 2025.
- Policies: OtterSec follow-ups through December 2025, Offside Labs February 2026, Certora June 2026 marked "coming soon" in the README.

Those reports were not re-read as PDFs here. Squads v4 multisig audits are a different product and do not cover this app.

README policy controls that match this product's requirements:

- Allowed programs by program id.
- Allowed instructions by discriminator.
- Required accounts.
- Account-data checks for balances, flags, pubkeys, and numeric thresholds.

Not established from that page: a Jupiter Perps policy, a leverage cap, a collateral mint allowlist, a spending limit wired to this app, session expiry behavior under Jupiter instructions, or revocation tested against a GODS wallet.

A generic Solana session key is not treated as a transfer block. This repo does not add a custom wallet program and does not store a seed. The paper session remains a browser timer.
