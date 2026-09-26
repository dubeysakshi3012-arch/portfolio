'use client';

import { useState, useEffect, useRef } from 'react';
import {
  CartProvider,
  useCart,
  makeCartItem,
  AddBtn,
} from '@/components/cart/CartProvider';
import { Loader } from '@/components/Loader';
import {
  useTweaks,
  TweaksPanel,
  TweakSection,
  TweakSelect,
  TweakColor,
} from '@/components/tweaks/tweaks-panel';

// ---------- Small primitives ----------

const Tape = ({ style, color = 'rgba(217, 184, 120, 0.55)', width = 110, rotate = -6 }) => (
  <div
    aria-hidden
    style={{
      position: 'absolute',
      width,
      height: 26,
      background: color,
      transform: `rotate(${rotate}deg)`,
      boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
      mixBlendMode: 'multiply',
      ...style,
    }}
  />
);

const Stamp = ({ children, color = '#9b2d1f', rotate = -8, style }) => (
  <div
    style={{
      display: 'inline-block',
      border: `2px solid ${color}`,
      color,
      padding: '6px 14px',
      fontFamily: 'var(--font-sans)',
      fontWeight: 600,
      fontSize: 11,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      transform: `rotate(${rotate}deg)`,
      opacity: 0.85,
      borderRadius: 999,
      ...style,
    }}
  >
    {children}
  </div>
);

// Playful section marker
const SectionMark = ({ num, label, kicker }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 32,
        height: 32,
        borderRadius: 999,
        background: 'var(--accent)',
        color: 'var(--paper)',
        fontFamily: 'var(--font-sans)',
        fontWeight: 700,
        fontSize: 12,
      }}
    >
      {num}
    </span>
    <span
      style={{
        fontFamily: 'var(--font-sans)',
        fontWeight: 600,
        fontSize: 13,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: 'var(--ink-soft)',
      }}
    >
      {label}
    </span>
    {kicker && <span style={{ flex: 1, height: 1, background: 'var(--rule)' }} />}
    {kicker && (
      <span
        style={{
          fontFamily: 'var(--font-script)',
          fontSize: 16,
          color: 'var(--ink-soft)',
        }}
      >
        {kicker}
      </span>
    )}
  </div>
);

// ---------- ANNOUNCEMENT BAR ----------

const MARQUEE_ACCENT = '#C96A32';

const MARQUEE_ITEMS = [
  <><span style={{ color: MARQUEE_ACCENT }}>⚡</span> Your Brand Called... It Needs a Better Website.</>,
  <>Websites Starting at Just <strong style={{ color: MARQUEE_ACCENT }}>₹2,999</strong></>,
  <>Custom Apps • Websites • Software</>,
  <>Ads That Actually <span style={{ color: MARQUEE_ACCENT }}>Convert</span></>,
  <>Social Media That Actually <span style={{ color: MARQUEE_ACCENT }}>Grows</span></>,
  <>Let&apos;s Build Something <span style={{ color: MARQUEE_ACCENT }}>Crazy</span>.</>,
  <><span style={{ color: MARQUEE_ACCENT }}>Free</span> Consultation Available</>,
];

const MarqueeSequence = ({ copyKey, ariaHidden }) => (
  <span aria-hidden={ariaHidden} style={{ display: 'inline-flex', alignItems: 'center' }}>
    {MARQUEE_ITEMS.map((item, i) => (
      <span key={`${copyKey}-${i}`} style={{ display: 'inline-flex', alignItems: 'center' }}>
        <span style={{ padding: '0 16px' }}>{item}</span>
        <span
          className="marquee-sep"
          style={{
            color: MARQUEE_ACCENT,
            textShadow: '0 0 6px rgba(201,106,50,0.65), 0 0 14px rgba(201,106,50,0.35)',
            animationDelay: `${(i * 0.37) % 2.6}s`,
          }}
        >
          ✦
        </span>
      </span>
    ))}
  </span>
);

const AnnouncementBar = () => (
  <div
    className="marquee-outer"
    style={{
      height: 32,
      display: 'flex',
      alignItems: 'center',
      background: 'linear-gradient(90deg, #1A0F09 0%, #2A160B 50%, #1A0F09 100%)',
      borderBottom: '1px solid rgba(201,106,50,0.3)',
    }}
  >
    <div
      className="marquee-track"
      style={{
        fontFamily: 'var(--font-sans)',
        fontWeight: 700,
        fontSize: 10,
        letterSpacing: '0.09em',
        textTransform: 'uppercase',
        color: '#F8F1E8',
      }}
    >
      <MarqueeSequence copyKey="a" />
      <MarqueeSequence copyKey="b" ariaHidden="true" />
    </div>
  </div>
);

// ---------- HERO ----------

const Hero = () => (
  <section id="hero" style={{ position: 'relative', padding: '28px 64px 72px', overflow: 'hidden' }} data-screen-label="01 Hero">
    {/* editorial deck to anchor the top area without bringing back a nav bar */}
    <div
      data-mobile-masthead
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 18,
        paddingBottom: 20,
        marginBottom: 24,
        borderBottom: '1px solid var(--rule)',
      }}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          fontFamily: 'var(--font-sans)',
          fontWeight: 600,
          fontSize: 11,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--ink-soft)',
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ width: 8, height: 8, borderRadius: 999, background: 'var(--accent)', display: 'inline-block' }} />
        Creative studio
      </span>
      <span
        style={{
          fontFamily: 'var(--font-script)',
          fontSize: 22,
          color: 'var(--ink)',
          transform: 'rotate(-2deg)',
          whiteSpace: 'nowrap',
        }}
      >
        designed to be remembered
      </span>
    </div>

    {/* main hero grid */}
    <div
      data-mobile-stack
      style={{
        display: 'grid',
        gridTemplateColumns: '1.4fr 1fr',
        gap: 56,
        alignItems: 'start',
      }}
    >
      {/* LEFT — type-led headline */}
      <div>
        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontWeight: 400,
            fontSize: 'clamp(40px, 4.9vw, 88px)',
            lineHeight: 0.94,
            letterSpacing: '-0.02em',
            margin: 0,
            color: 'var(--ink)',
          }}
        >
          Built for{' '}
          <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>
            clicks.
          </em>
          <br />
          Designed for{' '}
          <span style={{ position: 'relative', display: 'inline-block' }}>
            growth.
            <svg
              viewBox="0 0 240 18"
              style={{
                position: 'absolute',
                left: -6,
                bottom: -10,
                width: '108%',
                height: 18,
              }}
            >
              <path
                d="M2 12 Q 60 2, 120 9 T 238 8"
                stroke="var(--accent)"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>

        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 18,
            lineHeight: 1.7,
            color: 'var(--ink-soft)',
            maxWidth: 520,
            marginTop: 36,
          }}
        >
          I'm <strong style={{ color: 'var(--ink)', fontWeight: 600 }}>Sakshi Dubey</strong> based
          in Ghaziabad, India. I build custom apps, software, websites, and
          portfolios and help brands run their social media and ads across
          Facebook, Google, and beyond.
        </p>

        {/* meta row */}
        <div
          data-mobile-stats
          style={{
            display: 'flex',
            gap: 32,
            marginTop: 40,
            paddingTop: 24,
            borderTop: '1px solid var(--rule)',
            fontFamily: 'var(--font-sans)',
            fontSize: 12,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--ink-soft)',
          }}
        >
          <div>
            <div style={{ fontSize: 30, fontFamily: 'var(--font-serif)', color: 'var(--ink)', textTransform: 'none', letterSpacing: '-0.02em', fontWeight: 500 }}>1+</div>
            <div style={{ marginTop: 4, fontWeight: 500 }}>Years in the field</div>
          </div>
          <div>
            <div style={{ fontSize: 30, fontFamily: 'var(--font-serif)', color: 'var(--ink)', textTransform: 'none', letterSpacing: '-0.02em', fontWeight: 500 }}>4+</div>
            <div style={{ marginTop: 4, fontWeight: 500 }}>Brands shaped</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 14, marginTop: 40 }}>
          <a href="#pricing" style={primaryBtnStyle}>See pricing →</a>
          <a href="#work" style={ghostBtnStyle}>Browse work</a>
        </div>

        <div
          style={{
            display: 'inline-flex',
            flexDirection: 'column',
            gap: 12,
            marginTop: 20,
            padding: '22px 26px',
            background: 'linear-gradient(135deg, rgba(224,112,64,0.14), rgba(224,112,64,0.05))',
            border: '1.5px solid var(--accent)',
            borderRadius: 16,
            maxWidth: '100%',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: 12,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--accent)',
            }}
          >
            ✶ Website Offer
          </span>
          <span
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 25,
              fontWeight: 500,
              letterSpacing: '-0.01em',
              color: 'var(--ink)',
            }}
          >
            Custom Websites Starting At Just ₹2,999
          </span>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
            <a
              href="https://wa.me/917500673358"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '12px 22px',
                background: 'var(--ink)',
                color: 'var(--paper)',
                borderRadius: 999,
                textDecoration: 'none',
                fontFamily: 'var(--font-sans)',
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              WhatsApp us →
            </a>
            <a
              href="mailto:dubeysakshi3012@gmail.com"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '11px 22px',
                background: 'transparent',
                color: 'var(--ink)',
                border: '1.5px solid var(--rule)',
                borderRadius: 999,
                textDecoration: 'none',
                fontFamily: 'var(--font-sans)',
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              Email for details →
            </a>
          </div>
        </div>
      </div>

      {/* RIGHT — polaroid + handwritten note */}
      <div data-mobile-hero-col style={{ position: 'relative', minHeight: 560, width: "22em", margin: "auto" }}>
        {/* the polaroid */}
        <div
          data-mobile-polaroid
          style={{
            position: 'absolute',
            top: 12,
            left: 24,
            width: 340,
            background: '#fdfcf7',
            padding: '18px 18px 56px',
            boxShadow: '0 18px 30px -18px rgba(40,30,20,0.35), 0 2px 4px rgba(0,0,0,0.06)',
            transform: 'rotate(2.5deg)',
          }}
        >
          <div
            style={{
              width: '100%',
              aspectRatio: '3/4',
              backgroundImage: 'url(/assets/sakshi.png)',
              backgroundSize: 'cover',
              backgroundPosition: 'center 20%',
              filter: 'saturate(0.92) contrast(1.02)',
            }}
          />
          <div
            style={{
              marginTop: 14,
              fontFamily: 'var(--font-script)',
              fontSize: 22,
              color: 'var(--ink)',
              textAlign: 'center',
            }}
          >
            Sakshi Dubey
          </div>
          <Tape style={{ top: -16, left: '50%', marginLeft: -55 }} />
        </div>

        {/* sticky note */}
        <div
          data-mobile-stickynote
          style={{
            position: 'absolute',
            top: 488,
            left: -24,
            width: 220,
            background: '#f3e8b8',
            padding: '18px 20px',
            transform: 'rotate(-4deg)',
            boxShadow: '0 14px 22px -14px rgba(40,30,20,0.35)',
            fontFamily: 'var(--font-script)',
            fontSize: 18,
            lineHeight: 1.4,
            color: '#3a2c10',
          }}
        >
          currently working as
          <br />
          <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 18 }}>
            Web &amp; App Developer
          </span>{' '}
          + Marketing ✶
          <Tape style={{ top: -14, right: 24 }} color="rgba(255,255,255,0.7)" rotate={8} width={70} />
        </div>


        {/* handwritten arrow */}
        <div data-mobile-arrownote style={{ position: 'absolute', top: 230, right: "16em", width: 180 }}>
          <svg
            viewBox="0 0 220 90"
            style={{ width: 180, opacity: 0.7 }}
          >
            <path
              d="M10 80 Q 90 10, 200 30"
              stroke="var(--ink)"
              strokeWidth="1.5"
              fill="none"
              strokeDasharray="4 5"
            />
            <path d="M198 22 L 210 30 L 196 38" stroke="var(--ink)" strokeWidth="1.5" fill="none" />
          </svg>
          <div
            data-mobile-thatsme
            style={{
              marginTop: -40,
              marginLeft: 24,
              fontFamily: 'var(--font-script)',
              fontSize: 18,
              color: 'var(--ink)',
              transform: 'rotate(-6deg)',
            }}
          >
            that's me!
          </div>
        </div>
      </div>
    </div>
  </section>
);

const navLinkStyle = {
  color: 'var(--ink-soft)',
  textDecoration: 'none',
  fontFamily: 'var(--font-sans)',
  fontWeight: 500,
};

const primaryBtnStyle = {
  background: 'var(--ink)',
  color: 'var(--paper)',
  padding: '13px 26px',
  fontFamily: 'var(--font-sans)',
  fontWeight: 600,
  fontSize: 13,
  letterSpacing: '0.04em',
  textDecoration: 'none',
  borderRadius: 999,
  display: 'inline-block',
};

const ghostBtnStyle = {
  background: 'transparent',
  color: 'var(--ink)',
  padding: '12px 24px',
  border: '1.5px solid var(--ink)',
  fontFamily: 'var(--font-sans)',
  fontWeight: 600,
  fontSize: 13,
  letterSpacing: '0.04em',
  textDecoration: 'none',
  borderRadius: 999,
  display: 'inline-block',
};

// ---------- WORK ----------

const projects = [
  {
    title: 'Pure India Organics',
    tag: 'D2C wellness brand · Website + storefront',
    metric: 'Live on Web & Amazon',
    image: '/work/pure-india-organics.jpg',
    kind: 'Website',
    href: 'https://pureindiaorganics.com/',
  },
  {
    title: 'Busiman',
    tag: 'Office management app · Product website',
    metric: '100% free, live product',
    image: '/work/busiman.jpg',
    kind: 'Website',
    href: 'https://busiman.org',
  },
  {
    title: 'Kai',
    tag: 'AI social agent for LinkedIn · SaaS product site',
    metric: 'Live · 14-day free trial',
    image: '/work/kai-labs.jpg',
    kind: 'Website',
    href: 'https://labs.busiman.org',
  },
];

const ProjectCard = ({ p, i }) => {
  const tilt = [(-1.2), 0.8, -0.6, 1.4, -0.4, 0.6][i % 6];
  return (
    <a
      href={p.href || '#'}
      target={p.href ? '_blank' : undefined}
      rel={p.href ? 'noopener noreferrer' : undefined}
      style={{
        position: 'relative',
        background: '#fdfcf7',
        padding: 18,
        textDecoration: 'none',
        color: 'var(--ink)',
        boxShadow: '0 12px 24px -16px rgba(40,30,20,0.25), 0 1px 2px rgba(0,0,0,0.05)',
        transform: `rotate(${tilt}deg)`,
        transition: 'transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s',
        display: 'block',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'rotate(0deg) translateY(-6px)';
        e.currentTarget.style.boxShadow = '0 22px 40px -22px rgba(40,30,20,0.4), 0 2px 4px rgba(0,0,0,0.08)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = `rotate(${tilt}deg)`;
        e.currentTarget.style.boxShadow = '0 12px 24px -16px rgba(40,30,20,0.25), 0 1px 2px rgba(0,0,0,0.05)';
      }}
    >
      {/* site screenshot */}
      <div
        style={{
          width: '100%',
          aspectRatio: '4/5',
          backgroundImage: `url(${p.image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'top center',
          backgroundColor: 'var(--paper-2)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 12,
            bottom: 12,
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: 10,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: '#fdfcf7',
            background: 'rgba(20,16,10,0.6)',
            padding: '5px 9px',
            borderRadius: 4,
          }}
        >
          № {String(i + 1).padStart(2, '0')} / {p.kind}
        </div>
      </div>

      {/* caption */}
      <div style={{ paddingTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 21, lineHeight: 1.15, letterSpacing: '-0.01em' }}>
            {p.title}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 500,
              fontSize: 11,
              letterSpacing: '0.04em',
              color: 'var(--ink-soft)',
              marginTop: 5,
            }}
          >
            {p.tag}
          </div>
        </div>
        <div
          style={{
            fontFamily: 'var(--font-script)',
            fontSize: 20,
            color: 'var(--accent)',
            transform: 'rotate(-4deg)',
            flexShrink: 0,
            textAlign: 'right',
            maxWidth: '45%',
            lineHeight: 1.1,
          }}
        >
          {p.metric}
        </div>
      </div>

      <Tape
        style={{ top: -10, left: 30 }}
        rotate={-4 + (i % 3) * 3}
      />
    </a>
  );
};

const Work = () => {
  return (
    <section id="work" style={{ padding: '80px 64px', background: 'var(--paper)' }} data-screen-label="02 Work">
      <SectionMark num="02" label="Selected Work" kicker="a clipping file" />

      <div data-mobile-section-head style={{ marginBottom: 48 }}>
        <h2
          style={{
            fontFamily: 'var(--font-serif)',
            fontWeight: 400,
            fontSize: 'clamp(40px, 5vw, 76px)',
            lineHeight: 1,
            letterSpacing: '-0.02em',
            margin: 0,
            maxWidth: 720,
          }}
        >
          Three real launches, live on the internet right now.
        </h2>
      </div>

      <div
        data-mobile-work
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '64px 40px',
        }}
      >
        {projects.map((p, i) => (
          <ProjectCard key={p.title} p={p} i={i} />
        ))}
      </div>
    </section>
  );
};

// ---------- PRICING ----------

const RETAINER = {
  platforms: ['Instagram only', 'Instagram + Facebook', 'Instagram + Facebook + YouTube Shorts'],
  tiers: ['Lite', 'Standard', 'Full'],
  cells: [
    // Instagram only
    [
      {
        price: '5,000',
        bullets: ['12 posts · 4 reels', 'Captions + hashtags', 'Monthly report'],
        note: 'Organic only — no paid ads',
        ad: null,
      },
      {
        price: '10,000',
        bullets: ['20 posts · 8 reels', 'Stories · Hashtag strategy', 'Weekly report'],
        ad: { spend: '2,500', notes: ['~25,000–32,000 impressions', 'via Reels ads · CPM ₹80–100'] },
      },
      {
        price: '18,000',
        bullets: ['28 posts · 12 reels', 'Daily stories · Competitor audit', 'Weekly report'],
        ad: { spend: '6,000', notes: ['~60,000–75,000 impressions', 'via Reels + Feed ads · CPM ₹80–100'] },
      },
    ],
    // Instagram + Facebook
    [
      {
        price: '7,999',
        bullets: ['12 posts · 4 reels', 'Same content on both', 'Monthly report'],
        note: 'Organic only — no paid ads',
        ad: null,
      },
      {
        price: '14,999',
        bullets: ['20 IG + 20 FB posts', '8 reels · Stories · Strategy', 'Weekly report'],
        ad: { spend: '4,000', notes: ['IG ~20,000 impressions · CPM ₹100', 'FB ~200,000 impressions · CPM ₹10', '~220,000 total combined impressions'] },
      },
      {
        price: '25,999',
        bullets: ['28 IG + 28 FB posts', '12 reels · Daily stories', 'Competitor audit · Weekly report'],
        ad: { spend: '9,000', notes: ['IG ~45,000 · FB ~450,000 impressions', '~495,000 total combined impressions'] },
      },
    ],
    // Instagram + Facebook + YouTube Shorts
    [
      {
        price: '14,000',
        bullets: ['12 posts · 4 reels', '4 YouTube Shorts', 'Repurposed across all 3', 'Monthly report'],
        ad: { spend: '3,000', notes: ['IG ~10,000 · FB ~100,000', 'YT ~20,000 views · CPV ₹1.5', '~130,000 total impressions + views'] },
      },
      {
        price: '24,000',
        bullets: ['20 IG + 20 FB posts', '8 reels · 8 YouTube Shorts', 'Platform-specific content', 'Weekly report'],
        ad: { spend: '7,000', notes: ['IG ~25,000 · FB ~250,000', 'YT ~33,000 views · CPV ₹1.5', '~308,000 total impressions + views'] },
      },
      {
        price: '40,000',
        bullets: ['28 IG + 28 FB posts', '12 reels · 12 YouTube Shorts', 'Daily stories · Competitor audit', 'Weekly report + ROI'],
        ad: { spend: '15,000', notes: ['IG ~50,000 · FB ~500,000', 'YT ~66,000 views · CPV ₹1.5', '~616,000 total impressions + views'] },
      },
    ],
  ],
};

const DEV = {
  Websites: [
    { kind: 'Personal Portfolio', tag: 'Freelancers, students, creators', rows: [['Basic', '2,999'], ['Animated', '6,999'], ['Premium', '11,999']] },
    { kind: 'Business Landing Page', tag: 'Local businesses, startups', rows: [['Simple', '7,999'], ['Animated', '14,999'], ['+ Lead forms', '19,999']] },
    { kind: 'E-Commerce Store', tag: 'Sell products online', rows: [['Basic shop', '19,999'], ['Full store', '39,999'], ['Custom + CRM', '70,000+']] },
    { kind: 'Blog / News Site', tag: 'Writers, publications', rows: [['Standard', '9,999'], ['Custom CMS', '17,999']] },
  ],
  'Mobile Apps': [
    { kind: 'Booking App', tag: 'Salons, clinics, tutors', rows: [['Basic MVP', '39,999'], ['With payments', '69,999'], ['Full featured', '1,20,000']] },
    { kind: 'Delivery / Food App', tag: 'Restaurants, grocery, logistics', rows: [['Single vendor', '59,999'], ['Multi vendor', '1,50,000'], ['Full clone', '2,50,000+']] },
    { kind: 'Education / Quiz App', tag: 'Ed-tech, coaching institutes', rows: [['Basic', '29,999'], ['Video + tests', '69,999']] },
    { kind: 'Social / Community App', tag: 'Communities, niche networks', rows: [['Basic feed', '79,999'], ['Chat + posts', '1,50,000']] },
  ],
  'Custom Software': [
    { kind: 'Admin Dashboard / ERP', tag: 'Inventory, HR, billing, reports', rows: [['Basic dashboard', '24,999'], ['Full ERP modules', '79,999'], ['Enterprise', '2,00,000+']] },
    { kind: 'SaaS Product', tag: 'Subscriptions, multi-tenant', rows: [['MVP launch', '1,00,000'], ['Full product', '2,50,000+']] },
    { kind: 'Automation / Bot', tag: 'WhatsApp bot, scraper, scheduler', rows: [['Single workflow', '7,999'], ['Multi-step system', '24,999']] },
  ],
};

const ADDONS = [
  { name: 'Logo design', desc: '2 concepts, 3 revisions', price: '2,499' },
  { name: 'SEO setup', desc: 'On-page, meta, speed', price: '3,999' },
  { name: 'Domain + hosting', desc: '1 year, managed', price: '2,999' },
  { name: 'Rush delivery', desc: 'Half the standard time', price: '+30%' },
  { name: 'Monthly maintenance', desc: 'Updates, backups, fixes', price: '1,999/mo' },
  { name: 'Extra revision round', desc: 'Beyond plan limit', price: '499' },
];

// ── Trial Pack ──
const TrialPack = () => (
  <div
    data-mobile-ticket
    className="pricing-trial"
    style={{
      display: 'grid',
      gridTemplateColumns: '1fr 260px',
      background: 'var(--paper)',
      borderRadius: 4,
      overflow: 'hidden',
      boxShadow: '0 2px 0 var(--rule), 0 24px 48px -24px rgba(40,30,20,0.18)',
      position: 'relative',
    }}
  >
    {/* left */}
    <div style={{ padding: '44px 48px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 28 }}>
        {['3 posts', 'Captions + hashtags', '5 days delivery'].map((f) => (
          <span key={f} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', border: '1px solid var(--rule)', borderRadius: 999, fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink)', background: 'var(--paper-2)' }}>
            <span style={{ width: 5, height: 5, borderRadius: 999, background: 'var(--accent)', flexShrink: 0 }} />
            {f}
          </span>
        ))}
      </div>
      <h3 style={{ fontFamily: 'var(--font-serif)', fontWeight: 400, fontSize: 'clamp(30px, 3.2vw, 46px)', lineHeight: 1.1, letterSpacing: '-0.02em', margin: '0 0 16px', maxWidth: 560 }}>
        Try before you commit.{' '} <br />
        <em style={{ color: 'var(--ink-soft)' }}>3 real posts in 5 days.</em>
      </h3>
      <p style={{ fontFamily: 'var(--font-serif)', fontSize: 16, lineHeight: 1.6, color: 'var(--ink-soft)', maxWidth: 520, margin: '0 0 28px' }}>
        Designed for your brand, written in your voice. No plan required — just see the work and decide.
      </p>

      {/* <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 28 }}>
        {['3 custom posts', 'Captions + hashtags', 'Instagram-ready', '1 revision each', '5-day delivery'].map((f) => (
          <span key={f} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', border: '1px solid var(--rule)', borderRadius: 999, fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink)', background: 'var(--paper-2)' }}>
            <span style={{ width: 5, height: 5, borderRadius: 999, background: 'var(--accent)', flexShrink: 0 }} />
            {f}
          </span>
        ))}
      </div> */}
    </div>

    {/* right stub */}
    <div style={{ background: 'var(--ink)', padding: '44px 32px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 4 }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.3em', textTransform: 'uppercase', color: 'rgba(245,236,221,0.45)', marginBottom: 12 }}>
        one-time
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 3, lineHeight: 1 }}>
        <span style={{ fontFamily: 'var(--font-serif)', fontSize: 22, color: 'var(--paper)', marginTop: 10 }}>₹</span>
        <span style={{ fontFamily: 'var(--font-serif)', fontSize: 80, letterSpacing: '-0.04em', color: 'var(--paper)', lineHeight: 1 }}>499</span>
      </div>
      <div style={{ fontFamily: 'var(--font-script)', fontSize: 17, color: 'var(--accent)', marginTop: 6, marginBottom: 28 }}>
        no commitment
      </div>
      <div style={{ width: '100%' }}>
        <AddBtn dark item={makeCartItem('trial', 'Trial Pack', '3 posts trial', '499', { subtitle: '3 posts · 5 day delivery' })} label="Add trial" />
      </div>
    </div>
  </div>
);

// ── Retainer Cell ──
const RetainerCell = ({ cell, picked, platform }) => (
  <div
    className={'pricing-card' + (picked ? ' pricing-card--picked' : '')}
    style={{
      background: picked ? 'var(--ink)' : 'var(--paper)',
      border: picked ? 'none' : '1px solid var(--rule)',
      borderRadius: 4,
      padding: '32px 28px',
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      gap: 0,
      transition: 'transform 0.22s ease, box-shadow 0.22s ease',
      boxShadow: picked ? '0 32px 56px -24px rgba(40,30,20,0.45)' : '0 4px 12px -8px rgba(40,30,20,0.1)',
      transform: picked ? 'translateY(-10px)' : 'none',
      zIndex: picked ? 1 : 0,
    }}
  >
    {picked && (
      <div style={{ position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)', background: 'var(--accent)', color: 'var(--ink)', padding: '4px 16px', fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.24em', textTransform: 'uppercase', borderRadius: 999, whiteSpace: 'nowrap' }}>
        ★ Most popular
      </div>
    )}

    {/* tier */}
    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.3em', textTransform: 'uppercase', color: picked ? 'var(--accent)' : 'var(--ink-soft)', marginBottom: 20 }}>
      {cell.tierLabel}
    </div>

    {/* price */}
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 3, marginBottom: 8, lineHeight: 1 }}>
      <span style={{ fontFamily: 'var(--font-serif)', fontSize: 18, color: picked ? 'var(--paper)' : 'var(--ink)', marginTop: 6 }}>₹</span>
      <span style={{ fontFamily: 'var(--font-serif)', fontSize: 52, letterSpacing: '-0.03em', color: picked ? 'var(--paper)' : 'var(--ink)', lineHeight: 1 }}>{cell.price}</span>
    </div>
    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.2em', color: picked ? 'rgba(245,236,221,0.5)' : 'var(--ink-soft)', marginBottom: 24 }}>
      per month
    </div>

    {/* divider */}
    <div style={{ height: 1, background: picked ? 'rgba(245,236,221,0.12)' : 'var(--rule)', marginBottom: 20 }} />

    {/* features */}
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 11, marginBottom: 16 }}>
      {cell.bullets.map((b) => (
        <li key={b} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontFamily: 'var(--font-serif)', fontSize: 14, lineHeight: 1.45, color: picked ? 'rgba(245,236,221,0.85)' : 'var(--ink)' }}>
          <span style={{ flexShrink: 0, marginTop: 3, width: 14, height: 14, borderRadius: 999, background: picked ? 'var(--accent)' : 'var(--rule)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, color: picked ? 'var(--ink)' : 'var(--ink-soft)', fontFamily: 'var(--font-mono)' }}>✓</span>
          {b}
        </li>
      ))}
    </ul>

    {cell.note && (
      <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 12, color: picked ? 'rgba(245,236,221,0.5)' : 'var(--ink-soft)', marginBottom: 12 }}>
        {cell.note}
      </div>
    )}

    {cell.ad && (
      <div style={{ margin: '8px 0 16px', padding: '14px 16px', background: picked ? 'rgba(245,236,221,0.07)' : 'var(--paper-2)', borderLeft: `3px solid var(--accent)`, borderRadius: '0 3px 3px 0' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.26em', textTransform: 'uppercase', color: picked ? 'var(--accent)' : 'var(--ink-soft)', marginBottom: 6 }}>
          Ad budget included
        </div>
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: 20, color: picked ? 'var(--paper)' : 'var(--ink)', marginBottom: 4 }}>
          ₹{cell.ad.spend}<span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: picked ? 'rgba(245,236,221,0.45)' : 'var(--ink-soft)', marginLeft: 4 }}>/mo</span>
        </div>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 2 }}>
          {cell.ad.notes.map((n) => (
            <li key={n} style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.04em', color: picked ? 'rgba(245,236,221,0.45)' : 'var(--ink-soft)', lineHeight: 1.6 }}>
              {n}
            </li>
          ))}
        </ul>
      </div>
    )}

    <div style={{ marginTop: 'auto', paddingTop: 12 }}>
      <AddBtn
        dark={picked}
        item={makeCartItem('retainer', platform, cell.tierLabel + ' plan', cell.price + '/mo', { subtitle: cell.bullets.slice(0, 2).join(' · ') })}
        label={picked ? 'Pick this plan' : 'Add plan'}
      />
    </div>
  </div>
);

// ── Retainer ──
const Retainer = () => {
  const [pi, setPi] = useState(1);
  const platformShort = ['Instagram', 'IG + Facebook', 'IG + FB + YouTube'];
  const cells = RETAINER.cells[pi];
  const platform = RETAINER.platforms[pi];

  return (
    <div>
      {/* section head */}
      <div data-mobile-section-head style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24, marginBottom: 36 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 10 }}>
            Social Media Retainer
          </div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontWeight: 400, fontSize: 'clamp(28px, 3.6vw, 48px)', lineHeight: 1.05, letterSpacing: '-0.02em', margin: 0 }}>
            Monthly management.{' '}
            <em style={{ color: 'var(--ink-soft)' }}>Cancel anytime.</em>
          </h3>
        </div>
        <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 13, color: 'var(--ink-soft)', textAlign: 'right', maxWidth: 200 }}>
          One retainer at a time.<br />All plans include DM replies.
        </div>
      </div>

      {/* platform pills */}
      <div
        role="tablist"
        data-mobile-tabs
        style={{ display: 'flex', gap: 8, marginBottom: 40,overflowY: 'hidden' }}
      >
        {RETAINER.platforms.map((p, i) => (
          <button
            key={p}
            role="tab"
            aria-selected={pi === i}
            onClick={() => setPi(i)}
            style={{
              background: pi === i ? 'var(--ink)' : 'transparent',
              color: pi === i ? 'var(--paper)' : 'var(--ink)',
              border: '1px solid ' + (pi === i ? 'var(--ink)' : 'var(--rule)'),
              padding: '10px 20px',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              borderRadius: 999,
              transition: 'all 0.18s ease',
              whiteSpace: 'nowrap',
            }}
          >
            {platformShort[i]}
          </button>
        ))}
      </div>

      {/* 3 tier cards */}
      <div data-mobile-retainer style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, alignItems: 'start', paddingTop: 16 }}>
        {cells.map((cell, ci) => (
          <RetainerCell
            key={pi + '-' + ci}
            cell={{ ...cell, tierLabel: RETAINER.tiers[ci] }}
            picked={ci === 1}
            platform={platform}
          />
        ))}
      </div>

      <div style={{ marginTop: 36, textAlign: 'center', fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 14, color: 'var(--ink-soft)' }}>
        All plans include strategy, captions, hashtags, and a real human (me) managing your content.
      </div>
    </div>
  );
};

// ── Development Tabs ──
const DevAddBtn = ({ group, label, price }) => {
  const cart = useCart();
  const item = makeCartItem('dev', group, label, price);
  const inCart = cart.has(item.id);
  return (
    <button
      onClick={() => !inCart && cart.add(item)}
      disabled={inCart}
      style={{
        background: inCart ? 'transparent' : 'var(--ink)',
        color: inCart ? 'var(--ink-soft)' : 'var(--paper)',
        border: inCart ? '1px dashed var(--rule)' : 'none',
        cursor: inCart ? 'default' : 'pointer',
        padding: '5px 12px',
        fontFamily: 'var(--font-mono)',
        fontSize: 9,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        borderRadius: 999,
        whiteSpace: 'nowrap',
        transition: 'all 0.15s',
      }}
    >
      {inCart ? '✓ added' : '+ add'}
    </button>
  );
};

const DevTabs = () => {
  const [tab, setTab] = useState('Websites');
  const items = DEV[tab];

  return (
    <div>
      {/* heading */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 28 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>
            Development
          </div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontWeight: 400, fontSize: 'clamp(26px, 3vw, 40px)', lineHeight: 1.05, letterSpacing: '-0.02em', margin: 0 }}>
            One-time projects.{' '}
            <em style={{ color: 'var(--ink-soft)' }}>You own it forever.</em>
          </h3>
        </div>
      </div>

      {/* tab bar */}
      <div role="tablist" data-mobile-tabs style={{ display: 'flex', gap: 8, marginBottom: 32, overflowY: 'hidden' }}>
        {Object.keys(DEV).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            style={{
              background: tab === k ? 'var(--ink)' : 'transparent',
              color: tab === k ? 'var(--paper)' : 'var(--ink)',
              border: '1px solid ' + (tab === k ? 'var(--ink)' : 'var(--rule)'),
              padding: '10px 20px',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              borderRadius: 999,
              transition: 'all 0.18s ease',
              whiteSpace: 'nowrap',
            }}
          >
            {k}
          </button>
        ))}
      </div>

      <div data-mobile-cards style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        {items.map((item) => (
          <div
            key={item.kind}
            className="pricing-card"
            style={{ background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: 4, padding: '28px 26px', display: 'flex', flexDirection: 'column', transition: 'box-shadow 0.2s, transform 0.2s' }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.26em', textTransform: 'uppercase', color: 'var(--ink-soft)', marginBottom: 8 }}>
              {tab.replace(/s$/, '')}
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, lineHeight: 1.15, marginBottom: 22, letterSpacing: '-0.01em' }}>
              {item.kind}
            </div>

            <div style={{ display: 'grid', gap: 0, marginBottom: 20, border: '1px solid var(--rule)', borderRadius: 3, overflow: 'hidden' }}>
              {item.rows.map(([label, price], ri) => (
                <div key={label} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', alignItems: 'center', gap: 12, padding: '10px 14px', background: ri % 2 === 0 ? 'transparent' : 'var(--paper-2)', borderBottom: ri < item.rows.length - 1 ? '1px solid var(--rule)' : 'none' }}>
                  <span style={{ fontFamily: 'var(--font-serif)', fontSize: 14, color: 'var(--ink)' }}>{label}</span>
                  <span style={{ fontFamily: 'var(--font-serif)', fontSize: 15, color: 'var(--ink)', whiteSpace: 'nowrap', fontWeight: 500 }}>₹{price}</span>
                  <DevAddBtn group={tab + ' · ' + item.kind} label={label} price={price} />
                </div>
              ))}
            </div>

            <div style={{ marginTop: 'auto', fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 12, color: 'var(--ink-soft)' }}>
              {item.tag}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Add-ons ──
const ADDON_ICONS = ['◈', '⊕', '◎', '⚡', '↻', '✦'];
const AddOns = () => (
  <div>
    <div style={{ marginBottom: 28 }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 8 }}>
        Add-ons
      </div>
      <h3 style={{ fontFamily: 'var(--font-serif)', fontWeight: 400, fontSize: 'clamp(26px, 3vw, 40px)', lineHeight: 1.05, letterSpacing: '-0.02em', margin: 0 }}>
        Bolt on anything.{' '}
        <em style={{ color: 'var(--ink-soft)' }}>Works with every plan.</em>
      </h3>
    </div>

    <div data-mobile-cards className="addons-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'var(--rule)', border: '1px solid var(--rule)', borderRadius: 4, overflow: 'hidden' }}>
      {ADDONS.map((a, i) => (
        <div
          key={a.name}
          className="pricing-card"
          style={{ padding: '26px 24px', background: 'var(--paper)', display: 'flex', flexDirection: 'column', gap: 8, transition: 'background 0.18s' }}
        >
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 20, color: 'var(--accent)', lineHeight: 1, marginBottom: 4 }}>
            {ADDON_ICONS[i]}
          </div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, letterSpacing: '-0.01em', lineHeight: 1.2 }}>{a.name}</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5, flex: 1 }}>{a.desc}</div>
          <div style={{ display: 'flex',flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 6 }}>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: 20, color: 'var(--ink)' }}>
              {a.price.startsWith('+') ? a.price : '₹' + a.price}
            </span>
            <AddBtn item={makeCartItem('addon', 'Add-on', a.name, a.price, { subtitle: a.desc })} label="Add" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const Pricing = () => (
  <section id="pricing" style={{ padding: '96px 64px 80px', background: 'var(--paper-2)' }} data-screen-label="03 Pricing">

    {/* Section eyebrow */}
    <SectionMark num="03" label="Pricing" kicker="Zero surprises." />

    {/* <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--ink-soft)' }}>§03</span>
      <span style={{ flex: 1, height: 1, background: 'var(--rule)' }} />
    </div> */}

    {/* Section headline */}
    <div data-mobile-section-head style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 64 }}>
      <h2 style={{ fontFamily: 'var(--font-serif)', fontWeight: 400, fontSize: 'clamp(42px, 5.5vw, 80px)', lineHeight: 0.97, letterSpacing: '-0.025em', margin: 0, maxWidth: 800 }}>
        Transparent rates.<br />
        <em style={{ color: 'var(--accent)' }}>Zero surprises.</em>
      </h2>
      {/* <div style={{ maxWidth: 220, textAlign: 'right' }}>
        <div style={{ fontFamily: 'var(--font-script)', fontSize: 19, color: 'var(--ink)', lineHeight: 1.4 }}>
          pick a plan, book a call,<br />let's get moving.
        </div>
      </div> */}
    </div>

    {/* 1. TRIAL */}
    <TrialPack />

    {/* 2. RETAINER */}
    <div style={{ marginTop: 96, paddingTop: 80, borderTop: '1px solid var(--rule)' }}>
      <Retainer />
    </div>

    {/* 3. DEVELOPMENT */}
    <div style={{ marginTop: 96, paddingTop: 80, borderTop: '1px solid var(--rule)' }}>
      <DevTabs />
    </div>

    {/* 4. ADD-ONS */}
    <div style={{ marginTop: 96, paddingTop: 80, borderTop: '1px solid var(--rule)' }}>
      <AddOns />
    </div>

  </section>
);

// ---------- CONTACT ----------

const Contact = () => {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', msg: '' });

  const submit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <section
      id="contact"
      style={{ padding: '80px 64px 56px', background: 'var(--ink)', color: 'var(--paper)' }}
      data-screen-label="04 Contact"
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: 18,
          marginBottom: 28,
          color: 'rgba(245,236,221,0.6)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 999, background: 'var(--accent)', color: 'var(--ink)', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 12 }}>04</span>
        <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(245,236,221,0.6)' }}>
          Get In Touch
        </span>
        <span style={{ flex: 1, height: 1, background: 'rgba(245,236,221,0.18)' }} />
        <span style={{ fontFamily: 'var(--font-script)', fontSize: 17, color: 'rgba(245,236,221,0.6)' }}>
          drop a line, get a reply in 24h
        </span>
      </div>

      <div data-mobile-stack style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 80, alignItems: 'start' }}>
        {/* LEFT — type-led ask */}
        <div>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontWeight: 400,
              fontSize: 'clamp(56px, 7vw, 110px)',
              lineHeight: 0.95,
              letterSpacing: '-0.02em',
              margin: 0,
            }}
          >
            Let's make
            <br />
            your brand{' '}
            <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>
              say something.
            </em>
          </h2>

          <div style={{ marginTop: 56, display: 'grid', gap: 22 }}>
            <ContactRow label="Whatsapp" value="+91 75006 73358" href="https://wa.me/917500673358" />
            <ContactRow label="Instagram" value="@brand.with.sakshi" href="https://instagram.com/brand.with.sakshi" />
            <ContactRow label="Email" value="dubeysakshi3012@gmail.com" href="mailto:dubeysakshi3012@gmail.com" />
            <ContactRow label="LinkedIn" value="/in/sakshi-dubey" href="#" />
          </div>

          <div
            style={{
              marginTop: 64,
              fontFamily: 'var(--font-script)',
              fontSize: 22,
              color: 'var(--accent)',
              lineHeight: 1.4,
            }}
          >
            "i write back. promise."
            <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 500, fontSize: 11, letterSpacing: '0.08em', color: 'rgba(245,236,221,0.45)', marginTop: 8, textTransform: 'uppercase' }}>
              — sakshi, 11.47 pm
            </div>
          </div>
        </div>

        {/* RIGHT — form, like an envelope */}
        <form
          onSubmit={submit}
          style={{
            background: 'var(--paper)',
            color: 'var(--ink)',
            padding: 36,
            position: 'relative',
            boxShadow: '0 30px 50px -30px rgba(0,0,0,0.6)',
          }}
        >
          {/* envelope flap */}
          <svg
            viewBox="0 0 600 80"
            preserveAspectRatio="none"
            style={{ position: 'absolute', top: -1, left: 0, width: '100%', height: 70 }}
          >
            <polygon points="0,0 300,70 600,0" fill="var(--paper-2)" stroke="var(--rule)" strokeWidth="1" />
          </svg>

          <div style={{ marginTop: 60 }}>
            <Stamp rotate={-4} style={{ position: 'absolute', top: 16, right: 24, background: 'var(--paper)' }}>
              Air mail
            </Stamp>

            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 600,
                fontSize: 11,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--ink-soft)',
              }}
            >
              The brief
            </div>
            <div
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 26,
                marginTop: 6,
                marginBottom: 24,
                letterSpacing: '-0.01em',
              }}
            >
              Tell me about it.
            </div>

            <Field label="Your name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <Field label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} type="email" />
            <Field
              label="What's on your mind?"
              value={form.msg}
              onChange={(v) => setForm({ ...form, msg: v })}
              area
            />

            <button
              type="submit"
              style={{
                marginTop: 24,
                width: '100%',
                padding: '15px 18px',
                background: 'var(--ink)',
                color: 'var(--paper)',
                border: 'none',
                fontFamily: 'var(--font-sans)',
                fontWeight: 700,
                fontSize: 13,
                letterSpacing: '0.06em',
                cursor: 'pointer',
                borderRadius: 999,
              }}
            >
              {sent ? '✓ Sent — thank you!' : 'Seal & send →'}
            </button>
          </div>
        </form>
      </div>

      {/* footer line */}
      <div
        data-mobile-footer
        style={{
          marginTop: 96,
          paddingTop: 24,
          borderTop: '1px solid rgba(245,236,221,0.18)',
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: 'var(--font-sans)',
          fontWeight: 500,
          fontSize: 11,
          letterSpacing: '0.06em',
          color: 'rgba(245,236,221,0.45)',
        }}
      >
        <span>© Sakshi Dubey · 2025</span>
        <span style={{ fontFamily: 'var(--font-script)', fontSize: 15, letterSpacing: 0 }}>Set in Fraunces, Jakarta Sans &amp; Caveat</span>
        <span>Made with chai · Ghaziabad</span>
      </div>
    </section>
  );
};

const ContactRow = ({ label, value, href }) => (
  <a
    href={href}
    data-mobile-contact-row
    style={{
      display: 'grid',
      gridTemplateColumns: '120px 1fr auto',
      alignItems: 'center',
      gap: 18,
      padding: '14px 0',
      borderBottom: '1px solid rgba(245,236,221,0.18)',
      color: 'var(--paper)',
      textDecoration: 'none',
    }}
  >
    <span
      style={{
        fontFamily: 'var(--font-sans)',
        fontWeight: 600,
        fontSize: 11,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'rgba(245,236,221,0.5)',
      }}
    >
      {label}
    </span>
    <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 500, fontSize: 20 }}>{value}</span>
    <span style={{ fontFamily: 'var(--font-sans)', fontSize: 20, color: 'var(--accent)' }}>↗</span>
  </a>
);

const Field = ({ label, value, onChange, area, type = 'text' }) => (
  <label style={{ display: 'block', marginBottom: 18 }}>
    <span
      style={{
        fontFamily: 'var(--font-sans)',
        fontWeight: 600,
        fontSize: 11,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'var(--ink-soft)',
        display: 'block',
        marginBottom: 7,
      }}
    >
      {label}
    </span>
    {area ? (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        style={fieldStyle}
      />
    ) : (
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={fieldStyle}
      />
    )}
  </label>
);

const fieldStyle = {
  width: '100%',
  border: 'none',
  borderBottom: '1.5px solid var(--rule)',
  background: 'transparent',
  padding: '10px 4px',
  fontFamily: 'var(--font-sans)',
  fontSize: 16,
  color: 'var(--ink)',
  outline: 'none',
  resize: 'none',
};

// ---------- TWEAKS ----------

const PALETTES = {
  cream: { paper: '#f5ecdf', paper2: '#ede1c9', ink: '#231a10', inkSoft: '#6b5a44', accent: '#c46b3a', rule: '#cfb893' },
  ivory: { paper: '#f7f4ec', paper2: '#ece5d3', ink: '#1c1c1c', inkSoft: '#6b6657', accent: '#1f5a3a', rule: '#c8bea6' },
  rose: { paper: '#f6e9e1', paper2: '#ecd6c8', ink: '#2a1418', inkSoft: '#7a4f51', accent: '#a83a4a', rule: '#d2afa0' },
  ink: { paper: '#1d1a16', paper2: '#272320', ink: '#f3ead8', inkSoft: '#aa9d83', accent: '#e8a64a', rule: '#3a342c' },
};

const FONTS = {
  'Fraunces': "'Fraunces', Georgia, serif",
  'Plus Jakarta': "'Plus Jakarta Sans', system-ui, sans-serif",
  'Space Mono': "'Space Mono', ui-monospace, monospace",
};

// ── Bottom-center fixed nav ──
const BottomNav = () => {
  const [active, setActive] = useState('hero');
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    // scroll spy
    const sections = ['hero', 'pricing', 'contact'];
    const onScroll = () => {
      const y = window.scrollY;
      // hide on scroll-down past 200px, show on scroll-up
      if (y > 200) {
        setHidden(y > lastY.current + 4);
      } else {
        setHidden(false);
      }
      lastY.current = y;

      // active section detection
      const mid = y + window.innerHeight / 2.5;
      let current = 'hero';
      for (const id of sections) {
        const el = document.getElementById(id) || document.querySelector(`[data-screen-label*="${id}" i]`);
        if (el && el.offsetTop <= mid) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const items = [
    { id: 'hero', label: 'Home', href: '#top' },
    { id: 'pricing', label: 'Pricing', href: '#pricing' },
    { id: 'contact', label: 'Contact', href: '#contact' },
  ];

  return (
    <nav
      aria-label="Primary"
      style={{
        position: 'fixed',
        left: '50%',
        bottom: 'max(20px, env(safe-area-inset-bottom, 20px))',
        transform: `translate(-50%, ${hidden ? 'calc(100% + 30px)' : '0'})`,
        zIndex: 998,
        background: 'var(--ink)',
        color: 'var(--paper)',
        padding: 6,
        borderRadius: 999,
        boxShadow: '0 12px 32px -8px rgba(0,0,0,0.35), 0 2px 4px rgba(0,0,0,0.1)',
        display: 'flex',
        gap: 2,
        transition: 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)',
        maxWidth: 'calc(100vw - 32px)',
      }}
    >
      {items.map((it) => {
        const isActive = active === it.id;
        return (
          <a
            key={it.id}
            href={it.href}
            onClick={(e) => {
              if (it.id === 'hero') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            style={{
              padding: '10px 18px',
              borderRadius: 999,
              background: isActive ? 'var(--accent)' : 'transparent',
              color: isActive ? 'var(--ink)' : 'var(--paper)',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              fontSize: 12,
              letterSpacing: '0.04em',
              textDecoration: 'none',
              transition: 'background 0.15s, color 0.15s',
              whiteSpace: 'nowrap',
            }}
          >
            {it.label}
          </a>
        );
      })}
    </nav>
  );
};

const App = () => {
  /* ── Loader state ── */
  const [loaded, setLoaded] = useState(false);

  const TWEAK_DEFAULS = /*EDITMODE-BEGIN*/{
    "palette": "cream",
    "serif": "Fraunces",
    "showStamps": true
  }/*EDITMODE-END*/;

  const [t, setTweak] = useTweaks(TWEAK_DEFAULS);

  // apply theme vars
  useEffect(() => {
    const p = PALETTES[t.palette] || PALETTES.cream;
    const root = document.documentElement;
    root.style.setProperty('--paper', p.paper);
    root.style.setProperty('--paper-2', p.paper2);
    root.style.setProperty('--ink', p.ink);
    root.style.setProperty('--ink-soft', p.inkSoft);
    root.style.setProperty('--accent', p.accent);
    root.style.setProperty('--rule', p.rule);
    root.style.setProperty('--font-serif', FONTS[t.serif] || FONTS['Fraunces']);
  }, [t.palette, t.serif]);

  return (
    <CartProvider>
      {/* ── Cinematic loader (unmounts only after it calls onComplete) ── */}
      {!loaded && (
        <Loader onComplete={() => setLoaded(true)} />
      )}

      {/*
        Main site — rendered in background while loader plays.
        Opacity transition creates a gentle cross-dissolve into the
        page as the loader fades out.
      */}
      {/*
        Blur/opacity only on page sections — NOT on BottomNav / TweaksPanel.
        filter (or will-change: filter) on an ancestor makes position:fixed
        children attach to that box instead of the viewport.
      */}
      <div
        style={{
          opacity: loaded ? 1 : 0,
          filter: loaded ? 'none' : 'blur(2px)',
          transition: loaded
            ? 'opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), filter 0.9s cubic-bezier(0.16, 1, 0.3, 1)'
            : 'none',
          willChange: loaded ? 'auto' : 'opacity, filter',
        }}
      >
        <AnnouncementBar />
        <Hero />
        <Work />
        <Pricing />
        <Contact />
      </div>

      <BottomNav />

      <TweaksPanel title="Tweaks">
          <TweakSection label="Palette">
            <TweakColor
              label="Theme"
              value={t.palette}
              onChange={(v) => setTweak('palette', v)}
              options={[
                ['#f5ecdf', '#231a10', '#c46b3a'],
                ['#f7f4ec', '#1c1c1c', '#1f5a3a'],
                ['#f6e9e1', '#2a1418', '#a83a4a'],
                ['#1d1a16', '#f3ead8', '#e8a64a'],
              ]}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
              {['cream', 'ivory', 'rose', 'ink'].map((p) => (
                <button
                  key={p}
                  onClick={() => setTweak('palette', p)}
                  style={{
                    padding: '6px 10px',
                    fontSize: 11,
                    background: t.palette === p ? '#222' : '#f5f5f5',
                    color: t.palette === p ? '#fff' : '#222',
                    border: '1px solid #ddd',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    borderRadius: 4,
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </TweakSection>

          <TweakSection label="Typography">
            <TweakSelect
              label="Headline serif"
              value={t.serif}
              onChange={(v) => setTweak('serif', v)}
              options={Object.keys(FONTS)}
            />
          </TweakSection>
      </TweaksPanel>
    </CartProvider>
  );
}

export default App;
