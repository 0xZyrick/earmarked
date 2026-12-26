# earmarked

Money that can only pay for what it was sent for. A TypeScript client for the Earmarked contract on **Stellar testnet**.
Unaudited. Do not use with real money.

A payer locks USDC in a plan of 1 to 10 steps. For each step, the provider confirms, the recipient approves, and the provider is paid.

## Install

    npm install earmarked smart-account-kit

## Set up
Testnet contract settings are built in. Wallets are passkeys, through `smart-account-kit` in the browser.

```ts
import { Earmarked, usdc, explain } from "earmarked";
import { SmartAccountKit, IndexedDBStorage } from "smart-account-kit";

const earmarked = Earmarked.testnet();
const kit = new SmartAccountKit({
  rpcUrl: earmarked.config.rpcUrl,
  networkPassphrase: earmarked.config.networkPassphrase,
  accountWasmHash: "c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1",
  webauthnVerifierAddress: "CC7EKIHQP3TN4CARQDND6CEOY2UXLWWC2X5GHTD5NLAT7BG5GPZIOM3F",
  relayerUrl: "/relayer", // your own server route, which pays the fees
  storage: new IndexedDBStorage(),
});
```

The relayer is a small server route holding an OpenZeppelin Channels testnet key.
See `demo/relayer.ts` in the repository.

## Lock money

```ts
const { contractId: payer } = await kit.createWallet("My app", "payer", { autoSubmit: true });

try {
  const tx = await earmarked.createPlan({
    payer,
    recipient, // wallet address (C...)
    deadline: new Date(Date.now() + 30 * 86_400_000),
    steps: [
      { provider: school, amount: usdc("50"), label: "Term fees" },
      { provider: bookshop, amount: usdc("10"), label: "Books" },
    ],
  });
  const result = await kit.signAndSubmit(tx);
  if (!result.success) throw explain(result.error.message);
  console.log("Plan", tx.result);
} catch (error) {
  console.log(explain(error).message);
}
```

The payer needs test USDC first. The shared test token can only be minted by its owner;
to mint your own, deploy with `scripts/deploy.sh` and pass `Earmarked.testnet({ contractId, tokenId, source })`.

## Reference

| Call | Signed by | Does |
|---|---|---|
| `createPlan(plan)` | payer | locks the total |
| `confirmStep(id, step)` | that step's provider | marks it delivered |
| `approveStep(id, step)` | recipient | pays the provider |
| `cancel(id)` | payer | returns unconfirmed steps |
| `refundExpired(id)` | any wallet | returns unpaid money after the deadline |
| `getPlan(id)` | nobody | reads a plan |

Helpers: `actionsFor(plan, wallet)`, `totals(plan)`, `usdc("12.50")`, `formatUsdc(units)`.

Every failure is an `EarmarkedError` with a `code` and a readable `message`.
