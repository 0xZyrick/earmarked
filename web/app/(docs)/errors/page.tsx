import type { Metadata } from "next";
import Link from "next/link";
import { IconArrow } from "@/components/icons";

export const metadata: Metadata = {
  title: "Errors · Earmarked",
  description: "Each message, why it happens and what to do.",
};

const ROWS: { msg: string; why: string; fix: string }[] = [
  {
    msg: "That lock does not exist.",
    why: "The lock number is wrong, or the link points to an older contract.",
    fix: "Check the lock number or ask for a current link.",
  },
  {
    msg: "The lock was rejected.",
    why: "The label, deadline, or target is invalid, or the payee is the releaser.",
    fix: "Correct the lock details and try again.",
  },
  {
    msg: "That is more than the lock still needs.",
    why: "The contribution would put the total above the target.",
    fix: "Contribute the remaining amount or less.",
  },
  {
    msg: "A new contributor must give at least 1/20 of the target.",
    why: "The contribution is below the minimum share.",
    fix: "Check minContribution, or give the exact remainder if no other share is below the minimum.",
  },
  {
    msg: "This lock already has 20 contributors.",
    why: "The contributor limit has been reached.",
    fix: "An existing contributor can add another share.",
  },
  {
    msg: "The lock has not reached its target.",
    why: "Release was attempted before the target was met, or a contributor withdrew.",
    fix: "Re-read the lock and wait until it is fully funded.",
  },
  {
    msg: "The deadline has passed.",
    why: "Contributions and release are no longer allowed.",
    fix: "Refund each share to its owner.",
  },
  {
    msg: "This lock has already been paid out.",
    why: "The releaser has already released the funds.",
    fix: "No action is needed.",
  },
  {
    msg: "This wallet does not have enough test USDC.",
    why: "The wallet balance is below the contribution amount.",
    fix: "Get test USDC, then retry.",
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
            <div className="err-msg">
              <span className="err-mobile-label">Message</span>
              &ldquo;{r.msg}&rdquo;
            </div>
            <div className="err-why">
              <span className="err-mobile-label">Why it happens</span>
              {r.why}
            </div>
            <div className="err-fix">
              <span className="err-mobile-label">What to do</span>
              {r.fix}
            </div>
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
