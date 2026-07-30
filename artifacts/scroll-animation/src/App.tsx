import { useEffect, useRef, useState, CSSProperties, useCallback } from 'react';

const bottleImg  = `${import.meta.env.BASE_URL}bottle.jpg`;
const TOTAL_FRAMES = 240;
const BASE_URL     = import.meta.env.BASE_URL;

const frameUrl = (i: number) =>
  `${BASE_URL}frames/ezgif-frame-${String(i + 1).padStart(3, '0')}.png`;

/* ── smooth scroll helper ──────────────────────────── */
const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

/* ── ripple on button click ────────────────────────── */
function addRipple(e: React.MouseEvent<HTMLButtonElement>) {
  const btn  = e.currentTarget;
  const ring = document.createElement('span');
  ring.className = 'ripple-ring';
  const rect = btn.getBoundingClientRect();
  ring.style.top  = `${e.clientY - rect.top}px`;
  ring.style.left = `${e.clientX - rect.left}px`;
  btn.appendChild(ring);
  ring.addEventListener('animationend', () => ring.remove());
}

/* ── Glass helpers ──────────────────────────────────── */
const glass = (a = 0.1, blur = 18): CSSProperties => ({
  background: `rgba(255,255,255,${a})`,
  backdropFilter: `blur(${blur}px) saturate(160%)`,
  WebkitBackdropFilter: `blur(${blur}px) saturate(160%)`,
  border: '1px solid rgba(255,255,255,0.16)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2)',
});

const darkGlass = (a = 0.22): CSSProperties => ({
  background: `rgba(10,4,0,${a})`,
  backdropFilter: 'blur(24px) saturate(150%)',
  WebkitBackdropFilter: 'blur(24px) saturate(150%)',
  border: '1px solid rgba(255,255,255,0.08)',
  boxShadow: '0 12px 48px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06)',
});

const amberGlass = (): CSSProperties => ({
  background: 'rgba(220,100,0,0.18)',
  backdropFilter: 'blur(20px) saturate(170%)',
  WebkitBackdropFilter: 'blur(20px) saturate(170%)',
  border: '1px solid rgba(255,180,0,0.25)',
  boxShadow: '0 8px 40px rgba(180,80,0,0.25), inset 0 1px 0 rgba(255,200,80,0.15)',
});

/* ── Primary amber button ───────────────────────────── */
function AmberBtn({ label, onClick, outline = false }: { label: string; onClick?: () => void; outline?: boolean }) {
  const [hover, setHover] = useState(false);
  const base: CSSProperties = {
    position: 'relative', overflow: 'hidden',
    fontFamily: 'Outfit, sans-serif', fontWeight: 700,
    fontSize: 11, letterSpacing: '0.22em', textTransform: 'uppercase',
    padding: '14px 34px', borderRadius: 99, cursor: 'pointer',
    transition: 'transform 0.22s cubic-bezier(0.16,1,0.3,1), box-shadow 0.22s, background 0.22s',
    transform: hover ? 'scale(1.05)' : 'scale(1)',
  };
  const filled: CSSProperties = {
    ...base,
    background: hover
      ? 'linear-gradient(135deg, #FF9500 0%, #FF6200 100%)'
      : 'linear-gradient(135deg, #FF8C00 0%, #E05800 100%)',
    color: '#fff',
    border: 'none',
    boxShadow: hover
      ? '0 0 36px rgba(255,140,0,0.55), 0 8px 24px rgba(0,0,0,0.3)'
      : '0 4px 20px rgba(200,80,0,0.35)',
  };
  const outlineSt: CSSProperties = {
    ...base,
    background: hover ? 'rgba(255,140,0,0.12)' : 'transparent',
    color: hover ? '#FFB830' : 'rgba(255,255,255,0.55)',
    border: '1px solid rgba(255,160,0,0.35)',
    boxShadow: hover ? '0 0 20px rgba(255,140,0,0.15)' : 'none',
  };
  return (
    <button
      style={outline ? outlineSt : filled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={e => { addRipple(e); onClick?.(); }}
    >{label}</button>
  );
}

/* ── IntersectionObserver reveal ───────────────────── */
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.querySelectorAll<HTMLElement>('.reveal').forEach(r => r.classList.add('visible')); obs.disconnect(); } },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

/* ── Slide-out Menu Overlay ─────────────────────────── */
const NAV_LINKS = [
  { label: 'Products',  id: 'products'  },
  { label: 'Our Story', id: 'story'     },
  { label: 'Nutrition', id: 'nutrition' },
  { label: 'Find Us',   id: 'find-us'   },
];

function MenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [animOut, setAnimOut] = useState(false);

  useEffect(() => {
    if (open) { setMounted(true); setAnimOut(false); }
    else if (mounted) { setAnimOut(true); setTimeout(() => setMounted(false), 420); }
  }, [open]);

  if (!mounted) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 800,
          background: 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          opacity: animOut ? 0 : 1,
          transition: 'opacity 0.4s',
        }}
      />
      {/* Panel */}
      <div
        className={animOut ? 'menu-out' : 'menu-in'}
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 900,
          width: 'min(400px, 88vw)',
          background: 'linear-gradient(160deg, #1E0A00 0%, #2E1200 60%, #1A0800 100%)',
          borderLeft: '1px solid rgba(255,160,0,0.12)',
          boxShadow: '-24px 0 80px rgba(0,0,0,0.5)',
          display: 'flex', flexDirection: 'column', padding: '48px 44px',
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          style={{ alignSelf: 'flex-end', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 28, lineHeight: 1, padding: 4, transition: 'color 0.2s' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
          onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}
        >✕</button>

        {/* Brand */}
        <div style={{ marginTop: 32, marginBottom: 56 }}>
          <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 9, fontWeight: 700, letterSpacing: '0.45em', textTransform: 'uppercase', color: 'rgba(255,160,0,0.5)', marginBottom: 8 }}>Nestlé</p>
          <p style={{ fontFamily: 'Fredoka, sans-serif', fontSize: 28, fontWeight: 700, color: '#fff' }}>Fruita Vitals</p>
        </div>

        {/* Nav links */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {NAV_LINKS.map((l, i) => (
            <button
              key={l.id}
              onClick={() => { onClose(); setTimeout(() => scrollTo(l.id), 320); }}
              style={{
                background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
                fontFamily: 'Fredoka, sans-serif', fontWeight: 700,
                fontSize: 'clamp(32px, 5vw, 44px)', color: 'rgba(255,255,255,0.85)',
                lineHeight: 1.2, padding: '10px 0',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                transition: 'color 0.2s, padding-left 0.3s',
                animation: `menuLinkIn 0.5s cubic-bezier(0.16,1,0.3,1) ${0.08 + i * 0.07}s both`,
              }}
              onMouseEnter={e => { e.currentTarget.style.color = '#FF9500'; e.currentTarget.style.paddingLeft = '12px'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.85)'; e.currentTarget.style.paddingLeft = '0'; }}
            >{l.label}</button>
          ))}
        </nav>

        {/* Bottom ambient */}
        <div style={{ position: 'absolute', bottom: -80, left: -80, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(200,80,0,0.18) 0%, transparent 65%)', pointerEvents: 'none', filter: 'blur(30px)' }} />
      </div>
    </>
  );
}

/* ── Hero phases ─────────────────────────────────────── */
const PHASES = [
  { label: 'Nestlé', title: 'Fruita Vitals',   sub: 'Chaunsa Mango  ·  Sip Positive',        start: 0,    end: 0.28 },
  { label: null,     title: 'Pure Mango Joy',   sub: '100% Real Fruit  ·  Rich in Vitamin C', start: 0.32, end: 0.62 },
  { label: null,     title: 'Feel the Burst',   sub: 'Every drop packed with mango goodness', start: 0.66, end: 1.0  },
];

/* ── Hero Animation ──────────────────────────────────── */
function HeroAnimation({ onMenuOpen }: { onMenuOpen: () => void }) {
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const framesRef  = useRef<HTMLImageElement[]>([]);
  const curRef     = useRef(0);
  const rafRef     = useRef<number>(0);
  const [loaded,  setLoaded]  = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [prog,    setProg]    = useState(0);

  useEffect(() => {
    let done = 0;
    const imgs: HTMLImageElement[] = new Array(TOTAL_FRAMES);
    const tick = () => { done++; setLoadPct(Math.round((done / TOTAL_FRAMES) * 100)); if (done === TOTAL_FRAMES) { framesRef.current = imgs; setLoaded(true); } };
    for (let i = 0; i < TOTAL_FRAMES; i++) { const img = new Image(); img.src = frameUrl(i); img.onload = tick; img.onerror = tick; imgs[i] = img; }
  }, []);

  const draw = useCallback((idx: number) => {
    const canvas = canvasRef.current; const imgs = framesRef.current;
    if (!canvas || !imgs[idx]?.complete) return;
    const img = imgs[idx]; const ctx = canvas.getContext('2d'); if (!ctx) return;
    const dpr = window.devicePixelRatio || 1; const w = canvas.offsetWidth, h = canvas.offsetHeight;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; ctx.scale(dpr, dpr); }
    const ir = img.naturalWidth / img.naturalHeight, cr = w / h;
    let dw: number, dh: number, dx: number, dy: number;
    if (ir > cr) { dh = h; dw = h * ir; dx = (w - dw) / 2; dy = 0; }
    else         { dw = w; dh = w / ir; dx = 0; dy = (h - dh) / 2; }
    ctx.clearRect(0, 0, w, h); ctx.drawImage(img, dx, dy, dw, dh);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    draw(0);
    const onScroll = () => {
      const sec = sectionRef.current; if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, -rect.top / (rect.height - window.innerHeight)));
      setProg(p);
      const fi = Math.min(Math.floor(p * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1);
      if (fi !== curRef.current) { curRef.current = fi; cancelAnimationFrame(rafRef.current); rafRef.current = requestAnimationFrame(() => draw(fi)); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(rafRef.current); };
  }, [loaded, draw]);

  useEffect(() => {
    const fn = () => { const c = canvasRef.current; if (!c) return; c.width = 0; c.height = 0; draw(curRef.current); };
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, [draw]);

  const phase     = PHASES.find(p => prog >= p.start && prog <= p.end);
  const showScroll = loaded && prog < 0.03;

  return (
    <div ref={sectionRef} style={{ height: `${TOTAL_FRAMES * 15}px`, position: 'relative' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>

        <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />

        {/* Edge vignette */}
        {loaded && <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 88% 88% at 50% 50%, transparent 42%, rgba(0,0,0,0.38) 100%)' }} />}

        {/* Floating logo top-left */}
        {loaded && (
          <div style={{ position: 'absolute', top: 28, left: 36, fontFamily: 'Outfit, sans-serif', fontSize: 10, fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', pointerEvents: 'none' }}>
            Nestlé · Fruita Vitals
          </div>
        )}

        {/* Hamburger — top right, clickable */}
        {loaded && (
          <button
            onClick={onMenuOpen}
            style={{ position: 'absolute', top: 22, right: 34, background: 'none', border: 'none', cursor: 'pointer', padding: '6px', display: 'flex', flexDirection: 'column', gap: 5, zIndex: 100 }}
            onMouseEnter={e => { e.currentTarget.querySelectorAll<HTMLDivElement>('div').forEach(d => d.style.background = '#FF9500'); }}
            onMouseLeave={e => { e.currentTarget.querySelectorAll<HTMLDivElement>('div').forEach(d => d.style.background = 'rgba(255,255,255,0.65)'); }}
          >
            {[0, 1, 2].map(i => <div key={i} style={{ width: 24, height: 1.5, background: 'rgba(255,255,255,0.65)', borderRadius: 2, transition: 'background 0.2s' }} />)}
          </button>
        )}

        {/* Phase text — centered like Jesko Jets */}
        {loaded && phase && (
          <div key={phase.title} className="phase-reveal" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            {phase.label && (
              <p style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 11, letterSpacing: '0.48em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.62)', marginBottom: 12 }}>{phase.label}</p>
            )}
            <h1 style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(48px, 7.5vw, 92px)', color: '#fff', lineHeight: 1.04, textAlign: 'center', textShadow: '0 2px 40px rgba(0,0,0,0.28)', letterSpacing: '-0.01em' }}>{phase.title}</h1>
            <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 'clamp(12px, 1.3vw, 15px)', color: 'rgba(255,255,255,0.58)', marginTop: 16, letterSpacing: '0.14em', textAlign: 'center' }}>{phase.sub}</p>
          </div>
        )}

        {/* Scroll indicator */}
        {showScroll && (
          <div style={{ position: 'absolute', bottom: 36, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, pointerEvents: 'none' }}>
            <div style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', fontFamily: 'Outfit, sans-serif', fontWeight: 500, fontSize: 9, letterSpacing: '0.38em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.38)', animation: 'nudge-down 2.2s ease-in-out infinite' }}>Scroll down</div>
            <div style={{ width: 1, height: 44, background: 'linear-gradient(to bottom, rgba(255,255,255,0.35), transparent)' }} />
          </div>
        )}

        {/* Progress bar */}
        {loaded && (
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'rgba(255,255,255,0.07)' }}>
            <div style={{ height: '100%', width: `${prog * 100}%`, background: 'linear-gradient(90deg, #FF6200, #FFB830)', transition: 'width 0.06s linear', boxShadow: '0 0 8px rgba(255,160,0,0.7)' }} />
          </div>
        )}

        {/* Loading */}
        {!loaded && (
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(145deg, #200A00 0%, #120500 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 9, fontWeight: 700, letterSpacing: '0.5em', textTransform: 'uppercase', color: 'rgba(255,160,0,0.45)', marginBottom: 10 }}>Nestlé</p>
              <p style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 40, color: '#fff', letterSpacing: '-0.01em' }}>Fruita Vitals</p>
            </div>
            <div style={{ width: 220, height: 3, borderRadius: 99, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${loadPct}%`, background: 'linear-gradient(90deg, #FF6200, #FFB830)', borderRadius: 99, transition: 'width 0.12s cubic-bezier(0.16,1,0.3,1)', boxShadow: '0 0 12px rgba(255,140,0,0.6)' }} />
            </div>
            <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 11, color: 'rgba(255,255,255,0.22)', letterSpacing: '0.12em' }}>{loadPct}%</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Marquee Divider ─────────────────────────────────── */
function MarqueeDivider({ amber = false }) {
  const text = 'SIP POSITIVE  ·  CHAUNSA MANGO  ·  ROYAL MANGO  ·  100% REAL FRUIT  ·  NESTLÉ FRUITA VITALS  ·  PURE MANGO GOODNESS  ·  RICH IN VITAMIN C  ·  ';
  return (
    <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', borderTop: '1px solid rgba(255,160,0,0.1)', borderBottom: '1px solid rgba(255,160,0,0.1)', padding: '13px 0', background: amber ? 'rgba(220,80,0,0.07)' : 'rgba(255,255,255,0.02)' }}>
      <span className="marquee-track" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 10, letterSpacing: '0.3em', textTransform: 'uppercase', color: amber ? 'rgba(255,160,0,0.5)' : 'rgba(255,255,255,0.18)' }}>{text.repeat(5)}</span>
    </div>
  );
}

/* ── Product Section ──────────────────────────────────── */
function ProductSection() {
  const ref = useReveal();
  return (
    <section id="products" style={{ background: 'linear-gradient(165deg, #120500 0%, #2A0F00 45%, #120500 100%)', padding: '130px 64px', position: 'relative', overflow: 'hidden' }}>
      {/* Glow */}
      <div className="glow-pulse" style={{ position: 'absolute', top: '45%', left: '50%', transform: 'translate(-50%,-50%)', width: 900, height: 700, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(220,90,0,0.16) 0%, transparent 60%)', pointerEvents: 'none', filter: 'blur(24px)' }} />

      <div ref={ref} style={{ maxWidth: 1240, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center', position: 'relative' }}>

        {/* Left */}
        <div>
          <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 10, letterSpacing: '0.45em', textTransform: 'uppercase', color: '#FF9500', marginBottom: 20 }}>Nestlé Fruita Vitals</p>
          <h2 className="reveal d2" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(48px, 5.5vw, 80px)', color: '#fff', lineHeight: 1.04, marginBottom: 24 }}>
            The King of<br />Mangoes.<br />Bottled.
          </h2>
          <div className="reveal d2" style={{ width: 52, height: 2, background: 'linear-gradient(90deg, #FF8C00, rgba(255,140,0,0))', marginBottom: 28, borderRadius: 99 }} />
          <p className="reveal d3" style={{ fontFamily: 'Outfit, sans-serif', fontSize: 16, lineHeight: 1.82, color: 'rgba(255,255,255,0.48)', maxWidth: 420, marginBottom: 44 }}>
            Crafted from Pakistan's finest Chaunsa mangoes — known for their golden flesh, silky texture, and intense sweetness. Every bottle is a sip of summer.
          </p>

          {/* Stats */}
          <div className="reveal d4" style={{ display: 'flex', gap: 12, marginBottom: 44 }}>
            {[['100%', 'Real Fruit'], ['Vit C', 'Rich Source'], ['0%', 'Added Sugar']].map(([val, lbl]) => (
              <div key={lbl}
                style={{ ...darkGlass(0.25), borderRadius: 16, padding: '20px 18px', flex: 1, textAlign: 'center', transition: 'transform 0.32s cubic-bezier(0.16,1,0.3,1), background 0.3s, box-shadow 0.3s', border: '1px solid rgba(255,160,0,0.1)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.background = 'rgba(220,90,0,0.18)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,160,0,0.2)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.background = 'rgba(10,4,0,0.25)'; e.currentTarget.style.boxShadow = ''; }}
              >
                <div style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 30, color: '#FF9500', lineHeight: 1 }}>{val}</div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.22em', textTransform: 'uppercase', marginTop: 7 }}>{lbl}</div>
              </div>
            ))}
          </div>

          <div className="reveal d4" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <AmberBtn label="Discover the Range" onClick={() => scrollTo('variants')} />
            <AmberBtn label="Our Story" outline onClick={() => scrollTo('story')} />
          </div>
        </div>

        {/* Right: bottle — bigger */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glow-pulse" style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,120,0,0.4) 0%, transparent 62%)', filter: 'blur(52px)', pointerEvents: 'none' }} />
          <img
            src={bottleImg} alt="Nestlé Fruita Vitals Chaunsa Mango"
            className="float-gentle"
            style={{ width: '100%', maxWidth: 680, borderRadius: 20, position: 'relative', zIndex: 1, filter: 'drop-shadow(0 40px 80px rgba(200,70,0,0.55))' }}
          />
        </div>
      </div>
    </section>
  );
}

/* ── Editorial Break ──────────────────────────────────── */
function EditorialBreak() {
  const ref = useReveal();
  return (
    <section id="story" style={{ background: '#0A0300', padding: '110px 64px', overflow: 'hidden', position: 'relative' }}>
      <div style={{ position: 'absolute', top: 0, right: 0, width: 500, height: 500, background: 'radial-gradient(circle at 80% 20%, rgba(200,80,0,0.1) 0%, transparent 60%)', pointerEvents: 'none' }} />
      <div ref={ref} style={{ maxWidth: 1240, margin: '0 auto', position: 'relative' }}>
        <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 10, letterSpacing: '0.48em', textTransform: 'uppercase', color: 'rgba(255,150,0,0.55)', marginBottom: 36 }}>Sip Positive</p>
        <h2 className="reveal d2" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(56px, 8.5vw, 116px)', color: '#fff', lineHeight: 0.98, letterSpacing: '-0.02em', maxWidth: 900 }}>
          We are<br />
          <span style={{ color: '#FF8C00' }}>pure</span><br />
          goodness.
        </h2>
        <p className="reveal d3" style={{ fontFamily: 'Outfit, sans-serif', fontSize: 16, color: 'rgba(255,255,255,0.38)', maxWidth: 440, marginTop: 36, lineHeight: 1.82 }}>
          No shortcuts. No artificial colours or preservatives. Just the honest flavour of Pakistan's finest mangoes — grown with care, bottled with pride.
        </p>
        <div className="reveal d4" style={{ marginTop: 48 }}>
          <AmberBtn label="Read Our Story" onClick={() => scrollTo('nutrition')} />
        </div>
      </div>
    </section>
  );
}

/* ── Variants Section ─────────────────────────────────── */
const VARIANTS = [
  { name: 'Chaunsa Mango', tagline: 'The Golden King',  desc: "Pakistan's prized heritage variety with honeyed sweetness and a velvety, lingering finish.", badge: 'Fan Favourite', grad: 'linear-gradient(135deg, rgba(200,80,0,0.55) 0%, rgba(120,35,0,0.4) 100%)' },
  { name: 'Royal Mango',   tagline: 'Bold. Tropical.',  desc: 'A bold blend of premium Royal mangoes — intensely fruity with a lush, refreshing aftertaste.',  badge: 'New',           grad: 'linear-gradient(135deg, rgba(150,50,0,0.55) 0%, rgba(80,20,0,0.4) 100%)' },
];

function VariantsSection() {
  const ref = useReveal();
  return (
    <section id="variants" style={{ background: 'linear-gradient(180deg, #0F0400 0%, #1E0900 100%)', padding: '110px 64px', position: 'relative', overflow: 'hidden' }}>
      <div className="glow-pulse" style={{ position: 'absolute', bottom: '-10%', left: '50%', transform: 'translateX(-50%)', width: 700, height: 400, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(180,70,0,0.12) 0%, transparent 65%)', pointerEvents: 'none', filter: 'blur(20px)' }} />

      <div ref={ref} style={{ maxWidth: 1240, margin: '0 auto', position: 'relative' }}>
        <div style={{ marginBottom: 60 }}>
          <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 10, letterSpacing: '0.45em', textTransform: 'uppercase', color: 'rgba(255,150,0,0.55)', marginBottom: 16 }}>Choose Your Vibe</p>
          <h2 className="reveal d2" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(38px, 4.5vw, 64px)', color: '#fff', lineHeight: 1.06 }}>
            Two Mangoes.<br />One Mission.
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          {VARIANTS.map((v, i) => (
            <div key={v.name} className={`reveal d${i + 2}`}
              style={{ background: v.grad, backdropFilter: 'blur(28px) saturate(155%)', WebkitBackdropFilter: 'blur(28px) saturate(155%)', border: '1px solid rgba(255,160,0,0.12)', borderRadius: 24, padding: '48px 44px', position: 'relative', overflow: 'hidden', cursor: 'default', transition: 'transform 0.4s cubic-bezier(0.16,1,0.3,1), box-shadow 0.4s, border-color 0.35s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-10px)'; e.currentTarget.style.boxShadow = '0 40px 80px rgba(0,0,0,0.45)'; e.currentTarget.style.borderColor = 'rgba(255,160,0,0.28)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; e.currentTarget.style.borderColor = 'rgba(255,160,0,0.12)'; }}
            >
              <span style={{ ...amberGlass(), display: 'inline-block', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 9, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,220,100,0.9)', padding: '5px 15px', borderRadius: 99, marginBottom: 26 }}>{v.badge}</span>
              <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(30px, 3.2vw, 46px)', color: '#fff', marginBottom: 7 }}>{v.name}</h3>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 10, color: 'rgba(255,200,80,0.5)', letterSpacing: '0.22em', textTransform: 'uppercase', marginBottom: 20 }}>{v.tagline}</p>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 14, color: 'rgba(255,255,255,0.58)', lineHeight: 1.78, maxWidth: 320, marginBottom: 36 }}>{v.desc}</p>
              <AmberBtn label="Explore" onClick={() => scrollTo('nutrition')} />
              <div style={{ position: 'absolute', bottom: -70, right: -70, width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', pointerEvents: 'none' }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Benefits ─────────────────────────────────────────── */
const BENEFITS = [
  { n: '01', title: '100% Real Mango',  desc: 'No artificial flavours. Just real Chaunsa and Royal mango juice, the way nature intended.' },
  { n: '02', title: 'Vitamin C Rich',   desc: 'A natural source of Vitamin C to support your immunity and keep you feeling your best.' },
  { n: '03', title: 'Refreshingly Pure', desc: 'Carefully processed to preserve the authentic taste, aroma, and colour of fresh mangoes.' },
  { n: '04', title: 'Sip Positive',     desc: 'No artificial colours or preservatives. Just wholesome goodness in every sip.' },
];

function BenefitsSection() {
  const ref = useReveal();
  return (
    <section id="nutrition" style={{ background: '#090300', padding: '110px 64px', position: 'relative', overflow: 'hidden' }}>
      <div className="glow-pulse" style={{ position: 'absolute', top: '35%', right: '-8%', width: 550, height: 550, borderRadius: '50%', background: 'radial-gradient(circle, rgba(180,65,0,0.11) 0%, transparent 65%)', filter: 'blur(28px)', pointerEvents: 'none' }} />

      <div ref={ref} style={{ maxWidth: 1240, margin: '0 auto', position: 'relative' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.65fr', gap: 90, alignItems: 'start' }}>

          <div>
            <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 10, letterSpacing: '0.45em', textTransform: 'uppercase', color: 'rgba(255,150,0,0.55)', marginBottom: 22 }}>What's Inside</p>
            <h2 className="reveal d2" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(42px, 4.5vw, 66px)', color: '#fff', lineHeight: 1.04 }}>
              Every<br />ingredient<br />earns<br />its place.
            </h2>
            <div className="reveal d3" style={{ marginTop: 44 }}>
              <AmberBtn label="Full Nutrition Info" onClick={() => scrollTo('find-us')} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {BENEFITS.map((b, i) => (
              <div key={b.title} className={`reveal d${i + 1}`}
                style={{ display: 'flex', gap: 28, alignItems: 'flex-start', padding: '28px 16px', borderBottom: '1px solid rgba(255,255,255,0.055)', borderRadius: 6, transition: 'background 0.3s, padding-left 0.35s cubic-bezier(0.16,1,0.3,1), border-color 0.3s', cursor: 'default' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(220,90,0,0.07)'; e.currentTarget.style.paddingLeft = '24px'; e.currentTarget.style.borderColor = 'rgba(255,160,0,0.15)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.paddingLeft = '16px'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.055)'; }}
              >
                <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 11, color: '#FF8C00', letterSpacing: '0.08em', minWidth: 28, paddingTop: 3, opacity: 0.7 }}>{b.n}</span>
                <div>
                  <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 600, fontSize: 24, color: '#fff', marginBottom: 8 }}>{b.title}</h3>
                  <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: 13, color: 'rgba(255,255,255,0.38)', lineHeight: 1.75 }}>{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── CTA Section ─────────────────────────────────────── */
function CTASection() {
  const ref = useReveal();
  return (
    <section id="find-us" style={{ position: 'relative', padding: '140px 64px', textAlign: 'center', overflow: 'hidden', background: 'linear-gradient(160deg, #180700 0%, #2E1000 50%, #180700 100%)' }}>
      {/* Glass inner panel */}
      <div style={{ position: 'absolute', inset: '52px', borderRadius: 32, ...glass(0.04, 28), pointerEvents: 'none' }} />
      {/* Orbs */}
      <div className="glow-pulse" style={{ position: 'absolute', top: '15%', left: '18%', width: 450, height: 450, borderRadius: '50%', background: 'radial-gradient(circle, rgba(220,90,0,0.15) 0%, transparent 65%)', pointerEvents: 'none' }} />
      <div className="glow-pulse" style={{ position: 'absolute', bottom: '15%', right: '18%', width: 350, height: 350, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,150,0,0.12) 0%, transparent 65%)', pointerEvents: 'none', animationDelay: '2.5s' }} />

      <div ref={ref} style={{ position: 'relative', zIndex: 1 }}>
        <p className="reveal d1" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 10, letterSpacing: '0.48em', textTransform: 'uppercase', color: 'rgba(255,150,0,0.55)', marginBottom: 22 }}>Ready to Sip Positive?</p>
        <h2 className="reveal d2" style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 'clamp(56px, 8.5vw, 112px)', color: '#fff', lineHeight: 0.98, letterSpacing: '-0.02em', marginBottom: 26 }}>
          Taste the<br />Difference.
        </h2>
        <p className="reveal d3" style={{ fontFamily: 'Outfit, sans-serif', fontSize: 15, color: 'rgba(255,255,255,0.38)', maxWidth: 360, margin: '0 auto 52px', lineHeight: 1.82 }}>
          Available across Pakistan. Find Fruita Vitals at your nearest store and start your positive journey today.
        </p>
        <div className="reveal d4" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <AmberBtn label="Find a Store" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
          <AmberBtn label="Learn More" outline onClick={() => scrollTo('nutrition')} />
        </div>
      </div>
    </section>
  );
}

/* ── Footer ──────────────────────────────────────────── */
function Footer() {
  return (
    <footer style={{ borderTop: '1px solid rgba(255,160,0,0.08)', padding: '30px 64px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, background: '#080200' }}>
      <span style={{ fontFamily: 'Fredoka, sans-serif', fontSize: 19, fontWeight: 700, color: 'rgba(255,180,0,0.4)' }}>Fruita Vitals</span>
      <div style={{ display: 'flex', gap: 28 }}>
        {NAV_LINKS.map(l => (
          <button key={l.id} onClick={() => scrollTo(l.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,0.22)', letterSpacing: '0.18em', textTransform: 'uppercase', transition: 'color 0.2s' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,150,0,0.7)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.22)')}
          >{l.label}</button>
        ))}
      </div>
      <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: 9, color: 'rgba(255,255,255,0.15)', letterSpacing: '0.18em', textTransform: 'uppercase' }}>© {new Date().getFullYear()} Nestlé Pakistan Ltd.</span>
    </footer>
  );
}

/* ── Root ────────────────────────────────────────────── */
export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  // prevent body scroll when menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  return (
    <div style={{ background: '#120600' }}>
      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
      <HeroAnimation onMenuOpen={() => setMenuOpen(true)} />
      <MarqueeDivider amber />
      <ProductSection />
      <EditorialBreak />
      <MarqueeDivider />
      <VariantsSection />
      <BenefitsSection />
      <MarqueeDivider amber />
      <CTASection />
      <Footer />
    </div>
  );
}
