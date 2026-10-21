import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

// Gates heavy WebGL scenes off phones/low-end devices and reduced-motion users.
// Desktop/tablet (>900px, matching the site's own nav breakpoint) with WebGL gets the 3D layer.
export function useCanUse3D() {
  const reducedMotion = usePrefersReducedMotion();
  const [wide, setWide] = useState(() => window.innerWidth > 900);
  useEffect(() => {
    const onResize = () => setWide(window.innerWidth > 900);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const [webgl] = useState(hasWebGL);
  return wide && webgl && !reducedMotion;
}

export function useMagnetic(strength = 0.3) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * strength;
      const y = (e.clientY - r.top - r.height / 2) * strength;
      el.style.transform = `translate(${x}px, ${y}px)`;
    };
    const onLeave = () => { el.style.transform = 'translate(0, 0)'; };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, [strength]);
  return ref;
}

// Animates a number from 0 up to `numeric` once it scrolls into view.
// Returns a ref (attach to the element holding the number) + the current display value.
export function useCountUpValue(numeric, { duration = 1.6 } = {}) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const run = () => {
      if (reduced) { setValue(numeric); return; }
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / (duration * 1000));
        const eased = 1 - Math.pow(1 - p, 3);
        setValue(Math.round(numeric * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { run(); obs.disconnect(); } });
    }, { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [numeric, duration]);
  return [ref, value];
}

// Cinematic hero entrance: fades/slides existing hero copy + stats in on mount.
// Purely presentational — no text content is touched, only opacity/transform.
export function useHeroEntrance(containerRef) {
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const eyebrow = el.querySelector('.hero-content .eyebrow');
      const heading = el.querySelector('.hero-content h1');
      const text = el.querySelector('.hero-text');
      const actions = el.querySelector('.hero-actions');
      const stats = el.querySelectorAll('.stats-strip > div');
      const targets = [eyebrow, heading, text, actions].filter(Boolean);

      gsap.set(targets, { opacity: 0, y: 28 });
      gsap.set(stats, { opacity: 0, y: 16 });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to(targets, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, delay: 0.15 });
      if (stats.length) tl.to(stats, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08 }, '-=0.4');
    }, el);

    return () => ctx.revert();
  }, [containerRef]);
}
