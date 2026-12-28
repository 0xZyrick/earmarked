import type { Metadata } from "next";
import Link from "next/link";
import CodeBlock from "@/components/CodeBlock";
import { IconArrow } from "@/components/icons";

export const metadata: Metadata = {
  title: "Quickstart · Earmarked",
  description:
    "Install the SDK, connect a passkey wallet and relayer, and fund your first lock.",
};

const SAMPLE = `import { Earmarked } from "earmarked";

const earmarked = Earmarked.testnet();
const lock = await earmarked.getLock(1n);`;
const FIRST = `const tx = await earmarked.createLock({
  opener: me,
  label: "School fees",
  payee: school,
  releaser: me,
  target: usdc("400"),
  deadline: new Date(Date.now() + 30 * 86_400_000),
  first: usdc("250"),
});
await send(tx);
const lockId = tx.result; // available after a successful submission`;
const NEXT = `await send(await earmarked.contribute(lockId, me, usdc("150")));
await send(await earmarked.release(lockId)); // releaser, once full`;
const SEND = `async function send(tx) {
  const result = await kit.signAndSubmit(tx);
  if (!result.success) throw explain(result.error.message);
  return result.hash;
}`;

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
            Install the SDK, connect a passkey wallet and relayer, then create
            and fund a lock on Stellar testnet.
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

      <div className="step-block">
        <h2>
          <span className="step-n">01</span>
          Get the package
        </h2>
        <CodeBlock
          title="terminal"
          code={
            "npm install earmarked smart-account-kit \\\n  @openzeppelin/relayer-plugin-channels buffer\nnpx earmarked check"
          }
        />
        <p>
          Run the check in your app folder before wiring up the wallet. Using a
          coding agent? Point it at{" "}
          <span className="mono">node_modules/earmarked/AGENTS.md</span>.
        </p>
      </div>

      <div className="step-block">
        <h2>
          <span className="step-n">02</span>
          Set up wallets and a relayer
        </h2>
        <p>
          Users approve transactions with passkeys through
          <strong> smart-account-kit</strong>. Your server relays them through
          OpenZeppelin Channels on testnet. The SDK provides
          <code> Earmarked</code>, <code>usdc</code>, and <code>explain</code>;
          keep your wallet setup and relay endpoint in your app. For complete
          setup code, see{" "}
          <span className="mono">node_modules/earmarked/AGENTS.md</span>.
        </p>
        <div className="note-card warn">
          <b>Keep the Channels API key on the server.</b> Never expose it in
          browser code. Passkeys are tied to one web domain.
        </div>
        <CodeBlock title="send.ts" code={SEND} />
      </div>

      <div className="step-block">
        <h2>
          <span className="step-n">03</span>
          Open a lock
        </h2>
        <p>
          This example funds $250 of a $400 target when the lock is created.
          After submission, <code>tx.result</code> contains its lock number.
        </p>
        <CodeBlock title="open.ts" code={FIRST} />
      </div>

      <div className="step-block">
        <h2>
          <span className="step-n">04</span>
          Complete and release it
        </h2>
        <CodeBlock title="release.ts" code={NEXT} />
        <p>
          The $150 share fills the $400 target. Only the releaser can send the
          full amount to the named payee; check the lock is still full before
          showing release as ready.
        </p>
      </div>

      <div className="next-cards">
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
