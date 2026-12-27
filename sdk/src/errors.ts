export type ErrorCode =
  | "NOT_FOUND" | "BAD_LOCK" | "BAD_AMOUNT" | "OVER_TARGET" | "TOO_MANY_CONTRIBUTORS"
  | "RELEASED" | "EXPIRED" | "NOT_EXPIRED" | "NOT_FUNDED" | "NO_SHARE" | "BELOW_MINIMUM"
  | "NOT_ENOUGH_FUNDS" | "NO_TRUSTLINE" | "NOT_DEPLOYED" | "UNKNOWN";

export class EarmarkedError extends Error {
  constructor(readonly code: ErrorCode, message: string) {
    super(message);
    this.name = "EarmarkedError";
  }
}

// 101-111 are the contract's own errors. 10 and 13 come from the token contract.
const known: Record<string, [ErrorCode, string]> = {
  "101": ["NOT_FOUND", "That lock does not exist."],
  "102": ["BAD_LOCK", "The lock was rejected. Check the label, wallets, target and deadline."],
  "103": ["BAD_AMOUNT", "The amount must be above zero."],
  "104": ["OVER_TARGET", "That is more than the lock still needs."],
  "105": ["TOO_MANY_CONTRIBUTORS", "This lock already has 20 contributors."],
  "106": ["RELEASED", "This lock has already been paid out."],
  "107": ["EXPIRED", "The deadline has passed."],
  "108": ["NOT_EXPIRED", "The deadline has not passed yet."],
  "109": ["NOT_FUNDED", "The lock has not reached its target."],
  "110": ["NO_SHARE", "That wallet has nothing in this lock."],
  "111": ["BELOW_MINIMUM", "A new contributor must give at least 1/20 of the target, or exactly what is left."],
  "10": ["NOT_ENOUGH_FUNDS", "This wallet does not have enough test USDC."],
  "13": ["NO_TRUSTLINE", "The receiving account cannot hold this token yet. It needs a trustline."],
};

/** Turns any error from a simulation, wallet or relayer into a readable one. */
export function explain(error: unknown): EarmarkedError {
  if (error instanceof EarmarkedError) return error;
  const text = error instanceof Error ? error.message : String(error);
  const found = known[/Error\(Contract, #(\d+)\)/.exec(text)?.[1] ?? ""];
  return found ? new EarmarkedError(...found) : new EarmarkedError("UNKNOWN", text);
}
