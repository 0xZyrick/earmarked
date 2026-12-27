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

      <div className="fn-group"><FnCard id="testnet" name="Earmarked.testnet()" sign="Nobody signs" signClass="sign-none" returns="a client">Points at the deployed testnet contract.</FnCard><FnCard id="createLock" name="createLock({ opener, label, payee, releaser, target, deadline, first? })" sign="Opener signs" signClass="sign-payer" returns="transaction to sign, result is the lock number">Opens a lock, with an optional first share. Payee and releaser must differ. Deadline up to 90 days.</FnCard><FnCard id="contribute" name="contribute(lockId, from, amount)" sign="Contributor signs" signClass="sign-payer" returns="transaction to sign">Adds to the lock, never past the target. At most 20 contributors; a new one gives at least 1/20 of the target.</FnCard><FnCard id="withdraw" name="withdraw(lockId, from)" sign="Contributor signs" signClass="sign-payer" returns="transaction to sign">Takes back your whole share, any time before release.</FnCard><FnCard id="release" name="release(lockId)" sign="Releaser signs" signClass="sign-recipient" returns="transaction to sign">Sends the full target to the payee, once, on or before the deadline.</FnCard><FnCard id="refund" name="refund(lockId, owner)" sign="Anyone can call" signClass="sign-anyone" returns="transaction to sign">After the deadline, returns one share to its owner. Each share needs its own call.</FnCard><FnCard id="getLock" name="getLock(lockId)" sign="Nobody signs" signClass="sign-none" returns="the lock">Label, payee, releaser, target, deadline, shares and whether it was released.</FnCard><FnCard id="actionsFor" name="actionsFor(lock, wallet)" sign="Nobody signs" signClass="sign-none" returns="allowed actions">Which buttons to show this wallet. Also: minContribution, raised, remaining, usdc, formatUsdc, explain.</FnCard></div>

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
