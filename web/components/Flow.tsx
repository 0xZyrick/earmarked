"use client";

import { useEffect, useRef } from "react";

/**
 * "How it works" as a real flow, not three cards in a row.
 *
 * A rail runs through three numbered nodes. The rail FILLS as the user
 * scrolls through the section (scroll-linked, rAF driven) and each step
 * activates as the fill passes it. On narrow screens the rail turns
 * vertical and fills top to bottom.
 *
 * Progressive enhancement: the server renders the finished state
 * (rail full, every step active). Only after hydration, and only if the
 * section is still below the fold, do we reset and drive it with scroll.
 * With JavaScript disabled the flow is simply complete and readable.
 */
export default function Flow({
  icons,
}: {
  icons: [React.ReactNode, React.ReactNode, React.ReactNode];
}) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rail = wrap.querySelector<HTMLElement>(".lm-flow-rail");
    if (!rail) return;
    const steps = Array.from(wrap.querySelectorAll<HTMLElement>(".lm-flow-step"));
    // Thresholds at which each step lights up.
    const at = [0.06, 0.42, 0.78];
    let ticking = false;

    const update = () => {
      ticking = false;
      const r = rail.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.82; // rail top crosses 82% of the viewport: begin
      const end = vh * 0.34;   // rail top crosses 34%: complete
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
      wrap.style.setProperty("--f", p.toFixed(4));
      steps.forEach((s, i) => s.classList.toggle("is-active", p >= at[i]));
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    // Only if the whole flow is still fully below the fold do we start it
    // empty; otherwise the page was restored mid-scroll and we simply take
    // over from wherever it is (no visible jump for content already read).
    if (wrap.getBoundingClientRect().top > window.innerHeight) {
      wrap.style.setProperty("--f", "0");
      steps.forEach((s) => s.classList.remove("is-active"));
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="lm-flow" ref={wrapRef}>
      <div className="lm-flow-rail" aria-hidden="true">
        <i className="lm-flow-line" />
        <i className="lm-flow-fill" />
        <svg className="lm-flow-tip" viewBox="0 0 24 24">
          <path
            d="M9 5l7 7-7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="lm-flow-seg" style={{ left: "25%" }}>
          <svg viewBox="0 0 24 24">
            <path
              d="M9 5l7 7-7 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="lm-flow-seg" style={{ left: "75%" }}>
          <svg viewBox="0 0 24 24">
            <path
              d="M9 5l7 7-7 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>

      <ol className="lm-flow-steps">
        <li className="lm-flow-step is-active">
          <span className="lm-flow-node">1</span>
          <div className="lm-flow-body">
            <span className="lm-flow-num" aria-hidden="true">
              01
            </span>
            <span className="lm-flow-ico">{icons[0]}</span>
            <h3 className="lm-flow-title">Set the purpose</h3>
            <p className="lm-flow-copy">
              Choose the school, the fee and who can authorize payment.
            </p>
          </div>
        </li>
        <li className="lm-flow-step is-active">
          <span className="lm-flow-node">2</span>
          <div className="lm-flow-body">
            <span className="lm-flow-num" aria-hidden="true">
              02
            </span>
            <span className="lm-flow-ico">{icons[1]}</span>
            <h3 className="lm-flow-title">Bring the money together</h3>
            <p className="lm-flow-copy">
              Fund it yourself or invite others to contribute through a shared
              link.
            </p>
          </div>
        </li>
        <li className="lm-flow-step is-active">
          <span className="lm-flow-node">3</span>
          <div className="lm-flow-body">
            <span className="lm-flow-num" aria-hidden="true">
              03
            </span>
            <span className="lm-flow-ico">{icons[2]}</span>
            <h3 className="lm-flow-title">Pay the school</h3>
            <p className="lm-flow-copy">
              Once the target is met and payment is due, funds are released to
              the named school.
            </p>
          </div>
        </li>
      </ol>
    </div>
  );
}
