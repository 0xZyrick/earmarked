import Link from "next/link";

function Mark() {
  return <img src="/brand/earmarked-mark.svg" width="18" height="18" alt="" />;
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
