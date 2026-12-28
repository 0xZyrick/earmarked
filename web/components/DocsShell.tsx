"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SearchBox from "./SearchBox";
import { IconLock, IconGitHub, IconChevron } from "./icons";

const TABS = [
  { href: "/docs", label: "Overview" },
  { href: "/quickstart", label: "Quickstart" },
  { href: "/reference", label: "Reference" },
  { href: "/errors", label: "Errors" },
  { href: "/limits", label: "Limits" },
  { href: "/demo", label: "Demo" },
];

const GROUPS = [
  {
    label: "Overview",
    items: [{ href: "/docs", label: "Documentation home" }],
  },
  {
    label: "Get started",
    items: [
      { href: "/quickstart", label: "Quickstart" },
      { href: "/demo", label: "Demo" },
    ],
  },
  {
    label: "API",
    items: [
      { href: "/reference", label: "Reference" },
      { href: "/errors", label: "Errors" },
    ],
  },
  {
    label: "Product",
    items: [{ href: "/limits", label: "Rules and limits" }],
  },
];

export default function DocsShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const path = usePathname();

  const isActive = (href: string) =>
    path === href || (href !== "/" && path.startsWith(`${href}/`));

  return (
    <div className="docs">
      <div className="docs-head">
        <div className="docs-top">
          <Link href="/" className="brand">
            <span className="brand-mark">
              <img src="/brand/earmarked-mark.svg" width="16" height="16" alt="" />
            </span>
            <span className="brand-name">EARMARKED</span>
            <span className="net-badge">Testnet</span>
          </Link>
          <SearchBox />
          <div className="docs-top-right">
            {/* Swap "#" for your public repo link before launch */}
            <a href="#" className="gh-link" title="Swap in your GitHub repo link" aria-label="GitHub">
              <IconGitHub size={16} />
            </a>
            <Link href="/demo" className="btn btn-mint btn-sm">
              Try the demo
            </Link>
          </div>
        </div>
        <nav className="docs-tabs" aria-label="Docs sections">
          {TABS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className={`docs-tab ${isActive(t.href) ? "active" : ""}`}
              aria-current={isActive(t.href) ? "page" : undefined}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="docs-body">
        <aside className="docs-side">
          {GROUPS.map((g) => (
            <div className="side-group" key={g.label}>
              <div className="side-label">
                {g.label}
                <IconChevron size={13} />
              </div>
              {g.items.map((it) => (
                <Link
                  key={it.href}
                  href={it.href}
                  className={`side-item ${isActive(it.href) ? "active" : ""}`}
                  aria-current={isActive(it.href) ? "page" : undefined}
                >
                  {it.label}
                </Link>
              ))}
            </div>
          ))}
          <div className="side-foot">
            Testnet only. Unaudited. No real money.
          </div>
        </aside>
        <main className="docs-main">{children}</main>
      </div>

      <footer className="docs-foot">
        <span className="safe">Testnet only. Unaudited. No real money.</span>
        <span>Built on Stellar testnet · Test USDC</span>
      </footer>
    </div>
  );
}
