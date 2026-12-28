import type { Metadata } from "next";
import Link from "next/link";
import { IconArrow } from "@/components/icons";

export const metadata: Metadata = {
  title: "Reference · Earmarked",
  description: "Each function, who signs it and what it returns.",
};

function FnCard({
  id,
  name,
  sign,
  signClass,
  children,
  returns,
}: {
  id: string;
  name: string;
  sign: string;
  signClass: string;
  children: React.ReactNode;
  returns: string;
}) {
  return (
    <div className="fn-card" id={id}>
      <div className="fn-head">
        <code className="fn-name">{name}</code>
        <span className={`sign-chip ${signClass}`}>{sign}</span>
      </div>
      <p>{children}</p>
      <div className="fn-returns">
        returns → <b>{returns}</b>
      </div>
    </div>
  );
}

function NextCard({ href, title, sub }: { href: string; title: string; sub: string }) {
  return (
    <Link href={href} className="next-card">
      <span className="nc-k">Next</span>
      <b>{title}</b>
      <span className="nc-d">{sub}</span>
      <span className="nc-arrow">
        <IconArrow size={16} />
      </span>
    </Link>
  );
}

const FUNCTIONS = [
  {
    id: "testnet",
    name: "Earmarked.testnet()",
    sign: "Nobody signs",
    signClass: "sign-none",
    returns: "a client",
    description: "Creates a client configured for the deployed Stellar testnet contract.",
  },
  {
    id: "createLock",
    name: "createLock({ opener, label, payee, releaser, target, deadline, first? })",
    sign: "Opener signs",
    signClass: "sign-payer",
    returns: "transaction; result is the lock number",
    description:
      "Opens a lock with an optional first share. The payee and releaser must differ; the deadline can be at most 90 days away.",
  },
  {
    id: "contribute",
    name: "contribute(lockId, from, amount)",
    sign: "Contributor signs",
    signClass: "sign-payer",
    returns: "transaction",
    description:
      "Adds a share without exceeding the target. A lock has at most 20 contributors. New contributors must meet the minimum share (target ÷ 20, rounded up), except when paying the exact remainder and no existing share is below the minimum.",
  },
  {
    id: "withdraw",
    name: "withdraw(lockId, from)",
    sign: "Contributor signs",
    signClass: "sign-payer",
    returns: "transaction",
    description: "Returns the contributor's whole share any time before release.",
  },
  {
    id: "release",
    name: "release(lockId)",
    sign: "Releaser signs",
    signClass: "sign-recipient",
    returns: "transaction",
    description:
      "Sends the full target to the payee. Only the releaser can call it, once the target is met and before the deadline.",
  },
  {
    id: "refund",
    name: "refund(lockId, owner)",
    sign: "Anyone can call",
    signClass: "sign-anyone",
    returns: "transaction",
    description:
      "After the deadline, returns one share to its owner. Each share requires a separate call.",
  },
  {
    id: "getLock",
    name: "getLock(lockId)",
    sign: "Nobody signs",
    signClass: "sign-none",
    returns: "the lock",
    description:
      "Reads the label, payee, releaser, target, deadline, shares, and release status.",
  },
  {
    id: "actionsFor",
    name: "actionsFor(lock, wallet)",
    sign: "Nobody signs",
    signClass: "sign-none",
    returns: "allowed actions",
    description:
      "Returns the actions available to a wallet. Related helpers include minContribution, raised, remaining, usdc, formatUsdc, and explain.",
  },
];

export default function Reference() {
  return (
    <div className="doc">
      <div className="doc-head">
        <div className="eyebrow">Reference</div>
        <h1>Reference</h1>
        <p className="doc-lede">
          Each function, who signs it and what it returns. The SDK is the only
          way the app talks to the contract.
        </p>
      </div>

      <div className="note-card">
        Every <b>write</b> returns a Soroban transaction: XDR with its auth
        entries, for the wallet to sign and submit. <b>Reads and helpers</b> sign
        nothing. Exact signatures and types ship with the package.
      </div>

      <div className="fn-group">
        {FUNCTIONS.map((fn) => (
          <FnCard
            key={fn.id}
            id={fn.id}
            name={fn.name}
            sign={fn.sign}
            signClass={fn.signClass}
            returns={fn.returns}
          >
            {fn.description}
          </FnCard>
        ))}
      </div>

      <div className="next-cards">
        <NextCard
          href="/quickstart"
          title="Quickstart"
          sub="Set it all up in order, from nothing to a locked plan."
        />
        <NextCard
          href="/errors"
          title="Errors"
          sub="Each message, why it happens and what to do."
        />
      </div>
    </div>
  );
}
