import "./polyfill";
import { IndexedDBStorage, SmartAccountKit } from "smart-account-kit";
import { Earmark, usdc, type Plan } from "earmark";

const env = import.meta.env;
const rpcUrl = "https://soroban-testnet.stellar.org";
const networkPassphrase = "Test SDF Network ; September 2015";

const kit = new SmartAccountKit({
  rpcUrl,
  networkPassphrase,
  accountWasmHash: "c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1",
  webauthnVerifierAddress: "CC7EKIHQP3TN4CARQDND6CEOY2UXLWWC2X5GHTD5NLAT7BG5GPZIOM3F",
  // Our own relayer (see relayer.ts) pays the fees.
  relayerUrl: `${location.origin}/relayer`,
  storage: new IndexedDBStorage(),
});

const pay = new Earmark({
  contractId: env.VITE_CONTRACT_ID,
  rpcUrl,
  networkPassphrase,
  source: env.VITE_SOURCE,
});

type Role = "payer" | "provider" | "recipient";
const $ = (id: string) => document.getElementById(id) as HTMLInputElement;
const query = new URLSearchParams(location.search);
const asked = query.get("role");
let role: Role = asked === "provider" || asked === "recipient" ? asked : "payer";
let me = "";
let plan: Plan | undefined;
let shown = 0n;
let busy = false;

const short = (a: string) => `${a.slice(0, 5)}…${a.slice(-5)}`;
const money = (n: bigint) => `${n / 10_000_000n}.${String(n % 10_000_000n).padStart(7, "0")}`.replace(/\.?0+$/, "");

function status(text: string, hash?: string) {
  $("status").textContent = text;
  if (!hash) return;
  const a = document.createElement("a");
  a.href = `https://stellar.expert/explorer/testnet/tx/${hash}`;
  a.target = "_blank";
  a.textContent = " View transaction";
  $("status").append(a);
}

// Contract error numbers, turned into plain words. #10 comes from the USDC token.
const reasons: Record<string, string> = {
  "1": "That plan does not exist.",
  "2": "Check the plan: the provider must be a different wallet from the payer and recipient.",
  "3": "This step is not ready for that yet, or is already done.",
  "4": "The deadline has passed.",
  "5": "The deadline has not passed yet.",
  "6": "There is nothing left to return.",
  "10": "This wallet does not have enough test USDC.",
};
const explain = (message: string) => reasons[/Error\(Contract, #(\d+)\)/.exec(message)?.[1] ?? ""] ?? message;

function render() {
  for (const b of $("tabs").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.role === role));
  $("payerForm").hidden = role !== "payer";
  $("me").textContent = me ? `Signed in: ${short(me)}` : `Sign in with the ${role}’s passkey.`;
  $("copy").hidden = !me;
  $("card").hidden = $("share").hidden = !plan;
  $("act").hidden = true;
  if (!plan) return;

  const step = plan.steps[0];
  const late = Date.now() / 1000 > Number(plan.deadline);
  const stage = ["Pending", "Confirmed", "Paid"].indexOf(step.status);
  const el = (tag: string, text = "") => Object.assign(document.createElement(tag), { textContent: text });
  const stamp = el("span", step.status === "Pending" ? "Locked" : step.status);
  stamp.className = "stamp";
  const progress = el("ol");
  ["Locked", "Confirmed", "Paid"].forEach((name, i) => {
    const li = el("li", name);
    if (i <= stage) li.className = "done";
    progress.append(li);
  });
  const due = new Date(Number(plan.deadline) * 1000).toLocaleDateString();
  $("card").replaceChildren(
    el("div", step.label), el("strong", `${money(step.amount)} USDC`), stamp, progress,
    el("div", `Unpaid money returns to the payer after ${due}.`),
  );

  const open = step.status === "Pending" || step.status === "Confirmed";
  const label =
    open && late ? "Return money to payer"
    : role === "provider" && step.status === "Pending" ? "I delivered this"
    : role === "recipient" && step.status === "Confirmed" ? "I received this, pay the provider"
    : role === "payer" && step.status === "Pending" ? "Cancel and take money back"
    : "";
  if (!label) return;
  const needed = role === "provider" ? step.provider : role === "payer" ? plan.payer : plan.recipient;
  const wrong = me !== needed;
  $("act").hidden = false;
  $("act").disabled = busy || wrong;
  $("act").textContent = wrong ? `Sign in as ${short(needed)} to continue` : label;
}

async function load() {
  plan = undefined;
  render();
  const id = $("planId").value.trim();
  if (!/^\d+$/.test(id)) throw new Error("Enter a plan number.");
  shown = BigInt(id);
  plan = await pay.getPlan(shown);
  render();
}

function on(id: string, action: () => Promise<void>) {
  $(id).onclick = async () => {
    if (busy) return;
    busy = true;
    status("Working…");
    try {
      await action();
    } catch (error) {
      status(`That did not work: ${explain(error instanceof Error ? error.message : String(error))}`);
    }
    busy = false;
    render();
  };
}

async function send(tx: Parameters<typeof kit.signAndSubmit>[0]) {
  if (!me) throw new Error("Sign in first.");
  const result = await kit.signAndSubmit(tx);
  if (!result.success) throw new Error(result.error.message);
  return result.hash;
}

function signedIn(address: string) {
  me = address;
  // Fills the payer form when all three people share one browser.
  if (role !== "payer") {
    localStorage.setItem(role, address);
    $(role).value = address;
  }
}

on("create", async () => {
  const wallet = await kit.createWallet("Earmark", `${role}-${Date.now()}`, { autoSubmit: true });
  if (wallet.submitResult && !wallet.submitResult.success) throw new Error(wallet.submitResult.error.message);
  signedIn(wallet.contractId);
  status("Wallet created.");
});

on("signin", async () => {
  const wallet = await kit.connectWallet({ fresh: true, prompt: true });
  if (!wallet) throw new Error("No wallet found. Create one first.");
  signedIn(wallet.contractId);
  status("Signed in.");
});

on("createPlan", async () => {
  const tx = await pay.createPlan({
    payer: me,
    recipient: $("recipient").value.trim(),
    steps: [{ provider: $("provider").value.trim(), amount: usdc($("amount").value.trim()), label: $("label").value.trim() }],
    deadline: new Date(Date.now() + 7 * 86_400_000),
  });
  const id = tx.result;
  const hash = await send(tx);
  $("planId").value = String(id);
  await load();
  status(`Money locked in plan ${id}.`, hash);
});

on("act", async () => {
  const late = Date.now() / 1000 > Number(plan!.deadline);
  const tx = late ? await pay.refundExpired(shown)
    : role === "provider" ? await pay.confirmStep(shown, 0)
    : role === "recipient" ? await pay.approveStep(shown, 0)
    : await pay.cancel(shown);
  const hash = await send(tx);
  await load();
  status("Done.", hash);
});

on("show", async () => {
  await load();
  status("");
});

$("copy").onclick = async () => {
  await navigator.clipboard.writeText(me);
  status("Address copied.");
};
$("share").onclick = async () => {
  const next = role === "payer" ? "provider" : "recipient";
  await navigator.clipboard.writeText(`${location.origin}/?role=${next}&plan=${shown}`);
  status(`Link for the ${next} copied.`);
};
for (const b of $("tabs").querySelectorAll("button"))
  b.onclick = async () => {
    if (busy || role === b.dataset.role) return;
    // Each tab is a different person, so a sign-in never carries over.
    await kit.disconnect();
    me = "";
    role = b.dataset.role as Role;
    status("");
    render();
  };

$("recipient").value = localStorage.getItem("recipient") ?? "";
$("provider").value = localStorage.getItem("provider") ?? "";
$("planId").value = query.get("plan") ?? "";
render();
if ($("planId").value) load().catch((e) => status(`Could not open the plan: ${e.message}`));
