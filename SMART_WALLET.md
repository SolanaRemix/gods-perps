# Smart wallet

Status: BLOCKED.

The owner can connect a wallet for display. The app does not ask it to sign a perp instruction. The paper session is a local timer, not a Solana session key.

A production signer needs an audited smart-wallet or session-key program that can restrict Jupiter instructions, plus server-side KMS or HSM. A generic session key is not assumed to block transfers. This repo does not add a custom wallet program and does not store a seed.
