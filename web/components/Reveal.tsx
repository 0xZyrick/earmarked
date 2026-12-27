"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Reveal on scroll, built as a progressive enhancement.
 *
 * Server-rendered HTML is fully visible. After hydration, only elements
 * that are still BELOW the fold get hidden and observed; when they enter
 * the viewport they fade up. Anything already on screen at load is never
 * touched, and if scripts never run the whole page stays readable.
 */
export default function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Already on screen at load: leave it exactly as SSR painted it.
    const rect = el.getBoundingClientRect();
    const belowFold = rect.top > window.innerHeight - 48;
    if (!belowFold) return;

    // No IntersectionObserver: keep the content visible, never hide it.
    if (typeof IntersectionObserver === "undefined") return;

    let io: IntersectionObserver | null = null;
    try {
      io = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            setInView(true);
            io?.disconnect();
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -48px 0px" },
      );
      setHidden(true);
      io.observe(el);
    } catch {
      setHidden(false);
      return;
    }

    // Safety net: if the observer somehow never fired but the element is
    // on screen, reveal it anyway.
    const bail = window.setTimeout(() => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        setInView(true);
        io?.disconnect();
      }
    }, 3000);

    return () => {
      window.clearTimeout(bail);
      io?.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`rv ${hidden ? "rv-hide" : ""} ${inView ? "rv-in" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
