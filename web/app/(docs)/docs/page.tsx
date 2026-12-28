import type { Metadata } from "next";
import Link from "next/link";
import { IconArrow } from "@/components/icons";

export const metadata: Metadata = {
  title: "Documentation · Earmarked",
  description:
    "Start building with Earmarked: quickstart, API reference, contract rules, and error handling.",
};

const GUIDES = [
  {
    href: "/quickstart",
    title: "Quickstart",
    sub: "Install the SDK and create your first funded lock.",
  },
  {
    href: "/reference",
    title: "API reference",
    sub: "See what each SDK function signs, returns, and enforces.",
  },
  {
    href: "/limits",
    title: "Rules and limits",
    sub: "Understand deadlines, withdrawals, refunds, and contributor limits.",
  },
  {
    href: "/errors",
    title: "Errors",
    sub: "Find the cause of a failed transaction and what to do next.",
  },
];

export default function DocumentationHome() {
  return (
    <div className="doc">
      <div className="doc-head">
        <div className="eyebrow">Earmarked docs</div>
        <h1>Build payments with a clear purpose.</h1>
        <p className="doc-lede">
          Learn the SDK, understand the contract rules, and build a payment flow
          that sends funds only to its named payee.
        </p>
        <div className="doc-hero-actions">
          <Link href="/quickstart" className="btn btn-mint btn-sm">
            Start with the quickstart
          </Link>
          <Link href="/reference" className="btn btn-ghost btn-sm">
            Browse the API
          </Link>
        </div>
      </div>

      <div className="note-card">
        <b>Testnet only.</b> The contract is unaudited and uses test USDC. Never
        use real funds.
      </div>

      <section className="doc-section" aria-labelledby="docs-guides-title">
        <h2 id="docs-guides-title">Choose a guide</h2>
        <div className="next-cards">
          {GUIDES.map((guide) => (
            <Link key={guide.href} href={guide.href} className="next-card">
              <span className="nc-k">Guide</span>
              <b>{guide.title}</b>
              <span className="nc-d">{guide.sub}</span>
              <span className="nc-arrow">
                <IconArrow size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="doc-section" aria-labelledby="docs-flow-title">
        <h2 id="docs-flow-title">The payment flow</h2>
        <p>
          A lock names its payee and target up front. Contributors add shares;
          the releaser can send the full target to the payee once it is met and
          before the deadline.
          Contributors can withdraw before release, and expired shares must be
          refunded individually.
        </p>
      </section>
    </div>
  );
}
