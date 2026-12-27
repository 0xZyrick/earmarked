/**
 * Grey waveform for the dark developer band: a deterministic row of
 * vertical bars, like a signal. Purely decorative, scales with the band.
 *
 * Each bar carries an inline transition delay so the whole waveform can
 * rise left to right when it scrolls into view (driven by the Reveal
 * wrapper's rv-hide / rv-in classes in CSS). No JavaScript, no motion
 * unless the reveal system is active.
 */
export default function Waveform({ count = 140 }: { count?: number }) {
  const bars = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    // Envelope: quieter at the edges, louder in the middle.
    const env = 0.18 + 0.82 * Math.pow(Math.sin(t * Math.PI), 0.6);
    // Deterministic pseudo-random jitter (no Math.random, SSR stable).
    const j = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const wob =
      0.5 + 0.28 * Math.sin(i * 0.52) + 0.22 * Math.sin(i * 0.113 + 1.7);
    const h = Math.max(5, Math.min(100, (wob * 0.72 + j * 0.28) * env * 100));
    // Taller bars read slightly brighter grey.
    const alpha = 0.09 + (h / 100) * 0.17;
    const delay = 6 * (i % 30) + 4 * ((i * 7) % 11);
    bars.push(
      <i
        key={i}
        style={{
          height: `${h.toFixed(1)}%`,
          background: `rgba(255,255,255,${alpha.toFixed(3)})`,
          transitionDelay: `${delay}ms`,
        }}
      />,
    );
  }
  return <div className="lm-dev-wave" aria-hidden="true">{bars}</div>;
}
