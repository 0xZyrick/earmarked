import { Address, contract, nativeToScVal, scValToNative, xdr } from "@stellar/stellar-sdk";

export interface Config {
  contractId: string;
  rpcUrl: string;
  networkPassphrase: string;
  /** Funded G-address used to build and simulate transactions. */
  source: string;
}

export interface StepInput {
  provider: string;
  /** Token base units. USDC has 7 decimals: see `usdc()`. */
  amount: bigint;
  label: string;
}

export type Status = "Pending" | "Confirmed" | "Paid" | "Refunded";

export interface Plan {
  payer: string;
  recipient: string;
  deadline: bigint;
  steps: (StepInput & { status: Status })[];
}

/** "12.5" -> 125000000n */
export function usdc(value: string): bigint {
  const m = /^(\d+)(?:\.(\d{1,7}))?$/.exec(value);
  if (!m) throw new Error(`Invalid USDC amount: ${value}`);
  return BigInt(m[1] + (m[2] ?? "").padEnd(7, "0"));
}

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

/**
 * Every method returns an unsigned, simulated transaction.
 * The app signs it with the user's own wallet, e.g. `kit.signAndSubmit(tx)` from smart-account-kit.
 */
export class Earmark {
  constructor(private readonly config: Config) {}

  private build<T>(method: string, args: xdr.ScVal[], parse: (v: xdr.ScVal) => T = () => undefined as T) {
    const { contractId, rpcUrl, networkPassphrase, source } = this.config;
    return contract.AssembledTransaction.build<T>({
      contractId,
      rpcUrl,
      networkPassphrase,
      publicKey: source,
      method,
      args,
      parseResultXdr: parse,
    });
  }

  /** Signed by the payer. `deadline` must be within 90 days. */
  createPlan(p: { payer: string; recipient: string; steps: StepInput[]; deadline: Date }) {
    const deadline = BigInt(Math.floor(p.deadline.getTime() / 1000));
    return this.build<bigint>(
      "create_plan",
      [address(p.payer), address(p.recipient), encodeSteps(p.steps), u64(deadline)],
      (v) => scValToNative(v) as bigint,
    );
  }

  /** Signed by the step's provider. */
  confirmStep(planId: bigint, index: number) {
    return this.build<void>("confirm_step", [u64(planId), u32(index)]);
  }

  /** Signed by the recipient. Pays the provider. */
  approveStep(planId: bigint, index: number) {
    return this.build<void>("approve_step", [u64(planId), u32(index)]);
  }

  /** Signed by the payer. */
  cancel(planId: bigint) {
    return this.build<bigint>("cancel", [u64(planId)], (v) => scValToNative(v) as bigint);
  }

  /** No user signature needed. Only works after the deadline. */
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
