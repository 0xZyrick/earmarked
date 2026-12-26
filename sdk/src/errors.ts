export type ErrorCode =
  | "NOT_FOUND" | "BAD_PLAN" | "WRONG_STATUS" | "EXPIRED" | "NOT_EXPIRED"
  | "NOTHING_TO_REFUND" | "NOT_ENOUGH_FUNDS" | "UNKNOWN";

export class EarmarkedError extends Error {
  constructor(readonly code: ErrorCode, message: string) {
    super(message);
    this.name = "EarmarkedError";
  }
}

// 1-6 are the contract's own errors. 10 comes from the token contract.
const known: Record<string, [ErrorCode, string]> = {
  "1": ["NOT_FOUND", "That plan or step does not exist."],
  "2": ["BAD_PLAN", "The plan was rejected. Check the amounts, deadline and wallets."],
  "3": ["WRONG_STATUS", "This step is not ready for that, or is already done."],
  "4": ["EXPIRED", "The deadline has passed."],
  "5": ["NOT_EXPIRED", "The deadline has not passed yet."],
  "6": ["NOTHING_TO_REFUND", "There is nothing left to return."],
  "10": ["NOT_ENOUGH_FUNDS", "This wallet does not have enough test USDC."],
};

/** Turns any error from a simulation, wallet or relayer into a readable one. */
export function explain(error: unknown): EarmarkedError {
  if (error instanceof EarmarkedError) return error;
  const text = error instanceof Error ? error.message : String(error);
  const found = known[/Error\(Contract, #(\d+)\)/.exec(text)?.[1] ?? ""];
  return found ? new EarmarkedError(...found) : new EarmarkedError("UNKNOWN", text);
}
