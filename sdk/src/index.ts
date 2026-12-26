import { Address, contract, nativeToScVal, rpc, scValToNative, xdr } from "@stellar/stellar-sdk";
import { EarmarkedError, explain } from "./errors.js";
import type { Plan, StepInput } from "./plan.js";

export * from "./errors.js";
export * from "./plan.js";

export interface Config {
  contractId: string;
  tokenId: string;
  rpcUrl: string;
  networkPassphrase: string;
  /** Any funded G-address. Used only to build and simulate transactions. */
  source: string;
}

/** The shared testnet deployment. Testnet resets wipe it; override any field to use your own. */
export const TESTNET: Readonly<Config> = {
  contractId: "CCV2P35BURDLVDWPTFIONUACOSJHIQUXYFJXLFNU73QBRVGM4FU52KU4",
  tokenId: "CDQXLAP3WLIVOVH5AUTEPILNERHNNDJIE3RGE7YJGK6U4DOZAQZ3DZDO",
  rpcUrl: "https://soroban-testnet.stellar.org",
  networkPassphrase: "Test SDF Network ; September 2015",
  source: "GBH2LO7AFMCEDSXBHNQXHGB7WM7D5IUAKTTQ2E4A65PPQKME6SS3N5K7",
};

const address = (a: string): xdr.ScVal => new Address(a).toScVal();
const u64 = (n: bigint): xdr.ScVal => nativeToScVal(n, { type: "u64" });
const u32 = (n: number): xdr.ScVal => nativeToScVal(n, { type: "u32" });

export function encodeSteps(steps: StepInput[]): xdr.ScVal {
  return xdr.ScVal.scvVec(
    steps.map((s) =>
      nativeToScVal(
        { amount: s.amount, label: s.label, provider: new Address(s.provider) },
        { type: { amount: ["symbol", "i128"], label: ["symbol", "string"], provider: ["symbol", null] } },
      ),
    ),
  );
}

export interface NewPlan {
  payer: string;
  recipient: string;
  steps: StepInput[];
  deadline: Date;
}

/** The contract's rules, checked before any network call so the message can be specific. */
export function checkPlan(p: NewPlan, now = new Date()): void {
  const bad = (message: string): never => {
    throw new EarmarkedError("BAD_PLAN", message);
  };
  if (p.steps.length < 1 || p.steps.length > 10) bad("A plan needs 1 to 10 steps.");
  const left = p.deadline.getTime() - now.getTime();
  if (!(left > 0 && left <= 90 * 86_400_000)) bad("The deadline must be in the future, at most 90 days away.");
  for (const s of p.steps) {
    if (s.amount <= 0n) bad(`"${s.label}" needs an amount above zero.`);
    if (s.provider === p.payer || s.provider === p.recipient)
      bad(`The provider of "${s.label}" must be a different wallet from the payer and recipient.`);
  }
}

/**
 * Methods that change something return a simulated transaction for the user's wallet to sign,
 * e.g. `kit.signAndSubmit(tx)` from smart-account-kit. All failures are `EarmarkedError`.
 */
export class Earmarked {
  constructor(readonly config: Config) {}

  static testnet(overrides: Partial<Config> = {}): Earmarked {
    return new Earmarked({ ...TESTNET, ...overrides });
  }

  private async build<T>(method: string, args: xdr.ScVal[], parse: (v: xdr.ScVal) => T = () => undefined as T) {
    const { contractId, rpcUrl, networkPassphrase, source } = this.config;
    try {
      const tx = await contract.AssembledTransaction.build<T>({
        contractId, rpcUrl, networkPassphrase, publicKey: source, method, args, parseResultXdr: parse,
      });
      if (tx.simulation && rpc.Api.isSimulationError(tx.simulation)) throw new Error(tx.simulation.error);
      return tx;
    } catch (error) {
      throw explain(error);
    }
  }

  /** Signed by the payer. Locks the total of all steps. `tx.result` is the new plan number. */
  async createPlan(p: NewPlan) {
    checkPlan(p);
    const deadline = BigInt(Math.floor(p.deadline.getTime() / 1000));
    return this.build<bigint>(
      "create_plan",
      [address(p.payer), address(p.recipient), encodeSteps(p.steps), u64(deadline)],
      (v) => scValToNative(v) as bigint,
    );
  }

  /** Signed by the step's provider. */
  confirmStep(planId: bigint, step: number) {
    return this.build<void>("confirm_step", [u64(planId), u32(step)]);
  }

  /** Signed by the recipient. Pays the provider. */
  approveStep(planId: bigint, step: number) {
    return this.build<void>("approve_step", [u64(planId), u32(step)]);
  }

  /** Signed by the payer. Returns unconfirmed steps. */
  cancel(planId: bigint) {
    return this.build<bigint>("cancel", [u64(planId)], (v) => scValToNative(v) as bigint);
  }

  /** Only after the deadline. Money can only go to the payer. */
  refundExpired(planId: bigint) {
    return this.build<bigint>("refund_expired", [u64(planId)], (v) => scValToNative(v) as bigint);
  }

  async getPlan(planId: bigint): Promise<Plan> {
    const tx = await this.build<Plan>("get_plan", [u64(planId)], (v) => {
      const plan = scValToNative(v);
      // Soroban encodes unit enum variants as a one-item list.
      for (const step of plan.steps) step.status = step.status[0];
      return plan as Plan;
    });
    return tx.result;
  }
}
