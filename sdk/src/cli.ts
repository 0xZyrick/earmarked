#!/usr/bin/env node
import { Earmarked, EarmarkedError, TESTNET } from "./index.js";
import { checkProject, type Check } from "./check.js";

if (process.argv[2] !== "check") {
  console.log("Usage: npx earmarked check");
  process.exit(process.argv[2] ? 1 : 0);
}

const overrides = Object.fromEntries(
  Object.entries({
    contractId: process.env.EARMARKED_CONTRACT_ID,
    tokenId: process.env.EARMARKED_TOKEN_ID,
    source: process.env.EARMARKED_SOURCE,
  }).filter(([, v]) => v),
);

async function checkContract(): Promise<Check> {
  const name = `The contract answers on testnet (${overrides.contractId ?? TESTNET.contractId})`;
  try {
    await Earmarked.testnet(overrides).getLock(0n);
    return { ok: true, name };
  } catch (error) {
    const e = error as EarmarkedError;
    // "No such lock" is the right answer for lock 0, and shows this is an Earmarked contract.
    if (e.code === "NOT_FOUND") return { ok: true, name };
    return { ok: false, name, fix: `${e.message.split("\n")[0]} Testnet may be unreachable or reset.` };
  }
}

const checks = [...checkProject(process.cwd()), await checkContract()];
for (const c of checks) console.log(c.ok ? `✔ ${c.name}` : `✖ ${c.name}\n    ${c.fix}`);
process.exit(checks.every((c) => c.ok) ? 0 : 1);
