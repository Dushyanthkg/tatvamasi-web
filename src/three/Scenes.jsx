import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { sculpture } from './state';
import { COUNT, getShape, cloudShape } from './shapes';

/* =====================================================================
   PARTICLE MORPH — ~12k points that assemble from a cloud (sculpture.build)
   and morph through the current page's shape list (sculpture.sequence).
   sculpture.morph counts up forever: floor() picks the "from" shape,
   fract() is the progress toward the next one. The two shapes live in
   aFrom / aTo buffers that are swapped whenever the step changes, so a
   page can have any number of shapes. GSAP owns every value.
   ===================================================================== */

const vert = /* glsl */ `
  attribute vec3 aCloud;
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute float aRand;
  attribute float aTone;
  uniform float uTime;
  uniform float uProgress;
  uniform float uBuild;
  uniform float uSwirl;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  varying float vTone;
  varying float vAlpha;

  void main() {
    // each particle starts its trip at a slightly different time
    float k = clamp((uProgress - aRand * 0.35) / 0.65, 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k);
    vec3 p = mix(aFrom, aTo, k);

    // mid-flight scatter so the morph feels alive
    float flight = k * (1.0 - k) * 4.0;
    p += vec3(sin(aRand * 40.0 + uTime), cos(aRand * 31.0 + uTime * 0.8), sin(aRand * 17.0)) * flight * 0.35;

    // assemble from the cloud
    float bk = clamp((uBuild - aRand * 0.4) / 0.6, 0.0, 1.0);
    bk = 1.0 - pow(1.0 - bk, 3.0);
    p = mix(aCloud, p, bk);

    // breathing + scroll swirl
    p += normalize(p + 0.0001) * sin(uTime * 1.2 + aRand * 6.28) * 0.012;
    float sw = uSwirl * (0.6 + aRand);
    float cs = cos(sw * p.y), sn = sin(sw * p.y);
    p.xz = mat2(cs, -sn, sn, cs) * p.xz;

    vec4 world = modelMatrix * vec4(p, 1.0);
    // mouse pushes particles away
    vec2 dir = world.xy - uMouse;
    float d = length(dir);
    world.xy += normalize(dir + 0.0001) * smoothstep(1.1, 0.0, d) * 0.45;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.6 + aRand * 0.8) / -mv.z;
    vTone = aTone;
    vAlpha = 0.55 + 0.45 * bk;
  }
`;

const frag = /* glsl */ `
  uniform vec3 uC1;
  uniform vec3 uC2;
  uniform vec3 uC3;
  varying float vTone;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.2, d);
    vec3 col = vTone < 0.5 ? mix(uC1, uC2, vTone * 2.0) : (vTone < 0.86 ? uC2 : uC3);
    gl_FragColor = vec4(col, a * vAlpha);
  }
`;

// Light pages get deep navy → blue → coral; dark heroes (e.g. Clients photo) get white → sky → coral.
const PALETTES = {
  dark: ['#0a1a3a', '#3d7bff', '#ff6b4a'],
  light: ['#ffffff', '#9cc0ff', '#ff8a6e'],
};

function useInView(ref) {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return inView;
}

function Morph({ variant, tone }) {
  const points = useRef();
  const { gl, size, camera } = useThree();

  const attrs = useMemo(() => {
    const r = new Float32Array(COUNT);
    const t = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) { r[i] = Math.random(); t[i] = Math.random(); }
    const first = getShape((sculpture.sequence && sculpture.sequence[0]) || 'globe');
    return { cloud: cloudShape(), from: new Float32Array(first), to: new Float32Array(first), r, t };
  }, []);

  const uniforms = useMemo(() => {
    const [c1, c2, c3] = PALETTES[tone] || PALETTES.dark;
    return {
      uTime: { value: 0 }, uProgress: { value: 0 }, uBuild: { value: 0 }, uSwirl: { value: 0 },
      uSize: { value: tone === 'light' ? 38 : 34 }, uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uMouse: { value: new THREE.Vector2(99, 99) },
      uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) }, uC3: { value: new THREE.Color(c3) },
    };
  }, [gl, tone]);
  const material = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, transparent: true, depthWrite: false }), [uniforms]);
  useEffect(() => () => material.dispose(), [material]);

  // Swap the from/to buffers when the morph step (or the page's sequence) changes.
  const step = useRef({ index: -1, seq: null });
  const syncShapes = (geometry) => {
    const seq = sculpture.sequence && sculpture.sequence.length ? sculpture.sequence : ['globe'];
    const i = Math.floor(sculpture.morph);
    if (step.current.index === i && step.current.seq === seq) return;
    step.current = { index: i, seq };
    const n = seq.length;
    const from = getShape(seq[((i % n) + n) % n]);
    const to = getShape(seq[(((i + 1) % n) + n) % n]);
    const fa = geometry.attributes.aFrom, ta = geometry.attributes.aTo;
    fa.array.set(from); fa.needsUpdate = true;
    ta.array.set(n > 1 ? to : from); ta.needsUpdate = true;
  };

  useFrame(({ clock }) => {
    const s = sculpture;
    const t = clock.elapsedTime;
    const p = points.current;
    if (!p) return;
    syncShapes(p.geometry);
    uniforms.uTime.value = t;
    uniforms.uProgress.value = s.morph - Math.floor(s.morph);
    uniforms.uBuild.value = s.build;
    uniforms.uSwirl.value = s.scrollSpin * 0.35;
    const h = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const w = h * (size.width / size.height);
    if (s.pointer) uniforms.uMouse.value.set(s.mouseX * w, -s.mouseY * h); else uniforms.uMouse.value.set(99, 99);

    // Phones/tablets: the canvas is its own block under the copy, so centre and fill it.
    const compact = size.width < 900;
    const wide = size.width / size.height > 1.15;
    const hero = variant === 'hero';
    const baseX = compact ? 0 : hero ? (wide ? 2.7 : 0) : (wide ? 3.75 : 1.0);
    const baseY = compact ? 0 : hero ? (wide ? 0.2 : 0.9) : (wide ? 0.05 : 0.6);
    const baseScale = compact ? (hero ? 1.45 : 1.3) : hero ? (wide ? 1.0 : 0.8) : (wide ? 0.8 : 0.6);
    // Dot size and count follow how big the model is on screen (900px-tall desktop hero = 1).
    // Without this, small phone canvases pack full-size dots into a tiny shape and it turns into a blob.
    const onScreen = THREE.MathUtils.clamp((size.height * baseScale) / 900, 0.3, 1);
    p.geometry.setDrawRange(0, compact ? Math.floor(COUNT * THREE.MathUtils.clamp(onScreen * 0.75, 0.3, 0.6)) : COUNT);
    uniforms.uSize.value = compact ? 34 * Math.max(0.42, onScreen * 0.9) : 34;
    p.position.set(baseX, baseY + s.lift * 0.6, 0);
    p.scale.setScalar(baseScale * Math.max(0.0001, s.scale));
    p.rotation.y = Math.sin(t * 0.35) * 0.55 + s.spin + s.mouseX * 0.4; // sway, never edge-on
    p.rotation.x = 0.12 + s.tilt * 0.3 + s.mouseY * 0.2;
  });

  return (
    <points ref={points} frustumCulled={false} material={material}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[attrs.from, 3]} />
        <bufferAttribute attach="attributes-aCloud" args={[attrs.cloud, 3]} />
        <bufferAttribute attach="attributes-aFrom" args={[attrs.from, 3]} />
        <bufferAttribute attach="attributes-aTo" args={[attrs.to, 3]} />
        <bufferAttribute attach="attributes-aRand" args={[attrs.r, 1]} />
        <bufferAttribute attach="attributes-aTone" args={[attrs.t, 1]} />
      </bufferGeometry>
    </points>
  );
}

function MorphCanvas({ variant, tone = 'dark' }) {
  const wrap = useRef();
  const inView = useInView(wrap);
  return (
    <div ref={wrap} className={`webgl-layer ${variant === 'hero' ? '' : 'ambient'}`} aria-hidden="true">
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 9], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Morph variant={variant} tone={tone} />
      </Canvas>
    </div>
  );
}

export function HeroGlobeCanvas(props) { return <MorphCanvas variant="hero" {...props} />; }
export function AmbientCanvas(props) { return <MorphCanvas variant="ambient" {...props} />; }
export default HeroGlobeCanvas;
