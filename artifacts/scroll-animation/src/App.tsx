import { useEffect, useRef, useState, CSSProperties } from 'react';

const bottleImg = `${import.meta.env.BASE_URL}bottle.jpg`;
const TOTAL_FRAMES = 240;
const BASE_URL     = import.meta.env.BASE_URL;

const frameUrl = (i: number) =>
  `${BASE_URL}frames/ezgif-frame-${String(i + 1).padStart(3, '0')}.png`;

/* ── Glass helpers ─────────────────────────────── */
const glass = (a = 0.08, blur = 18): CSSProperties => ({
  background: `rgba(255,255,255,${a})`,
  backdropFilter: `blur(${blur}px) saturate(160%)`,
  WebkitBackdropFilter: `blur(${blur}px) saturate(160%)`,
  border: '1px solid rgba(255,255,255,0.14)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.18)',
});

const darkGlass = (a = 0.18): CSSProperties => ({
  background: `rgba(0,0,0,${a})`,
  backdropFilter: 'blur(24px) saturate(150%)',
  WebkitBackdropFilter: 'blur(24px) saturate(150%)',
  border: '1px solid rgba(255,255,255,0.08)',
  boxShadow: '0 12px 48px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06)',
});

/* ── IntersectionObserver reveal hook ─────────── */
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.querySelectorAll<HTMLElement>('.reveal').forEach(r => r.classList.add('visible'));
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

/* ── Hero phases ───────────────────────────────── */
const PHASES = [
  { label: 'Nestlé', title: 'Fruita Vitals',     sub: 'Chaunsa Mango  ·  Sip Positive',       start: 0,    end: 0.28 },
  { label: null,     title: 'Pure Mango Joy',     sub: '100% Real Fruit  ·  Rich in Vitamin C', start: 0.32, end: 0.62 },
  { label: null,     title: 'Feel the Burst',     sub: 'Every drop packed with mango goodness', start: 0.66, end: 1.0  },
];

/* ── Hero Scroll Animation ─────────────────────── */
function HeroAnimation() {
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const framesRef  = useRef<HTMLImageElement[]>([]);
  const curRef     = useRef(0);
  const rafRef     = useRef<number>(0);
  const [loaded,  setLoaded]  = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [prog,    setProg]    = useState(0);

  /* Preload */
  useEffect(() => {
    let done = 0;
    const imgs: HTMLImageElement[] = new Array(TOTAL_FRAMES);
    const onLoad = () => {
      done++;
      setLoadPct(Math.round((done / TOTAL_FRAMES) * 100));
      if (done === TOTAL_FRAMES) { framesRef.current = imgs; setLoaded(true); }
    };
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = frameUrl(i);
      img.onload = onLoad;
      img.onerror = onLoad;
      imgs[i] = img;
    }
  }, []);

  /* Draw */
  const draw = (idx: number) => {
    const canvas = canvasRef.current;
    const imgs   = framesRef.current;
    if (!canvas || !imgs[idx]?.complete) return;
    const img = imgs[idx];
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.scale(dpr, dpr);
    }
    const ir = img.naturalWidth / img.naturalHeight, cr = w / h;
    let dw: number, dh: number, dx: number, dy: number;
    if (ir > cr) { dh = h; dw = h * ir; dx = (w - dw) / 2; dy = 0; }
    else         { dw = w; dh = w / ir; dx = 0; dy = (h - dh) / 2; }
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, dx, dy, dw, dh);
  };

  /* Scroll → frame */
  useEffect(() => {
    if (!loaded) return;
    draw(0);
    const onScroll = () => {
      const sec = sectionRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, -rect.top / (rect.height - window.innerHeight)));
      setProg(p);
      const fi = Math.min(Math.floor(p * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1);
      if (fi !== curRef.current) {
        curRef.current = fi;
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => draw(fi));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(rafRef.current); };
  }, [loaded]);

  /* Resize */
  useEffect(() => {
    const fn = () => { const c = canvasRef.current; if (!c) return; c.width = 0; c.height = 0; draw(curRef.current); };
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, [loaded]);

  const phase = PHASES.find(p => prog >= p.start && prog <= p.end);
  const showScroll = loaded && prog < 0.03;

  return (
    <div ref={sectionRef} style={{ height: `${TOTAL_FRAMES * 15}px`, position: 'relative' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>

        {/* Canvas — full viewport */}
        <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />

        {/* Subtle radial darkening at edges */}
        {loaded && (
          <div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            background: 'radial-gradient(ellipse 85% 85% at 50% 50%, transparent 45%, rgba(0,0,0,0.32) 100%)',
          }} />
        )}

        {/* ── Jesko-style: tiny floating logo top-left, menu icon top-right ── */}
        {loaded && (
          <>
            <div style={{
              position: 'absolute', top: 28, left: 36,
              fontFamily: 'Outfit, sans-serif', fontSize: 10, fontWeight: 700,
              letterSpacing: '0.3em', textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.55)', pointerEvents: 'none',
            }}>
              Nestlé · Fruita Vitals
            </div>
            {/* Hamburger icon */}
            <div style={{ position: 'absolute', top: 24, right: 36, cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 5 }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ width: 22, height: 1.5, background: 'rgba(255,255,255,0.6)', borderRadius: 2 }} />
              ))}
            </div>
          </>
        )}

        {/* ── Centered hero text (Jesko-style) ── */}
        {loaded && phase && (
          <div
            key={phase.title}
            className="phase-reveal"
            style={{
              position: 'absolute', inset: 0, pointerEvents: 'none',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 0,
            }}
          >
            {/* Brand label (only first phase, like JESKO JETS) */}
            {phase.label && (
              <p style={{
                fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 11,
                letterSpacing: '0.45em', textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.65)', marginBottom: 12,
              }}>{phase.label}</p>
            )}

            {/* Main headline */}
            <h1 style={{
              fontFamily: 'Fredoka, sans-serif', fontWeight: 700,
              fontSize: 'clamp(44px, 7vw, 86px)',
              color: '#fff', lineHeight: 1.05, textAlign: 'center',
              textShadow: '0 2px 32px rgba(0,0,0,0.25)',
              letterSpacing: '-0.01em',
            }}>{phase.title}</h1>

            {/* Sub */}
            <p style={{
              fontFamily: 'Outfit, sans-serif', fontSize: 'clamp(12px, 1.3vw, 15px)',
              color: 'rgba(255,255,255,0.6)', marginTop: 14,
              letterSpacing: '0.12em', textAlign: 'center',
            }}>{phase.sub}</p>
          </div>
        )}

        {/* ── Scroll indicator ── */}
        {showScroll && (
          <div style={{
            position: 'absolute', bottom: 36, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
            pointerEvents: 'none',
          }}>
            {/* Vertical "Scroll down" text — rotated like Jesko */}
            <div style={{
              writingMode: 'vertical-rl', textOrientation: 'mixed',
              fontFamily: 'Outfit, sans-serif', fontWeight: 500,
              fontSize: 9, letterSpacing: '0.35em', textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.4)',
              animation: 'nudge-down 2s ease-in-out infinite',
            }}>Scroll down</div>
            {/* Line */}
            <div style={{ width: 1, height: 40, background: 'linear-gradient(to bottom, rgba(255,255,255,0.4), transparent)' }} />
          </div>
        )}

        {/* ── Thin progress bar ── */}
        {loaded && (
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.08)' }}>
            <div style={{
              height: '100%', width: `${prog * 100}%`,
              background: 'rgba(255,180,0,0.7)',
              transition: 'width 0.06s linear',
              boxShadow: '0 0 6px rgba(255,180,0,0.6)',
            }} />
          </div>
        )}

        {/* ── Loading screen ── */}
        {!loaded && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(145deg, #1A0800 0%, #0A0400 100%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24,
          }}>
            <div>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 10, letterSpacing: '0.45em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', textAlign: 'center', marginBottom: 8 }}>Nestlé</p>
              <p style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 38, color: 'rgba(255,255,255,0.85)', textAlign: 'center', letterSpacing: '-0.01em' }}>Fruita Vitals</p>
            </div>
            {/* Glass progress track */}
            <div style={{ ...glass(0.1, 10), width: 200, height: 3, borderRadius: 99, overflow: 'hidden', padding: 0, border: 'none', boxShadow: 'none', background: 'rgba(255,255,255,0.1)' }}>
              <div style={{ height: '100%', width: `${loadPct}%`, background: 'linear-gradient(90deg, rgba(255,160,0,0.8), rgba(255,220,80,0.9))', borderRadius: 99, transition: 'width 0.12s cubic-bezier(0.16,1,0.3,1)', boxShadow: '0 0 8px rgba(255,160,0,0.5)' }} />
            </div>
            <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 11, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.12em' }}>{loadPct}%</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Marquee divider (between sections) ─────────── */
function MarqueeDivider() {
  const text = 'SIP POSITIVE  ·  CHAUNSA MANGO  ·  ROYAL MANGO  ·  100% REAL FRUIT  ·  NESTLÉ FRUITA VITALS  ·  PURE MANGO GOODNESS  ·  RICH IN VITAMIN C  ·  ';
  return (
    <div style={{
      overflow: 'hidden', whiteSpace: 'nowrap',
      borderTop: '1px solid rgba(255,255,255,0.06)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      padding: '14px 0',
      background: 'rgba(255,255,255,0.02)',
    }}>
      <span className="marquee-track" style={{
        fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 10,
        letterSpacing: '0.28em', textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.2)',
      }}>{text.repeat(5)}</span>
    </div>
  );
}

/* ── Product Section ─────────────────────────────── */
function ProductSection() {
  const ref = useReveal();
  return (
    <section style={{ background: 'linear-gradient(170deg, #0A0400 0%, #1C0900 50%, #0A0400 100%)', padding: '130px 64px', position: 'relative', overflow: 'hidden' }}>
      {/* Ambient warm glow */}
      <div className="glow-pulse" style={{ position: 'absolute', top: '40%', left: '42%', transform: 'translate(-50%,-50%)', width: 800, height: 600, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(180,70,0,0.14) 0%, transparent 65%)', pointerEvents: 'none', filter: 'blur(20px)' }} />

      <div ref={ref} style={{ maxWidth: 1240, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center', position: 'relative' }}>

        {/* Left: editorial text */}
        <div>
          {/* Jesko-style eyebrow label */}
          <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 10, letterSpacing: '0.45em', textTransform: 'uppercase', color: 'rgba(255,180,0,0.65)', marginBottom: 20 }}>
            Nestlé Fruita Vitals
          </p>

          {/* Large editorial headline */}
          <h2 className="reveal d2" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(46px, 5.5vw, 78px)', color: '#fff', lineHeight: 1.05, marginBottom: 24 }}>
            The King of<br />Mangoes.<br />Bottled.
          </h2>

          {/* Divider line */}
          <div className="reveal d3" style={{ width: 48, height: 1, background: 'rgba(255,180,0,0.4)', marginBottom: 28 }} />

          <p className="reveal d3" style={{ fontFamily: 'Outfit, sans-serif', fontSize: 16, lineHeight: 1.8, color: 'rgba(255,255,255,0.45)', maxWidth: 400, marginBottom: 44 }}>
            Crafted from Pakistan's finest Chaunsa mangoes — known for their golden flesh, silky texture, and intense sweetness. Every bottle is a sip of summer.
          </p>

          {/* Stats — glass cards in a row */}
          <div className="reveal d4" style={{ display: 'flex', gap: 12, marginBottom: 44 }}>
            {[['100%', 'Real Fruit'], ['Vit C', 'Rich Source'], ['0%', 'Added Sugar']].map(([val, lbl]) => (
              <div key={lbl} style={{ ...darkGlass(0.22), borderRadius: 14, padding: '18px 20px', flex: 1, textAlign: 'center', transition: 'transform 0.28s, background 0.28s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.background = 'rgba(255,160,0,0.1)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = 'rgba(0,0,0,0.22)'; }}
              >
                <div style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 28, color: 'rgba(255,180,0,0.9)', lineHeight: 1 }}>{val}</div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 6 }}>{lbl}</div>
              </div>
            ))}
          </div>

          <div className="reveal d4">
            <button style={{
              ...glass(0.12, 16), color: '#fff',
              fontFamily: 'Outfit, sans-serif', fontWeight: 600,
              fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase',
              padding: '13px 30px', borderRadius: 99, cursor: 'pointer',
              border: '1px solid rgba(255,180,0,0.3)',
              transition: 'background 0.25s, transform 0.2s, box-shadow 0.25s',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,160,0,0.18)'; e.currentTarget.style.transform = 'scale(1.04)'; e.currentTarget.style.boxShadow = '0 0 28px rgba(255,160,0,0.2)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = ''; }}
            >Discover the Range</button>
          </div>
        </div>

        {/* Right: bottle image */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glow-pulse" style={{ position: 'absolute', width: '85%', height: '85%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(220,100,0,0.35) 0%, transparent 65%)', filter: 'blur(48px)', pointerEvents: 'none' }} />
          <img src={bottleImg} alt="Nestlé Fruita Vitals" className="float-gentle" style={{ width: '100%', maxWidth: 540, borderRadius: 18, position: 'relative', zIndex: 1, filter: 'drop-shadow(0 32px 64px rgba(180,60,0,0.5))' }} />
        </div>
      </div>
    </section>
  );
}

/* ── Editorial text break — Jesko "We are movement" style ── */
function EditorialBreak() {
  const ref = useReveal();
  return (
    <section style={{ background: '#060200', padding: '100px 64px', overflow: 'hidden' }}>
      <div ref={ref} style={{ maxWidth: 1240, margin: '0 auto' }}>
        <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 10, letterSpacing: '0.45em', textTransform: 'uppercase', color: 'rgba(255,180,0,0.5)', marginBottom: 32 }}>
          Sip Positive
        </p>
        {/* Massive editorial heading, letter-spaced */}
        <h2 className="reveal d2" style={{
          fontFamily: 'Fredoka, sans-serif', fontWeight: 700,
          fontSize: 'clamp(52px, 8vw, 110px)',
          color: '#fff', lineHeight: 1.0, letterSpacing: '-0.02em',
          maxWidth: 900,
        }}>
          We are<br />
          <span style={{ color: 'rgba(255,180,0,0.85)' }}>pure</span><br />
          goodness.
        </h2>
        <p className="reveal d3" style={{ fontFamily: 'Outfit, sans-serif', fontSize: 15, color: 'rgba(255,255,255,0.35)', maxWidth: 420, marginTop: 32, lineHeight: 1.8, letterSpacing: '0.02em' }}>
          No shortcuts. No artificial colours or preservatives. Just the honest flavour of Pakistan's finest mangoes — grown with care, bottled with pride.
        </p>
      </div>
    </section>
  );
}

/* ── Variants Section ────────────────────────────── */
const VARIANTS = [
  { name: 'Chaunsa Mango', tagline: 'The Golden King', desc: "Pakistan's prized heritage variety with honeyed sweetness and a velvety, lingering finish.", badge: 'Fan Favourite', color: 'rgba(190,80,0,0.55)' },
  { name: 'Royal Mango',   tagline: 'Bold. Tropical.',  desc: 'A bold tropical blend of premium Royal mangoes — intensely fruity with a lush, refreshing aftertaste.', badge: 'New', color: 'rgba(120,35,0,0.55)' },
];

function VariantsSection() {
  const ref = useReveal();
  return (
    <section style={{ background: '#0A0400', padding: '100px 64px', position: 'relative' }}>
      <div ref={ref} style={{ maxWidth: 1240, margin: '0 auto' }}>

        {/* Jesko-style section header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 56 }}>
          <div>
            <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 10, letterSpacing: '0.45em', textTransform: 'uppercase', color: 'rgba(255,180,0,0.5)', marginBottom: 14 }}>Choose Your Vibe</p>
            <h2 className="reveal d2" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(36px, 4.5vw, 62px)', color: '#fff', lineHeight: 1.06 }}>
              Two Mangoes.<br />One Mission.
            </h2>
          </div>
          <div className="reveal d3" style={{ width: 1, height: 60, background: 'rgba(255,255,255,0.1)', flexShrink: 0 }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {VARIANTS.map((v, i) => (
            <div key={v.name} className={`reveal d${i + 2}`} style={{
              ...darkGlass(0.12),
              background: `linear-gradient(135deg, ${v.color} 0%, rgba(0,0,0,0.3) 100%)`,
              backdropFilter: 'blur(28px) saturate(150%)',
              WebkitBackdropFilter: 'blur(28px) saturate(150%)',
              borderRadius: 20, padding: '44px 40px',
              position: 'relative', overflow: 'hidden', cursor: 'default',
              transition: 'transform 0.4s cubic-bezier(0.16,1,0.3,1), box-shadow 0.4s',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-8px)'; e.currentTarget.style.boxShadow = '0 32px 72px rgba(0,0,0,0.4)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
            >
              <span style={{ display: 'inline-block', ...glass(0.14, 8), color: 'rgba(255,255,255,0.75)', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 9, letterSpacing: '0.25em', textTransform: 'uppercase', padding: '5px 14px', borderRadius: 99, marginBottom: 24 }}>{v.badge}</span>
              <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(28px, 3.2vw, 44px)', color: '#fff', marginBottom: 6 }}>{v.name}</h3>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 10, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 18 }}>{v.tagline}</p>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 14, color: 'rgba(255,255,255,0.55)', lineHeight: 1.75, maxWidth: 320, marginBottom: 32 }}>{v.desc}</p>
              <button style={{ ...glass(0.12, 10), color: 'rgba(255,255,255,0.8)', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', padding: '10px 22px', borderRadius: 99, cursor: 'pointer', border: '1px solid rgba(255,255,255,0.2)', transition: 'background 0.2s, transform 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.22)'; e.currentTarget.style.transform = 'scale(1.04)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.transform = 'scale(1)'; }}
              >Explore</button>
              {/* Decorative orb */}
              <div style={{ position: 'absolute', bottom: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', pointerEvents: 'none' }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Benefits — Jesko "Direct Access" list style ── */
const BENEFITS = [
  { n: '01', title: '100% Real Mango',  desc: 'No artificial flavours. Just real Chaunsa and Royal mango juice, the way nature intended.' },
  { n: '02', title: 'Vitamin C Rich',    desc: 'A natural source of Vitamin C to support your immunity and keep you feeling your best.' },
  { n: '03', title: 'Refreshingly Pure', desc: 'Carefully processed to preserve the authentic taste, aroma, and colour of fresh mangoes.' },
  { n: '04', title: 'Sip Positive',      desc: 'No artificial colours or preservatives. Just wholesome goodness in every sip.' },
];

function BenefitsSection() {
  const ref = useReveal();
  return (
    <section style={{ background: '#060200', padding: '100px 64px', position: 'relative', overflow: 'hidden' }}>
      <div className="glow-pulse" style={{ position: 'absolute', top: '30%', right: '-10%', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(160,60,0,0.1) 0%, transparent 65%)', filter: 'blur(30px)', pointerEvents: 'none' }} />

      <div ref={ref} style={{ maxWidth: 1240, margin: '0 auto', position: 'relative' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 80, alignItems: 'start' }}>

          {/* Left: section label */}
          <div>
            <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 10, letterSpacing: '0.45em', textTransform: 'uppercase', color: 'rgba(255,180,0,0.5)', marginBottom: 20 }}>What's Inside</p>
            <h2 className="reveal d2" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(40px, 4.5vw, 64px)', color: '#fff', lineHeight: 1.05 }}>
              Every<br />ingredient<br />earns<br />its place.
            </h2>
          </div>

          {/* Right: benefit rows — Jesko card-list style */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {BENEFITS.map((b, i) => (
              <div key={b.title} className={`reveal d${i + 1}`} style={{
                display: 'flex', gap: 28, alignItems: 'flex-start',
                padding: '28px 0',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                transition: 'background 0.25s',
                borderRadius: 4,
                cursor: 'default',
              }}
                onMouseEnter={e => { e.currentTarget.style.paddingLeft = '12px'; e.currentTarget.style.background = 'rgba(255,160,0,0.04)'; }}
                onMouseLeave={e => { e.currentTarget.style.paddingLeft = '0'; e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 11, color: 'rgba(255,180,0,0.5)', letterSpacing: '0.1em', minWidth: 28, paddingTop: 2 }}>{b.n}</span>
                <div>
                  <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 600, fontSize: 22, color: '#fff', marginBottom: 8 }}>{b.title}</h3>
                  <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 13, color: 'rgba(255,255,255,0.38)', lineHeight: 1.72 }}>{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── CTA ─────────────────────────────────────────── */
function CTASection() {
  const ref = useReveal();
  return (
    <section style={{ position: 'relative', padding: '130px 64px', textAlign: 'center', overflow: 'hidden', background: '#0A0400' }}>
      {/* Glass panel */}
      <div style={{ position: 'absolute', inset: '48px', borderRadius: 28, ...glass(0.04, 24), pointerEvents: 'none' }} />
      {/* Orbs */}
      <div className="glow-pulse" style={{ position: 'absolute', top: '20%', left: '20%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(200,80,0,0.12) 0%, transparent 65%)', pointerEvents: 'none' }} />
      <div className="glow-pulse" style={{ position: 'absolute', bottom: '20%', right: '20%', width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,140,0,0.1) 0%, transparent 65%)', pointerEvents: 'none', animationDelay: '2.5s' }} />

      <div ref={ref} style={{ position: 'relative', zIndex: 1 }}>
        <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 10, letterSpacing: '0.45em', textTransform: 'uppercase', color: 'rgba(255,180,0,0.5)', marginBottom: 20 }}>Ready to Sip Positive?</p>
        <h2 className="reveal d2" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(52px, 8vw, 108px)', color: '#fff', lineHeight: 1.0, letterSpacing: '-0.02em', marginBottom: 24 }}>
          Taste the<br />Difference.
        </h2>
        <p className="reveal d3" style={{ fontFamily: 'Outfit, sans-serif', fontSize: 15, color: 'rgba(255,255,255,0.35)', maxWidth: 360, margin: '0 auto 48px', lineHeight: 1.78 }}>
          Available across Pakistan. Find Fruita Vitals at your nearest store.
        </p>
        <div className="reveal d4" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button style={{ ...glass(0.14, 16), color: '#fff', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', padding: '14px 32px', borderRadius: 99, cursor: 'pointer', border: '1px solid rgba(255,180,0,0.35)', transition: 'background 0.25s, transform 0.2s, box-shadow 0.25s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,160,0,0.2)'; e.currentTarget.style.transform = 'scale(1.04)'; e.currentTarget.style.boxShadow = '0 0 32px rgba(255,160,0,0.2)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.14)'; e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = ''; }}
          >Find a Store</button>
          <button style={{ ...darkGlass(0.18), color: 'rgba(255,255,255,0.5)', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', padding: '14px 32px', borderRadius: 99, cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)', transition: 'color 0.2s, transform 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.transform = 'scale(1.04)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; e.currentTarget.style.transform = 'scale(1)'; }}
          >Learn More</button>
        </div>
      </div>
    </section>
  );
}

/* ── Footer ──────────────────────────────────────── */
function Footer() {
  return (
    <footer style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '28px 64px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, background: '#060200' }}>
      <span style={{ fontFamily: 'Fredoka, sans-serif', fontSize: 18, fontWeight: 700, color: 'rgba(255,217,138,0.45)' }}>Fruita Vitals</span>
      <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: 9, color: 'rgba(255,255,255,0.18)', letterSpacing: '0.18em', textTransform: 'uppercase' }}>© {new Date().getFullYear()} Nestlé Pakistan Ltd.</span>
    </footer>
  );
}

/* ── Root ────────────────────────────────────────── */
export default function App() {
  return (
    <div style={{ background: '#0A0400' }}>
      <HeroAnimation />
      <MarqueeDivider />
      <ProductSection />
      <EditorialBreak />
      <MarqueeDivider />
      <VariantsSection />
      <BenefitsSection />
      <CTASection />
      <Footer />
    </div>
  );
}
