import { test } from "node:test";
import assert from "node:assert/strict";
import { Keypair, scValToNative } from "@stellar/stellar-sdk";
import { usdc, encodeSteps } from "./dist/index.js";

test("usdc converts to 7 decimals", () => {
  assert.equal(usdc("12.5"), 125000000n);
  assert.throws(() => usdc("1.00000001"));
  assert.throws(() => usdc("-1"));
});

test("steps encode with the contract's field names, sorted", () => {
  const provider = Keypair.random().publicKey();
  const v = encodeSteps([{ provider, amount: usdc("3"), label: "visit" }]);
  const [step] = scValToNative(v);
  assert.deepEqual(Object.keys(step), ["amount", "label", "provider"]);
  assert.deepEqual(step, { amount: 30000000n, label: "visit", provider });
});
