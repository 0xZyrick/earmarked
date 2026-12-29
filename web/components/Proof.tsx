const CONTRACT =
  "https://stellar.expert/explorer/testnet/contract/CCQ5FSTZCNROZX4CDTASFHXKCM6CW2QMKF5I2PD4BO22LKO3T6A3M3RP";

const RUNS = [
  {
    number: "01",
    name: "One payer",
    summary: "One person funds a lock, then releases the payment to its named payee.",
    steps: [
      ["Lock created with first contribution", "https://stellar.expert/explorer/testnet/tx/b32f06d8e8a1e898ac016dd7e7f4066973cb6d5a04461a0ba3bae9b137ee565b"],
      ["Release to payee", "https://stellar.expert/explorer/testnet/tx/d0bf8adf4af891023b89cb78d8c3b6b1cee02321fde8579ae5b5d504ac8ef2d7"],
    ],
  },
  {
    number: "02",
    name: "Group contributions",
    summary: "Three people contribute to one lock, including a partial withdrawal before the final release.",
    steps: [
      ["Lock created", "https://stellar.expert/explorer/testnet/tx/0a7e34d254f5edef4b040bbdd2f357e1f59ee66b7445f23d02343f37b1c550ab"],
      ["Contribution 1 · 100 USDC", "https://stellar.expert/explorer/testnet/tx/f631e0618ee1ed497e05fb0a0de2c9f9048ba303540114f038e7b1c2497f9fa5"],
      ["Contribution 2 · 200 USDC", "https://stellar.expert/explorer/testnet/tx/8eb0e997c84c7c4f9cf7f202bb0c3524209bcd52678c8e1929a5752ef8711dac"],
      ["Withdrawal · 100 USDC", "https://stellar.expert/explorer/testnet/tx/5241deb68559b2cb2c7d596abd5c712d008a9b9fa849d2424c8f7b977bcb1f84"],
      ["Contribution 3 · 200 USDC", "https://stellar.expert/explorer/testnet/tx/06447907015c4614fdd8fff6c0e4be422fda357eed682078e5ec23e3ac382abe"],
      ["Release to payee · 400 USDC", "https://stellar.expert/explorer/testnet/tx/e1ca9c1601934313b00fd328a8f7038fe2664651279182eba711cb1f40666cc3"],
    ],
  },
] as const;

export default function Proof() {
  return (
    <div className="lm-proof">
      <header className="lm-proof-head">
        <div className="lm-proof-copy">
          <span className="lm-proof-eyebrow">On-chain receipts · Stellar testnet</span>
          <h2 className="lm-proof-title">See the money move, step by step.</h2>
          <p className="lm-proof-intro">
            These example payment journeys are recorded on testnet, from the first contribution
            through to release. They show what happened—not just what the interface says.
          </p>
        </div>
        <a className="lm-proof-contract" href={CONTRACT} target="_blank" rel="noopener noreferrer">
          <span className="lm-proof-contract-mark" aria-hidden="true">↗</span>
          <span className="lm-proof-contract-copy">
            <span className="lm-proof-contract-label">Deployed contract</span>
            <span className="lm-proof-contract-id">CCQ5…M3RP <span>· Stellar testnet</span></span>
          </span>
          <span className="lm-proof-contract-action">Explore</span>
        </a>
      </header>

      <div className="lm-proof-runs">
        {RUNS.map((run) => (
          <article className="lm-proof-run" key={run.number}>
            <div className="lm-proof-run-top">
              <span className="lm-proof-run-number">{run.number}</span>
              <span className="lm-proof-run-count">{run.steps.length} transactions</span>
            </div>
            <h3 className="lm-proof-run-title">{run.name}</h3>
            <p className="lm-proof-run-summary">{run.summary}</p>
            <ol className="lm-proof-steps">
              {run.steps.map(([label, href], index) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    <span className="lm-proof-step-number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="lm-proof-step-label">{label}</span>
                    <span className="lm-proof-step-link">View transaction <span aria-hidden="true">↗</span></span>
                  </a>
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>

      <p className="lm-proof-note">
        <span aria-hidden="true">i</span>
        Testnet only. Uses test USDC—no real money.
      </p>
    </div>
  );
}
