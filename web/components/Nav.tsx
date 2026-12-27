"use client";

import Link from "next/link";
import { useState } from "react";

function Mark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12h13M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const links = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/quickstart", label: "For developers" },
  { href: "/demo", label: "Demo" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="lm-nav">
      <div className="lm-wrap lm-nav-row">
        <Link href="/" className="lm-brand">
          <Mark />
          Earmarked
        </Link>
        <nav className="lm-links" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        <Link href="/demo" className="lm-btn lm-btn-dark lm-btn-sm lm-nav-cta">
          Try it
          <Arrow />
        </Link>
        <button
          className="lm-burger"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <div className={`lm-mnav ${open ? "open" : ""}`}>
        {links.map((l) => (
          <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </Link>
        ))}
        <Link href="/demo" onClick={() => setOpen(false)}>
          Try it
        </Link>
      </div>
    </header>
  );
}
