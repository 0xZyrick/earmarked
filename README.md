# Earmarked on Stellar

Send money that can only go where you meant it to.

A payer locks USDC for a purpose, such as school fees, naming who gets paid and who releases it. Family can add to the same lock.
When it reaches the target, the releaser sends it to the payee. Until then each person can take back their own share.

- Demo: https://education.earmarked.wippo.online/
- Website and docs: https://earmarked.wippo.online/
- SDK: https://www.npmjs.com/package/earmarked (setup guide: [sdk/AGENTS.md](sdk/AGENTS.md))

Stellar testnet only. Unaudited. No real money.

## Proof on testnet
- [Contract CCQ5…M3RP](https://stellar.expert/explorer/testnet/contract/CCQ5FSTZCNROZX4CDTASFHXKCM6CW2QMKF5I2PD4BO22LKO3T6A3M3RP)

### One payer
- [Lock created with first contribution](https://stellar.expert/explorer/testnet/tx/b32f06d8e8a1e898ac016dd7e7f4066973cb6d5a04461a0ba3bae9b137ee565b)
- [Release to payee](https://stellar.expert/explorer/testnet/tx/d0bf8adf4af891023b89cb78d8c3b6b1cee02321fde8579ae5b5d504ac8ef2d7)

### Group
- [Lock created](https://stellar.expert/explorer/testnet/tx/0a7e34d254f5edef4b040bbdd2f357e1f59ee66b7445f23d02343f37b1c550ab)
- [Contribution 1: 100 USDC](https://stellar.expert/explorer/testnet/tx/f631e0618ee1ed497e05fb0a0de2c9f9048ba303540114f038e7b1c2497f9fa5)
- [Contribution 2: 200 USDC](https://stellar.expert/explorer/testnet/tx/8eb0e997c84c7c4f9cf7f202bb0c3524209bcd52678c8e1929a5752ef8711dac)
- [Withdrawal: 100 USDC](https://stellar.expert/explorer/testnet/tx/5241deb68559b2cb2c7d596abd5c712d008a9b9fa849d2424c8f7b977bcb1f84)
- [Contribution 3: 200 USDC](https://stellar.expert/explorer/testnet/tx/06447907015c4614fdd8fff6c0e4be422fda357eed682078e5ec23e3ac382abe)
- [Release to payee: 400 USDC](https://stellar.expert/explorer/testnet/tx/e1ca9c1601934313b00fd328a8f7038fe2664651279182eba711cb1f40666cc3)

## Rules
- `create_lock`, `contribute`, `withdraw`, `release`, `refund`, `get_lock`
- Release needs the full target, on or before the deadline (up to 90 days), once.
- Up to 20 contributors. A new one gives at least 1/20 of the target, unless paying exactly what is left.
- After the deadline each share can be returned to its owner. Nothing moves by itself.
- The contract does not check that anything was delivered.

## Run it
    cargo test
    bash scripts/setup.sh                       # once
    bash scripts/deploy.sh                      # optional: your own testnet deployment
    cd sdk && npm install && npm test && npm run build
    cd ../demo && npm install && npm run dev

The demo needs `CHANNELS_API_KEY` and `FAUCET_SECRET` in `demo/.env.local`. It uses a self-issued test USDC, not Circle's.

## Old and new
Old (pre-hackathon): [CarePass](https://github.com/0xZyrick/carepass).
New (hackathon): everything in this repo.
