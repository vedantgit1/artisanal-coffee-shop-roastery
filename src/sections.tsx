import React, { useState, useRef, useEffect } from 'react';
import * as Icons from 'lucide-react';

const BG = '#FAF6F0', SURFACE = '#F3ECE3', TEXT = '#2C1A11', MUTED = '#604F43';
const PRIMARY = '#8C6239', ACCENT = '#D4A373', BORDER = '#E6DCD2';
const HERO_QUERY = "sunlit artisan coffee shop interior with plants and warm wood, cinematic photography";
const HERO_LAYOUT = "fullbleed";
const PHOTOS = ["photo-1414235077428-338989a2e8c0","photo-1517248135467-4c7edcad34c4","photo-1555396273-367ea4eb4db5","photo-1592861956120-e524fc739696"];
const photoAt = (i) => PHOTOS.length ? PHOTOS[((i % PHOTOS.length) + PHOTOS.length) % PHOTOS.length] : '';

// EDITORIAL art-direction mode — drives a fashion/luxury treatment (huge all-caps
// serif display, full-bleed imagery, announcement bar, centered wordmark, extreme
// restraint) instead of the default SaaS look. Baked at generation time.
const EDITORIAL = true;
// Editorial headline treatment spread onto hero/section H1s when EDITORIAL.
const edH1 = EDITORIAL ? { textTransform: 'uppercase', fontWeight: 500, letterSpacing: '-0.005em', lineHeight: 1.0 } : {};
// Editorial eyebrow: thin, wide-tracked, all-caps (vs the default pill badge).
const edEyebrow = { display: 'inline-block', color: MUTED, fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.32em', marginBottom: 22 };
// Design personality — corner-radius language + whitespace rhythm, baked from the
// plan. Same components, very different feel (sharp luxury vs round playful).
const RAD = {"card":26,"btn":999,"img":30,"pill":999};
const PAD = 132;
const FEATURES_LAYOUT = "list";
const TESTI_LAYOUT = "stacked";
const GALLERY_LAYOUT = "grid";
const CTA_LAYOUT = "block";

function Icon({ name, size = 22, color = PRIMARY }) {
  const C = (Icons)[name] || Icons.Sparkles;
  return <C size={size} color={color} strokeWidth={2} aria-hidden="true" />;
}

// Curated real photography (instant, reliable) — the editorial "real brand" look.
function unsplashUrl(id, w, h) {
  return 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + w + '&h=' + h + '&q=80';
}
// Key-free bespoke fallback from pollinations. Kept small so it generates fast.
function imgUrl(query, seed, w, h) {
  const q = encodeURIComponent(String(query || 'minimal abstract gradient').slice(0, 160));
  return 'https://image.pollinations.ai/prompt/' + q + '?width=' + w + '&height=' + h + '&nologo=true&seed=' + (seed || 1);
}

// Designed gradient tile that sits UNDER every image — a layered brand-color mesh.
// If a photo is slow or fails, this shows instead, and it reads as intentional art,
// never an empty box. This is what makes a card impossible to look "broken".
function FallbackArt() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0,
      background: 'radial-gradient(circle at 28% 22%, ' + PRIMARY + '66, transparent 55%), radial-gradient(circle at 78% 80%, ' + ACCENT + '55, transparent 55%), linear-gradient(135deg, ' + SURFACE + ', ' + BG + ')' }} />
  );
}

// Graceful image pipeline. Sources are tried in order — curated real photo first
// (loads instantly), then a generated pollinations image, then the FallbackArt
// tile. Shimmer shows while loading; the photo fades in. A card can NEVER show as
// an empty box, and a slow/failed source advances to the next instead of dying.
function Picture({ photo, query, seed, alt, radius, w, h }) {
  const W = w || 800, H = h || 1000;
  const sources = [];
  if (photo) sources.push(unsplashUrl(photo, W, H));
  sources.push(imgUrl(query, seed, W, H));
  const [idx, setIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const exhausted = idx >= sources.length;
  const src = exhausted ? '' : sources[idx];
  useEffect(() => {
    if (loaded || exhausted) return undefined;
    const t = setTimeout(() => setIdx((i) => i + 1), 8500); // stalled source → next
    return () => clearTimeout(t);
  }, [loaded, exhausted, idx]);
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: radius || 0, overflow: 'hidden' }}>
      <FallbackArt />
      {!exhausted && !loaded && <div className="bx-shimmer" aria-hidden="true" style={{ position: 'absolute', inset: 0 }} />}
      {!exhausted && (
        <img key={src} src={src} alt={alt || ''} loading="lazy" decoding="async" onLoad={() => setLoaded(true)} onError={() => setIdx((i) => i + 1)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block', opacity: loaded ? 1 : 0, transition: 'opacity .6s ease' }} />
      )}
    </div>
  );
}

// CSS-driven entrance — content is ALWAYS visible (base opacity:1); the animation
// is pure decoration. No JS animation library, so a render that skips the
// animation can never leave the page blank. See .bx-reveal in index.css.
function Reveal({ children, delay = 0 }) {
  return (
    <div className="bx-reveal" style={{ animationDelay: delay + 's' }}>
      {children}
    </div>
  );
}
const wrap = { maxWidth: '1200px', margin: '0 auto', padding: '0 24px' };
const sectionStyle = { padding: PAD + 'px 0' };
const pill = { display: 'inline-block', padding: '7px 16px', borderRadius: RAD.pill, border: '1px solid ' + BORDER, background: SURFACE, color: ACCENT, fontSize: 13, fontWeight: 600, marginBottom: 24 };

// Frosted-glass surface used by every card — translucent gradient + backdrop blur
// + an inner top highlight + deep ambient shadow. The classic enterprise look.
const cardStyle = {
  background: 'linear-gradient(160deg, ' + SURFACE + 'fa 0%, ' + SURFACE + 'd6 100%)',
  backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
  border: '1px solid ' + BORDER, borderRadius: RAD.card,
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07), 0 18px 40px rgba(0,0,0,0.16)',
};

// Decorative radial light — pure background ambience the glass cards frost over.
function Glow({ color, size, top, left, right, bottom }) {
  return <div aria-hidden="true" style={{ position: 'absolute', width: size || 520, height: size || 520, top, left, right, bottom, background: 'radial-gradient(circle, ' + (color || PRIMARY) + '2e, transparent 70%)', pointerEvents: 'none', filter: 'blur(8px)' }} />;
}

// Count-up for stats — animates 0→value when scrolled into view (IntersectionObserver
// + requestAnimationFrame). Fully guarded: any parse/runtime issue or missing API
// just renders the static value, so a stat can never blank or throw.
function CountUp({ value }) {
  const ref = useRef(null);
  const [disp, setDisp] = useState(value);
  useEffect(() => {
    try {
      const str = String(value);
      const m = str.match(/^(\D*?)([\d,]+(?:\.\d+)?)(.*)$/);
      if (!m || typeof window === 'undefined' || !('IntersectionObserver' in window)) { setDisp(value); return; }
      const prefix = m[1] || '', suffix = m[3] || '', raw = m[2];
      const hadComma = raw.indexOf(',') >= 0;
      const clean = raw.replace(/,/g, '');
      const target = parseFloat(clean);
      if (!isFinite(target)) { setDisp(value); return; }
      const decimals = (clean.split('.')[1] || '').length;
      const fmt = (n) => {
        let s = n.toFixed(decimals);
        if (hadComma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
        return prefix + s + suffix;
      };
      const el = ref.current; if (!el) { setDisp(value); return; }
      let raf = 0, started = false;
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting || started) return;
          started = true; io.disconnect();
          const t0 = performance.now(), dur = 1500;
          const tick = (now) => {
            const t = Math.min(1, (now - t0) / dur);
            const eased = 1 - Math.pow(1 - t, 3);
            setDisp(fmt(target * eased));
            if (t < 1) raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      }, { threshold: 0.4 });
      io.observe(el);
      return () => { io.disconnect(); if (raf) cancelAnimationFrame(raf); };
    } catch (e) { setDisp(value); }
  }, [value]);
  return <span ref={ref}>{disp}</span>;
}

function HeroButtons({ content }) {
  return (
    <React.Fragment>
      <a href="#cta" className="bx-btn" style={{ background: PRIMARY, color: '#fff', padding: '15px 32px', borderRadius: RAD.btn, fontWeight: 700, fontSize: 16, textDecoration: 'none', boxShadow: '0 10px 30px ' + PRIMARY + '55' }}>{content.primaryCta}</a>
      {content.secondaryCta && <a href="#features" className="bx-btn" style={{ background: SURFACE, color: TEXT, padding: '15px 32px', borderRadius: RAD.btn, fontWeight: 600, fontSize: 16, textDecoration: 'none', border: '1px solid ' + BORDER }}>{content.secondaryCta}</a>}
    </React.Fragment>
  );
}
function SectionHead({ eyebrow, title, subtitle }) {
  return (
    <Reveal>
      <div style={{ textAlign: 'center', marginBottom: 56 }}>
        {eyebrow && <span style={{ color: ACCENT, fontWeight: 700, fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{eyebrow}</span>}
        <h2 style={{ fontSize: 'clamp(30px,4vw,46px)', fontWeight: 800, color: TEXT, margin: '10px 0 12px', letterSpacing: '-0.025em' }}>{title}</h2>
        {subtitle && <p style={{ color: MUTED, fontSize: 18, maxWidth: 580, margin: '0 auto', lineHeight: 1.6 }}>{subtitle}</p>}
      </div>
    </Reveal>
  );
}

export function Navbar({ brand, links, cta, announce }) {
  const [open, setOpen] = useState(false);
  const menu = open && (
    <div className="bx-mobilemenu" style={{ borderTop: '1px solid ' + BORDER, padding: '12px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {links.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)} style={{ color: TEXT, textDecoration: 'none', padding: '8px 0', fontSize: 15 }}>{l.label}</a>)}
    </div>
  );

  // ── Editorial: thin announcement bar + centered serif wordmark (fashion house) ──
  if (EDITORIAL) {
    return (
      <header style={{ position: 'sticky', top: 0, zIndex: 50, background: BG + 'e6', backdropFilter: 'blur(12px)', borderBottom: '1px solid ' + BORDER }}>
        {announce && (
          <div style={{ background: TEXT, color: BG, textAlign: 'center', fontSize: 12, fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', padding: '9px 16px' }}>{announce}</div>
        )}
        <nav style={{ ...wrap, display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', height: 72 }} aria-label="Primary">
          <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label="Toggle menu" style={{ justifySelf: 'start', display: 'inline-flex', alignItems: 'center', gap: 9, background: 'none', border: 'none', color: TEXT, cursor: 'pointer', fontSize: 13, fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', minHeight: 44 }}>
            <Icon name={open ? 'X' : 'Menu'} size={20} color={TEXT} /> Menu
          </button>
          <a href="#top" style={{ justifySelf: 'center', fontFamily: "'Fraunces', serif", fontWeight: 500, fontSize: 24, color: TEXT, textDecoration: 'none', letterSpacing: '0.22em', textTransform: 'uppercase', paddingLeft: '0.22em' }}>{brand}</a>
          <a href="#cta" style={{ justifySelf: 'end', color: TEXT, fontSize: 13, fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', textDecoration: 'none', borderBottom: '1px solid ' + TEXT, paddingBottom: 2 }}>{cta}</a>
        </nav>
        {menu}
      </header>
    );
  }

  // ── Default: left wordmark + inline links + CTA pill (modern SaaS) ──
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 50, background: BG + 'd9', backdropFilter: 'blur(12px)', borderBottom: '1px solid ' + BORDER }}>
      <nav style={{ ...wrap, display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }} aria-label="Primary">
        <a href="#top" style={{ fontWeight: 800, fontSize: 20, color: TEXT, textDecoration: 'none', letterSpacing: '-0.02em' }}>{brand}</a>
        <div className="bx-navlinks" style={{ alignItems: 'center', gap: 28 }}>
          {links.map((l) => (
            <a key={l.href} href={l.href} style={{ color: MUTED, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>{l.label}</a>
          ))}
          <a href="#cta" style={{ background: PRIMARY, color: '#fff', padding: '9px 18px', borderRadius: RAD.btn, fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>{cta}</a>
        </div>
        <button onClick={() => setOpen(o => !o)} className="bx-burger" aria-label="Toggle menu" style={{ display: 'none', background: 'none', border: 'none', color: TEXT, cursor: 'pointer', minWidth: 44, minHeight: 44 }}>
          <Icon name={open ? 'X' : 'Menu'} size={24} color={TEXT} />
        </button>
      </nav>
      {menu}
    </header>
  );
}

export function Hero({ content }) {
  if (HERO_LAYOUT === 'split') return <HeroSplit content={content} />;
  if (HERO_LAYOUT === 'fullbleed') return <HeroFull content={content} />;
  if (HERO_LAYOUT === 'minimal') return <HeroMinimal content={content} />;
  if (HERO_LAYOUT === 'imageleft') return <HeroImageLeft content={content} />;
  if (HERO_LAYOUT === 'panel') return <HeroPanel content={content} />;
  if (HERO_LAYOUT === 'bento') return <HeroBento content={content} />;
  return <HeroCentered content={content} />;
}

// Asymmetric grid hero — headline+CTA tile beside two supporting image tiles.
// Premium/agency feel, distinct from every symmetric split/centered layout.
function HeroBento({ content }) {
  return (
    <section id="top" style={{ ...sectionStyle, paddingTop: 88, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -160, left: '20%', width: 700, height: 500, background: 'radial-gradient(ellipse, ' + PRIMARY + '2e, transparent 70%)', pointerEvents: 'none' }} />
      <div className="bx-bentohero" style={{ ...wrap, position: 'relative', display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gridTemplateRows: '1fr 1fr', gap: 20, minHeight: 560 }}>
        <Reveal>
          <div style={{ ...cardStyle, gridRow: '1 / 3', padding: 'clamp(32px, 4vw, 56px)', display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
            {content.badge && <span style={pill}>{content.badge}</span>}
            <h1 style={{ fontSize: 'clamp(36px, 4.4vw, 58px)', lineHeight: 1.06, fontWeight: 800, color: TEXT, letterSpacing: '-0.03em', margin: '0 0 18px' }}>{content.headline}</h1>
            <p style={{ fontSize: 'clamp(15px, 1.5vw, 18px)', color: MUTED, lineHeight: 1.6, maxWidth: 460, margin: '0 0 30px' }}>{content.subhead}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><HeroButtons content={content} /></div>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div style={{ borderRadius: RAD.card, overflow: 'hidden', border: '1px solid ' + BORDER, height: '100%' }}>
            <Picture photo={photoAt(0)} query={HERO_QUERY} seed={5} alt={content.headline} radius={0} w={760} h={520} />
          </div>
        </Reveal>
        <Reveal delay={0.18}>
          <div style={{ borderRadius: RAD.card, overflow: 'hidden', border: '1px solid ' + BORDER, height: '100%' }}>
            <Picture photo={photoAt(1)} query={HERO_QUERY} seed={11} alt="" radius={0} w={760} h={520} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// Pure typographic hero — no image, huge headline. Bold / brand / statement sites.
function HeroMinimal({ content }) {
  return (
    <section id="top" style={{ ...sectionStyle, paddingTop: PAD + 28, paddingBottom: PAD + 20, position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
      <div style={{ position: 'absolute', top: -160, left: '50%', transform: 'translateX(-50%)', width: 1000, height: 640, background: 'radial-gradient(ellipse, ' + PRIMARY + '33, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ ...wrap, position: 'relative', maxWidth: 940 }}>
        <Reveal>
          {content.badge && (EDITORIAL ? <span style={edEyebrow}>{content.badge}</span> : <span style={pill}>{content.badge}</span>)}
          <h1 style={{ fontSize: EDITORIAL ? 'clamp(52px, 9vw, 128px)' : 'clamp(46px, 8vw, 110px)', lineHeight: 0.98, fontWeight: 800, color: TEXT, letterSpacing: '-0.04em', margin: '0 auto 26px', ...edH1 }}>{content.headline}</h1>
          <p style={{ fontSize: 'clamp(18px, 2.2vw, 23px)', color: MUTED, lineHeight: 1.6, maxWidth: 640, margin: '0 auto 40px' }}>{content.subhead}</p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}><HeroButtons content={content} /></div>
        </Reveal>
      </div>
    </section>
  );
}

// Reverse split — image left, copy right.
function HeroImageLeft({ content }) {
  return (
    <section id="top" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -140, right: -120, width: 560, height: 560, background: 'radial-gradient(circle, ' + ACCENT + '2e, transparent 70%)', pointerEvents: 'none' }} />
      <div className="bx-herosplit" style={{ ...wrap, display: 'grid', gridTemplateColumns: '1fr 1.05fr', gap: 56, alignItems: 'center', padding: '72px 24px 88px', position: 'relative' }}>
        <Reveal>
          <div className="bx-heroimg" style={{ height: 'clamp(360px, 46vw, 560px)', borderRadius: RAD.img, overflow: 'hidden', border: '1px solid ' + BORDER, boxShadow: '0 30px 80px ' + PRIMARY + '26' }}>
            <Picture photo={photoAt(0)} query={HERO_QUERY} seed={7} alt={content.headline} radius={RAD.img} w={860} h={1040} />
          </div>
        </Reveal>
        <Reveal delay={0.12}>
          <div>
            {content.badge && (EDITORIAL ? <span style={edEyebrow}>{content.badge}</span> : <span style={pill}>{content.badge}</span>)}
            <h1 style={{ fontSize: 'clamp(40px, 5.4vw, 72px)', lineHeight: 1.04, fontWeight: 800, color: TEXT, letterSpacing: '-0.035em', margin: '0 0 20px', ...edH1 }}>{content.headline}</h1>
            <p style={{ fontSize: 'clamp(16px, 1.6vw, 20px)', color: MUTED, lineHeight: 1.6, maxWidth: 520, margin: '0 0 34px' }}>{content.subhead}</p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}><HeroButtons content={content} /></div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// Full-bleed image with the copy in a floating glass panel (vs HeroFull bare text).
function HeroPanel({ content }) {
  return (
    <section id="top" style={{ position: 'relative', minHeight: '88vh', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        <Picture photo={photoAt(0)} query={HERO_QUERY} seed={9} alt="" radius={0} w={1600} h={1000} />
      </div>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.58), rgba(0,0,0,0.22))', pointerEvents: 'none' }} />
      <div style={{ ...wrap, position: 'relative' }}>
        <Reveal>
          <div style={{ ...cardStyle, maxWidth: 560, padding: 'clamp(30px, 4vw, 52px)', background: 'linear-gradient(160deg, ' + SURFACE + 'f2, ' + SURFACE + 'cc)' }}>
            {content.badge && (EDITORIAL ? <span style={edEyebrow}>{content.badge}</span> : <span style={pill}>{content.badge}</span>)}
            <h1 style={{ fontSize: 'clamp(34px, 4.4vw, 60px)', lineHeight: 1.05, fontWeight: 800, color: TEXT, letterSpacing: '-0.03em', margin: '0 0 18px', ...edH1 }}>{content.headline}</h1>
            <p style={{ fontSize: 'clamp(16px, 1.6vw, 19px)', color: MUTED, lineHeight: 1.6, margin: '0 0 28px' }}>{content.subhead}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><HeroButtons content={content} /></div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function HeroCentered({ content }) {
  return (
    <section id="top" style={{ ...sectionStyle, paddingTop: 96, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -160, left: '50%', transform: 'translateX(-50%)', width: 900, height: 600, background: 'radial-gradient(ellipse, ' + PRIMARY + '38, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: 60, right: '10%', width: 360, height: 360, background: 'radial-gradient(circle, ' + ACCENT + '2e, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ ...wrap, position: 'relative', textAlign: 'center' }}>
        <Reveal>
          {content.badge && (EDITORIAL ? <span style={edEyebrow}>{content.badge}</span> : <span style={pill}>{content.badge}</span>)}
          <h1 style={{ fontSize: EDITORIAL ? 'clamp(48px, 8vw, 104px)' : 'clamp(44px, 7vw, 84px)', lineHeight: 1.02, fontWeight: 800, color: TEXT, letterSpacing: '-0.035em', margin: '0 auto 22px', maxWidth: 900, ...edH1 }}>{content.headline}</h1>
          <p style={{ fontSize: 'clamp(17px, 2vw, 21px)', color: MUTED, lineHeight: 1.6, maxWidth: 620, margin: '0 auto 38px' }}>{content.subhead}</p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}><HeroButtons content={content} /></div>
        </Reveal>
        <Reveal delay={0.15}>
          <div style={{ marginTop: 64, height: 'clamp(280px, 42vw, 520px)', borderRadius: RAD.img, border: '1px solid ' + BORDER, overflow: 'hidden', boxShadow: '0 30px 80px ' + PRIMARY + '22' }}>
            <Picture photo={photoAt(0)} query={HERO_QUERY} seed={3} alt={content.headline} radius={RAD.img} w={1280} h={720} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function HeroSplit({ content }) {
  // EDITORIAL: image bleeds to the viewport edge, text in a generous left column,
  // huge all-caps serif — the fashion-house hero (no card, no radius, max restraint).
  if (EDITORIAL) {
    return (
      <section id="top" className="bx-edsplit" style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: '84vh' }}>
        <div className="bx-edsplit-text" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 'clamp(48px, 7vw, 110px) clamp(28px, 6vw, 96px)' }}>
          <Reveal>
            {content.badge && <span style={edEyebrow}>{content.badge}</span>}
            <h1 style={{ fontSize: 'clamp(44px, 5.6vw, 92px)', lineHeight: 1.0, fontWeight: 500, color: TEXT, textTransform: 'uppercase', letterSpacing: '-0.005em', margin: '0 0 26px' }}>{content.headline}</h1>
            <p style={{ fontSize: 'clamp(15px, 1.4vw, 19px)', color: MUTED, lineHeight: 1.7, maxWidth: 440, margin: '0 0 40px' }}>{content.subhead}</p>
            <div><a href="#cta" className="bx-btn" style={{ display: 'inline-block', background: TEXT, color: BG, padding: '17px 44px', fontWeight: 600, fontSize: 13, letterSpacing: '0.18em', textTransform: 'uppercase', textDecoration: 'none' }}>{content.primaryCta}</a></div>
          </Reveal>
        </div>
        <div className="bx-edsplit-img" style={{ position: 'relative', minHeight: '52vh' }}>
          <Picture photo={photoAt(0)} query={HERO_QUERY} seed={5} alt={content.headline} radius={0} w={1100} h={1300} />
        </div>
      </section>
    );
  }
  return (
    <section id="top" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -140, left: -120, width: 560, height: 560, background: 'radial-gradient(circle, ' + PRIMARY + '2e, transparent 70%)', pointerEvents: 'none' }} />
      <div className="bx-herosplit" style={{ ...wrap, display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: 56, alignItems: 'center', padding: '72px 24px 88px', position: 'relative' }}>
        <Reveal>
          <div>
            {content.badge && <span style={pill}>{content.badge}</span>}
            <h1 style={{ fontSize: 'clamp(40px, 5.4vw, 72px)', lineHeight: 1.04, fontWeight: 800, color: TEXT, letterSpacing: '-0.035em', margin: '0 0 20px' }}>{content.headline}</h1>
            <p style={{ fontSize: 'clamp(16px, 1.6vw, 20px)', color: MUTED, lineHeight: 1.6, maxWidth: 520, margin: '0 0 34px' }}>{content.subhead}</p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}><HeroButtons content={content} /></div>
          </div>
        </Reveal>
        <Reveal delay={0.12}>
          <div className="bx-heroimg" style={{ height: 'clamp(360px, 46vw, 560px)', borderRadius: RAD.img, overflow: 'hidden', border: '1px solid ' + BORDER, boxShadow: '0 30px 80px ' + PRIMARY + '26' }}>
            <Picture photo={photoAt(0)} query={HERO_QUERY} seed={5} alt={content.headline} radius={RAD.img} w={860} h={1040} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function HeroFull({ content }) {
  return (
    <section id="top" style={{ position: 'relative', minHeight: '90vh', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        <Picture photo={photoAt(0)} query={HERO_QUERY} seed={9} alt={content.headline} radius={0} w={1440} h={880} />
      </div>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0,0,0,0.78), rgba(0,0,0,0.30))', pointerEvents: 'none' }} />
      <div style={{ ...wrap, position: 'relative' }}>
        <Reveal>
          <div style={{ maxWidth: 680 }}>
            {content.badge && (EDITORIAL ? <span style={{ ...edEyebrow, color: 'rgba(255,255,255,0.82)' }}>{content.badge}</span> : <span style={{ ...pill, background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>{content.badge}</span>)}
            <h1 style={{ fontSize: EDITORIAL ? 'clamp(48px, 7vw, 100px)' : 'clamp(44px, 6.4vw, 86px)', lineHeight: 1.02, fontWeight: 800, color: '#fff', letterSpacing: '-0.035em', margin: '0 0 20px', ...edH1 }}>{content.headline}</h1>
            <p style={{ fontSize: 'clamp(17px, 2vw, 21px)', color: 'rgba(255,255,255,0.86)', lineHeight: 1.6, maxWidth: 540, margin: '0 0 34px' }}>{content.subhead}</p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}><HeroButtons content={content} /></div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Logos({ content }) {
  return (
    <section style={{ padding: '40px 0', borderTop: '1px solid ' + BORDER, borderBottom: '1px solid ' + BORDER }}>
      <div style={{ ...wrap, textAlign: 'center' }}>
        <p style={{ color: MUTED, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20 }}>{content.label}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '24px 48px', opacity: 0.7 }}>
          {(content.names || []).map((n, i) => <span key={i} style={{ color: TEXT, fontWeight: 700, fontSize: 18 }}>{n}</span>)}
        </div>
      </div>
    </section>
  );
}

export function Features({ content }) {
  if (FEATURES_LAYOUT === 'list') return <FeaturesList content={content} />;
  if (FEATURES_LAYOUT === 'split') return <FeaturesSplit content={content} />;
  if (FEATURES_LAYOUT === 'bento') return <FeaturesBento content={content} />;
  return <FeaturesCards content={content} />;
}

// One large hero-feature tile + smaller supporting tiles in an asymmetric grid —
// the "premium SaaS marketing site" look (mixed-size cards, not a uniform 3-up).
function FeaturesBento({ content }) {
  const items = content.items || [];
  const lead = items[0];
  const rest = items.slice(1);
  return (
    <section id="features" style={{ ...sectionStyle, position: 'relative', overflow: 'hidden' }}>
      <Glow color={PRIMARY} size={620} top={-120} left={-160} />
      <Glow color={ACCENT} size={460} bottom={-140} right={-120} />
      <div style={{ ...wrap, position: 'relative' }}>
        <SectionHead eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
        <div className="bx-bentogrid">
          {lead && (
            <Reveal>
              <div className="bx-card bx-bentolead" style={{ ...cardStyle, padding: 36, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', position: 'relative', overflow: 'hidden', minHeight: 280 }}>
                <Glow color={PRIMARY} size={340} top={-80} right={-80} />
                <div style={{ width: 56, height: 56, borderRadius: RAD.btn, background: 'linear-gradient(135deg, ' + PRIMARY + ', ' + ACCENT + ')', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, boxShadow: '0 8px 20px ' + PRIMARY + '40', position: 'relative' }}>
                  <Icon name={lead.icon} size={26} color="#fff" />
                </div>
                <h3 style={{ fontSize: 24, fontWeight: 800, color: TEXT, margin: '0 0 10px', position: 'relative' }}>{lead.title}</h3>
                <p style={{ color: MUTED, fontSize: 16, lineHeight: 1.6, margin: 0, maxWidth: 420, position: 'relative' }}>{lead.desc}</p>
              </div>
            </Reveal>
          )}
          {rest.map((f, i) => (
            <Reveal key={i} delay={(i + 1) * 0.06}>
              <div className="bx-card" style={{ ...cardStyle, padding: 26, height: '100%' }}>
                <div style={{ width: 44, height: 44, borderRadius: RAD.btn, background: PRIMARY + '1f', border: '1px solid ' + PRIMARY + '33', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <Icon name={f.icon} size={19} color={PRIMARY} />
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: TEXT, margin: '0 0 8px' }}>{f.title}</h3>
                <p style={{ color: MUTED, fontSize: 14, lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturesCards({ content }) {
  return (
    <section id="features" style={{ ...sectionStyle, position: 'relative', overflow: 'hidden' }}>
      <Glow color={PRIMARY} size={620} top={-120} left={-160} />
      <Glow color={ACCENT} size={460} bottom={-140} right={-120} />
      <div style={{ ...wrap, position: 'relative' }}>
        <SectionHead eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
        <div className="bx-grid3">
          {(content.items || []).map((f, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <div className="bx-card" style={{ ...cardStyle, padding: 28, height: '100%' }}>
                <div style={{ width: 50, height: 50, borderRadius: RAD.btn, background: 'linear-gradient(135deg, ' + PRIMARY + ', ' + ACCENT + ')', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18, boxShadow: '0 8px 20px ' + PRIMARY + '40' }}>
                  <Icon name={f.icon} size={22} color="#fff" />
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 700, color: TEXT, margin: '0 0 8px' }}>{f.title}</h3>
                <p style={{ color: MUTED, fontSize: 15, lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// Clean stacked rows — icon left, copy right, hairline dividers. Editorial / calm.
function FeaturesList({ content }) {
  return (
    <section id="features" style={{ ...sectionStyle, position: 'relative', overflow: 'hidden' }}>
      <Glow color={PRIMARY} size={560} top={-120} left={-160} />
      <div style={{ ...wrap, position: 'relative', maxWidth: 880 }}>
        <SectionHead eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
        <div>
          {(content.items || []).map((f, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <div style={{ display: 'flex', gap: 22, alignItems: 'flex-start', padding: '26px 0', borderTop: i ? '1px solid ' + BORDER : 'none' }}>
                <div style={{ flexShrink: 0, width: 52, height: 52, borderRadius: RAD.btn, background: 'linear-gradient(135deg, ' + PRIMARY + ', ' + ACCENT + ')', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px ' + PRIMARY + '40' }}>
                  <Icon name={f.icon} size={22} color="#fff" />
                </div>
                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 700, color: TEXT, margin: '4px 0 6px' }}>{f.title}</h3>
                  <p style={{ color: MUTED, fontSize: 16, lineHeight: 1.65, margin: 0 }}>{f.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// Sticky heading left + a 2-up feature grid right — technical / docs / SaaS feel.
function FeaturesSplit({ content }) {
  return (
    <section id="features" style={{ ...sectionStyle, position: 'relative', overflow: 'hidden' }}>
      <Glow color={ACCENT} size={520} bottom={-140} right={-120} />
      <div className="bx-fsplit" style={{ ...wrap, position: 'relative', display: 'grid', gridTemplateColumns: '0.82fr 1.18fr', gap: 56, alignItems: 'start' }}>
        <Reveal>
          <div className="bx-fsplit-head" style={{ position: 'sticky', top: 96 }}>
            {content.eyebrow && <span style={{ color: ACCENT, fontWeight: 700, fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{content.eyebrow}</span>}
            <h2 style={{ fontSize: 'clamp(28px,3.4vw,44px)', fontWeight: 800, color: TEXT, margin: '12px 0 14px', letterSpacing: '-0.025em', ...edH1 }}>{content.title}</h2>
            {content.subtitle && <p style={{ color: MUTED, fontSize: 17, lineHeight: 1.6, maxWidth: 360 }}>{content.subtitle}</p>}
          </div>
        </Reveal>
        <div className="bx-grid2">
          {(content.items || []).map((f, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <div style={{ padding: '4px 0' }}>
                <div style={{ width: 46, height: 46, borderRadius: RAD.btn, background: PRIMARY + '1f', border: '1px solid ' + PRIMARY + '33', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                  <Icon name={f.icon} size={20} color={PRIMARY} />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: TEXT, margin: '0 0 6px' }}>{f.title}</h3>
                <p style={{ color: MUTED, fontSize: 15, lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Gallery({ content }) {
  if (GALLERY_LAYOUT === 'masonry') return <GalleryMasonry content={content} />;
  return (
    <section id="gallery" style={sectionStyle}>
      <div style={wrap}>
        <SectionHead eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
        <div className="bx-gallery">
          {(content.items || []).map((g, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <figure className="bx-galcard" style={{ margin: 0, borderRadius: RAD.card, overflow: 'hidden', position: 'relative', aspectRatio: '4 / 5', border: '1px solid ' + BORDER }}>
                <Picture photo={photoAt(i + 1)} query={g.query} seed={i + 11} alt={g.caption || ''} radius={0} w={720} h={900} />
                {g.caption && <figcaption style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '16px 18px', background: 'linear-gradient(to top, rgba(0,0,0,0.72), transparent)', color: '#fff', fontSize: 14, fontWeight: 600 }}>{g.caption}</figcaption>}
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// Staggered Pinterest-style columns via CSS columns — each tile keeps its own
// aspect ratio instead of the uniform grid, reading as more editorial/curated.
function GalleryMasonry({ content }) {
  const items = content.items || [];
  const ratios = [1.1, 0.8, 1.3, 0.9, 1.15, 0.85];
  return (
    <section id="gallery" style={sectionStyle}>
      <div style={wrap}>
        <SectionHead eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
        <div className="bx-masonry">
          {items.map((g, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <figure className="bx-galcard" style={{ margin: '0 0 18px', borderRadius: RAD.card, overflow: 'hidden', position: 'relative', aspectRatio: String(ratios[i % ratios.length]), border: '1px solid ' + BORDER, breakInside: 'avoid' }}>
                <Picture photo={photoAt(i + 1)} query={g.query} seed={i + 11} alt={g.caption || ''} radius={0} w={720} h={Math.round(900 * ratios[i % ratios.length])} />
                {g.caption && <figcaption style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '16px 18px', background: 'linear-gradient(to top, rgba(0,0,0,0.72), transparent)', color: '#fff', fontSize: 14, fontWeight: 600 }}>{g.caption}</figcaption>}
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Stats({ content }) {
  return (
    <section style={{ ...sectionStyle, padding: '72px 0', position: 'relative', overflow: 'hidden' }}>
      <div style={{ ...wrap, position: 'relative' }}>
        <div className="bx-grid4" style={{ ...cardStyle, borderRadius: RAD.card, padding: '48px 24px', position: 'relative', overflow: 'hidden' }}>
          <Glow color={PRIMARY} size={420} top={-120} left={'12%'} />
          <Glow color={ACCENT} size={360} bottom={-120} right={'10%'} />
          {(content.items || []).map((s, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <div style={{ textAlign: 'center', position: 'relative' }}>
                <div style={{ fontSize: 'clamp(34px,4vw,50px)', fontWeight: 800, color: PRIMARY, letterSpacing: '-0.02em', background: 'linear-gradient(135deg, ' + PRIMARY + ', ' + ACCENT + ')', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}><CountUp value={s.value} /></div>
                <div style={{ color: MUTED, fontSize: 15, marginTop: 6 }}>{s.label}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Testimonials({ content }) {
  if (TESTI_LAYOUT === 'stacked') return <TestimonialsStacked content={content} />;
  if (TESTI_LAYOUT === 'marquee') return <TestimonialsMarquee content={content} />;
  return <TestimonialsCards content={content} />;
}

// Auto-scrolling horizontal strip — the content list is duplicated once so the
// CSS animation can loop seamlessly, and it pauses on hover so quotes stay
// readable. Falls back to a static wrapped row when reduced-motion is on
// (handled purely in CSS, see .bx-marquee in index.css).
function TestimonialsMarquee({ content }) {
  const items = content.items || [];
  const loop = items.concat(items);
  return (
    <section id="testimonials" style={sectionStyle}>
      <div style={wrap}><SectionHead eyebrow={content.eyebrow} title={content.title} /></div>
      <div className="bx-marquee-viewport">
        <div className="bx-marquee-track">
          {loop.map((t, i) => (
            <figure key={i} className="bx-card" style={{ ...cardStyle, padding: 26, width: 360, flexShrink: 0, margin: 0 }} aria-hidden={i >= items.length ? true : undefined}>
              <div style={{ display: 'flex', gap: 3, marginBottom: 14 }}>
                {[0, 1, 2, 3, 4].map(s => <Icon key={s} name="Star" size={16} color={ACCENT} />)}
              </div>
              <blockquote style={{ color: TEXT, fontSize: 15, lineHeight: 1.6, margin: '0 0 18px' }}>“{t.quote}”</blockquote>
              <figcaption><div style={{ color: TEXT, fontWeight: 700, fontSize: 14 }}>{t.name}</div><div style={{ color: MUTED, fontSize: 12 }}>{t.role}</div></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

// Large centered editorial quotes with hairline dividers — luxury / personal brand.
function TestimonialsStacked({ content }) {
  return (
    <section id="testimonials" style={sectionStyle}>
      <div style={{ ...wrap, maxWidth: 860 }}>
        <SectionHead eyebrow={content.eyebrow} title={content.title} />
        <div>
          {(content.items || []).map((t, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <figure style={{ margin: 0, padding: '40px 0', borderTop: i ? '1px solid ' + BORDER : 'none', textAlign: 'center' }}>
                <div style={{ display: 'flex', gap: 4, justifyContent: 'center', marginBottom: 18 }}>
                  {[0, 1, 2, 3, 4].map(s => <Icon key={s} name="Star" size={16} color={ACCENT} />)}
                </div>
                <blockquote style={{ color: TEXT, fontSize: 'clamp(20px,2.4vw,28px)', lineHeight: 1.5, fontWeight: 500, margin: '0 0 18px', letterSpacing: '-0.01em' }}>“{t.quote}”</blockquote>
                <figcaption style={{ color: MUTED, fontSize: 14 }}><span style={{ color: TEXT, fontWeight: 700 }}>{t.name}</span> · {t.role}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialsCards({ content }) {
  return (
    <section id="testimonials" style={sectionStyle}>
      <div style={wrap}>
        <SectionHead eyebrow={content.eyebrow} title={content.title} />
        <div className="bx-grid3">
          {(content.items || []).map((t, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <figure className="bx-card" style={{ ...cardStyle, padding: 28, height: '100%', margin: 0 }}>
                <div style={{ display: 'flex', gap: 3, marginBottom: 14 }}>
                  {[0, 1, 2, 3, 4].map(s => <Icon key={s} name="Star" size={16} color={ACCENT} />)}
                </div>
                <blockquote style={{ color: TEXT, fontSize: 16, lineHeight: 1.6, margin: '0 0 20px' }}>“{t.quote}”</blockquote>
                <figcaption><div style={{ color: TEXT, fontWeight: 700, fontSize: 15 }}>{t.name}</div><div style={{ color: MUTED, fontSize: 13 }}>{t.role}</div></figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Pricing({ content }) {
  return (
    <section id="pricing" style={sectionStyle}>
      <div style={wrap}>
        <SectionHead eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
        <div className="bx-grid3" style={{ alignItems: 'stretch' }}>
          {(content.tiers || []).map((t, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <div className="bx-card" style={{ ...cardStyle, background: t.featured ? 'linear-gradient(160deg, ' + PRIMARY + '26 0%, ' + SURFACE + 'e6 100%)' : cardStyle.background, border: '1px solid ' + (t.featured ? PRIMARY : BORDER), borderRadius: RAD.card, padding: 30, height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', boxShadow: t.featured ? 'inset 0 1px 0 rgba(255,255,255,0.08), 0 24px 60px ' + PRIMARY + '3a' : cardStyle.boxShadow }}>
                {t.featured && <span style={{ position: 'absolute', top: -12, left: 30, background: PRIMARY, color: '#fff', fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 999 }}>Most popular</span>}
                <h3 style={{ fontSize: 18, fontWeight: 700, color: TEXT, margin: '0 0 6px' }}>{t.name}</h3>
                {t.desc && <p style={{ color: MUTED, fontSize: 14, margin: '0 0 18px' }}>{t.desc}</p>}
                <div style={{ margin: '0 0 22px' }}><span style={{ fontSize: 40, fontWeight: 800, color: TEXT }}>{t.price}</span>{t.period && <span style={{ color: MUTED, fontSize: 15 }}>{t.period}</span>}</div>
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 26px', display: 'flex', flexDirection: 'column', gap: 11, flex: 1 }}>
                  {(t.features || []).map((f, fi) => (
                    <li key={fi} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', color: TEXT, fontSize: 15 }}>
                      <Icon name="Check" size={18} color={ACCENT} /><span style={{ color: MUTED }}>{f}</span>
                    </li>
                  ))}
                </ul>
                <a href="#cta" style={{ textAlign: 'center', background: t.featured ? PRIMARY : 'transparent', color: t.featured ? '#fff' : TEXT, border: '1px solid ' + (t.featured ? PRIMARY : BORDER), padding: '13px', borderRadius: RAD.btn, fontWeight: 700, fontSize: 15, textDecoration: 'none' }}>{t.cta}</a>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq({ content }) {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" style={sectionStyle}>
      <div style={{ ...wrap, maxWidth: 760 }}>
        <SectionHead eyebrow={content.eyebrow} title={content.title} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {(content.items || []).map((it, i) => (
            <div key={i} style={{ background: SURFACE, border: '1px solid ' + BORDER, borderRadius: RAD.card, overflow: 'hidden' }}>
              <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '18px 22px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', color: TEXT, fontSize: 16, fontWeight: 600, minHeight: 44 }}>
                {it.q}<Icon name={open === i ? 'Minus' : 'Plus'} size={18} color={MUTED} />
              </button>
              {open === i && <div style={{ padding: '0 22px 20px', color: MUTED, fontSize: 15, lineHeight: 1.65 }}>{it.a}</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Cta({ content }) {
  if (CTA_LAYOUT === 'split') return <CtaSplit content={content} />;
  return (
    <section id="cta" style={{ ...sectionStyle }}>
      <div style={wrap}>
        <Reveal>
          <div style={{ background: 'linear-gradient(135deg, ' + PRIMARY + ', ' + ACCENT + ')', borderRadius: RAD.img, padding: 'clamp(40px,6vw,72px)', textAlign: 'center' }}>
            <h2 style={{ fontSize: 'clamp(28px,4vw,42px)', fontWeight: 800, color: '#fff', margin: '0 0 14px', letterSpacing: '-0.02em' }}>{content.headline}</h2>
            {content.subhead && <p style={{ color: '#ffffffdd', fontSize: 18, maxWidth: 520, margin: '0 auto 30px' }}>{content.subhead}</p>}
            <a href="#top" style={{ display: 'inline-block', background: '#fff', color: PRIMARY, padding: '15px 34px', borderRadius: RAD.btn, fontWeight: 800, fontSize: 16, textDecoration: 'none' }}>{content.button}</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// Photo on one side, CTA copy on the other — more premium/editorial than the
// full-width gradient block, good for brands with strong on-brand photography.
function CtaSplit({ content }) {
  return (
    <section id="cta" style={sectionStyle}>
      <div style={wrap}>
        <Reveal>
          <div className="bx-ctasplit" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderRadius: RAD.img, overflow: 'hidden', border: '1px solid ' + BORDER, minHeight: 340 }}>
            <div style={{ position: 'relative' }}>
              <Picture photo={photoAt(3)} query={HERO_QUERY} seed={17} alt="" radius={0} w={800} h={800} />
            </div>
            <div style={{ background: 'linear-gradient(135deg, ' + PRIMARY + ', ' + ACCENT + ')', padding: 'clamp(32px,4vw,56px)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h2 style={{ fontSize: 'clamp(26px,3vw,38px)', fontWeight: 800, color: '#fff', margin: '0 0 14px', letterSpacing: '-0.02em' }}>{content.headline}</h2>
              {content.subhead && <p style={{ color: '#ffffffdd', fontSize: 17, margin: '0 0 28px' }}>{content.subhead}</p>}
              <div><a href="#top" style={{ display: 'inline-block', background: '#fff', color: PRIMARY, padding: '14px 30px', borderRadius: RAD.btn, fontWeight: 800, fontSize: 15, textDecoration: 'none' }}>{content.button}</a></div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer({ content, brand }) {
  return (
    <footer style={{ borderTop: '1px solid ' + BORDER, padding: '56px 0 32px' }}>
      <div style={{ ...wrap, display: 'flex', flexWrap: 'wrap', gap: 40, justifyContent: 'space-between' }}>
        <div style={{ maxWidth: 280 }}>
          <div style={{ fontWeight: 800, fontSize: 20, color: TEXT, marginBottom: 10 }}>{brand}</div>
          <p style={{ color: MUTED, fontSize: 14, lineHeight: 1.6 }}>{content.tagline}</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48 }}>
          {(content.columns || []).map((c, i) => (
            <div key={i}>
              <div style={{ color: TEXT, fontWeight: 700, fontSize: 14, marginBottom: 14 }}>{c.title}</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(c.links || []).map((l, li) => <li key={li}><a href="#top" style={{ color: MUTED, fontSize: 14, textDecoration: 'none' }}>{l}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div style={{ ...wrap, marginTop: 40, paddingTop: 24, borderTop: '1px solid ' + BORDER, color: MUTED, fontSize: 13 }}>{content.copyright}</div>
    </footer>
  );
}
