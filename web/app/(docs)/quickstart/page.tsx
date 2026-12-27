import type { Metadata } from "next";
import Link from "next/link";
import CodeBlock from "@/components/CodeBlock";
import { IconArrow } from "@/components/icons";

export const metadata: Metadata = {
  title: "Quickstart · Earmarked",
  description:
    "Install the SDK, set up a wallet and a relayer, and lock your first payment.",
};

const SAMPLE = `const earmarked = Earmarked.testnet();
const lock = await earmarked.getLock(1n);`;
const FIRST = `const tx = await earmarked.createLock({
  opener: me, label: "School fees", payee: school, releaser: me,
  target: usdc("400"), deadline: new Date(Date.now() + 30 * 86_400_000),
});
await kit.signAndSubmit(tx);`;
const NEXT = `await kit.signAndSubmit(await earmarked.contribute(lockId, me, usdc("150")));
await kit.signAndSubmit(await earmarked.release(lockId)); // releaser, once full`;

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

export default function Quickstart() {
  return (
    <div className="doc">
      <div className="doc-hero">
        <div className="doc-head">
          <div className="eyebrow">Quickstart</div>
          <h1>Lock your first payment</h1>
          <p className="doc-lede">
            From nothing to a open lock: get the package, set up a wallet and a
            relayer, then lock a first payment.
          </p>
          <div className="doc-hero-actions">
            <Link href="/demo" className="btn btn-mint btn-sm">
              See the demo
            </Link>
            <Link href="/reference" className="btn btn-ghost btn-sm">
              Jump to reference
            </Link>
          </div>
        </div>
        <CodeBlock title="lock-a-payment.ts" code={SAMPLE} glow />
      </div>

<div className="step-block"><h2><span className="step-n">01</span> Get the package</h2><CodeBlock title="terminal" code={"npm install earmarked smart-account-kit\nnpx earmarked check"} /><p>Using a coding agent? Point it at <span className="mono">node_modules/earmarked/AGENTS.md</span>.</p></div><div className="step-block"><h2><span className="step-n">02</span> Wallets and relayer</h2><p>Users sign with <strong>passkeys</strong> through smart-account-kit. Your server runs a small relayer with an OpenZeppelin Channels testnet key. Full code is in AGENTS.md.</p><div className="note-card warn"><b>Keep the key on the server.</b> Passkeys are tied to one web domain.</div></div><div className="step-block"><h2><span className="step-n">03</span> Open a lock</h2><CodeBlock title="open.ts" code={FIRST} /></div><div className="step-block"><h2><span className="step-n">04</span> Chip in and release</h2><CodeBlock title="release.ts" code={NEXT} /><p>The money reaches the payee only when the lock is full and the releaser sends it.</p></div>      <div className="next-cards">
        <NextCard
          href="/reference"
          title="Reference"
          sub="Every function, who signs it and what it returns."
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
