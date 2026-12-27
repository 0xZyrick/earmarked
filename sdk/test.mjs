import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Keypair, scValToNative } from "@stellar/stellar-sdk";
import {
  usdc, formatUsdc, raised, remaining, minShare, minContribution, actionsFor,
  checkLock, encodeNewLock, explain, Earmarked,
} from "./dist/index.js";
import { checkProject } from "./dist/check.js";

const [beatrice, school, aunt, uncle, you] = [0, 1, 2, 3, 4].map(() => Keypair.random().publicKey());
const lock = (shares, extra) => ({
  label: "School fees", payee: school, releaser: beatrice, target: usdc("400"),
  deadline: 2_000_000_000n, released: false, shares, ...extra,
});
const before = new Date(1_900_000_000_000);
const after = new Date(2_100_000_000_000);

test("amounts and totals", () => {
  assert.equal(usdc("12.5"), 125000000n);
  assert.throws(() => usdc("-1"), { code: "BAD_AMOUNT" });
  assert.equal(formatUsdc(usdc("0.0000001")), "0.0000001");
  const l = lock({ [aunt]: usdc("150"), [uncle]: usdc("100") });
  assert.equal(raised(l), usdc("250"));
  assert.equal(remaining(l), usdc("150"));
});

test("minimum contribution matches the contract", () => {
  assert.equal(minShare(usdc("400")), usdc("20"));
  assert.equal(minShare(401n), 21n);
  assert.equal(minContribution(lock({}), aunt), usdc("20"));
  assert.equal(minContribution(lock({ [aunt]: usdc("150") }), aunt), 1n);
  assert.equal(minContribution(lock({ [aunt]: usdc("395") }), uncle), usdc("5"));
  assert.equal(minContribution(lock({ [aunt]: usdc("394"), [you]: usdc("1") }), uncle), null);
  assert.equal(minContribution(lock({ [aunt]: usdc("400") }), uncle), null);
});

test("actionsFor follows the story", () => {
  const full = lock({ [aunt]: usdc("150"), [uncle]: usdc("100"), [you]: usdc("150") });
  assert.deepEqual(actionsFor(full, beatrice, before), [{ type: "release" }]);
  assert.deepEqual(actionsFor(full, aunt, before), [{ type: "withdraw", amount: usdc("150") }]);
  assert.equal(actionsFor(full, school, before).length, 0);
  assert.deepEqual(actionsFor(full, school, after).map((a) => a.type), ["refund", "refund", "refund"]);
  assert.deepEqual(actionsFor({ ...full, released: true }, beatrice, before), []);
});

test("new locks are encoded in the contract's order and checked first", () => {
  const good = {
    opener: beatrice, label: "School fees", payee: school, releaser: beatrice,
    target: usdc("400"), deadline: new Date(Date.now() + 86_400_000),
  };
  checkLock(good);
  const args = encodeNewLock(good).map(scValToNative);
  assert.deepEqual(args.slice(0, 5), [beatrice, "School fees", school, beatrice, usdc("400")]);
  assert.equal(args[6], 0n);
  for (const bad of [{ payee: beatrice }, { label: "" }, { first: usdc("19") }, { first: usdc("401") }])
    assert.throws(() => checkLock({ ...good, ...bad }), { code: "BAD_LOCK" });
});

test("errors are readable and contract errors don't collide with token errors", () => {
  assert.equal(explain("HostError: Error(Contract, #10)").code, "NOT_ENOUGH_FUNDS");
  assert.equal(explain("HostError: Error(Contract, #110)").code, "NO_SHARE");
  assert.equal(explain("HostError: Error(Contract, #111)").code, "BELOW_MINIMUM");
  assert.equal(explain(new Error("boom")).code, "UNKNOWN");
});

test("an empty configuration says so", async () => {
  await assert.rejects(Earmarked.testnet({ contractId: "" }).getLock(1n), { code: "NOT_DEPLOYED" });
});

test("check finds setup problems and leaked keys", () => {
  const dir = mkdtempSync(join(tmpdir(), "em-"));
  const failed = () => checkProject(dir, {}).filter((c) => !c.ok).length;
  writeFileSync(join(dir, "package.json"), "{}");
  assert.equal(failed(), 3);
  writeFileSync(join(dir, "package.json"), '{"dependencies":{"earmarked":"1","smart-account-kit":"1"}}');
  writeFileSync(join(dir, ".env"), "VITE_CHANNELS_API_KEY=secret\n");
  assert.equal(failed(), 3);
  writeFileSync(join(dir, ".env"), "CHANNELS_API_KEY=secret\n");
  writeFileSync(join(dir, ".gitignore"), ".env*\n");
  assert.equal(failed(), 0);
  assert.ok(!JSON.stringify(checkProject(dir, {})).includes("secret"));
});
