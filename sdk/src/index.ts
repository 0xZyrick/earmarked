import { Address, contract, nativeToScVal, rpc, scValToNative, xdr } from "@stellar/stellar-sdk";
import { EarmarkedError, explain } from "./errors.js";
import { checkLock, type Lock, type NewLock } from "./lock.js";
import { TESTNET_DEPLOYMENT } from "./network.js";

export * from "./errors.js";
export * from "./lock.js";

export interface Config {
  contractId: string;
  tokenId: string;
  rpcUrl: string;
  networkPassphrase: string;
  /** Any funded G-address. Used only to build and simulate transactions. */
  source: string;
}

/** The shared testnet deployment. Override any field to use your own. */
export const TESTNET: Readonly<Config> = {
  ...TESTNET_DEPLOYMENT,
  rpcUrl: "https://soroban-testnet.stellar.org",
  networkPassphrase: "Test SDF Network ; September 2015",
};

const address = (a: string): xdr.ScVal => new Address(a).toScVal();
const u64 = (n: bigint): xdr.ScVal => nativeToScVal(n, { type: "u64" });
const i128 = (n: bigint): xdr.ScVal => nativeToScVal(n, { type: "i128" });
const amountOf = (v: xdr.ScVal) => scValToNative(v) as bigint;

/** The arguments of `create_lock`, in the contract's order. */
export function encodeNewLock(l: NewLock): xdr.ScVal[] {
  return [
    address(l.opener),
    nativeToScVal(l.label, { type: "string" }),
    address(l.payee),
    address(l.releaser),
    i128(l.target),
    u64(BigInt(Math.floor(l.deadline.getTime() / 1000))),
    i128(l.first ?? 0n),
  ];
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
    if (!contractId || !source)
      throw new EarmarkedError("NOT_DEPLOYED", "No contract is configured. Pass contractId, tokenId and source.");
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

  /** Signed by the opener. `tx.result` is the new lock number. */
  async createLock(lock: NewLock) {
    checkLock(lock);
    return this.build<bigint>("create_lock", encodeNewLock(lock), amountOf);
  }

  /** Signed by the contributor. */
  contribute(lockId: bigint, from: string, amount: bigint) {
    return this.build<void>("contribute", [u64(lockId), address(from), i128(amount)]);
  }

  /** Signed by the contributor. Returns their whole share. `tx.result` is the amount. */
  withdraw(lockId: bigint, from: string) {
    return this.build<bigint>("withdraw", [u64(lockId), address(from)], amountOf);
  }

  /** Signed by the releaser. Pays the full target to the payee. */
  release(lockId: bigint) {
    return this.build<void>("release", [u64(lockId)]);
  }

  /** Only after the deadline. Any wallet may send it; the money only goes to `owner`. */
  refund(lockId: bigint, owner: string) {
    return this.build<bigint>("refund", [u64(lockId), address(owner)], amountOf);
  }

  async getLock(lockId: bigint): Promise<Lock> {
    const tx = await this.build<Lock>("get_lock", [u64(lockId)], (v) => scValToNative(v) as Lock);
    return tx.result;
  }
}
