"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { IconSearch } from "./icons";

type Entry = { title: string; sub: string; href: string; kind: "Guide" | "API" | "Rule"; keys: string };

const INDEX: Entry[] = [
  { title: "Documentation", sub: "Start here and choose a guide", href: "/docs", kind: "Guide", keys: "" },
  { title: "Quickstart", sub: "Open your first lock", href: "/quickstart", kind: "Guide", keys: "" },
  { title: "testnet", sub: "Points at the deployed testnet contract", href: "/reference#testnet", kind: "API", keys: "" },
  { title: "createLock", sub: "Opens a lock, with an optional first share", href: "/reference#createLock", kind: "API", keys: "" },
  { title: "contribute", sub: "Adds to the lock, never past the target", href: "/reference#contribute", kind: "API", keys: "" },
  { title: "withdraw", sub: "Takes back your whole share, any time before release", href: "/reference#withdraw", kind: "API", keys: "" },
  { title: "release", sub: "Sends the full target to the payee, once, on or before the deadline", href: "/reference#release", kind: "API", keys: "" },
  { title: "refund", sub: "After the deadline, returns one share to its owner", href: "/reference#refund", kind: "API", keys: "" },
  { title: "getLock", sub: "Label, payee, releaser, target, deadline, shares and whether it was released", href: "/reference#getLock", kind: "API", keys: "" },
  { title: "actionsFor", sub: "Which buttons to show this wallet", href: "/reference#actionsFor", kind: "API", keys: "" },
  { title: "Errors", sub: "Messages and fixes", href: "/errors", kind: "Guide", keys: "" },
  { title: "Rules and limits", sub: "What the contract enforces", href: "/limits", kind: "Guide", keys: "" },
  { title: "Demo", sub: "Try it live", href: "/demo", kind: "Guide", keys: "" },
];

export default function SearchBox() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return INDEX.filter((e) => `${e.title} ${e.sub} ${e.keys}`.toLowerCase().includes(t)).slice(0, 8);
  }, [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    setQ("");
    inputRef.current?.blur();
    router.push(href);
  };

  return (
    <div className="srch" ref={wrapRef}>
      <div className="srch-box">
        <IconSearch size={15} />
        <input
          ref={inputRef}
          value={q}
          placeholder="Search docs..."
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setSel(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
              inputRef.current?.blur();
            }
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setSel((s) => Math.min(s + 1, results.length - 1));
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setSel((s) => Math.max(s - 1, 0));
            }
            if (e.key === "Enter" && results[sel]) go(results[sel].href);
          }}
          aria-label="Search docs"
        />
        <kbd className="srch-kbd">⌘K</kbd>
      </div>
      {open && q.trim() && (
        <div className="srch-pop">
          {results.length === 0 ? (
            <div className="srch-empty">No results for “{q.trim()}”.</div>
          ) : (
            results.map((r, i) => (
              <div
                key={`${r.href}-${r.title}`}
                className={`srch-item ${i === sel ? "sel" : ""}`}
                onMouseEnter={() => setSel(i)}
                onClick={() => go(r.href)}
              >
                <span className={`si-kind k-${r.kind === "Guide" ? "guide" : r.kind === "Rule" ? "rule" : "api"}`}>
                  {r.kind}
                </span>
                <span style={{ minWidth: 0 }}>
                  <b>{r.title}</b>
                  <div className="si-sub">{r.sub}</div>
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
