// Server only: mints test USDC with the token owner's key. The key never reaches the browser.
import { Address, Keypair, contract, nativeToScVal, scValToNative } from "@stellar/stellar-sdk";

export async function faucet(secret, tokenId, wallet) {
  if (!secret) throw new Error("FAUCET_SECRET is missing from demo/.env.local");
  const key = Keypair.fromSecret(secret);
  const rpcUrl = "https://soroban-testnet.stellar.org";
  const networkPassphrase = "Test SDF Network ; September 2015";
  const base = { contractId: tokenId, rpcUrl, networkPassphrase, publicKey: key.publicKey(), ...contract.basicNodeSigner(key, networkPassphrase) };
  const to = new Address(wallet).toScVal();
  const balance = await contract.AssembledTransaction.build({ ...base, method: "balance", args: [to], parseResultXdr: scValToNative });
  if (balance.result >= 10_000_000_000n) throw new Error("This wallet already has $1,000 or more of test money.");
  const tx = await contract.AssembledTransaction.build({ ...base, method: "mint", args: [to, nativeToScVal(5_000_000_000n, { type: "i128" })], parseResultXdr: () => null });
  await tx.signAndSend();
}
