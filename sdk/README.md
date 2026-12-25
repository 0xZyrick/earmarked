# Earmark (TypeScript)

    npm install && npm test

```ts
import { Earmark, usdc } from "earmark";

const pay = new Earmark({ contractId, rpcUrl, networkPassphrase, source });

const tx = await pay.createPlan({
  payer, recipient,
  deadline: new Date(Date.now() + 30 * 86_400_000),
  steps: [{ provider, amount: usdc("20"), label: "Antenatal visit" }],
});
await kit.signAndSubmit(tx); // payer's passkey, via smart-account-kit
```

Then the provider signs `confirmStep(id, 0)` and the recipient signs `approveStep(id, 0)`.
Also: `cancel`, `refundExpired`, `getPlan`.

Not yet run against a live network, and passkey signing is not yet tested.
