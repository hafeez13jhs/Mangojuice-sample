import { useEffect, useRef, useState } from 'react';
const bottleImg = `${import.meta.env.BASE_URL}bottle.jpg`;

/* ─── Constants ─────────────────────────────────────────────── */
const TOTAL_FRAMES = 240;
const BASE_URL = import.meta.env.BASE_URL;

function frameUrl(i: number) {
  return `${BASE_URL}frames/ezgif-frame-${String(i + 1).padStart(3, '0')}.png`;
}

/* ─── Types ─────────────────────────────────────────────────── */
interface OverlayPhase {
  title: string;
  sub: string;
  start: number;
  end: number;
}

const PHASES: OverlayPhase[] = [
  { title: 'Fruita Vitals', sub: 'Chaunsa Mango — Sip Positive', start: 0, end: 0.28 },
  { title: 'Pure Mango Joy', sub: '100% Real Fruit · Rich in Vitamin C', start: 0.32, end: 0.62 },
  { title: 'Feel the Burst', sub: 'Every drop packed with mango goodness', start: 0.66, end: 1 },
];

/* ─── Hero Scroll Animation ─────────────────────────────────── */
function HeroAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const currentFrameRef = useRef(0);
  const rafRef = useRef<number>(0);
  const [loaded, setLoaded] = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [progress, setProgress] = useState(0);

  /* Preload */
  useEffect(() => {
    let done = 0;
    const imgs: HTMLImageElement[] = new Array(TOTAL_FRAMES);
    const tick = () => {
      done++;
      setLoadPct(Math.round((done / TOTAL_FRAMES) * 100));
      if (done === TOTAL_FRAMES) { framesRef.current = imgs; setLoaded(true); }
    };
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = frameUrl(i);
      img.onload = tick;
      img.onerror = tick;
      imgs[i] = img;
    }
  }, []);

  /* Draw frame */
  const draw = (idx: number) => {
    const canvas = canvasRef.current;
    const imgs = framesRef.current;
    if (!canvas || !imgs[idx]?.complete) return;
    const img = imgs[idx];
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);
    }
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    let dw: number, dh: number, dx: number, dy: number;
    if (ir > cr) { dh = h; dw = h * ir; dx = (w - dw) / 2; dy = 0; }
    else          { dw = w; dh = w / ir; dx = 0; dy = (h - dh) / 2; }
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, dx, dy, dw, dh);
  };

  /* Scroll handler */
  useEffect(() => {
    if (!loaded) return;
    draw(0);
    const onScroll = () => {
      const sec = sectionRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const scrolled = -rect.top;
      const scrollable = rect.height - window.innerHeight;
      const p = Math.max(0, Math.min(1, scrolled / scrollable));
      setProgress(p);
      const fi = Math.min(Math.floor(p * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1);
      if (fi !== currentFrameRef.current) {
        currentFrameRef.current = fi;
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => draw(fi));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(rafRef.current); };
  }, [loaded]);

  /* Resize */
  useEffect(() => {
    const onResize = () => {
      const c = canvasRef.current;
      if (!c) return;
      c.width = 0; c.height = 0;
      draw(currentFrameRef.current);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [loaded]);

  /* Overlay text */
  const activePhase = PHASES.find(p => progress >= p.start && progress <= p.end);

  return (
    <div ref={sectionRef} style={{ height: `${TOTAL_FRAMES * 15}px`, position: 'relative' }}>
      {/* Sticky viewport */}
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>
        {/* Canvas */}
        <canvas
          ref={canvasRef}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
        />

        {/* Dark vignette for text legibility */}
        {loaded && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.35) 100%)',
            pointerEvents: 'none',
          }} />
        )}

        {/* Nestle badge — always visible */}
        {loaded && (
          <div style={{
            position: 'absolute', top: 24, left: '50%', transform: 'translateX(-50%)',
            fontFamily: 'Outfit, sans-serif', fontWeight: 700,
            fontSize: 11, letterSpacing: '0.35em', textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.85)', textShadow: '0 1px 6px rgba(0,0,0,0.4)',
            pointerEvents: 'none',
          }}>
            Nestlé
          </div>
        )}

        {/* Phase text overlay */}
        {loaded && activePhase && (
          <div
            key={activePhase.title}
            style={{
              position: 'absolute', inset: 0,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'flex-end',
              paddingBottom: '12vh',
              pointerEvents: 'none',
              animation: 'fadeSlideUp 0.6s ease forwards',
            }}
          >
            <h2 style={{
              fontFamily: 'Fredoka, sans-serif',
              fontSize: 'clamp(42px, 7.5vw, 88px)',
              fontWeight: 700,
              color: '#fff',
              textShadow: '0 3px 24px rgba(0,0,0,0.4)',
              lineHeight: 1.05,
              textAlign: 'center',
            }}>
              {activePhase.title}
            </h2>
            <p style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 'clamp(14px, 1.8vw, 18px)',
              color: 'rgba(255,255,255,0.92)',
              textShadow: '0 2px 10px rgba(0,0,0,0.35)',
              marginTop: 10,
              letterSpacing: '0.06em',
            }}>
              {activePhase.sub}
            </p>
          </div>
        )}

        {/* Scroll indicator */}
        {loaded && progress < 0.05 && (
          <div style={{
            position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
            color: 'rgba(255,255,255,0.7)', fontFamily: 'Outfit, sans-serif',
            fontSize: 11, letterSpacing: '0.25em', textTransform: 'uppercase',
            pointerEvents: 'none', animation: 'float-slow 2.5s ease-in-out infinite',
          }}>
            <svg width="20" height="30" viewBox="0 0 20 30" fill="none" style={{ opacity: 0.7 }}>
              <rect x="1" y="1" width="18" height="28" rx="9" stroke="white" strokeWidth="1.5"/>
              <circle cx="10" cy="9" r="2.5" fill="white">
                <animateTransform attributeName="transform" type="translate" values="0 0; 0 12; 0 0" dur="2s" repeatCount="indefinite"/>
              </circle>
            </svg>
            <span>Scroll</span>
          </div>
        )}

        {/* Progress bar */}
        {loaded && (
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
            background: 'rgba(255,255,255,0.15)',
          }}>
            <div style={{
              height: '100%', background: 'rgba(255,255,255,0.7)',
              width: `${progress * 100}%`, transition: 'width 0.05s linear',
            }} />
          </div>
        )}

        {/* Loading screen */}
        {!loaded && (
          <div style={{
            position: 'absolute', inset: 0, background: '#C05F00',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16,
          }}>
            <p style={{ fontFamily: 'Fredoka, sans-serif', fontSize: 32, color: '#fff', letterSpacing: '0.05em' }}>
              Fruita Vitals
            </p>
            <div style={{ width: 220, height: 3, background: 'rgba(255,255,255,0.25)', borderRadius: 99 }}>
              <div style={{
                width: `${loadPct}%`, height: '100%',
                background: '#fff', borderRadius: 99, transition: 'width 0.1s linear',
              }} />
            </div>
            <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 12, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.1em' }}>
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
  const text = 'PURE MANGO GOODNESS ★ SIP POSITIVE ★ RICH IN VITAMIN C ★ 100% REAL FRUIT ★ CHAUNSA MANGO ★ ROYAL MANGO ★ NESTLÉ FRUITA VITALS ★ ';
  const repeated = text.repeat(6);
  return (
    <div style={{
      background: '#D45E00', color: '#fff',
      padding: '8px 0', overflow: 'hidden', whiteSpace: 'nowrap',
      fontSize: 11, fontFamily: 'Outfit, sans-serif',
      fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase',
    }}>
      <span className="marquee-track">{repeated}</span>
    </div>
  );
}

/* ─── Navbar ────────────────────────────────────────────────── */
function Navbar() {
  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '18px 48px',
      background: 'rgba(255,248,238,0.95)',
      backdropFilter: 'blur(8px)',
      borderBottom: '1px solid rgba(212,94,0,0.12)',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: 10, fontWeight: 700, color: '#C05F00', letterSpacing: '0.3em', textTransform: 'uppercase' }}>
          Nestlé
        </span>
        <span style={{ fontFamily: 'Fredoka, sans-serif', fontSize: 26, fontWeight: 700, color: '#D45E00', letterSpacing: '-0.01em' }}>
          Fruita Vitals
        </span>
      </div>

      {/* Links */}
      <nav style={{ display: 'flex', gap: 36, alignItems: 'center' }}>
        {['Products', 'Our Story', 'Nutrition', 'Find Us'].map(l => (
          <a key={l} href="#" style={{
            fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 13,
            color: '#3D1A00', textDecoration: 'none', letterSpacing: '0.05em',
            textTransform: 'uppercase', opacity: 0.8,
            transition: 'opacity 0.2s',
          }}
            onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '0.8')}
          >{l}</a>
        ))}
      </nav>

      {/* CTA */}
      <button style={{
        background: '#D45E00', color: '#fff', border: 'none',
        fontFamily: 'Outfit, sans-serif', fontWeight: 700,
        fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase',
        padding: '10px 24px', borderRadius: 99, cursor: 'pointer',
        transition: 'background 0.2s, transform 0.15s',
      }}
        onMouseEnter={e => { e.currentTarget.style.background = '#B84E00'; e.currentTarget.style.transform = 'scale(1.04)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = '#D45E00'; e.currentTarget.style.transform = 'scale(1)'; }}
      >
        Shop Now
      </button>
    </header>
  );
}

/* ─── Product Section ───────────────────────────────────────── */
function ProductSection() {
  return (
    <section style={{
      background: 'linear-gradient(160deg, #FFF3DC 0%, #FFE8B8 60%, #FFD98A 100%)',
      padding: '100px 48px',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
        
        {/* Text */}
        <div>
          <p className="fade-up fade-up-d1" style={{
            fontFamily: 'Outfit, sans-serif', fontWeight: 700,
            fontSize: 11, letterSpacing: '0.35em', textTransform: 'uppercase',
            color: '#C05F00', marginBottom: 16,
          }}>
            Nestlé Fruita Vitals
          </p>
          <h2 className="fade-up fade-up-d2" style={{
            fontFamily: 'Fredoka, sans-serif', fontWeight: 700,
            fontSize: 'clamp(44px, 6vw, 80px)', color: '#3D1A00', lineHeight: 1.05,
            marginBottom: 20,
          }}>
            The King of<br />Mangoes. Bottled.
          </h2>
          <p className="fade-up fade-up-d3" style={{
            fontFamily: 'Outfit, sans-serif', fontSize: 17, lineHeight: 1.7,
            color: '#6B3200', maxWidth: 440, marginBottom: 32,
          }}>
            Crafted from Pakistan's finest Chaunsa mangoes — known for their golden flesh, silky texture, and intense sweetness. Every bottle is a sip of summer.
          </p>

          {/* Stats row */}
          <div className="fade-up fade-up-d3" style={{ display: 'flex', gap: 32, marginBottom: 40 }}>
            {[
              { val: '100%', label: 'Real Fruit' },
              { val: 'Vit C', label: 'Rich Source' },
              { val: '0%', label: 'Added Sugar' },
            ].map(s => (
              <div key={s.label}>
                <div style={{ fontFamily: 'Fredoka, sans-serif', fontSize: 36, fontWeight: 700, color: '#D45E00', lineHeight: 1 }}>
                  {s.val}
                </div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 11, fontWeight: 700, color: '#6B3200', letterSpacing: '0.15em', textTransform: 'uppercase', marginTop: 4 }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          <button style={{
            background: '#D45E00', color: '#fff', border: 'none',
            fontFamily: 'Outfit, sans-serif', fontWeight: 700,
            fontSize: 13, letterSpacing: '0.12em', textTransform: 'uppercase',
            padding: '16px 36px', borderRadius: 99, cursor: 'pointer',
          }}>
            Discover the Range
          </button>
        </div>

        {/* Bottle image */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          {/* Glow blob */}
          <div className="pulse-glow" style={{
            position: 'absolute', width: '80%', height: '80%', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,160,30,0.55) 0%, transparent 70%)',
            filter: 'blur(32px)',
          }} />
          <img
            src={bottleImg}
            alt="Nestlé Fruita Vitals Chaunsa Mango"
            className="float-slow"
            style={{
              width: '100%', maxWidth: 520,
              borderRadius: 24,
              position: 'relative', zIndex: 1,
              filter: 'drop-shadow(0 24px 48px rgba(180,80,0,0.35))',
            }}
          />
        </div>
      </div>
    </section>
  );
}

/* ─── Variants Section ──────────────────────────────────────── */
const VARIANTS = [
  {
    name: 'Chaunsa Mango',
    tagline: 'The Golden King',
    desc: 'Pakistan\'s prized Chaunsa — a heritage mango variety with honeyed sweetness and a velvety finish.',
    color1: '#E87C00', color2: '#FFB830',
    badge: '⭐ Fan Favourite',
  },
  {
    name: 'Royal Mango',
    tagline: 'Bold. Tropical. Vibrant.',
    desc: 'A bold tropical blend of premium Royal mangoes — intensely fruity with a lush, refreshing aftertaste.',
    color1: '#C04400', color2: '#FF8C20',
    badge: '🔥 New',
  },
];

function VariantsSection() {
  return (
    <section style={{ background: '#FFF8EE', padding: '100px 48px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <p style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 11, letterSpacing: '0.35em', textTransform: 'uppercase', color: '#C05F00', marginBottom: 12 }}>
            Choose Your Vibe
          </p>
          <h2 style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(36px, 5vw, 64px)', color: '#3D1A00', lineHeight: 1.1 }}>
            Two Mangoes.<br />Infinite Refreshment.
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
          {VARIANTS.map(v => (
            <div
              key={v.name}
              style={{
                background: `linear-gradient(135deg, ${v.color1} 0%, ${v.color2} 100%)`,
                borderRadius: 28, padding: '52px 44px',
                position: 'relative', overflow: 'hidden',
                cursor: 'pointer', transition: 'transform 0.3s, box-shadow 0.3s',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 24px 56px rgba(180,80,0,0.3)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              {/* Badge */}
              <span style={{
                display: 'inline-block',
                background: 'rgba(255,255,255,0.25)', backdropFilter: 'blur(6px)',
                color: '#fff', fontFamily: 'Outfit, sans-serif', fontWeight: 700,
                fontSize: 11, letterSpacing: '0.08em',
                padding: '5px 14px', borderRadius: 99, marginBottom: 24,
              }}>
                {v.badge}
              </span>

              <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(28px, 3.5vw, 44px)', color: '#fff', marginBottom: 6 }}>
                {v.name}
              </h3>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 13, color: 'rgba(255,255,255,0.75)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 20 }}>
                {v.tagline}
              </p>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 15, color: 'rgba(255,255,255,0.88)', lineHeight: 1.65, maxWidth: 340, marginBottom: 32 }}>
                {v.desc}
              </p>

              <button style={{
                background: 'rgba(255,255,255,0.22)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.45)',
                fontFamily: 'Outfit, sans-serif', fontWeight: 700,
                fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase',
                padding: '12px 28px', borderRadius: 99, cursor: 'pointer',
                backdropFilter: 'blur(4px)',
              }}>
                Explore →
              </button>

              {/* Decorative circle */}
              <div style={{
                position: 'absolute', bottom: -60, right: -60,
                width: 220, height: 220, borderRadius: '50%',
                background: 'rgba(255,255,255,0.08)',
              }} />
              <div style={{
                position: 'absolute', bottom: -30, right: -20,
                width: 140, height: 140, borderRadius: '50%',
                background: 'rgba(255,255,255,0.06)',
              }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Benefits Section ──────────────────────────────────────── */
const BENEFITS = [
  { icon: '🥭', title: '100% Real Mango', desc: 'No artificial flavours. Just real Chaunsa and Royal mango juice, the way nature intended.' },
  { icon: '🌿', title: 'Vitamin C Rich', desc: 'A natural source of Vitamin C to support your immunity and keep you feeling your best.' },
  { icon: '💧', title: 'Refreshingly Pure', desc: 'Carefully processed to preserve the authentic taste, aroma, and colour of fresh mangoes.' },
  { icon: '✅', title: 'Sip Positive', desc: 'No artificial colours or preservatives. Just wholesome goodness in every sip.' },
];

function BenefitsSection() {
  return (
    <section style={{ background: 'linear-gradient(180deg, #3D1A00 0%, #5C2800 100%)', padding: '100px 48px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <h2 style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(36px, 5vw, 64px)', color: '#FFD98A', lineHeight: 1.1, marginBottom: 16 }}>
            What's Inside?
          </h2>
          <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 16, color: 'rgba(255,217,138,0.7)', maxWidth: 480, margin: '0 auto' }}>
            Every ingredient has a reason. Every sip has a purpose.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
          {BENEFITS.map((b, i) => (
            <div
              key={b.title}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,217,138,0.12)',
                borderRadius: 20, padding: '36px 28px',
                transition: 'background 0.25s, transform 0.25s',
                cursor: 'default',
                animationDelay: `${i * 0.12}s`,
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,160,30,0.12)'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <div style={{ fontSize: 36, marginBottom: 16 }}>{b.icon}</div>
              <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 600, fontSize: 22, color: '#FFD98A', marginBottom: 10 }}>
                {b.title}
              </h3>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 14, color: 'rgba(255,217,138,0.65)', lineHeight: 1.65 }}>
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
  return (
    <section style={{
      background: '#D45E00',
      padding: '100px 48px', textAlign: 'center',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Decorative circles */}
      <div style={{ position: 'absolute', top: -80, left: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
      <div style={{ position: 'absolute', bottom: -100, right: -60, width: 400, height: 400, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <p style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 11, letterSpacing: '0.35em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', marginBottom: 16 }}>
          Ready to Sip Positive?
        </p>
        <h2 style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(44px, 7vw, 96px)', color: '#fff', lineHeight: 1.05, marginBottom: 24 }}>
          Taste the<br />Difference.
        </h2>
        <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 16, color: 'rgba(255,255,255,0.8)', maxWidth: 420, margin: '0 auto 40px' }}>
          Available across Pakistan. Find Fruita Vitals at your nearest store and start your positive journey today.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button style={{
            background: '#fff', color: '#D45E00', border: 'none',
            fontFamily: 'Outfit, sans-serif', fontWeight: 700,
            fontSize: 13, letterSpacing: '0.12em', textTransform: 'uppercase',
            padding: '16px 36px', borderRadius: 99, cursor: 'pointer',
          }}>
            Find a Store
          </button>
          <button style={{
            background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.4)',
            fontFamily: 'Outfit, sans-serif', fontWeight: 700,
            fontSize: 13, letterSpacing: '0.12em', textTransform: 'uppercase',
            padding: '16px 36px', borderRadius: 99, cursor: 'pointer',
          }}>
            Learn More
          </button>
        </div>
      </div>
    </section>
  );
}

/* ─── Footer ────────────────────────────────────────────────── */
function Footer() {
  return (
    <footer style={{
      background: '#2A1000', padding: '40px 48px',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      flexWrap: 'wrap', gap: 16,
    }}>
      <div>
        <span style={{ fontFamily: 'Fredoka, sans-serif', fontSize: 22, fontWeight: 700, color: '#FFD98A' }}>
          Fruita Vitals
        </span>
        <span style={{ display: 'block', fontFamily: 'Outfit, sans-serif', fontSize: 11, color: 'rgba(255,217,138,0.45)', marginTop: 4, letterSpacing: '0.1em' }}>
          © {new Date().getFullYear()} Nestlé Pakistan Ltd.
        </span>
      </div>
      <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 12, color: 'rgba(255,217,138,0.35)', letterSpacing: '0.08em' }}>
        SIP POSITIVE · REAL FRUIT · REAL GOODNESS
      </p>
    </footer>
  );
}

/* ─── Root App ──────────────────────────────────────────────── */
export default function App() {
  return (
    <div style={{ background: '#FFF8EE' }}>
      <Ticker />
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
