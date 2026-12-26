# Earmarked on Stellar

Send money that can only be spent on what you sent it for.

Money sent for a purpose (care, school) can only be used for that purpose.
The payer locks USDC in a plan, the provider confirms a step, the recipient approves it, and the provider is paid.

## Status
Deployed to Stellar testnet. A full payment (lock, confirm, approve) has run with three passkey wallets.
Unaudited, testnet only.

## Proof on testnet
- Contract: [CCV2P35B…52KU4](https://lab.stellar.org/r/testnet/contract/CCV2P35BURDLVDWPTFIONUACOSJHIQUXYFJXLFNU73QBRVGM4FU52KU4)
- [Money locked](https://stellar.expert/explorer/testnet/tx/40c46d23927916a8c59a71fbcfb3c2316af1b593ed09999ebafbfb675e09a13c)
- [Provider confirms](https://stellar.expert/explorer/testnet/tx/5b54f57c07a497f5f34cd6e4130d8a154e68d8a47f86c32205c1a33013920fbe)
- [Recipient approves, provider paid](https://stellar.expert/explorer/testnet/tx/50b1081f02a4b140950aa9595d3c3c7abbb8a66565eff71bfdbd4202018c5b69)

## Test
    cargo test --lib
    cd sdk && npm install && npm test

## GitHub Codespaces
    bash scripts/setup.sh          # once
    bash scripts/deploy.sh
    cd demo && npm run dev         # open port 5173 in a real browser tab

## Run the demo (Node 22.12+)
Needs Rust and the Stellar CLI.

    rustup target add wasm32v1-none
    ./scripts/deploy.sh            # deploys to testnet, writes demo/.env
    cd sdk && npm install && npm run build
    cd ../demo && npm install && npm run dev

In the page: create three wallets (payer, recipient, provider) and note each address.
Give the payer test USDC with `./scripts/mint.sh <payer C address>`.
Sign in as payer and lock money, as provider and confirm, then as recipient and approve.

The demo uses a self-issued test USDC, not Circle's, and its own fee relayer (demo/relayer.ts), which needs CHANNELS_API_KEY in demo/.env.local.

## Rules
- `create_plan` (payer): locks the total; up to 10 steps, deadline up to 90 days
- `confirm_step` (provider), then `approve_step` (recipient): pays the provider
- `cancel` (payer): refunds unconfirmed steps only
- `refund_expired` (anyone, after the deadline): refunds all unpaid steps to the payer.
  Contracts cannot run by themselves, so an app or person must call this.

## Old and new
Old (pre-hackathon): [CarePass](https://github.com/0xZyrick/carepass), whose pass vault already has
step escrow needing provider and patient signatures.
New (hackathon): everything in this repo. A standalone contract, separate confirm and approve
transactions, a deadline refund, and no CarePass-specific registry.

## Prior art
Milestone escrow (Trustless Work) and passkey escrow approval (latch-trustless-work-proof) already exist on Stellar.
