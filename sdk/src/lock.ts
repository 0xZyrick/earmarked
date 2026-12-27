import { EarmarkedError } from "./errors.js";

export const MAX_CONTRIBUTORS = 20;
export const MAX_LABEL_BYTES = 64;
export const MAX_DAYS = 90;

export interface Lock {
  label: string;
  payee: string;
  releaser: string;
  /** Token base units (7 decimals). */
  target: bigint;
  /** Unix seconds. */
  deadline: bigint;
  /** Wallet address to the amount it has in the lock. Kept after release as a record. */
  shares: Record<string, bigint>;
  released: boolean;
}

export interface NewLock {
  opener: string;
  label: string;
  payee: string;
  releaser: string;
  target: bigint;
  deadline: Date;
  /** The opener's own first contribution. Pass `target` to fund it all at once. */
  first?: bigint;
}

export type Action =
  | { type: "contribute"; min: bigint; max: bigint }
  | { type: "withdraw"; amount: bigint }
  | { type: "release" }
  | { type: "refund"; owner: string; amount: bigint };

/** "12.5" -> 125000000n */
export function usdc(value: string): bigint {
  const m = /^(\d+)(?:\.(\d{1,7}))?$/.exec(value);
  if (!m) throw new EarmarkedError("BAD_AMOUNT", `Invalid USDC amount: ${value}`);
  return BigInt(m[1] + (m[2] ?? "").padEnd(7, "0"));
}

/** 125000000n -> "12.5" */
export function formatUsdc(units: bigint): string {
  const whole = units / 10_000_000n;
  const rest = String(units % 10_000_000n).padStart(7, "0").replace(/0+$/, "");
  return rest ? `${whole}.${rest}` : `${whole}`;
}

export const raised = (lock: Lock): bigint => Object.values(lock.shares).reduce((a, b) => a + b, 0n);
export const remaining = (lock: Lock): bigint => lock.target - raised(lock);

/** 1/20 of the target, rounded up. */
export const minShare = (target: bigint): bigint => (target + 19n) / 20n;

const seconds = (d: Date) => BigInt(Math.floor(d.getTime() / 1000));

/** The smallest amount this wallet may add right now, or null if it can't add anything. */
export function minContribution(lock: Lock, wallet: string): bigint | null {
  const left = remaining(lock);
  if (lock.released || left <= 0n) return null;
  if (lock.shares[wallet] !== undefined) return 1n;
  const shares = Object.values(lock.shares);
  if (shares.length >= MAX_CONTRIBUTORS) return null;
  const min = minShare(lock.target);
  if (left >= min) return min;
  return shares.some((s) => s < min) ? null : left;
}

/** What this wallet can do right now. Use it to decide which buttons to show. */
export function actionsFor(lock: Lock, wallet: string, now = new Date()): Action[] {
  if (lock.released) return [];
  // After the deadline the only move left is returning shares, and anyone may do it.
  if (seconds(now) > lock.deadline)
    return Object.entries(lock.shares).map(([owner, amount]) => ({ type: "refund", owner, amount }));

  const actions: Action[] = [];
  const min = minContribution(lock, wallet);
  if (min !== null) actions.push({ type: "contribute", min, max: remaining(lock) });
  const mine = lock.shares[wallet];
  if (mine !== undefined) actions.push({ type: "withdraw", amount: mine });
  if (wallet === lock.releaser && remaining(lock) === 0n) actions.push({ type: "release" });
  return actions;
}

/** The contract's rules for a new lock, checked before any network call. */
export function checkLock(l: NewLock, now = new Date()): void {
  const bad = (message: string): never => {
    throw new EarmarkedError("BAD_LOCK", message);
  };
  const bytes = new TextEncoder().encode(l.label).length;
  if (bytes < 1 || bytes > MAX_LABEL_BYTES) bad(`The label must be 1 to ${MAX_LABEL_BYTES} bytes.`);
  if (l.payee === l.releaser) bad("The payee and the releaser must be different wallets.");
  if (l.target <= 0n) bad("The target must be above zero.");
  const left = seconds(l.deadline) - seconds(now);
  if (!(left > 0n && left <= BigInt(MAX_DAYS) * 86_400n))
    bad(`The deadline must be in the future, at most ${MAX_DAYS} days away.`);
  const first = l.first ?? 0n;
  if (first < 0n || first > l.target) bad("The first contribution must be between zero and the target.");
  if (first > 0n && first < minShare(l.target) && first !== l.target)
    bad(`The first contribution must be at least ${formatUsdc(minShare(l.target))} USDC.`);
}
