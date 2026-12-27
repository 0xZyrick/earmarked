import type { Metadata } from "next";
import Link from "next/link";
import { IconArrow } from "@/components/icons";

export const metadata: Metadata = {
  title: "Errors · Earmarked",
  description: "Each message, why it happens and what to do.",
};

const ROWS: { msg: string; why: string; fix: string }[] = [{"msg": "That lock does not exist.", "why": "Wrong lock number, or a link from an older contract.", "fix": "Ask for a new link."}, {"msg": "The lock was rejected.", "why": "Bad label, deadline or target, or payee equals releaser.", "fix": "Fix the form and try again."}, {"msg": "That is more than the lock still needs.", "why": "The amount passes the target.", "fix": "Give the remaining amount or less."}, {"msg": "A new contributor must give at least 1/20 of the target.", "why": "The first share is too small.", "fix": "Give more, or exactly what is left."}, {"msg": "This lock already has 20 contributors.", "why": "Every place is taken.", "fix": "An existing contributor can add more."}, {"msg": "The lock has not reached its target.", "why": "Release was tried too early, or someone withdrew.", "fix": "Wait until it is full."}, {"msg": "The deadline has passed.", "why": "No more contributions or release.", "fix": "Return each share with refund."}, {"msg": "This lock has already been paid out.", "why": "It was released.", "fix": "Nothing to do."}, {"msg": "This wallet does not have enough test USDC.", "why": "Balance is too low.", "fix": "Get test money, then retry."}];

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

export default function Errors() {
  return (
    <div className="doc">
      <div className="doc-head">
        <div className="eyebrow">Errors</div>
        <h1>Errors</h1>
        <p className="doc-lede">
          Each message, why it happens and what to do. Every failure traces back
          to one rule of the contract.
        </p>
      </div>

      <div className="note-card">
        The SDK&rsquo;s <code className="fn-name">explain</code> helper turns any
        error into words like these. If a wording in your build differs, the
        contract rule is the truth, and this page maps to those rules.
      </div>

      <div className="err-table">
        <div className="err-row err-head">
          <div>What you see</div>
          <div>Why it happens</div>
          <div>What to do</div>
        </div>
        {ROWS.map((r) => (
          <div className="err-row" key={r.msg}>
            <div className="err-msg">&ldquo;{r.msg}&rdquo;</div>
            <div className="err-why">{r.why}</div>
            <div className="err-fix">{r.fix}</div>
          </div>
        ))}
      </div>

      <div className="next-cards">
        <NextCard
          href="/limits"
          title="Rules and limits"
          sub="The rules these messages enforce."
        />
        <NextCard
          href="/reference"
          title="Reference"
          sub="Every function, who signs it and what it returns."
        />
      </div>
    </div>
  );
}
