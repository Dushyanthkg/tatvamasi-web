import React, { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useCanUse3D } from '../hooks/useMotion';
import { sculpture } from '../three/state';
import { sequenceFor } from '../three/sequences';

gsap.registerPlugin(ScrollTrigger, SplitText);

const HeroGlobeCanvas = React.lazy(() => import('../three/Scenes').then(m => ({ default: m.HeroGlobeCanvas })));
const AmbientCanvas = React.lazy(() => import('../three/Scenes').then(m => ({ default: m.AmbientCanvas })));

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function safeSession(get, key, value) {
  try {
    if (get) return sessionStorage.getItem(key);
    sessionStorage.setItem(key, value);
  } catch { /* storage blocked: preloader just shows again */ }
  return null;
}

/* ------------------------------------------------------------------ */
/* Ready signal: hero entrance waits for the preloader to lift         */
/* ------------------------------------------------------------------ */

export function onSiteReady(cb) {
  if (window.__tatvamasiReady) { cb(); return () => {}; }
  window.addEventListener('tatvamasi:ready', cb, { once: true });
  return () => window.removeEventListener('tatvamasi:ready', cb);
}
function markReady() {
  window.__tatvamasiReady = true;
  window.dispatchEvent(new Event('tatvamasi:ready'));
}

/* ------------------------------------------------------------------ */
/* Preloader: percentage counter + curtain (once per session)          */
/* ------------------------------------------------------------------ */

export function Preloader() {
  const [show] = useState(() => !reduced() && !safeSession(true, 'tm-loaded'));
  const [pct, setPct] = useState(0);
  const root = useRef(null);
  const done = useRef(false);

  const finish = React.useCallback(() => {
    if (done.current) return;
    done.current = true;
    safeSession(false, 'tm-loaded', '1');
    // Unlock page scroll as the curtain lifts (touch scrolling is native, so a leftover lock freezes phones).
    const unlock = () => { document.body.classList.remove('is-loading'); markReady(); };
    const el = root.current;
    if (!el) { unlock(); return; }
    gsap.timeline()
      .to(el.querySelectorAll('.pl-row'), { yPercent: -120, opacity: 0, duration: 0.6, ease: 'power3.in', stagger: 0.05 })
      .add(unlock, '-=0.1')
      .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=0.15')
      .set(el, { display: 'none' });
  }, []);

  useEffect(() => {
    if (!show) { markReady(); return; }
    document.body.classList.add('is-loading');
    const start = performance.now();
    const minMs = 1700;
    let loaded = document.readyState === 'complete';
    const onLoad = () => { loaded = true; };
    window.addEventListener('load', onLoad);
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / minMs);
      // Ease toward 90% until the page has loaded, then run to 100.
      const target = loaded ? t : Math.min(t, 0.9);
      const eased = 1 - Math.pow(1 - target, 3);
      setPct(Math.round(eased * 100));
      if (target >= 1) { finish(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('load', onLoad); document.body.classList.remove('is-loading'); };
  }, [show, finish]);


  if (!show) return null;
  return (
    <div className="preloader" ref={root} role="status" aria-live="polite">
      <div className="pl-grid" />
      <div className="pl-row pl-top"><span>TATVAMASI GROUP™</span><span>FACILITY · ECO · PAN-INDIA</span></div>
      <div className="pl-row pl-center">
        <span className="pl-word">Tatvamasi<em>™</em></span>
        <span className="pl-pct">{String(pct).padStart(3, '0')}<small>%</small></span>
      </div>
      <div className="pl-row pl-bar"><i style={{ transform: `scaleX(${pct / 100})` }} /></div>
      <div className="pl-row pl-bottom"><span>12.97°N · 77.59°E</span><button type="button" onClick={finish}>[ SKIP ]</button></div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Custom cursor: dot + trailing ring with contextual label            */
/* ------------------------------------------------------------------ */

export function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const [label, setLabel] = useState('');
  const [enabled] = useState(() => window.matchMedia('(pointer: fine)').matches && !reduced());

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-cursor');
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...pos };
    let raf;
    const move = (e) => {
      pos.x = e.clientX; pos.y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      const target = e.target.closest?.('[data-cursor], a, button, [role="link"], input, textarea, label');
      const r = ring.current;
      if (!r) return;
      const text = target?.closest('[data-cursor]')?.getAttribute('data-cursor') || '';
      setLabel(text);
      r.classList.toggle('is-hover', !!target && !text && !target.matches('input, textarea'));
      r.classList.toggle('is-label', !!text);
      r.classList.toggle('is-text', !!target?.matches('input, textarea'));
    };
    const loop = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.16;
      ringPos.y += (pos.y - ringPos.y) * 0.16;
      if (ring.current) ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    const down = () => ring.current?.classList.add('is-down');
    const up = () => ring.current?.classList.remove('is-down');
    const leave = () => { dot.current?.classList.add('is-hidden'); ring.current?.classList.add('is-hidden'); };
    const enter = () => { dot.current?.classList.remove('is-hidden'); ring.current?.classList.remove('is-hidden'); };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('mouseleave', leave);
    document.addEventListener('mouseenter', enter);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('mouseleave', leave);
      document.removeEventListener('mouseenter', enter);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <>
    <div className="cursor-dot" ref={dot} aria-hidden="true" />
    <div className="cursor-ring" ref={ring} aria-hidden="true"><span>{label}</span></div>
  </>;
}

/* ------------------------------------------------------------------ */
/* Film grain overlay                                                  */
/* ------------------------------------------------------------------ */

export function Grain() { return <div className="grain" aria-hidden="true" />; }

/* ------------------------------------------------------------------ */
/* WebGL layers (lazy, gated off phones / reduced motion / no WebGL)   */
/* ------------------------------------------------------------------ */

// Mount WebGL only after the preloader has lifted, so shader compilation
// never stalls the curtain animation.
function useSiteReady() {
  const [ready, setReady] = useState(() => !!window.__tatvamasiReady);
  useEffect(() => onSiteReady(() => setReady(true)), []);
  return ready;
}

// Caption list for the current page's particle shapes; GSAP slides the active one in.
function MorphCaption({ variant }) {
  const { captions } = sequenceFor(window.location.pathname);
  return <ol className={`morph-caption ${variant === 'ambient' ? 'is-ambient' : ''}`} aria-hidden="true">
    {captions.map(c => <li key={c.n}><b>{c.n}</b>{c.text}</li>)}
  </ol>;
}

export function HeroGlobe() {
  const can3D = useCanUse3D();
  const ready = useSiteReady();
  return <>
    <div className="hero-globe">{can3D ? (ready && <Suspense fallback={null}><HeroGlobeCanvas /></Suspense>) : <div className="webgl-fallback" aria-hidden="true" />}</div>
    {can3D && <MorphCaption variant="hero" />}
  </>;
}

// tone="light" for heroes on dark photos (white/sky particles instead of navy).
export function Ambient({ tone = 'dark' }) {
  const can3D = useCanUse3D();
  const ready = useSiteReady();
  if (!can3D) return null;
  return <>
    {ready && <Suspense fallback={null}><AmbientCanvas tone={tone} /></Suspense>}
    <MorphCaption variant="ambient" />
  </>;
}

/* ------------------------------------------------------------------ */
/* Scroll choreography: Lenis <-> ScrollTrigger, reveals, parallax     */
/* ------------------------------------------------------------------ */

const REVEAL = [
  '.eyebrow', '.service-card', '.feature', '.value-card', '.product-card', '.testimonial',
  '.office-card', '.sector-card', '.time-item', '.faq-list article', '.city-grid > div', '.trust-stats > div',
  '.trust-text', '.about-copy > p', '.about-info-card', '.about-stats > div', '.reg-details', '.leader-card',
  '.client-logo-item', '.client-stats-grid > div', '.service-info', '.why-card', '.direct-card',
  '.enquiry-form', '.seo-content-band p', '.points > div', '.custom-cta > *', '.cta-copy > *', '.join-client > *',
  '.partner p', '.partner > div', '.products-sub', '.presence-head > p', '.footer-grid > div', '.cta-big > *',
].join(',');

export function ScrollChoreography({ pathname }) {
  // Keep ScrollTrigger in sync with Lenis smooth scroll.
  useEffect(() => {
    const lenis = window.__lenis;
    if (!lenis) return;
    const update = () => ScrollTrigger.update();
    lenis.on('scroll', update);
    return () => lenis.off('scroll', update);
  }, []);

  useLayoutEffect(() => {
    if (reduced()) return;
    let ctx;
    const cleanups = [];
    // Let the route render (and Suspense settle) before measuring.
    const id = requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        const els = gsap.utils.toArray(REVEAL).filter(el => !el.closest('.hero, .preloader, .manifesto, .hscroll'));
        gsap.set(els, { opacity: 0, y: 46 });
        ScrollTrigger.batch(els, {
          start: 'top 90%',
          once: true,
          onEnter: batch => gsap.to(batch, {
            opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, overwrite: true,
            clearProps: 'transform,opacity',
          }),
        });

        // Headings: masked line-by-line rise (SplitText).
        gsap.utils.toArray('section h2').forEach(h2 => {
          if (h2.closest('.hero, .preloader')) return;
          const split = SplitText.create(h2, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
          cleanups.push(() => split.revert());
          gsap.from(split.lines, {
            yPercent: 115, rotate: 2, duration: 1.2, ease: 'expo.out', stagger: 0.09,
            scrollTrigger: { trigger: h2, start: 'top 88%', once: true },
          });
        });

        // Images unveil from a rounded inset (clip-path), then settle.
        gsap.utils.toArray('.service-img, .sector-image, .sc-img').forEach(frame => {
          if (frame.closest('.hscroll') && window.innerWidth > 900) return;
          gsap.fromTo(frame, { clipPath: 'inset(14% 10% 14% 10% round 26px)' }, {
            clipPath: 'inset(0% 0% 0% 0% round 26px)', duration: 1.4, ease: 'expo.out',
            scrollTrigger: { trigger: frame, start: 'top 85%', once: true },
          });
        });

        // Sculpture: scroll drives spin, lift and how "liquid" it gets.
        const heroEl = document.querySelector('.hero, .service-hero, .about-hero, .contact-hero, .clients-hero');
        if (heroEl) {
          gsap.fromTo(sculpture, { scrollSpin: 0, tilt: 0, lift: 0, scrollAmp: 0, scrollFreq: 0 }, {
            scrollSpin: Math.PI * 1.2, tilt: 0.6, lift: 2.2, scrollAmp: 0.12, scrollFreq: 0.25,
            ease: 'none', immediateRender: false,
            scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: 1.2 },
          });
        }

        // Header tucks away on scroll down, returns on scroll up (not on pages with sticky tabs).
        const header = document.querySelector('.header');
        if (header && !document.querySelector('.tabs')) {
          const showHeader = gsap.quickTo(header, 'yPercent', { duration: 0.5, ease: 'power3.out' });
          ScrollTrigger.create({
            start: 'top -160',
            end: 'max',
            onUpdate: self => showHeader(self.direction === 1 ? -110 : 0),
            onLeaveBack: () => showHeader(0),
          });
        }

        // Numbers in the stats strips tick with a little bounce when they land.
        gsap.utils.toArray('.stats-strip > div, .trust-stats > div, .client-stats-grid > div').forEach(el => {
          gsap.fromTo(el, { scale: 0.92 }, { scale: 1, duration: 1.2, ease: 'elastic.out(1, 0.5)', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
        });

        // Image parallax inside fixed frames.
        gsap.utils.toArray('.service-img img, .sector-image img, .clients-hero img').forEach(img => {
          gsap.fromTo(img, { yPercent: -7, scale: 1.14 }, {
            yPercent: 7, scale: 1.14, ease: 'none',
            scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          });
        });

        // Manifesto: words light up as you scroll through.
        gsap.utils.toArray('.manifesto-text').forEach(block => {
          const words = block.querySelectorAll('.w');
          gsap.fromTo(words, { opacity: 0.14 }, {
            opacity: 1, stagger: 0.08, ease: 'none',
            scrollTrigger: { trigger: block, start: 'top 80%', end: 'bottom 45%', scrub: true },
          });
        });

        // Hero content drifts up and fades as it scrolls away.
        const heroContent = document.querySelector('.hero .hero-content');
        if (heroContent) {
          gsap.to(heroContent, {
            yPercent: -18, opacity: 0.2, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
          });
        }

        // Services: pinned horizontal gallery on desktop.
        const mm = gsap.matchMedia();
        cleanups.push(() => mm.revert());
        mm.add('(min-width: 901px)', () => {
          const section = document.querySelector('.hscroll');
          const track = section?.querySelector('.hscroll-track');
          if (!track) return;
          const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
          gsap.to(track, {
            x: () => -distance(), ease: 'none',
            scrollTrigger: { trigger: section, pin: true, scrub: 0.8, start: 'top top', end: () => '+=' + distance(), invalidateOnRefresh: true, anticipatePin: 1 },
          });
          // Cards rise in a gentle wave as they travel across.
          track.querySelectorAll('.service-card').forEach((card, i) => {
            gsap.fromTo(card, { y: i % 2 ? 60 : 0 }, { y: i % 2 ? -20 : 40, ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: () => '+=' + distance(), scrub: true } });
          });
        });
        // Phones/tablets: same idea — the section pins and only the card row slides sideways.
        mm.add('(max-width: 900px)', () => {
          const section = document.querySelector('.hscroll');
          const row = section?.querySelector('.hscroll-loop');
          if (!row) return;
          const distance = () => Math.max(0, row.scrollWidth - window.innerWidth);
          gsap.to(row, {
            x: () => -distance(), ease: 'none',
            scrollTrigger: { trigger: section, pin: true, scrub: 0.6, start: 'top top', end: () => '+=' + distance() * 1.1, invalidateOnRefresh: true, anticipatePin: 1 },
          });
        });

        // Ribbon marquees: constant drift, sped up and flipped by scroll velocity.
        const loops = gsap.utils.toArray('[data-marquee]').map(track => {
          const dir = Number(track.dataset.marquee) || 1;
          const tween = gsap.fromTo(track, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, duration: 28, ease: 'none', repeat: -1 });
          return tween;
        });
        if (loops.length && window.__lenis) {
          const onScroll = ({ velocity }) => {
            const boost = 1 + Math.min(Math.abs(velocity) * 0.25, 6);
            const sign = velocity < -0.1 ? -1 : 1;
            loops.forEach(l => gsap.to(l, { timeScale: boost * sign, duration: 0.3, overwrite: true }));
          };
          window.__lenis.on('scroll', onScroll);
          cleanups.push(() => window.__lenis?.off('scroll', onScroll));
          // Ease back to normal speed once scrolling stops.
          const settle = setInterval(() => loops.forEach(l => { if (Math.abs(l.timeScale()) > 1.05) gsap.to(l, { timeScale: Math.sign(l.timeScale()), duration: 0.8 }); }), 400);
          cleanups.push(() => clearInterval(settle));
        }

        // CTA circle scales up as it arrives.
        const circle = document.querySelector('.cta-circle');
        if (circle) gsap.fromTo(circle, { scale: 0.6, rotate: -25 }, { scale: 1, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.cta-big', start: 'top bottom', end: 'center center', scrub: true } });

        // Footer wordmark rises in.
        const mark = document.querySelector('.footer-wordmark');
        if (mark) {
          gsap.fromTo(mark, { yPercent: 40 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
        }
      });
      setTimeout(() => ScrollTrigger.refresh(), 400);
    });
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => { cancelAnimationFrame(id); window.removeEventListener('load', onLoad); cleanups.forEach(fn => fn()); ctx?.revert(); };
  }, [pathname]);

  return null;
}

/* ------------------------------------------------------------------ */
/* Sculpture entrance + mouse follow (GSAP drives the WebGL state)      */
/* ------------------------------------------------------------------ */

export function useSculptureMotion(pathname) {
  useEffect(() => {
    if (reduced()) { sculpture.scale = 1; return; }
    const mx = gsap.quickTo(sculpture, 'mouseX', { duration: 1.4, ease: 'power3.out' });
    const my = gsap.quickTo(sculpture, 'mouseY', { duration: 1.4, ease: 'power3.out' });
    const move = (e) => { if (e.pointerType !== 'mouse') return; sculpture.pointer = true; mx((e.clientX / window.innerWidth) * 2 - 1); my((e.clientY / window.innerHeight) * 2 - 1); };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  const firstVisit = useRef(true);
  useEffect(() => {
    const { shapes } = sequenceFor(pathname);
    const target = shapes[0];
    // Caption: slide the old line out and the new one in.
    let activeIdx = -1;
    const setCaption = (idx) => {
      const items = document.querySelectorAll('.morph-caption li');
      if (!items[idx] || idx === activeIdx) return;
      const prev = items[activeIdx];
      if (prev) { prev.classList.remove('is-active'); gsap.to(prev, { yPercent: -60, opacity: 0, duration: 0.5, ease: 'power3.in', overwrite: true }); }
      items.forEach((li, i) => { if (i !== idx && i !== activeIdx) gsap.set(li, { opacity: 0 }); });
      items[idx].classList.add('is-active');
      gsap.fromTo(items[idx], { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, delay: 0.3, ease: 'expo.out', overwrite: true });
      activeIdx = idx;
    };
    if (reduced()) { Object.assign(sculpture, { sequence: [target], current: target, scale: 1, build: 1, spin: 0, morph: 0 }); requestAnimationFrame(() => setCaption(0)); return; }
    gsap.killTweensOf(sculpture, 'scale,build,spin,morph');
    let tween;
    let timer;
    let off = () => {};

    // After landing, step through the rest of this page's models one by one (next in line only).
    const HOLD = 3.6;
    let idx = 0;
    const next = () => {
      if (shapes.length < 2) return;
      const from = shapes[idx];
      idx = (idx + 1) % shapes.length;
      const to = shapes[idx];
      Object.assign(sculpture, { sequence: [from, to], morph: 0, current: to });
      setCaption(idx);
      tween = gsap.to(sculpture, {
        morph: 1, duration: 1.8, ease: 'power3.inOut',
        onComplete: () => { sculpture.sequence = [to]; sculpture.morph = 0; timer = gsap.delayedCall(HOLD, next); },
      });
    };
    const startCycle = (delay) => { timer = gsap.delayedCall(delay, next); };

    if (firstVisit.current || sculpture.build < 1) {
      // First load: particles assemble from a cloud straight into this page's model.
      firstVisit.current = false;
      Object.assign(sculpture, { sequence: [target], current: target, scale: 0, build: 0, spin: -0.9, morph: 0 });
      off = onSiteReady(() => {
        requestAnimationFrame(() => setCaption(0));
        tween = gsap.timeline({ delay: 0.2 })
          .to(sculpture, { scale: 1, duration: 1.2, ease: 'back.out(1.4)' }, 0)
          .to(sculpture, { spin: 0, duration: 2.8, ease: 'expo.out' }, 0)
          .to(sculpture, { build: 1, duration: 2.6, ease: 'power2.out' }, 0);
        startCycle(2.6 + HOLD);
      });
    } else {
      // Route change: morph directly from the previous page's model into this one, then carry on.
      const prev = sculpture.current || target;
      Object.assign(sculpture, { sequence: prev === target ? [target] : [prev, target], current: target, morph: 0, scale: 1, build: 1 });
      requestAnimationFrame(() => setCaption(0));
      tween = gsap.timeline({ delay: 0.7 })
        .fromTo(sculpture, { spin: -0.6 }, { spin: 0, duration: 1.8, ease: 'expo.out' }, 0)
        .to(sculpture, {
          morph: prev === target ? 0 : 1, duration: 1.6, ease: 'power3.inOut',
          onComplete: () => { sculpture.sequence = [target]; sculpture.morph = 0; },
        }, 0);
      startCycle(0.7 + 1.6 + HOLD);
    }
    return () => { off(); tween?.kill(); timer?.kill(); };
  }, [pathname]);
}

/* ------------------------------------------------------------------ */
/* Route curtain: navy panel lifts away on every page change           */
/* ------------------------------------------------------------------ */

export function RouteCurtain({ pathname }) {
  const ref = useRef(null);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = ref.current;
    if (!el || reduced()) return;
    gsap.timeline()
      .set(el, { display: 'flex', clipPath: 'inset(0% 0% 0% 0%)' })
      .fromTo(el.querySelector('span'), { yPercent: 0, opacity: 1 }, { yPercent: -60, opacity: 0, duration: 0.5, ease: 'power3.in', delay: 0.15 })
      .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'expo.inOut' }, '-=0.25')
      .set(el, { display: 'none' });
  }, [pathname]);
  return <div className="route-curtain" ref={ref} aria-hidden="true"><span>Tatvamasi<em>.</em></span></div>;
}

/* ------------------------------------------------------------------ */
/* Hero entrance: masked line reveal after the preloader lifts         */
/* ------------------------------------------------------------------ */

export function useHeroReveal(ref) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.set('.line > span', { yPercent: 110 });
      gsap.set(['.hero-top', '.hero-text', '.hero-actions'], { opacity: 0, y: 20 });
      gsap.set('.hero-chip', { opacity: 0, scale: 0.6, y: 30 });
      gsap.set('.stats-strip > div', { opacity: 0, y: 30 });
      gsap.set('.hero-globe', { opacity: 0 });
    }, el);
    const off = onSiteReady(() => {
      ctx.add(() => {
        gsap.timeline({ defaults: { ease: 'expo.out' } })
          .to('.hero-globe', { opacity: 1, duration: 1.6 }, 0)
          .to('.hero-top', { opacity: 1, y: 0, duration: 1 }, 0.1)
          .to('.line > span', { yPercent: 0, duration: 1.3, stagger: 0.1 }, 0.15)
          .to(['.hero-text', '.hero-actions'], { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.55)
          .to('.hero-chip', { opacity: 1, scale: 1, y: 0, duration: 0.9, ease: 'back.out(1.8)', stagger: 0.18 }, 2.4)
          .add(() => {
            // idle drift, each chip on its own rhythm
            gsap.utils.toArray('.hero-chip').forEach((chip, i) => {
              gsap.to(chip.querySelector('.chip-inner'), { y: i % 2 ? 10 : -10, rotate: i % 2 ? 1.5 : -1.5, duration: 2.4 + i * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
            });
          })
          .to('.stats-strip > div', { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.8);
      });
    });
    // Chips parallax with the mouse at different depths.
    const chips = gsap.utils.toArray(el.querySelectorAll('.hero-chip'));
    const movers = chips.map((c, i) => ({ x: gsap.quickTo(c, 'x', { duration: 1, ease: 'power3.out' }), y: gsap.quickTo(c, 'y', { duration: 1, ease: 'power3.out' }), depth: 14 + i * 9 }));
    const onMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
      movers.forEach(m => { m.x(nx * m.depth); m.y(ny * m.depth); });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { off(); window.removeEventListener('pointermove', onMove); ctx.revert(); };
  }, [ref]);
}

/* ------------------------------------------------------------------ */
/* Magnetic hover for primary CTAs                                     */
/* ------------------------------------------------------------------ */

export function Magnetic({ children, strength = 0.28 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(pointer: fine)').matches || reduced()) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * strength);
      yTo((e.clientY - r.top - r.height / 2) * strength);
    };
    const leave = () => { xTo(0); yTo(0); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [strength]);
  return <span className="magnetic" ref={ref}>{children}</span>;
}

/* ------------------------------------------------------------------ */
/* Live clock for the HUD (IST)                                        */
/* ------------------------------------------------------------------ */

export function ISTClock() {
  const fmt = () => new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false });
  const [t, setT] = useState(fmt);
  useEffect(() => { const id = setInterval(() => setT(fmt()), 1000); return () => clearInterval(id); }, []);
  return <span>{t} IST</span>;
}
