# earmarked

Shared, purpose-locked USDC payments on **Stellar testnet**. A TypeScript client for the Earmarked contract.
Unaudited. Do not use with real money.

Open a lock for a purpose, let people add their shares, and have one chosen person send the full amount
to the payee. Until then each person can take back their own share.

    npm install earmarked smart-account-kit
    npx earmarked check

**Full setup guide, for people and coding agents: [AGENTS.md](./AGENTS.md).**
You can tell your coding assistant: "Read node_modules/earmarked/AGENTS.md and add Earmarked to my app."

Version 0.2 uses a new contract. It is not compatible with 0.1.
