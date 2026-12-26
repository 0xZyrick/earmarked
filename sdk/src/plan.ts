export type Status = "Pending" | "Confirmed" | "Paid" | "Refunded";

export interface StepInput {
  provider: string;
  /** Token base units (7 decimals). Use `usdc("12.50")`. */
  amount: bigint;
  label: string;
}

export interface Plan {
  payer: string;
  recipient: string;
  /** Unix seconds. */
  deadline: bigint;
  steps: (StepInput & { status: Status })[];
}

export type Action =
  | { type: "confirm"; step: number }
  | { type: "approve"; step: number }
  | { type: "cancel" }
  | { type: "refund" };

/** "12.5" -> 125000000n */
export function usdc(value: string): bigint {
  const m = /^(\d+)(?:\.(\d{1,7}))?$/.exec(value);
  if (!m) throw new Error(`Invalid USDC amount: ${value}`);
  return BigInt(m[1] + (m[2] ?? "").padEnd(7, "0"));
}

/** 125000000n -> "12.5" */
export function formatUsdc(units: bigint): string {
  const whole = units / 10_000_000n;
  const rest = String(units % 10_000_000n).padStart(7, "0").replace(/0+$/, "");
  return rest ? `${whole}.${rest}` : `${whole}`;
}

export function totals(plan: Plan) {
  const sum = (...s: Status[]) =>
    plan.steps.filter((x) => s.includes(x.status)).reduce((a, x) => a + x.amount, 0n);
  return {
    total: sum("Pending", "Confirmed", "Paid", "Refunded"),
    locked: sum("Pending", "Confirmed"),
    paid: sum("Paid"),
    refunded: sum("Refunded"),
  };
}

/** What this wallet can do right now. Use it to decide which buttons to show. */
export function actionsFor(plan: Plan, wallet: string, now = new Date()): Action[] {
  const open = plan.steps.some((s) => s.status === "Pending" || s.status === "Confirmed");
  // After the deadline the only move left is returning the money, and anyone may do it.
  if (BigInt(Math.floor(now.getTime() / 1000)) > plan.deadline) return open ? [{ type: "refund" }] : [];

  const actions: Action[] = [];
  plan.steps.forEach((s, step) => {
    if (s.status === "Pending" && s.provider === wallet) actions.push({ type: "confirm", step });
    if (s.status === "Confirmed" && plan.recipient === wallet) actions.push({ type: "approve", step });
  });
  if (plan.payer === wallet && plan.steps.some((s) => s.status === "Pending")) actions.push({ type: "cancel" });
  return actions;
}
