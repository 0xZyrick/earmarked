# Earmark on Stellar

Send money that can only be spent on what you sent it for.

Money sent for a purpose (care, school) can only be used for that purpose.
The payer locks USDC in a plan, the provider confirms a step, the recipient approves it, and the provider is paid.

## Status
Contract unit tested. TypeScript package tested offline. Demo page builds.
Not yet deployed, and passkey payments are not yet tested on testnet.
Unaudited, testnet only.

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

The demo uses a self-issued test USDC, not Circle's, and a public testnet relayer for fees.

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
