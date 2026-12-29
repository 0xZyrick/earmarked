import Proof from "@/components/Proof";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import ScrollFX from "@/components/ScrollFX";
import Flow from "@/components/Flow";
import Waveform from "@/components/Waveform";

/* ---------------- inline icons (monochrome) ---------------- */

function IconArrow({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconSchool({ size = 46 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M24 6 6 16v3h36v-3L24 6Z" fill="currentColor" />
      <path d="M10 22h5v14h-5zM21.5 22h5v14h-5zM33 22h5v14h-5z" fill="currentColor" />
      <path d="M8 38h32v4H8z" fill="currentColor" />
    </svg>
  );
}

function IconPeople({ size = 46 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="14" r="7" fill="currentColor" />
      <circle cx="10" cy="20" r="5.5" fill="currentColor" opacity="0.75" />
      <circle cx="38" cy="20" r="5.5" fill="currentColor" opacity="0.75" />
      <path d="M12 40c0-7 5.4-12 12-12s12 5 12 12v2H12v-2Z" fill="currentColor" />
      <path d="M2 38c0-5.5 3.6-9.4 8.5-9.4 1.5 0 2.9.3 4.1 1C10.4 31.7 8 34.6 8 38v4H2v-4Z" fill="currentColor" opacity="0.75" />
      <path d="M46 38c0-5.5-3.6-9.4-8.5-9.4-1.5 0-2.9.3-4.1 1 4.2 2.1 6.6 5 6.6 8.4v4h6v-4Z" fill="currentColor" opacity="0.75" />
    </svg>
  );
}

function IconCheckCircle({ size = 46 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="currentColor" />
      <path d="M15 24.5l6.2 6L33 18.5" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCheckSm({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12.5l4.6 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCalendar({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="16" rx="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3.5 10h17M8 2.8V6M16 2.8V6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function IconClock({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7.5V12l3 2.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function IconMedical({ size = 46 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M18 6h12v12h12v12H30v12H18V30H6V18h12V6Z" fill="currentColor" />
    </svg>
  );
}

/* ---------------- hero waves (drift horizontally, seamless loop) ---------------- */

function HeroWaves() {
  return (
    <div className="lm-hero-waves" aria-hidden="true">
      <svg className="lm-hero-wave lm-hero-wave-back" viewBox="0 0 2880 160" preserveAspectRatio="none">
        <path d="M0 100 C120 60 240 60 360 100 C480 140 600 140 720 100 C840 60 960 60 1080 100 C1200 140 1320 140 1440 100 C1560 60 1680 60 1800 100 C1920 140 2040 140 2160 100 C2280 60 2400 60 2520 100 C2640 140 2760 140 2880 100 L2880 160 L0 160 Z" />
      </svg>
      <svg className="lm-hero-wave lm-hero-wave-front" viewBox="0 0 2880 160" preserveAspectRatio="none">
        <path d="M0 122 C120 88 240 88 360 122 C480 156 600 156 720 122 C840 88 960 88 1080 122 C1200 156 1320 156 1440 122 C1560 88 1680 88 1800 122 C1920 156 2040 156 2160 122 C2280 88 2400 88 2520 122 C2640 156 2760 156 2880 122 L2880 160 L0 160 Z" />
      </svg>
    </div>
  );
}

/* ---------------- code block ---------------- */

function CodeCard() {
  return (
    <div className="lm-code">
      <div className="lm-code-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <pre>
        <code>
          <span className="tok-kw">import</span> {"{ Earmarked } "} <span className="tok-kw">from</span>{" "}
          <span className="tok-str">&quot;earmarked&quot;</span>;
          {"\n\n"}
          <span className="tok-kw">const</span> tx = <span className="tok-kw">await</span> Earmarked.<span className="tok-fn">testnet</span>().<span className="tok-fn">createLock</span>({"{"}
          {"\n  "}opener, label: <span className="tok-str">&quot;School fees&quot;</span>,
          {"\n  "}payee, releaser, target, deadline,
          {"\n"}{"});"}
        </code>
      </pre>
    </div>
  );
}

/* ---------------- page ---------------- */

export default function Landing() {
  return (
    <>
      <ScrollFX />

      {/* ------------------------------ HERO ------------------------------ */}
      <section className="lm-hero">
        <div className="lm-hero-art-wrap" aria-hidden="true">
          <img className="lm-hero-art" src="/img/lm-hero-flow.png" alt="" data-parallax />
        </div>
        <HeroWaves />
        <div className="lm-wrap lm-hero-inner">
          <div className="lm-hero-copy" data-fade>
            <Reveal>
              <span className="lm-pill"><i className="lm-pill-dot" />Testnet demo · No real money · Unaudited</span>
              <h1 className="lm-h1">Chip in for what matters, and know it went there.</h1>
              <p className="lm-body lm-hero-sub">
                Raise or set aside money for one fee. It can only go to the school
                you name.
              </p>
              <div className="lm-hero-actions">
                <Link href="/demo" className="lm-btn lm-btn-dark">
                  Start a lock
                  <IconArrow />
                </Link>
                <a href="#how-it-works" className="lm-btn lm-btn-ghost">
                  See how it works
                </a>
              </div>
            </Reveal>
          </div>
        </div>
        <a className="lm-scroll-cue" href="#problem">
          <span>Scroll to explore</span>
          <i aria-hidden="true" />
        </a>
      </section>

      {/* ---------------------------- PROBLEM ----------------------------- */}
      <section className="lm-sec lm-prob" id="problem">
        <div className="lm-wrap lm-split">
          <Reveal>
            <div className="lm-sec-head">
              <span className="lm-pill">The problem</span>
              <h2 className="lm-h2">
                You sent the money.
                <br />
                But did it reach the school?
              </h2>
              <p className="lm-body">
                Once a payment leaves your hands, you have little control over how
                it is used. Earmarked gives every contribution a clear destination.
              </p>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="lm-prob-art" aria-hidden="true">
              <div className="lm-prob-grid" />
              <div className="lm-prob-card lm-prob-card-back">
                <span className="lm-prob-back-ico">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M5 12h13M13 6l6 6-6 6" stroke="#8a8a86" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div className="lm-prob-card-txt">
                  <b>Bank transfer</b>
                  <span>$2,000 · sent</span>
                </div>
                <span className="lm-prob-ok">Sent</span>
              </div>
              <svg className="lm-prob-dash" viewBox="0 0 220 120" fill="none">
                <path
                  d="M14 96 C 70 96 96 30 150 24 C 176 21 196 22 208 22"
                  stroke="#b9b9b7"
                  strokeWidth="2"
                  strokeDasharray="2 8"
                  strokeLinecap="round"
                />
                <circle cx="14" cy="96" r="5" fill="#101113" />
                <circle cx="208" cy="22" r="5" fill="#101113" />
              </svg>
              <div className="lm-prob-card lm-prob-card-front">
                <span className="lm-prob-alert">!</span>
                <div className="lm-prob-card-txt">
                  <b>Where did it land?</b>
                  <span>No named destination on the payment.</span>
                </div>
                <span className="lm-prob-warn">Unknown</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* --------------------------- HOW IT WORKS -------------------------- */}
      <section className="lm-sec" id="how-it-works">
        <div className="lm-wrap">
          <Reveal>
            <div className="lm-sec-head">
              <span className="lm-pill">How it works</span>
              <h2 className="lm-h2">Three steps. One clear destination.</h2>
            </div>
          </Reveal>
          <Flow
            icons={[
              <IconSchool key="s" />,
              <IconPeople key="p" />,
              <IconCheckCircle key="c" />,
            ]}
          />
        </div>
      </section>

      {/* ------------------------ FLEXIBLE CONTRIBUTIONS ------------------- */}
      <section className="lm-sec lm-locks-sec" id="contributions">
        <div className="lm-wrap lm-split">
          <Reveal>
            <div className="lm-sec-head">
              <span className="lm-pill">Flexible contributions</span>
              <h2 className="lm-h2">
                Pay your part.
                <br />
                Or bring everyone together.
              </h2>
              <p className="lm-body">
                A personal lock lets you set aside money for an upcoming payment. A
                shared lock brings others into the journey with you.
              </p>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="lm-locks">
              <div className="lm-lock">
                <div className="lm-lock-name">Your Lock</div>
                <div className="lm-lock-amount">
                  <b>$2,000</b>
                  <span>/$3,000</span>
                </div>
                <div className="lm-lock-bar-row">
                  <div className="lm-lock-bar">
                    <i style={{ width: "67%" }} />
                  </div>
                  <span className="lm-lock-pct">67%</span>
                </div>
                <div className="lm-lock-foot">
                  <span className="lm-lock-when">
                    <IconCalendar />
                    12 days left
                  </span>
                  <span className="lm-arrow-ico">
                    <IconArrow size={17} />
                  </span>
                </div>
              </div>
              <div className="lm-lock">
                <div className="lm-lock-name">Group Lock</div>
                <div className="lm-lock-amount">
                  <b>$4,800</b>
                  <span>/$6,000</span>
                </div>
                <div className="lm-lock-bar-row">
                  <div className="lm-lock-bar">
                    <i style={{ width: "80%" }} />
                  </div>
                  <span className="lm-lock-pct">80%</span>
                </div>
                <div className="lm-lock-foot">
                  <span className="lm-lock-people">
                    <span className="lm-avatars" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="lm-plus">+5</span>
                  </span>
                  <span className="lm-lock-when">
                    <IconCalendar />
                    12 days left
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------ CONTROL AND PROTECTION ------------------- */}
      <section className="lm-sec lm-control" id="control">
        <div className="lm-wrap lm-split">
          <Reveal>
            <div className="lm-console-wrap" aria-hidden="true">
              <div className="lm-console">
                <div className="lm-console-head">
                  <span className="lm-console-ico">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                      <rect x="5" y="10.5" width="14" height="10" rx="2.6" fill="currentColor" />
                      <path d="M8 10V7.8A4 4 0 0 1 16 7.8V10" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                  <div className="lm-console-title">
                    <b>Tuition lock</b>
                    <span>Westwood Academy</span>
                  </div>
                  <span className="lm-console-chip">Active</span>
                </div>
                <div className="lm-console-bar">
                  <i style={{ width: "67%" }} />
                </div>
                <div className="lm-console-row">
                  <span className="lm-dot lm-dot-mint" />
                  <span className="lm-console-txt">
                    <b>Withdraw before deadline</b>
                    <span>Available while the lock is open</span>
                  </span>
                  <span className="lm-state lm-state-mint">Enabled</span>
                </div>
                <div className="lm-console-row">
                  <span className="lm-dot lm-dot-amber" />
                  <span className="lm-console-txt">
                    <b>Release to the school</b>
                    <span>When the target is met and payment is due</span>
                  </span>
                  <span className="lm-state lm-state-amber">Manual</span>
                </div>
                <div className="lm-console-row">
                  <span className="lm-dot lm-dot-navy" />
                  <span className="lm-console-txt">
                    <b>Named beneficiary</b>
                    <span>Set at creation, visible to every contributor</span>
                  </span>
                  <span className="lm-state lm-state-navy">Fixed</span>
                </div>
              </div>
              <div className="lm-console-badge">
                <span className="lm-console-badge-ico">
                  <IconCheckSm size={13} />
                </span>
                Protected
              </div>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div>
              <span className="lm-pill">Control and protection</span>
              <h2 className="lm-h2" style={{ margin: "20px 0 0" }}>
                Your contribution stays yours until it&rsquo;s paid.
              </h2>
              <div className="lm-checks">
                <div className="lm-check">
                  <span className="lm-check-ico">
                    <IconCheckSm />
                  </span>
                  <p>
                    <b>A defined destination.</b> Funds are restricted to the
                    school named when the lock is created.
                  </p>
                </div>
                <div className="lm-check">
                  <span className="lm-check-ico">
                    <IconCheckSm />
                  </span>
                  <p>
                    <b>Control until release.</b> Withdraw your contribution
                    before payment.
                  </p>
                </div>
                <div className="lm-check">
                  <span className="lm-check-ico">
                    <IconCheckSm />
                  </span>
                  <p>
                    <b>A clear end date.</b> Eligible unspent contributions can be
                    returned after the deadline.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* --------------------------- TRANSPARENCY -------------------------- */}
      <section className="lm-sec lm-trans" id="transparency">
        <div className="lm-wrap lm-split">
          <Reveal>
            <div className="lm-sec-head">
              <span className="lm-pill">Transparency</span>
              <h2 className="lm-h2">
                Every contribution.
                <br />
                Every payment.
                <br />
                Accounted for.
              </h2>
              <p className="lm-body">
                No chasing people for updates. Contributors can see payment
                progress and access a shared record of who contributed, how much
                was paid and when.
              </p>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="lm-receipt">
              <div className="lm-receipt-head">
                <span className="lm-receipt-ok">
                  <IconCheckSm size={18} />
                </span>
                <div className="lm-receipt-txt">
                  <b>Payment Confirmed</b>
                  <span>$6,000 settled to Westwood Academy</span>
                </div>
              </div>
              <div className="lm-receipt-rows">
                <div className="lm-receipt-row">
                  <i className="lm-rav lm-rav-mint" />
                  <span className="lm-receipt-who">You</span>
                  <b>$2,000</b>
                  <span className="lm-receipt-paid">Paid</span>
                </div>
                <div className="lm-receipt-row">
                  <i className="lm-rav lm-rav-amber" />
                  <span className="lm-receipt-who">Amara</span>
                  <b>$1,400</b>
                  <span className="lm-receipt-paid">Paid</span>
                </div>
                <div className="lm-receipt-row">
                  <i className="lm-rav lm-rav-violet" />
                  <span className="lm-receipt-who">Group of 8</span>
                  <b>$2,600</b>
                  <span className="lm-receipt-paid">Paid</span>
                </div>
              </div>
              <div className="lm-receipt-meta">
                <span>
                  <IconCalendar />
                  12 Dec, 2026
                </span>
                <span>
                  <IconClock />
                  5:24 PM
                </span>
                <Link href="/demo" className="lm-receipt-link">
                  View receipt
                  <IconArrow size={14} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------- FOR DEVELOPERS ------------------------- */}
      <section className="lm-sec" id="proof">
        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "0 24px" }}>
          <Proof />
        </div>
      </section>

      <section className="lm-sec lm-dev" id="developers">
        <div className="lm-dev-bg" aria-hidden="true">
          <Waveform />
          <span className="lm-dev-signal" />
        </div>
        <div className="lm-wrap lm-split lm-dev-split">
          <Reveal>
            <div className="lm-sec-head">
              <span className="lm-pill lm-pill-dark">For developers</span>
              <h2 className="lm-h2">
                Make payments that stay true to their purpose.
              </h2>
              <p className="lm-body lm-body-dark">
                Give your application the ability to create purpose-restricted
                payment flows, define beneficiaries and manage fund releases.
              </p>
              <div style={{ marginTop: 28 }}>
                <Link href="/quickstart" className="lm-btn lm-btn-light">
                  Explore the developer docs
                  <IconArrow />
                </Link>
              </div>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <CodeCard />
          </Reveal>
        </div>
      </section>

      {/* ------------------------------ USES ------------------------------- */}
      <section className="lm-sec" id="uses">
        <div className="lm-wrap">
          <Reveal>
            <div className="lm-sec-head">
              <span className="lm-pill">What it can be used for</span>
              <h2 className="lm-h2">
                One payment primitive.
                <br />
                More ways to use it.
              </h2>
            </div>
          </Reveal>
          <div className="lm-uses">
            <Reveal>
              <Link href="/demo" className="lm-use lm-use--school">
                <div className="lm-use-scene" aria-hidden="true">
                  <div className="lm-mock">
                    <div className="lm-mock-head">
                      <span className="lm-mock-ico lm-mock-ico-mint">
                        <IconSchool size={16} />
                      </span>
                      <span className="lm-mock-name">
                        <b>Westwood Academy</b>
                        <i>Tuition lock</i>
                      </span>
                    </div>
                    <div className="lm-mock-amount">
                      <b>$4,020</b>
                      <span>of $6,000</span>
                    </div>
                    <div className="lm-mock-bar">
                      <i style={{ width: "67%" }} />
                    </div>
                    <div className="lm-mock-foot">
                      <span>12 days left</span>
                      <span className="lm-mock-avs">
                        <i />
                        <i />
                        <i />
                        +5
                      </span>
                    </div>
                  </div>
                  <div className="lm-toast">
                    <span className="lm-toast-ico lm-toast-ico-mint">
                      <IconCheckSm size={12} />
                    </span>
                    Payment released
                  </div>
                  <span className="lm-use-corner">
                    <IconArrow size={16} />
                  </span>
                </div>
                <div className="lm-use-body">
                  <span className="lm-use-ico">
                    <IconSchool size={24} />
                  </span>
                  <div>
                    <div className="lm-use-title">School fees</div>
                    <span className="lm-use-chip">Live demo</span>
                  </div>
                  <span className="lm-use-arrow">
                    <IconArrow size={20} />
                  </span>
                </div>
              </Link>
            </Reveal>
            <Reveal delay={90}>
              <div className="lm-use lm-use--medical">
                <div className="lm-use-scene" aria-hidden="true">
                  <div className="lm-mock">
                    <div className="lm-mock-head">
                      <span className="lm-mock-ico lm-mock-ico-violet">
                        <IconMedical size={15} />
                      </span>
                      <span className="lm-mock-name">
                        <b>City Clinic</b>
                        <i>Consultation lock</i>
                      </span>
                    </div>
                    <div className="lm-mock-amount">
                      <b>$1,850</b>
                      <span>total locked</span>
                    </div>
                    <div className="lm-mock-status">
                      <span className="lm-mock-chip">Due</span>
                      <span className="lm-mock-date">
                        <IconCalendar />
                        14 Jan, 2027
                      </span>
                    </div>
                  </div>
                  <div className="lm-toast">
                    <span className="lm-toast-ico lm-toast-ico-amber">
                      <IconClock size={12} />
                    </span>
                    Payments scheduled
                  </div>
                  <span className="lm-use-corner">
                    <IconArrow size={16} />
                  </span>
                </div>
                <div className="lm-use-body">
                  <span className="lm-use-ico">
                    <IconMedical size={22} />
                  </span>
                  <div>
                    <div className="lm-use-title">Medical bills</div>
                    <span className="lm-use-chip">Planned</span>
                  </div>
                  <span className="lm-use-arrow">
                    <IconArrow size={20} />
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* --------------------------- NEXT STEP ---------------------------- */}
      <section className="lm-sec lm-end" id="next-step">
        <div className="lm-wrap">
          <Reveal>
            <div className="lm-end-panel">
              <div className="lm-end-orbit" aria-hidden="true">
                <i />
                <i />
                <span />
              </div>
              <div className="lm-end-copy">
                <span className="lm-pill lm-pill-dark">One clear next step</span>
                <h2 className="lm-h2">See the whole journey for yourself.</h2>
                <p className="lm-body">
                  Open a testnet lock, bring people in, and follow a payment
                  through to its destination.
                </p>
                <div className="lm-end-actions">
                  <Link href="/demo" className="lm-btn lm-btn-light">
                    Try the demo
                    <IconArrow />
                  </Link>
                  <Link href="/quickstart" className="lm-end-link">
                    Read the developer docs
                    <IconArrow size={14} />
                  </Link>
                </div>
                <span className="lm-end-note">Testnet only · Unaudited · No real money</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
