import type { Metadata } from "next";
import Link from "next/link";
import { IconArrow } from "@/components/icons";

export const metadata: Metadata = {
  title: "Rules and limits · Earmarked",
  description:
    "Deadlines, cancelling, refunds, and what the contract cannot do yet.",
};

const RULES: { title: string; body: string }[] = [
  { title: "Deadlines", body: "Up to 90 days, set when the lock opens." },
  {
    title: "Release",
    body: "Only the releaser can release, only when fully funded, and only once. The contract does not verify that anything was delivered.",
  },
  {
    title: "Taking money back",
    body: "Contributors can withdraw their whole share any time before release, even after the lock is full.",
  },
  {
    title: "Refunds",
    body: "After the deadline, each share can be refunded to its owner. Someone must submit each refund; nothing is automatic.",
  },
  {
    title: "Contributor limits",
    body: "A lock holds up to 20 contributors. Each new share must meet the minimum contribution (target ÷ 20, rounded up), unless it exactly fills the remaining target and no existing share is under the minimum.",
  },
  {
    title: "No delete or cancel",
    body: "A lock stays on-chain until it is released or expires.",
  },
  {
    title: "No lock lists",
    body: "Your app stores lock numbers or shares links; the contract does not provide a list of locks.",
  },
  {
    title: "Testnet only",
    body: "Uses test USDC. The contract is unaudited; do not use real funds.",
  },
];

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

export default function Limits() {
  return (
    <div className="doc">
      <div className="doc-head">
        <div className="eyebrow">Rules and limits</div>
        <h1>Rules and limits</h1>
        <p className="doc-lede">
          What the contract enforces on every lock, and what it cannot do yet.
        </p>
      </div>

      <div className="limit-grid">
        {RULES.map((r) => (
          <div className="limit-card" key={r.title}>
            <h3>
              <span className="lico">§</span>
              {r.title}
            </h3>
            <p>{r.body}</p>
          </div>
        ))}
      </div>

      <div className="doc-section">
        <h2>What this means for your app</h2>
        <p>Re-read a lock before showing it as ready, keep lock numbers yourself, and ask for confirmation before release.</p>
      </div>

      <div className="next-cards">
        <NextCard
          href="/errors"
          title="Errors"
          sub="Failure modes, one by one."
        />
        <NextCard
          href="/quickstart"
          title="Quickstart"
          sub="Set it all up in order, from nothing to a locked plan."
        />
      </div>
    </div>
  );
}
