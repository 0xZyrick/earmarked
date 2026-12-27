"use client";

import { useEffect } from "react";

/**
 * Landing scroll effects, all progressive enhancement:
 *  - thin reading-progress bar at the very top
 *  - nav gains elevation once the page is scrolled
 *  - [data-parallax] elements LAG the scroll with exponential smoothing
 *    (lerp in a rAF loop), which is what makes the motion feel fluid
 *    instead of mechanically attached to the scrollbar
 *  - [data-fade] elements dim slightly as they leave the viewport
 *
 * The smoothing loop sleeps once it has caught up with the real scroll
 * position, so idle cost is zero. Without JavaScript none of this runs
 * and the page is simply static. Respects prefers-reduced-motion:
 * the progress bar and nav elevation stay, the motion layer does not.
 */
export default function ScrollFX() {
  useEffect(() => {
    const progress = document.getElementById("lm-progress");
    const nav = document.querySelector<HTMLElement>(".lm-nav");
    const parallaxEls = Array.from(
      document.querySelectorAll<HTMLElement>("[data-parallax]"),
    );
    const fadeEls = Array.from(
      document.querySelectorAll<HTMLElement>("[data-fade]"),
    );
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const applyUi = (y: number) => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (progress && max > 0) {
        progress.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max)).toFixed(4)})`;
      }
      if (nav) nav.classList.toggle("lm-nav-scrolled", y > 8);
    };

    const applyMotion = (y: number) => {
      for (const el of parallaxEls) {
        el.style.transform = `translate3d(0, ${(y * 0.14).toFixed(2)}px, 0)`;
      }
      for (const el of fadeEls) {
        const h = el.offsetHeight || 1;
        const t = Math.min(1, Math.max(0, y / (h * 0.85)));
        el.style.opacity = String(1 - t * 0.5);
      }
    };

    // Fluid follow: smoothY eases toward the real scroll position every
    // frame; when it lands, the loop stops until the next scroll event.
    let targetY = window.scrollY || 0;
    let smoothY = targetY;
    let rafId = 0;

    const tick = () => {
      targetY = window.scrollY || 0;
      smoothY += (targetY - smoothY) * 0.085;
      if (Math.abs(targetY - smoothY) < 0.05) smoothY = targetY;
      applyUi(targetY);
      if (!reduced) applyMotion(smoothY);
      rafId = smoothY === targetY ? 0 : requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    applyUi(targetY);
    if (!reduced) applyMotion(smoothY);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, []);

  return <div id="lm-progress" aria-hidden="true" />;
}
