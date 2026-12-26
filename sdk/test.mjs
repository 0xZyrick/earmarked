import { test } from "node:test";
import assert from "node:assert/strict";
import { Keypair, scValToNative } from "@stellar/stellar-sdk";
import { usdc, encodeSteps, formatUsdc, totals, actionsFor, explain, checkPlan } from "./dist/index.js";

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

const [payer, recipient, school, books] = [0, 1, 2, 3].map(() => Keypair.random().publicKey());
const plan = {
  payer, recipient, deadline: 2_000_000_000n,
  steps: [
    { provider: school, amount: usdc("50"), label: "Fees", status: "Paid" },
    { provider: books, amount: usdc("10"), label: "Books", status: "Confirmed" },
    { provider: school, amount: usdc("5"), label: "Exam", status: "Pending" },
  ],
};
const before = new Date(1_900_000_000_000);

test("totals and amounts", () => {
  assert.equal(formatUsdc(totals(plan).locked), "15");
  assert.equal(formatUsdc(totals(plan).paid), "50");
  assert.equal(formatUsdc(usdc("0.0000001")), "0.0000001");
});

test("actionsFor shows each wallet only its own moves", () => {
  assert.deepEqual(actionsFor(plan, school, before), [{ type: "confirm", step: 2 }]);
  assert.deepEqual(actionsFor(plan, recipient, before), [{ type: "approve", step: 1 }]);
  assert.deepEqual(actionsFor(plan, payer, before), [{ type: "cancel" }]);
  assert.deepEqual(actionsFor(plan, books, before), []);
  assert.deepEqual(actionsFor(plan, books, new Date(2_100_000_000_000)), [{ type: "refund" }]);
});

test("errors are readable", () => {
  assert.equal(explain('HostError: Error(Contract, #10)').code, "NOT_ENOUGH_FUNDS");
  assert.equal(explain(new Error("boom")).code, "UNKNOWN");
  assert.throws(
    () => checkPlan({ payer, recipient, deadline: new Date(Date.now() + 1000), steps: [{ provider: payer, amount: 1n, label: "x" }] }),
    { code: "BAD_PLAN" },
  );
});
