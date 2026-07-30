import { useEffect, useRef, useState, CSSProperties } from 'react';

const bottleImg = `${import.meta.env.BASE_URL}bottle.jpg`;
const TOTAL_FRAMES = 240;
const BASE_URL = import.meta.env.BASE_URL;

function frameUrl(i: number) {
  return `${BASE_URL}frames/ezgif-frame-${String(i + 1).padStart(3, '0')}.png`;
}

/* ─── Glass style helpers ───────────────────────────────────── */
const glass = (alpha = 0.1, blur = 20): CSSProperties => ({
  background: `rgba(255,255,255,${alpha})`,
  backdropFilter: `blur(${blur}px) saturate(180%)`,
  WebkitBackdropFilter: `blur(${blur}px) saturate(180%)`,
  border: '1px solid rgba(255,255,255,0.18)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.25)',
});

const glassDark = (alpha = 0.18): CSSProperties => ({
  background: `rgba(0,0,0,${alpha})`,
  backdropFilter: 'blur(24px) saturate(160%)',
  WebkitBackdropFilter: 'blur(24px) saturate(160%)',
  border: '1px solid rgba(255,255,255,0.1)',
  boxShadow: '0 8px 40px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.07)',
});

/* ─── Reveal hook (IntersectionObserver) ────────────────────── */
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
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

/* ─── Hero Phase definitions ────────────────────────────────── */
const PHASES = [
  { title: 'Fruita Vitals',   sub: 'Chaunsa Mango  ·  Sip Positive',          start: 0,    end: 0.27 },
  { title: 'Pure Mango Joy',  sub: '100% Real Fruit  ·  Rich in Vitamin C',    start: 0.31, end: 0.61 },
  { title: 'Feel the Burst',  sub: 'Every drop packed with mango goodness',     start: 0.65, end: 1    },
];

/* ─── Hero Scroll Animation ─────────────────────────────────── */
function HeroAnimation() {
  const canvasRef   = useRef<HTMLCanvasElement>(null);
  const sectionRef  = useRef<HTMLDivElement>(null);
  const framesRef   = useRef<HTMLImageElement[]>([]);
  const curFrameRef = useRef(0);
  const rafRef      = useRef<number>(0);
  const [loaded,   setLoaded]   = useState(false);
  const [loadPct,  setLoadPct]  = useState(0);
  const [progress, setProgress] = useState(0);

  /* Preload all frames */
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

  /* Draw a specific frame to canvas */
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
    else          { dw = w; dh = w / ir; dx = 0; dy = (h - dh) / 2; }
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, dx, dy, dw, dh);
  };

  /* Scroll → frame mapping (section-relative) */
  useEffect(() => {
    if (!loaded) return;
    draw(0);
    const onScroll = () => {
      const sec = sectionRef.current;
      if (!sec) return;
      const rect     = sec.getBoundingClientRect();
      const scrolled = -rect.top;
      const maxScroll = rect.height - window.innerHeight;
      const p  = Math.max(0, Math.min(1, scrolled / maxScroll));
      setProgress(p);
      const fi = Math.min(Math.floor(p * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1);
      if (fi !== curFrameRef.current) {
        curFrameRef.current = fi;
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => draw(fi));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(rafRef.current); };
  }, [loaded]);

  useEffect(() => {
    const onResize = () => {
      const c = canvasRef.current;
      if (!c) return;
      c.width = 0; c.height = 0;
      draw(curFrameRef.current);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [loaded]);

  const activePhase = PHASES.find(p => progress >= p.start && progress <= p.end);

  return (
    <div ref={sectionRef} style={{ height: `${TOTAL_FRAMES * 15}px`, position: 'relative' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>

        {/* Canvas */}
        <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />

        {/* Edge vignette — improves readability of overlaid text */}
        {loaded && (
          <div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            background: 'radial-gradient(ellipse 80% 80% at 50% 50%, transparent 50%, rgba(0,0,0,0.28) 100%)',
          }} />
        )}

        {/* Nestle label */}
        {loaded && (
          <div style={{
            position: 'absolute', top: 60, left: '50%', transform: 'translateX(-50%)',
            fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 10,
            letterSpacing: '0.45em', textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.7)', pointerEvents: 'none',
            textShadow: '0 1px 8px rgba(0,0,0,0.5)',
          }}>Nestlé</div>
        )}

        {/* Phase overlay text */}
        {loaded && activePhase && (
          <div
            key={activePhase.title}
            className="phase-enter"
            style={{
              position: 'absolute', inset: 0, pointerEvents: 'none',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'flex-end',
              paddingBottom: '10vh',
            }}
          >
            {/* Glass pill behind text */}
            <div style={{
              ...glassDark(0.22),
              padding: '28px 44px 24px',
              borderRadius: 24,
              textAlign: 'center',
              maxWidth: 560,
            }}>
              <h2 style={{
                fontFamily: 'Fredoka, sans-serif', fontWeight: 700,
                fontSize: 'clamp(38px, 6.5vw, 80px)', color: '#fff',
                lineHeight: 1.05, letterSpacing: '-0.01em',
                textShadow: '0 2px 20px rgba(0,0,0,0.35)',
              }}>
                {activePhase.title}
              </h2>
              <p style={{
                fontFamily: 'Outfit, sans-serif', fontSize: 'clamp(13px, 1.5vw, 16px)',
                color: 'rgba(255,255,255,0.82)', marginTop: 10,
                letterSpacing: '0.07em',
              }}>
                {activePhase.sub}
              </p>
            </div>
          </div>
        )}

        {/* Scroll indicator (only visible at very start) */}
        {loaded && progress < 0.04 && (
          <div style={{
            position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
            pointerEvents: 'none', opacity: 1 - progress / 0.04,
          }}>
            <div style={{
              ...glassDark(0.25),
              borderRadius: 99, padding: '8px 18px 8px 14px',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              {/* Animated chevrons */}
              <svg width="14" height="20" viewBox="0 0 14 20" fill="none">
                <path d="M7 1 L7 7" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round">
                  <animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" repeatCount="indefinite" begin="0s"/>
                </path>
                <path d="M7 7 L7 13" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" strokeLinecap="round">
                  <animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" repeatCount="indefinite" begin="0.3s"/>
                </path>
                <path d="M7 13 L7 19" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round">
                  <animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" repeatCount="indefinite" begin="0.6s"/>
                </path>
              </svg>
              <span style={{
                fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 11,
                color: 'rgba(255,255,255,0.75)', letterSpacing: '0.22em', textTransform: 'uppercase',
              }}>Scroll</span>
            </div>
          </div>
        )}

        {/* Progress bar at very bottom */}
        {loaded && (
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'rgba(255,255,255,0.12)' }}>
            <div style={{
              height: '100%', width: `${progress * 100}%`,
              background: 'linear-gradient(90deg, rgba(255,180,0,0.8), rgba(255,255,255,0.9))',
              transition: 'width 0.06s linear',
              boxShadow: '0 0 8px rgba(255,200,50,0.8)',
            }} />
          </div>
        )}

        {/* Loading screen */}
        {!loaded && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(135deg, #C05F00 0%, #8B3A00 100%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20,
          }}>
            <p style={{
              fontFamily: 'Fredoka, sans-serif', fontSize: 36, fontWeight: 700,
              color: '#fff', letterSpacing: '0.03em',
              opacity: 0.8 + 0.2 * Math.sin(Date.now() / 600),
            }}>
              Fruita Vitals
            </p>
            {/* Glass progress bar */}
            <div style={{
              ...glass(0.15, 12),
              width: 240, height: 5, borderRadius: 99, overflow: 'hidden', padding: 0,
            }}>
              <div style={{
                height: '100%', width: `${loadPct}%`, borderRadius: 99,
                background: 'linear-gradient(90deg, rgba(255,200,80,0.9), #fff)',
                transition: 'width 0.12s cubic-bezier(0.22,1,0.36,1)',
                boxShadow: '0 0 10px rgba(255,220,100,0.7)',
              }} />
            </div>
            <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 12, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.15em' }}>
              {loadPct}%
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Ticker ────────────────────────────────────────────────── */
function Ticker() {
  const text = 'PURE MANGO GOODNESS  ·  SIP POSITIVE  ·  RICH IN VITAMIN C  ·  100% REAL FRUIT  ·  CHAUNSA MANGO  ·  ROYAL MANGO  ·  NESTLÉ FRUITA VITALS  ·  ';
  const repeated = text.repeat(5);
  return (
    <div style={{
      overflow: 'hidden', whiteSpace: 'nowrap',
      background: 'rgba(255,255,255,0.06)',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
      padding: '6px 0',
    }}>
      <span className="marquee-track" style={{
        fontFamily: 'Outfit, sans-serif', fontWeight: 700,
        fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.5)',
      }}>{repeated}</span>
    </div>
  );
}

/* ─── Navbar ────────────────────────────────────────────────── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <header style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
      transition: 'background 0.35s, border-color 0.35s, box-shadow 0.35s',
      ...(scrolled
        ? { background: 'rgba(10,4,0,0.55)', backdropFilter: 'blur(28px) saturate(180%)', WebkitBackdropFilter: 'blur(28px) saturate(180%)', borderBottom: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 4px 24px rgba(0,0,0,0.2)' }
        : { background: 'transparent', backdropFilter: 'none', borderBottom: '1px solid transparent' }
      ),
    }}>
      {/* Ticker strip */}
      <Ticker />

      {/* Main nav row */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 44px', height: 48,
      }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.3em', textTransform: 'uppercase' }}>Nestlé</span>
          <span style={{ fontFamily: 'Fredoka, sans-serif', fontSize: 20, fontWeight: 700, color: '#fff', lineHeight: 1 }}>Fruita Vitals</span>
        </div>

        {/* Nav links */}
        <nav style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
          {['Products', 'Our Story', 'Nutrition', 'Find Us'].map(l => (
            <a key={l} href="#" style={{
              fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 11,
              color: 'rgba(255,255,255,0.7)', textDecoration: 'none',
              letterSpacing: '0.1em', textTransform: 'uppercase',
              transition: 'color 0.2s',
            }}
              onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
            >{l}</a>
          ))}
        </nav>

        {/* CTA pill */}
        <button style={{
          ...glass(0.18, 16),
          color: '#fff', border: '1px solid rgba(255,255,255,0.25)',
          fontFamily: 'Outfit, sans-serif', fontWeight: 700,
          fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase',
          padding: '7px 20px', borderRadius: 99, cursor: 'pointer',
          background: 'rgba(255,255,255,0.12)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          transition: 'background 0.2s, transform 0.15s',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.22)'; e.currentTarget.style.transform = 'scale(1.04)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.transform = 'scale(1)'; }}
        >Shop Now</button>
      </div>
    </header>
  );
}

/* ─── Stat card ─────────────────────────────────────────────── */
function StatCard({ val, label }: { val: string; label: string }) {
  return (
    <div style={{
      ...glass(0.08, 16),
      borderRadius: 16, padding: '20px 24px', textAlign: 'center', flex: 1,
      transition: 'transform 0.25s, background 0.25s',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.background = 'rgba(255,255,255,0.16)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
    >
      <div style={{ fontFamily: 'Fredoka, sans-serif', fontSize: 32, fontWeight: 700, color: '#FFB830', lineHeight: 1 }}>{val}</div>
      <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.18em', textTransform: 'uppercase', marginTop: 6 }}>{label}</div>
    </div>
  );
}

/* ─── Product Section ───────────────────────────────────────── */
function ProductSection() {
  const ref = useReveal();
  return (
    <section style={{
      background: 'linear-gradient(160deg, #1A0A00 0%, #2E1400 55%, #1A0A00 100%)',
      padding: '110px 48px',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Ambient glow */}
      <div style={{
        position: 'absolute', top: '50%', left: '30%', transform: 'translate(-50%,-50%)',
        width: 700, height: 700, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(200,90,0,0.18) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div ref={ref} style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72, alignItems: 'center', position: 'relative' }}>

        {/* Text side */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 10, letterSpacing: '0.4em', textTransform: 'uppercase', color: '#FFB830', marginBottom: 14 }}>
            Nestlé Fruita Vitals
          </p>
          <h2 className="reveal d2" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(42px, 5.5vw, 76px)', color: '#fff', lineHeight: 1.06, marginBottom: 20 }}>
            The King of<br />Mangoes. Bottled.
          </h2>
          <p className="reveal d3" style={{ fontFamily: 'Outfit, sans-serif', fontSize: 16, lineHeight: 1.75, color: 'rgba(255,255,255,0.6)', maxWidth: 420, marginBottom: 36 }}>
            Crafted from Pakistan's finest Chaunsa mangoes — known for their golden flesh, silky texture, and intense sweetness. Every bottle is a sip of summer.
          </p>

          {/* Stats */}
          <div className="reveal d4" style={{ display: 'flex', gap: 12, marginBottom: 40 }}>
            <StatCard val="100%" label="Real Fruit" />
            <StatCard val="Vit C"  label="Rich Source" />
            <StatCard val="0%"     label="Added Sugar" />
          </div>

          <div className="reveal d4">
            <button style={{
              ...glass(0.14, 18),
              color: '#fff', fontFamily: 'Outfit, sans-serif', fontWeight: 700,
              fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase',
              padding: '14px 32px', borderRadius: 99, cursor: 'pointer',
              border: '1px solid rgba(255,184,48,0.35)',
              transition: 'background 0.25s, transform 0.2s, box-shadow 0.25s',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,184,48,0.2)'; e.currentTarget.style.transform = 'scale(1.04)'; e.currentTarget.style.boxShadow = '0 0 24px rgba(255,184,48,0.25)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.14)'; e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = ''; }}
            >
              Discover the Range
            </button>
          </div>
        </div>

        {/* Image side */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <div className="pulse-glow" style={{
            position: 'absolute', width: '90%', height: '90%', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,140,0,0.4) 0%, transparent 65%)',
            filter: 'blur(40px)', pointerEvents: 'none',
          }} />
          <img
            src={bottleImg}
            alt="Nestlé Fruita Vitals Chaunsa Mango"
            className="float-a"
            style={{
              width: '100%', maxWidth: 520, borderRadius: 20,
              position: 'relative', zIndex: 1,
              filter: 'drop-shadow(0 30px 60px rgba(200,80,0,0.45))',
            }}
          />
        </div>
      </div>
    </section>
  );
}

/* ─── Variants ──────────────────────────────────────────────── */
const VARIANTS = [
  {
    name: 'Chaunsa Mango', tagline: 'The Golden King',
    desc: "Pakistan's prized Chaunsa — a heritage variety with honeyed sweetness and a velvety, lingering finish.",
    badge: 'Fan Favourite',
    bg: 'linear-gradient(135deg, rgba(180,80,0,0.7) 0%, rgba(255,160,30,0.5) 100%)',
  },
  {
    name: 'Royal Mango', tagline: 'Bold. Tropical. Vibrant.',
    desc: 'A bold tropical blend of premium Royal mangoes — intensely fruity with a lush, refreshing aftertaste.',
    badge: 'New',
    bg: 'linear-gradient(135deg, rgba(120,40,0,0.7) 0%, rgba(220,100,10,0.5) 100%)',
  },
];

function VariantsSection() {
  const ref = useReveal();
  return (
    <section style={{
      background: 'linear-gradient(180deg, #0E0500 0%, #1C0C00 100%)',
      padding: '110px 48px', position: 'relative', overflow: 'hidden',
    }}>
      {/* Subtle top glow */}
      <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 600, height: 200, background: 'radial-gradient(ellipse at top, rgba(180,80,0,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div ref={ref} style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 10, letterSpacing: '0.4em', textTransform: 'uppercase', color: '#FFB830', marginBottom: 14 }}>
            Choose Your Vibe
          </p>
          <h2 className="reveal d2" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(34px, 5vw, 60px)', color: '#fff', lineHeight: 1.1 }}>
            Two Mangoes.<br />Infinite Refreshment.
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {VARIANTS.map((v, i) => (
            <div
              key={v.name}
              className={`reveal d${i + 2}`}
              style={{
                ...glassDark(0.12),
                background: v.bg,
                backdropFilter: 'blur(24px) saturate(160%)',
                WebkitBackdropFilter: 'blur(24px) saturate(160%)',
                borderRadius: 24, padding: '48px 40px',
                position: 'relative', overflow: 'hidden', cursor: 'default',
                transition: 'transform 0.35s cubic-bezier(0.22,1,0.36,1), box-shadow 0.35s',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px) scale(1.01)'; e.currentTarget.style.boxShadow = '0 28px 64px rgba(0,0,0,0.35)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) scale(1)'; e.currentTarget.style.boxShadow = ''; }}
            >
              {/* Badge */}
              <span style={{
                display: 'inline-block', marginBottom: 22,
                ...glass(0.15, 10),
                color: 'rgba(255,255,255,0.9)', fontFamily: 'Outfit, sans-serif',
                fontWeight: 700, fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase',
                padding: '5px 14px', borderRadius: 99,
              }}>{v.badge}</span>

              <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(26px, 3vw, 42px)', color: '#fff', marginBottom: 6 }}>
                {v.name}
              </h3>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 11, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 18 }}>
                {v.tagline}
              </p>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 15, color: 'rgba(255,255,255,0.72)', lineHeight: 1.7, maxWidth: 340, marginBottom: 32 }}>
                {v.desc}
              </p>

              <button style={{
                ...glass(0.14, 12),
                color: '#fff', border: '1px solid rgba(255,255,255,0.28)',
                fontFamily: 'Outfit, sans-serif', fontWeight: 700,
                fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase',
                padding: '11px 24px', borderRadius: 99, cursor: 'pointer',
                transition: 'background 0.2s, transform 0.15s',
              }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.24)'; e.currentTarget.style.transform = 'scale(1.04)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.14)'; e.currentTarget.style.transform = 'scale(1)'; }}
              >Explore</button>

              {/* Decorative orbs */}
              <div style={{ position: 'absolute', bottom: -70, right: -70, width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
              <div style={{ position: 'absolute', bottom: -30, right: -20, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', pointerEvents: 'none' }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Benefit icons (SVG, no emojis) ───────────────────────── */
const BenefitIcon = ({ type }: { type: 'mango' | 'vitamin' | 'pure' | 'positive' }) => {
  const s: CSSProperties = { width: 32, height: 32, display: 'block' };
  const c = 'rgba(255,184,48,0.9)';
  if (type === 'mango')    return <svg style={s} viewBox="0 0 32 32" fill="none"><ellipse cx="16" cy="18" rx="9" ry="11" fill={c} opacity="0.9"/><path d="M16 7 C16 7 18 3 22 4" stroke={c} strokeWidth="1.8" strokeLinecap="round"/><circle cx="22" cy="4" r="1.5" fill={c}/></svg>;
  if (type === 'vitamin')  return <svg style={s} viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="8" stroke={c} strokeWidth="1.8"/>{[0,60,120,180,240,300].map(a => <line key={a} x1={16 + 10*Math.cos(a*Math.PI/180)} y1={16 + 10*Math.sin(a*Math.PI/180)} x2={16 + 13*Math.cos(a*Math.PI/180)} y2={16 + 13*Math.sin(a*Math.PI/180)} stroke={c} strokeWidth="1.8" strokeLinecap="round"/>)}<circle cx="16" cy="16" r="3" fill={c}/></svg>;
  if (type === 'pure')     return <svg style={s} viewBox="0 0 32 32" fill="none"><path d="M16 4 C16 4 8 14 8 20 a8 8 0 0 0 16 0 C24 14 16 4 16 4Z" fill={c} opacity="0.9"/><path d="M11 22 q2-3 5-3" stroke="rgba(255,255,255,0.4)" strokeWidth="1.4" strokeLinecap="round"/></svg>;
  return <svg style={s} viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="12" stroke={c} strokeWidth="1.8"/><path d="M10 16 L14 20 L22 12" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
};

const BENEFITS = [
  { type: 'mango'    as const, title: '100% Real Mango',    desc: 'No artificial flavours. Just real Chaunsa and Royal mango juice, the way nature intended.' },
  { type: 'vitamin'  as const, title: 'Vitamin C Rich',      desc: 'A natural source of Vitamin C to support your immunity and keep you feeling your best.' },
  { type: 'pure'     as const, title: 'Refreshingly Pure',   desc: 'Carefully processed to preserve the authentic taste, aroma, and colour of fresh mangoes.' },
  { type: 'positive' as const, title: 'Sip Positive',        desc: 'No artificial colours or preservatives. Just wholesome goodness in every sip.' },
];

function BenefitsSection() {
  const ref = useReveal();
  return (
    <section style={{
      background: 'linear-gradient(160deg, #080300 0%, #140800 50%, #080300 100%)',
      padding: '110px 48px', position: 'relative', overflow: 'hidden',
    }}>
      {/* Amber glow */}
      <div style={{ position: 'absolute', top: '40%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 500, background: 'radial-gradient(ellipse, rgba(180,80,0,0.12) 0%, transparent 65%)', pointerEvents: 'none' }} />

      <div ref={ref} style={{ maxWidth: 1200, margin: '0 auto', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <h2 className="reveal d1" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(34px, 5vw, 60px)', color: '#fff', lineHeight: 1.1, marginBottom: 14 }}>
            What's Inside?
          </h2>
          <p className="reveal d2" style={{ fontFamily: 'Outfit, sans-serif', fontSize: 15, color: 'rgba(255,255,255,0.45)', maxWidth: 400, margin: '0 auto' }}>
            Every ingredient has a reason. Every sip has a purpose.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {BENEFITS.map((b, i) => (
            <div
              key={b.title}
              className={`reveal d${i + 1}`}
              style={{
                ...glassDark(0.16),
                borderRadius: 20, padding: '32px 24px',
                transition: 'transform 0.3s cubic-bezier(0.22,1,0.36,1), background 0.3s, box-shadow 0.3s',
                cursor: 'default',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-6px)';
                e.currentTarget.style.background = 'rgba(255,184,48,0.08)';
                e.currentTarget.style.boxShadow = '0 20px 48px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,184,48,0.15)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.background = 'rgba(0,0,0,0.18)';
                e.currentTarget.style.boxShadow = '';
              }}
            >
              <div style={{ marginBottom: 18 }}><BenefitIcon type={b.type} /></div>
              <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 600, fontSize: 20, color: '#FFD98A', marginBottom: 10 }}>
                {b.title}
              </h3>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 13, color: 'rgba(255,217,138,0.5)', lineHeight: 1.7 }}>
                {b.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── CTA Section ───────────────────────────────────────────── */
function CTASection() {
  const ref = useReveal();
  return (
    <section style={{
      position: 'relative', padding: '120px 48px', textAlign: 'center', overflow: 'hidden',
      background: 'linear-gradient(160deg, #200C00 0%, #3A1800 50%, #200C00 100%)',
    }}>
      {/* Glass panel behind content */}
      <div style={{ position: 'absolute', inset: '40px', borderRadius: 32, ...glass(0.06, 20), pointerEvents: 'none' }} />

      {/* Ambient orbs */}
      <div className="pulse-glow" style={{ position: 'absolute', top: '20%', left: '15%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,140,0,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div className="pulse-glow" style={{ position: 'absolute', bottom: '20%', right: '15%', width: 240, height: 240, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,100,0,0.12) 0%, transparent 70%)', pointerEvents: 'none', animationDelay: '2s' }} />

      <div ref={ref} style={{ position: 'relative', zIndex: 1 }}>
        <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 10, letterSpacing: '0.4em', textTransform: 'uppercase', color: 'rgba(255,184,48,0.7)', marginBottom: 18 }}>
          Ready to Sip Positive?
        </p>
        <h2 className="reveal d2" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(44px, 7vw, 92px)', color: '#fff', lineHeight: 1.05, marginBottom: 22 }}>
          Taste the<br />Difference.
        </h2>
        <p className="reveal d3" style={{ fontFamily: 'Outfit, sans-serif', fontSize: 15, color: 'rgba(255,255,255,0.5)', maxWidth: 380, margin: '0 auto 44px', lineHeight: 1.7 }}>
          Available across Pakistan. Find Fruita Vitals at your nearest store and start your positive journey today.
        </p>
        <div className="reveal d4" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button style={{
            ...glass(0.18, 16),
            color: '#fff', fontFamily: 'Outfit, sans-serif', fontWeight: 700,
            fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase',
            padding: '14px 32px', borderRadius: 99, cursor: 'pointer',
            border: '1px solid rgba(255,184,48,0.4)',
            transition: 'background 0.25s, transform 0.2s, box-shadow 0.25s',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,184,48,0.2)'; e.currentTarget.style.transform = 'scale(1.04)'; e.currentTarget.style.boxShadow = '0 0 28px rgba(255,184,48,0.2)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.18)'; e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = ''; }}
          >Find a Store</button>
          <button style={{
            ...glassDark(0.14),
            color: 'rgba(255,255,255,0.7)', fontFamily: 'Outfit, sans-serif', fontWeight: 700,
            fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase',
            padding: '14px 32px', borderRadius: 99, cursor: 'pointer',
            border: '1px solid rgba(255,255,255,0.12)',
            transition: 'background 0.2s, color 0.2s, transform 0.15s',
          }}
            onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.transform = 'scale(1.04)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; e.currentTarget.style.transform = 'scale(1)'; }}
          >Learn More</button>
        </div>
      </div>
    </section>
  );
}

/* ─── Footer ────────────────────────────────────────────────── */
function Footer() {
  return (
    <footer style={{
      ...glassDark(0.35),
      padding: '32px 48px', borderTop: '1px solid rgba(255,255,255,0.06)',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12,
      background: '#080300',
    }}>
      <span style={{ fontFamily: 'Fredoka, sans-serif', fontSize: 20, fontWeight: 700, color: 'rgba(255,217,138,0.6)' }}>Fruita Vitals</span>
      <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: 10, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
        © {new Date().getFullYear()} Nestlé Pakistan Ltd. · Sip Positive
      </span>
    </footer>
  );
}

/* ─── Root ──────────────────────────────────────────────────── */
export default function App() {
  return (
    <div style={{ background: '#080300' }}>
      <Navbar />
      <HeroAnimation />
      <ProductSection />
      <VariantsSection />
      <BenefitsSection />
      <CTASection />
      <Footer />
    </div>
  );
}
