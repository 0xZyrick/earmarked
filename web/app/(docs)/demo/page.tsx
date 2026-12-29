import type { Metadata } from "next";
import Link from "next/link";
import Proof from "@/components/Proof";
import { IconArrow } from "@/components/icons";

export const metadata: Metadata = {
  title: "Demo · Earmarked for Education",
  description:
    "A school payment you can watch end to end. Try it live.",
};

const DEMO = process.env.NEXT_PUBLIC_DEMO_URL;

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

export default function Demo() {
  return (
    <div className="doc">
      <div className="doc-head">
        <div className="eyebrow">Demo · Earmarked for Education</div>
        <h1>A school payment, end to end</h1>
        <p className="doc-lede">Open a lock for school fees, share the link with family, and send it to the school once it is full.</p>
        {DEMO ? <a className="btn btn-mint btn-sm" href={DEMO} target="_blank" rel="noopener">Open the live demo</a> : <p>The demo link is being set up.</p>}
      </div>
      <div className="note-card">Create a passkey wallet, press Get test money, then open a lock. Testnet only, no real money.</div>
      <Proof />
      <div className="next-cards">
        <NextCard href="/quickstart" title="Quickstart" sub="Run the same flow from the SDK." />
        <NextCard href="/limits" title="Rules and limits" sub="What the contract enforces." />
      </div>
    </div>
  );
}
