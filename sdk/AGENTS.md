# Adding Earmarked to an app (guide for coding agents)

Earmarked is a shared, purpose-locked USDC payment on **Stellar testnet**. People put shares into a
lock; one chosen person (the releaser) sends the full amount to the payee. Unaudited. Never use real money.

## Rules you must follow

1. The relayer key (`CHANNELS_API_KEY`) stays on the server. Never give it a `VITE_`, `NEXT_PUBLIC_`
   or other public prefix, never send it to the browser, never commit it, never print it.
2. Users sign their own transactions with their passkey. Never hold, generate or ask for a user's
   secret key, and never sign for them.
3. Before `createLock` and before `release`, show the person the payee, amount and releaser and let
   them confirm. A release cannot be undone.
4. Amounts are `bigint` base units. Use `usdc("12.50")`; never multiply floating-point numbers.

## Install

    npm install earmarked smart-account-kit@^0.11.1 @openzeppelin/relayer-plugin-channels buffer

Node 22.18 or newer. After setting up, run `npx earmarked check` in the app folder and fix every ✖.

## 1. Browser polyfill (Vite)

Import this before anything else:

```ts
// polyfill.ts
import { Buffer } from "buffer";
(globalThis as any).Buffer ??= Buffer;
```

In `vite.config.ts` add `define: { global: "globalThis" }` and
`resolve: { dedupe: ["@stellar/stellar-sdk"] }`.

## 2. Passkey wallets

```ts
import { Earmarked, usdc, explain, actionsFor } from "earmarked";
import { SmartAccountKit, IndexedDBStorage } from "smart-account-kit";

export const earmarked = Earmarked.testnet();
export const kit = new SmartAccountKit({
  rpcUrl: earmarked.config.rpcUrl,
  networkPassphrase: earmarked.config.networkPassphrase,
  accountWasmHash: "c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1",
  webauthnVerifierAddress: "CC7EKIHQP3TN4CARQDND6CEOY2UXLWWC2X5GHTD5NLAT7BG5GPZIOM3F",
  relayerUrl: `${location.origin}/relayer`,
  storage: new IndexedDBStorage(),
});

// New user
const created = await kit.createWallet("My app", `user-${Date.now()}`, { autoSubmit: true });
if (created.submitResult && !created.submitResult.success) throw explain(created.submitResult.error.message);
const me = created.contractId; // wallet address, C...

// Returning user
const wallet = await kit.connectWallet({ fresh: true, prompt: true }); // null if there is none
```

Passkeys belong to one web domain. Moving the app to another domain means new wallets.

## 3. Relayer (server only)

It pays network fees. Get a testnet key at https://channels.openzeppelin.com/testnet/gen.
Vercel-style function, served at `/relayer`:

```js
import { ChannelsClient } from "@openzeppelin/relayer-plugin-channels";

export default async function handler(req, res) {
  const fail = (status, error) => res.status(status).json({ success: false, error });
  if (req.method !== "POST") return fail(405, "POST only");
  if (req.headers.origin !== `https://${req.headers.host}`) return fail(403, "Origin is not allowed");
  const apiKey = process.env.CHANNELS_API_KEY;
  if (!apiKey) return fail(500, "CHANNELS_API_KEY is not set");
  try {
    const { func, auth, xdr } = req.body;
    const client = new ChannelsClient({ baseUrl: "https://channels.openzeppelin.com/testnet", apiKey });
    const data = xdr ? await client.submitTransaction({ xdr }) : await client.submitSorobanTransaction({ func, auth });
    res.status(200).json({ success: true, data });
  } catch (error) {
    fail(400, error.message);
  }
}
```

For local development, serve the same logic from a dev-server middleware.

## 4. Sending a transaction

Every write returns a transaction for the connected wallet to sign:

```ts
async function send(tx) {
  const result = await kit.signAndSubmit(tx);
  if (!result.success) throw explain(result.error.message);
  return result.hash; // https://stellar.expert/explorer/testnet/tx/<hash>
}
```

Wrap calls in `try/catch` and show `explain(error).message`.

## 5. The flow

```ts
// Opener. Here the opener is also the person who will send the money.
const tx = await earmarked.createLock({
  opener: me,
  label: "School fees", // 1-64 bytes
  payee: schoolWallet,  // must differ from releaser
  releaser: me,
  target: usdc("400"),
  deadline: new Date(Date.now() + 30 * 86_400_000), // at most 90 days
  // first: usdc("400"),  // uncomment to fund it all yourself in one approval
});
await send(tx);
const lockId = tx.result; // only meaningful once send() has succeeded
const link = `${location.origin}/?lock=${lockId}`; // share with family

// Family member opens the link and signs in
const lock = await earmarked.getLock(lockId);
const actions = actionsFor(lock, me); // show only these buttons
await send(await earmarked.contribute(lockId, me, usdc("150")));

// Releaser, once the lock is full
await send(await earmarked.release(lockId));
```

To name someone else as releaser, they sign up first and give you their wallet address.

| Call | Signed by | Does |
|---|---|---|
| `createLock({...})` | opener | opens a lock, with an optional first share |
| `contribute(id, from, amount)` | `from` | adds to the lock |
| `withdraw(id, from)` | `from` | takes back the whole share, before release |
| `release(id)` | releaser | sends the full target to the payee |
| `refund(id, owner)` | any wallet | after the deadline, returns `owner`'s share |
| `getLock(id)` | nobody | reads the lock |

Rules the contract enforces:

- Never over the target. Release needs the full target, on or before the deadline, once.
- At most 20 contributors. A new one gives at least 1/20 of the target (rounded up). The exception:
  paying exactly what is left, if no other share is under the minimum. Use `minContribution`.
- A contributor may withdraw even after the lock is full, so re-read the lock before showing "ready".
- Refunds are not automatic. Each share needs its own `refund` call.

Helpers: `actionsFor`, `minContribution`, `raised`, `remaining`, `minShare`, `usdc`, `formatUsdc`.

## Errors

`EarmarkedError.code`: `NOT_FOUND`, `BAD_LOCK`, `BAD_AMOUNT`, `OVER_TARGET`, `TOO_MANY_CONTRIBUTORS`,
`RELEASED`, `EXPIRED`, `NOT_EXPIRED`, `NOT_FUNDED`, `NO_SHARE`, `BELOW_MINIMUM`,
`NOT_ENOUGH_FUNDS`, `NO_TRUSTLINE`, `NOT_DEPLOYED`, `UNKNOWN`.

## Test money

Contributors need test USDC, and only the token's owner can mint the shared one. To mint your own,
clone https://github.com/0xZyrick/earmarked, run `scripts/deploy.sh`, then `scripts/mint.sh <wallet> 500`,
and pass `Earmarked.testnet({ contractId, tokenId, source })`. For `npx earmarked check`, set
`EARMARKED_CONTRACT_ID`, `EARMARKED_TOKEN_ID` and `EARMARKED_SOURCE`.
A payee that is a normal `G...` account needs a USDC trustline; a passkey wallet does not.
