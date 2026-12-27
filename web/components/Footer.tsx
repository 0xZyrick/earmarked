import Link from "next/link";

function Mark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="9" rx="2.6" fill="#101113" />
      <path
        d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"
        stroke="#101113"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="lm-footer">
      <div className="lm-wrap lm-foot-row">
        <Link href="/" className="lm-brand" style={{ fontSize: 15.5 }}>
          <Mark />
          Earmarked
        </Link>
        {/* Swap "#" for your public repo link before launch */}
        <a href="#" className="lm-foot-link" title="Swap in your GitHub repo link">
          GitHub
        </a>
        <Link href="/quickstart" className="lm-foot-link">
          Docs
        </Link>
        <span className="lm-foot-note">
          <i aria-hidden="true" />
          Testnet only. Unaudited.
        </span>
      </div>
    </footer>
  );
}
