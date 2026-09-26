'use client';

/* ─────────────────────────────────────────────────────────────
   Cinematic Loader — Sakshi Dubey Portfolio
   Pure CSS keyframes + React state orchestration
   No Framer Motion required.
───────────────────────────────────────────────────────────── */
import { useState, useEffect, useRef } from 'react';

/* ─── Animation timing constants ─── */
const T = {
  MONO_IN:    130,   // S and D monogram appear (side by side)
  SAKSHI:    1150,   // S slides left + 'akshi' unfolds
  DUBEY:     1150,   // 'ubey' letters stagger reveal
  DOT_FALL:  1150,   // i-dot physics drop
  EXIT:      2500,   // loader begins fade-out
  DONE:      3000,   // onComplete fires (content emerges)
  STAGGER:     66,   // ms between each letter
};

/* ─── All CSS as a single template string ───
   (injected via <style> to avoid any build step)
*/
const LOADER_CSS = `
  /* ── Root overlay ── */
  .ldr {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #F4EEE6;
    /* allow i-dot to travel above the word without clipping */
    overflow-x: hidden;
    overflow-y: visible;
    will-change: opacity, filter;
    /* exit transition — toggled via .ldr--exit */
    transition:
      opacity  1.15s cubic-bezier(0.4, 0, 0.1, 1),
      filter   1.15s cubic-bezier(0.4, 0, 0.1, 1);
  }
  .ldr--exit {
    opacity: 0;
    filter: blur(10px);
    pointer-events: none;
  }

  /* ── Paper grain texture ── */
  .ldr__grain {
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0.048;
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.32 0 0 0 0 0.22 0 0 0 0 0.14 0 0 0 0.085 0'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>");
  }

  /* ── Radial vignette ── */
  .ldr__vig {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(
      ellipse 80% 68% at center,
      transparent 38%,
      rgba(190, 172, 148, 0.24) 100%
    );
  }

  /* ── Soft ambient light bloom (top-center) ── */
  .ldr__bloom {
    position: absolute;
    top: -8%;
    left: 50%;
    transform: translateX(-50%);
    width: 60%;
    height: 40%;
    background: radial-gradient(ellipse at center, rgba(224, 112, 64, 0.07) 0%, transparent 70%);
    pointer-events: none;
  }

  /* ── Gentle vertical float on the whole name group ── */
  @keyframes ldrFloat {
    0%, 100% { transform: translateY(0px);   }
    50%       { transform: translateY(-7px);  }
  }
  .ldr__float {
    display: flex;
    flex-direction: column;
    align-items: center;
    animation: ldrFloat 5.8s ease-in-out infinite;
    will-change: transform;
  }

  /* ── Name row: S+D tight in phase 1; opens up when Dubey expands ── */
  .ldr__row {
    display: flex;
    align-items: baseline;
    justify-content: center;
    flex-wrap: nowrap;
    gap: 0.12em;
    overflow: visible;
    transition: gap 0.95s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .ldr__row.ldr__row--open {
    gap: clamp(10px, 2.2vw, 32px);
  }

  /* ── Each word group ── */
  .ldr__word {
    display: inline-flex;
    align-items: baseline;
    position: relative;
    overflow: visible;
  }

  /* S sits in a wrapper so we can slide it left without fighting monoIn keyframes */
  .ldr__s-wrap {
    display: inline-block;
    transition: transform 1.05s cubic-bezier(0.16, 1, 0.3, 1);
    will-change: transform;
  }
  .ldr__s-wrap--slide {
    transform: translateX(clamp(0px, -0.52em, -42px));
  }

  /* ── Base letter style ──
     line-height: 1 keeps all baselines / tittle math consistent (tight line box).
     Descenders (y) still clear at this display size. */
  .ldr__l {
    display: inline-block;
    font-family: var(--font-serif);
    font-optical-sizing: auto;
    font-style: italic;
    font-weight: 400;
    font-size: clamp(50px, 10.2vw, 122px);
    color: #2A1D16;
    line-height: 1;
    letter-spacing: -0.026em;
    will-change: transform, opacity, filter;
    /* no default transition — each variant handles its own */
  }

  /* ─────────────────────────────────────────
     MONOGRAM LETTERS: S and D
     Enter with blur-to-focus, scale, warm glow
  ───────────────────────────────────────── */
  @keyframes monoIn {
    0%   {
      opacity: 0;
      filter: blur(18px);
      transform: scale(0.86);
      text-shadow: none;
    }
    48%  {
      text-shadow:
        0 0 36px rgba(184, 106, 61, 0.46),
        0 0 72px rgba(184, 106, 61, 0.22),
        0 0 120px rgba(184, 106, 61, 0.1);
    }
    100% {
      opacity: 1;
      filter: blur(0);
      transform: scale(1);
      text-shadow:
        0 0 24px rgba(184, 106, 61, 0.18);
    }
  }

  .ldr__init { opacity: 0; }
  .ldr__init.on {
    animation: monoIn 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
  /* D appears 150ms after S for sequential feel */
  .ldr__d.on { animation-delay: 150ms; }

  /* ─────────────────────────────────────────
     REST LETTERS: akshi, ubey
     Staggered upward-fade from translateY + blur
  ───────────────────────────────────────── */
  /* Rest letters: collapsed in monogram phase (no layout width), then unfold */
  .ldr__rest {
    display: inline-block;
    opacity: 0;
    max-width: 0;
    margin: 0;
    padding: 0;
    overflow: hidden;
    vertical-align: baseline;
    transform: translateY(0.22em);
    filter: blur(6px);
    transition:
      max-width 0.85s cubic-bezier(0.16, 1, 0.3, 1),
      opacity   0.68s cubic-bezier(0.16, 1, 0.3, 1),
      transform 0.76s cubic-bezier(0.16, 1, 0.3, 1),
      filter    0.58s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .ldr__rest.on {
    opacity: 1;
    max-width: 1.15em;
    transform: translateY(0);
    filter: blur(0);
  }

  /* ─────────────────────────────────────────
     Dotless-i: stem + falling dot
     - iwrap matches .ldr__l font metrics (same clamp) so flex baseline matches.
     - line-height: 1 on istem so the positioning box ≈ glyph box (not tall
       line-gap). Otherwise bottom:100% anchors to line-box top → dot sky-high.
     - U+0131 can sit slightly high in some cuts; micro nudge + text-bottom.
  ───────────────────────────────────────── */
  .ldr__iwrap {
    display: inline-block;
    vertical-align: baseline;
    font-family: var(--font-serif);
    font-style: italic;
    font-weight: 400;
    font-size: clamp(50px, 10.2vw, 122px);
    line-height: 1;
    letter-spacing: -0.026em;
    color: #2A1D16;
    overflow: visible;
  }

  .ldr__istem {
    position: relative;
    display: inline-block;
    vertical-align: baseline;
    line-height: 1;
    overflow: visible;
  }

  .ldr__istem .ldr__l {
    display: inline-block;
    vertical-align: baseline;
    font-size: 1em;
    line-height: 1;
  }

  /* Dotless i: collapse width; when open, no vertical clipping */
  .ldr__istem .ldr__rest {
    max-width: 0;
    overflow: hidden;
  }
  .ldr__istem .ldr__rest.on {
    max-width: 0.65em;
    overflow: visible;
    /* U+0131 metrics sit slightly high vs a–h in Fraunces; single nudge to shared baseline */
    transform: translateY(0.0em);
  }

  /*
    Tittle: top + em from istem’s tight box (line-height:1), not bottom:100% of a
    tall line box — avoids dot floating at cap-height.
  */
  .ldr__dot {
    position: absolute;
    font-size: inherit;
    left: 76%;
    top:  0.15em;
    width: clamp(9px, 0.72vw, 14px);
    height: clamp(9px, 0.72vw, 14px);
    border-radius: 50%;
    background: #B86A3D;
    box-shadow: 0 0 0 1px rgba(42, 29, 22, 0.06);
    z-index: 3;
    pointer-events: none;
    opacity: 0;
    bottom: auto;
    transform: translateX(-50%) translateY(calc(-1 * clamp(56px, 5.5vw, 100px))) scale(1, 1);
    transform-origin: center center;
    will-change: transform, opacity;
  }

  /*
    Physics bounce — keep translateX(-50%) on every frame for stable centering
  */
  @keyframes ldrDot {
    0%   { transform: translateX(-50%) translateY(calc(-1 * clamp(56px, 5.5vw, 100px))) scale(1, 1);     opacity: 0; }
    5%   { opacity: 1; }
    52%  { transform: translateX(-50%) translateY(0) scale(1.45, 0.58); animation-timing-function: cubic-bezier(0, 0, 0.2, 1); }
    65%  { transform: translateX(-50%) translateY(clamp(-10px, -0.85vw, -6px)) scale(0.82, 1.22); }
    76%  { transform: translateX(-50%) translateY(0) scale(1.18, 0.86); }
    85%  { transform: translateX(-50%) translateY(clamp(-4px, -0.35vw, -2px)) scale(0.94, 1.08); }
    92%  { transform: translateX(-50%) translateY(0) scale(1.04, 0.98); }
    100% { transform: translateX(-50%) translateY(0) scale(1, 1); opacity: 1; }
  }

  .ldr__dot.fall {
    animation: ldrDot 1.22s cubic-bezier(0.4, 0, 0.7, 0) forwards;
  }

  /* ── Vertical separator between names ── */
  .ldr__sep {
    flex-shrink: 0;
    align-self: center;
    width: 1px;
    height: clamp(34px, 5.4vw, 64px);
    background: linear-gradient(to bottom, transparent, #B86A3D 50%, transparent);
    opacity: 0;
    transition: opacity 0.9s ease;
  }
  .ldr__sep.on { opacity: 0.26; }

  /* ── Thin rule beneath the name ── */
  .ldr__rule {
    height: 1px;
    width: 0;
    margin-top: clamp(10px, 1.5vw, 18px);
    background: linear-gradient(to right, transparent, #B86A3D 50%, transparent);
    opacity: 0.26;
    transition: width 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.28s;
  }
  .ldr__rule.on { width: clamp(160px, 28vw, 340px); }

  /* ── Handwritten tagline ── */
  .ldr__tag {
    margin-top: clamp(14px, 2.2vw, 26px);
    font-family: var(--font-script);
    font-size: clamp(14px, 2.1vw, 19px);
    color: #B86A3D;
    letter-spacing: 0.07em;
    opacity: 0;
    transform: translateY(10px);
    transition:
      opacity   0.95s ease 0.38s,
      transform 0.95s cubic-bezier(0.16, 1, 0.3, 1) 0.38s;
  }
  .ldr__tag.on {
    opacity: 0.62;
    transform: translateY(0);
  }

  /* ── Mobile: hide separator ── */
  @media (max-width: 480px) {
    .ldr__sep { display: none; }
    .ldr__row { gap: 4px; }
  }
`;

/* ─────────────────────────────────────────────────────────────
   Loader Component
───────────────────────────────────────────────────────────── */
export function Loader({ onComplete }) {
  const [phase, setPhase] = useState(0);
  const [exiting, setExiting] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), T.MONO_IN),
      setTimeout(() => setPhase(2), T.SAKSHI),
      setTimeout(() => setPhase(3), T.DUBEY),
      setTimeout(() => setPhase(4), T.DOT_FALL),
      setTimeout(() => setExiting(true), T.EXIT),
      setTimeout(() => onCompleteRef.current && onCompleteRef.current(), T.DONE),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const p = phase;

  /* Helper: build class string */
  const cls = (...parts) => parts.filter(Boolean).join(' ');

  /* Transition-delay string for staggered letters */
  const delay = (i, active) => ({
    transitionDelay: active ? `${i * T.STAGGER}ms` : '0ms',
  });

  return (
    <>
      <style>{LOADER_CSS}</style>

      <div
        className={cls('ldr', exiting && 'ldr--exit')}
        aria-label="Loading Sakshi Dubey portfolio"
        role="status"
        aria-live="polite"
      >
        {/* Atmosphere layers */}
        <div className="ldr__bloom"  aria-hidden="true" />
        <div className="ldr__grain"  aria-hidden="true" />
        <div className="ldr__vig"    aria-hidden="true" />

        {/* Name group — floats gently */}
        <div className="ldr__float">
          <div className={cls('ldr__row', p >= 3 && 'ldr__row--open')}>

            {/* ── SAKSHI ── */}
            <span className="ldr__word">

              {/* S — beside D first, then slides left as “akshi” unfolds */}
              <span className={cls('ldr__s-wrap', p >= 2 && 'ldr__s-wrap--slide')}>
                <span className={cls('ldr__l', 'ldr__init', p >= 1 && 'on')}>
                  S
                </span>
              </span>

              {/* a · k · s · h */}
              {['a','k','s','h'].map((letter, i) => (
                <span
                  key={i}
                  className={cls('ldr__l', 'ldr__rest', p >= 2 && 'on')}
                  style={delay(i, p >= 2)}
                >
                  {letter}
                </span>
              ))}

              {/* Dotless-i stem + falling dot (dot positioned to stem box) */}
              <span className="ldr__iwrap">
                <span className="ldr__istem">
                  <span
                    className={cls('ldr__l', 'ldr__rest', p >= 2 && 'on')}
                    style={delay(4, p >= 2)}
                  >
                    ı
                  </span>
                  <span className={cls('ldr__dot', p >= 4 && 'fall')} aria-hidden="true" />
                </span>
              </span>
            </span>

            {/* ── DUBEY ── */}
            <span className="ldr__word">

              {/* D — monogram initial */}
              <span className={cls('ldr__l', 'ldr__init', 'ldr__d', p >= 1 && 'on')}>
                D
              </span>

              {/* u · b · e · y */}
              {['u','b','e','y'].map((letter, i) => (
                <span
                  key={i}
                  className={cls('ldr__l', 'ldr__rest', p >= 3 && 'on')}
                  style={delay(i, p >= 3)}
                >
                  {letter}
                </span>
              ))}
            </span>

          </div>{/* .ldr__row */}

          {/* Decorative thin rule */}
          <div className={cls('ldr__rule', p >= 3 && 'on')} aria-hidden="true" />

        </div>{/* .ldr__float */}

        {/* Handwritten tagline */}
        <p className={cls('ldr__tag', p >= 3 && 'on')}>
          development · design · marketing
        </p>

      </div>
    </>
  );
}
