/* =====================================================================
   Particle shape library. Every shape returns Float32Array(COUNT * 3),
   roughly fitting inside x,y ∈ [-1.4, 1.4]. Shapes are built from small
   weighted "part" samplers so new models are quick to add.
   ===================================================================== */

export const COUNT = 12000;

const rand = (a, b) => a + Math.random() * (b - a);
const jit = (s = 0.012) => rand(-s, s);

/* ------------------------------------------------------------------ */
/* Part samplers — each returns () => [x, y, z]                        */
/* ------------------------------------------------------------------ */

function boxPart(cx, cy, cz, w, h, d, edgeBias = 0.3, floors = 0) {
  return () => {
    if (Math.random() < edgeBias) {
      const e = Math.floor(Math.random() * 12);
      const t = Math.random() - 0.5;
      const sx = e & 1 ? 1 : -1, sz = e & 2 ? 1 : -1;
      if (e < 4) return [cx + sx * w / 2, cy + t * h, cz + sz * d / 2];
      if (e < 8) return [cx + t * w, cy + (e & 1 ? 1 : -1) * h / 2, cz + sz * d / 2];
      return [cx + sx * w / 2, cy + (e & 1 ? 1 : -1) * h / 2, cz + t * d];
    }
    const face = Math.floor(Math.random() * 6);
    const u = Math.random() - 0.5;
    let v = Math.random() - 0.5;
    if (floors && face < 4 && Math.random() < 0.55) v = Math.round((v + 0.5) * floors) / floors - 0.5;
    switch (face) {
      case 0: return [cx + u * w, cy + v * h, cz + d / 2];
      case 1: return [cx + u * w, cy + v * h, cz - d / 2];
      case 2: return [cx + w / 2, cy + v * h, cz + u * d];
      case 3: return [cx - w / 2, cy + v * h, cz + u * d];
      case 4: return [cx + u * w, cy + h / 2, cz + v * d];
      default: return [cx + u * w, cy - h / 2, cz + v * d];
    }
  };
}

// Tapered cylinder around Y. caps: 0 none, 1 top, 2 bottom, 3 both. rimBias: share on rim circles.
function cylPart(cx, cy, cz, r0, r1, h, caps = 0, rimBias = 0.25) {
  return () => {
    const a = Math.random() * Math.PI * 2;
    const roll = Math.random();
    if (roll < rimBias) {
      const top = Math.random() < 0.5;
      const r = top ? r1 : r0;
      return [cx + Math.cos(a) * r, cy + (top ? h / 2 : -h / 2), cz + Math.sin(a) * r];
    }
    if (caps && roll < rimBias + 0.18) {
      const top = caps === 1 ? true : caps === 2 ? false : Math.random() < 0.5;
      const r = (top ? r1 : r0) * Math.sqrt(Math.random());
      return [cx + Math.cos(a) * r, cy + (top ? h / 2 : -h / 2), cz + Math.sin(a) * r];
    }
    const t = Math.random();
    const r = r0 + (r1 - r0) * t;
    return [cx + Math.cos(a) * r, cy - h / 2 + t * h, cz + Math.sin(a) * r];
  };
}

// Cylinder lying along X.
function cylXPart(cx, cy, cz, r, len, rimBias = 0.3) {
  return () => {
    const a = Math.random() * Math.PI * 2;
    const x = Math.random() < rimBias ? (Math.random() < 0.5 ? -len / 2 : len / 2) : rand(-len / 2, len / 2);
    const rr = Math.random() < 0.15 ? r * Math.sqrt(Math.random()) : r;
    const capX = Math.abs(Math.abs(x) - len / 2) < 1e-6;
    return [cx + x, cy + Math.cos(a) * (capX ? rr : r), cz + Math.sin(a) * (capX ? rr : r)];
  };
}

function spherePart(cx, cy, cz, rx, ry = rx, rz = rx) {
  return () => {
    const u = rand(-1, 1), a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    return [cx + s * Math.cos(a) * rx, cy + u * ry, cz + s * Math.sin(a) * rz];
  };
}

function linePart(points, j = 0.014) {
  // polyline through points, uniform by segment length
  const segs = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0));
    segs.push([a, b, len]); total += len;
  }
  return () => {
    let r = Math.random() * total;
    for (const [a, b, len] of segs) {
      if (r <= len) {
        const t = r / len;
        return [a[0] + (b[0] - a[0]) * t + jit(j), a[1] + (b[1] - a[1]) * t + jit(j), (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t + jit(j)];
      }
      r -= len;
    }
    const b = points[points.length - 1];
    return [b[0], b[1], b[2] || 0];
  };
}

// Circle (ring) in the XY plane facing the camera, or XZ plane when flat=true.
function ringPart(cx, cy, cz, r, flat = false, j = 0.012) {
  return () => {
    const a = Math.random() * Math.PI * 2;
    return flat
      ? [cx + Math.cos(a) * r + jit(j), cy + jit(j), cz + Math.sin(a) * r + jit(j)]
      : [cx + Math.cos(a) * r + jit(j), cy + Math.sin(a) * r + jit(j), cz + jit(j)];
  };
}

function diskPart(cx, cy, cz, r, flat = false) {
  return () => {
    const a = Math.random() * Math.PI * 2, rr = r * Math.sqrt(Math.random());
    return flat ? [cx + Math.cos(a) * rr, cy, cz + Math.sin(a) * rr] : [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, cz];
  };
}

function arcPart(cx, cy, cz, r, a0, a1, j = 0.012) {
  return () => {
    const a = rand(a0, a1);
    return [cx + Math.cos(a) * r + jit(j), cy + Math.sin(a) * r + jit(j), cz + jit(j)];
  };
}

function cloudPart(cx, cy, cz, sx, sy, sz) {
  return () => [cx + rand(-sx, sx), cy + rand(-sy, sy), cz + rand(-sz, sz)];
}

function build(parts) {
  const out = new Float32Array(COUNT * 3);
  const total = parts.reduce((s, [w]) => s + w, 0);
  for (let i = 0; i < COUNT; i++) {
    let r = Math.random() * total;
    let fn = parts[parts.length - 1][1];
    for (const [w, f] of parts) { if (r < w) { fn = f; break; } r -= w; }
    const p = fn();
    out[i * 3] = p[0]; out[i * 3 + 1] = p[1]; out[i * 3 + 2] = p[2];
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */

function globe() {
  const out = new Float32Array(COUNT * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const shell = Math.floor(COUNT * 0.86);
  for (let i = 0; i < COUNT; i++) {
    let x, y, z;
    if (i < shell) {
      const yy = 1 - (i / (shell - 1)) * 2;
      const r = Math.sqrt(1 - yy * yy);
      const t = golden * i;
      x = Math.cos(t) * r * 1.2; y = yy * 1.2; z = Math.sin(t) * r * 1.2;
    } else {
      const a = Math.random() * Math.PI * 2;
      const R = 1.62 + rand(-0.03, 0.03);
      const px = Math.cos(a) * R, pz = Math.sin(a) * R;
      x = px; y = pz * Math.sin(0.45); z = pz * Math.cos(0.45);
    }
    out.set([x, y, z], i * 3);
  }
  return out;
}

const tower = () => build([
  [62, boxPart(-0.3, 0.05, 0, 0.85, 2.3, 0.85, 0.3, 9)],
  [30, boxPart(0.6, -0.55, 0.1, 0.85, 1.1, 0.75, 0.3, 4)],
  [8, cloudPart(0, -1.12, 0, 1.3, 0.005, 0.9)],
]);

function leaf() {
  const out = new Float32Array(COUNT * 3);
  const L = 2.5;
  const width = (u) => 0.62 * Math.pow(Math.sin(Math.PI * u), 0.85) * (1 - 0.25 * u);
  const ang = -0.5, ca = Math.cos(ang), sa = Math.sin(ang);
  for (let i = 0; i < COUNT; i++) {
    let u, v;
    const r = Math.random();
    if (r > 0.975) {
      const t = Math.random();
      const sx = 0.06 * t * t + jit(0.008), sy = -L / 2 - t * 0.45;
      out.set([sx * ca - sy * sa, sx * sa + sy * ca, jit(0.008)], i * 3);
      continue;
    }
    if (r < 0.1) { u = Math.random(); v = rand(-0.02, 0.02); }
    else if (r < 0.28) {
      const k = Math.floor(Math.random() * 7) / 7 + 0.07, t = Math.random();
      u = Math.min(1, k + t * 0.18); v = (Math.random() < 0.5 ? -1 : 1) * t * 0.95;
    } else if (r < 0.42) { u = Math.random(); v = Math.random() < 0.5 ? -1 : 1; }
    else { u = Math.random(); v = rand(-1, 1); }
    const w = width(u);
    const lx = v * w, ly = (u - 0.5) * L, lz = 0.28 * (v * v) * w - 0.18 * Math.sin(Math.PI * u);
    out.set([lx * ca - ly * sa, lx * sa + ly * ca, lz], i * 3);
  }
  return out;
}

function shield() {
  const halfW = (y) => (y >= 0 ? 0.95 - 0.08 * y * y : 0.95 * (1 - Math.pow(-y / 1.25, 1.7)));
  const top = (x) => 1.0 - 0.12 * Math.cos(Math.PI * x);
  return build([
    [14, linePart([[-0.42, 0.02, 0.22], [-0.1, -0.32, 0.22], [0.45, 0.35, 0.22]], 0.03)],
    [7, () => { const x = rand(-0.95, 0.95); return [x, top(x), (Math.random() < 0.5 ? -1 : 1) * 0.12]; }],
    [21, () => { const y = rand(-1.25, 1.0); return [(Math.random() < 0.5 ? -1 : 1) * halfW(y), y, (Math.random() < 0.5 ? -1 : 1) * 0.12]; }],
    [58, () => { let x, y; do { x = rand(-0.95, 0.95); y = rand(-1.25, 1.0); } while (Math.abs(x) > halfW(y) || y > top(x)); return [x, y, 0.12 * (1 - x * x) + jit(0.02)]; }],
  ]);
}

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

// Deep cleaning: trigger spray bottle with a mist cone
const spray = () => build([
  [34, cylPart(-0.25, -0.5, 0, 0.46, 0.46, 1.25, 2, 0.2)],
  [8, cylPart(-0.25, 0.25, 0, 0.46, 0.2, 0.26, 0, 0.3)],
  [6, cylPart(-0.25, 0.48, 0, 0.18, 0.18, 0.22, 0, 0.3)],
  [10, boxPart(-0.2, 0.75, 0, 0.42, 0.32, 0.34, 0.4)],
  [6, boxPart(0.22, 0.82, 0, 0.5, 0.12, 0.14, 0.4)],
  [4, linePart([[-0.05, 0.6, 0], [0.12, 0.45, 0], [0.12, 0.25, 0]], 0.02)],
  [6, boxPart(-0.25, -0.45, 0.47, 0.6, 0.5, 0.01, 0.6)],
  [26, () => { const t = Math.pow(Math.random(), 0.7); const a = Math.random() * Math.PI * 2, sp = t * 0.45 * Math.sqrt(Math.random()); return [0.5 + t * 1.0, 0.82 + Math.cos(a) * sp, Math.sin(a) * sp]; }],
]);

// Housekeeping: bucket with handle and a mop leaning out
const bucket = () => build([
  [40, cylPart(-0.1, -0.65, 0, 0.55, 0.72, 1.0, 2, 0.32)],
  [12, arcPart(-0.1, -0.15, 0, 0.72, 0.15, Math.PI - 0.15)],
  [6, ringPart(-0.1, -0.35, 0, 0.64, true)],
  [18, linePart([[0.05, -0.5, 0.05], [0.95, 1.35, -0.1]], 0.02)],
  [24, () => { const t = Math.random(); const a = Math.random() * Math.PI * 2; const r = 0.28 * Math.sqrt(Math.random()); return [0.1 + Math.cos(a) * r, -0.15 + t * 0.25, 0.05 + Math.sin(a) * r * 0.6]; }],
]);

// Pest control: beetle seen from above, standing upright to the camera
function bug() {
  const legs = [];
  [0.25, -0.12, -0.5].forEach((y, i) => [-1, 1].forEach(s => legs.push([3.5, linePart([[s * 0.42, y, 0], [s * 0.85, y + 0.18 - i * 0.05, 0.05], [s * 1.12, y - 0.22 - i * 0.08, 0]], 0.016)])));
  return build([
    [38, spherePart(0, -0.18, 0, 0.5, 0.75, 0.32)],
    [12, spherePart(0, 0.78, 0, 0.28, 0.26, 0.22)],
    [6, linePart([[0, 0.55, 0.33], [0, -0.92, 0.3]], 0.012)],
    [6, () => { const a = rand(-0.6, 0.6); const p = spherePart(0, -0.18, 0, 0.5, 0.75, 0.32)(); return [p[0] * 0.3 + Math.sin(a) * 0.1, p[1], 0.32]; }],
    ...legs,
    [3, linePart([[-0.1, 1.0, 0], [-0.35, 1.3, 0.05], [-0.5, 1.42, 0]], 0.014)],
    [3, linePart([[0.1, 1.0, 0], [0.35, 1.3, 0.05], [0.5, 1.42, 0]], 0.014)],
  ]);
}

// Landscaping: tree with layered canopy and a ground ring
const tree = () => build([
  [12, cylPart(0, -0.85, 0, 0.15, 0.09, 1.0, 0, 0.1)],
  [4, linePart([[0, -0.55, 0], [-0.35, -0.15, 0.05]], 0.02)],
  [4, linePart([[0, -0.45, 0], [0.38, -0.05, -0.05]], 0.02)],
  [34, spherePart(0, 0.35, 0, 0.78, 0.7, 0.7)],
  [20, spherePart(-0.55, 0.05, 0.1, 0.5, 0.45, 0.45)],
  [18, spherePart(0.55, 0.1, -0.1, 0.52, 0.47, 0.47)],
  [8, ringPart(0, -1.35, 0, 0.85, true, 0.02)],
]);

// Carpet shampooing: carpet partly rolled, border pattern, fringe and foam
function carpet() {
  const W = 1.7;
  return build([
    [28, () => [rand(-W / 2, W / 2), rand(-1.05, 0.55), jit(0.01)]],
    [12, linePart([[-W / 2 + 0.15, -0.9, 0.01], [W / 2 - 0.15, -0.9, 0.01], [W / 2 - 0.15, 0.42, 0.01], [-W / 2 + 0.15, 0.42, 0.01], [-W / 2 + 0.15, -0.9, 0.01]], 0.008)],
    [8, linePart([[0, -0.55, 0.01], [0.3, -0.25, 0.01], [0, 0.05, 0.01], [-0.3, -0.25, 0.01], [0, -0.55, 0.01]], 0.008)],
    [26, cylXPart(0, 0.78, 0.12, 0.3, W, 0.35)],
    [8, () => { const x = rand(-W / 2, W / 2); x; const k = Math.round((x + W / 2) * 14) / 14 - W / 2; return [k, -1.05 - Math.random() * 0.18, 0]; }],
    [18, () => { const c = [[0.5, 0.0], [0.65, -0.35], [0.25, -0.15], [0.7, 0.25], [0.4, -0.55]][Math.floor(Math.random() * 5)]; const s = spherePart(c[0], c[1], 0.15, 0.09 + Math.random() * 0.06)(); return s; }],
  ]);
}

// Waste management: recycling bin with lid and recycle triangle
function bin() {
  const r = 0.62;
  const tri = [[0, 0.22], [-0.3, -0.3], [0.3, -0.3]];
  const arrow = (a, b) => {
    const mx = a[0] + (b[0] - a[0]) * 0.8, my = a[1] + (b[1] - a[1]) * 0.8;
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    const nx = -dy / L * 0.09, ny = dx / L * 0.09, bx = -dx / L * 0.1, by = -dy / L * 0.1;
    return linePart([[mx + bx + nx, my + by + ny, r + 0.02], [mx, my, r + 0.02], [mx + bx - nx, my + by - ny, r + 0.02]], 0.01);
  };
  return build([
    [42, cylPart(0, -0.35, 0, 0.52, r, 1.55, 2, 0.15)],
    [10, cylPart(0, 0.48, 0, 0.68, 0.68, 0.1, 1, 0.4)],
    [4, boxPart(0, 0.6, 0, 0.45, 0.06, 0.12, 0.6)],
    [12, linePart([[...tri[0], r + 0.02], [...tri[1], r + 0.02], [...tri[2], r + 0.02], [...tri[0], r + 0.02]], 0.012)],
    [3, arrow(tri[0], tri[1])], [3, arrow(tri[1], tri[2])], [3, arrow(tri[2], tri[0])],
    [8, () => { const a = (Math.floor(Math.random() * 10) / 10) * Math.PI * 2; const y = rand(-1.1, 0.4); const rr = 0.52 + (r - 0.52) * ((y + 1.12) / 1.55); return [Math.cos(a) * rr, y, Math.sin(a) * rr]; }],
  ]);
}

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

function miniLeaf(bx, by, ang, size) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  return () => {
    const u = Math.random(), v = rand(-1, 1);
    const w = 0.42 * Math.pow(Math.sin(Math.PI * u), 0.9) * size;
    const lx = v * w, ly = u * size * 1.1;
    return [bx + lx * ca - ly * sa, by + lx * sa + ly * ca, 0.15 * v * v * w];
  };
}

const sprout = () => build([
  [30, cylPart(0, -0.95, 0, 0.38, 0.52, 0.65, 2, 0.3)],
  [8, diskPart(0, -0.66, 0, 0.48, true)],
  [10, linePart([[0, -0.66, 0], [0.04, -0.2, 0], [-0.03, 0.25, 0], [0, 0.55, 0]], 0.02)],
  [24, miniLeaf(0, 0.5, 0.9, 0.85)],
  [22, miniLeaf(0, 0.4, -0.85, 0.75)],
  [6, miniLeaf(0, 0.55, 0.05, 0.4)],
]);

const target = () => build([
  [10, ringPart(0, 0.05, 0, 1.25)], [12, ringPart(0, 0.05, 0, 0.92)], [12, ringPart(0, 0.05, 0, 0.6)],
  [10, ringPart(0, 0.05, 0, 0.3)], [16, diskPart(0, 0.05, 0.02, 0.16)],
  [18, () => { const r = 1.25 * Math.sqrt(Math.random()), a = Math.random() * Math.PI * 2; return [Math.cos(a) * r, 0.05 + Math.sin(a) * r, -0.02]; }],
  [12, linePart([[1.25, 1.2, 0.5], [0.02, 0.07, 0.04]], 0.015)],
  [5, linePart([[1.25, 1.2, 0.5], [1.05, 1.32, 0.45], [1.18, 1.0, 0.45]], 0.015)],
  [5, linePart([[1.15, 1.1, 0.48], [0.95, 1.22, 0.43]], 0.015)],
]);

function eye() {
  const lid = (x) => 0.68 * Math.pow(Math.max(0, 1 - (x / 1.35) ** 2), 0.9);
  return build([
    [22, () => { const x = rand(-1.35, 1.35); return [x, lid(x), 0.05 * (1 - (x / 1.35) ** 2)]; }],
    [22, () => { const x = rand(-1.35, 1.35); return [x, -lid(x), 0.05 * (1 - (x / 1.35) ** 2)]; }],
    [18, ringPart(0, 0, 0.08, 0.5)],
    [10, () => { const r = rand(0.24, 0.5), a = Math.random() * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, 0.08]; }],
    [16, diskPart(0, 0, 0.1, 0.22)],
    [3, diskPart(0.12, 0.13, 0.12, 0.06)],
    [9, () => { const k = Math.floor(Math.random() * 7); const x = -0.9 + k * 0.3; const y0 = lid(x); const t = Math.random(); return [x + t * x * 0.12, y0 + t * 0.22, 0.04]; }],
  ]);
}

function person(cx, scale, z) {
  return [
    [scale * 10, spherePart(cx, 0.55 * scale, z, 0.27 * scale)],
    [scale * 18, () => { const a = rand(0, Math.PI), r = 0.55 * scale; const t = Math.random(); return [cx + Math.cos(a) * r * Math.sqrt(t + 0.2), -0.25 * scale + Math.sin(a) * r * 0.9 - 0.3 * scale * (1 - t), z + rand(-0.12, 0.12) * scale]; }],
  ];
}
const team = () => build([
  ...person(-0.95, 0.85, -0.15), ...person(0.95, 0.85, -0.15), ...person(0, 1.1, 0.15),
  [6, cloudPart(0, -0.95, 0, 1.5, 0.005, 0.5)],
]);

/* ------------------------------------------------------------------ */
/* Clients (sectors)                                                   */
/* ------------------------------------------------------------------ */

const cross = () => build([
  [50, boxPart(0, 0, 0, 0.72, 2.3, 0.42, 0.35)],
  [50, boxPart(0, 0.05, 0, 2.3, 0.72, 0.42, 0.35)],
]);

const cap = () => build([
  [40, () => { const u = rand(-1, 1), v = rand(-1, 1); const x = (u - v) * 0.85, z = (u + v) * 0.5; return [x, 0.35 + jit(0.01), z]; }],
  [12, () => { const t = Math.random(), e = Math.floor(Math.random() * 4); const c = [[0, -1], [1, 0], [0, 1], [-1, 0], [0, -1]]; const a = c[e], b = c[e + 1]; const u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t; return [(u - v) * 0.85, 0.35, (u + v) * 0.5]; }],
  [28, cylPart(0, 0.05, 0, 0.55, 0.62, 0.55, 2, 0.25)],
  [6, spherePart(0, 0.38, 0, 0.07)],
  [10, linePart([[0, 0.38, 0], [0.85, 0.32, 0.5], [0.85, -0.25, 0.5]], 0.014)],
  [4, cloudPart(0.85, -0.38, 0.5, 0.05, 0.12, 0.05)],
]);

const bag = () => build([
  [60, boxPart(0, -0.35, 0, 1.3, 1.45, 0.55, 0.3)],
  [12, arcPart(-0.28, 0.38, 0.2, 0.26, 0, Math.PI)],
  [12, arcPart(0.28, 0.38, 0.2, 0.26, 0, Math.PI)],
  [8, linePart([[-0.65, 0.2, 0.28], [0.65, 0.2, 0.28]], 0.01)],
  [8, arcPart(0, -0.25, 0.28, 0.22, Math.PI * 0.15, Math.PI * 0.85)],
]);

const factory = () => build([
  [36, boxPart(0, -0.75, 0, 2.3, 0.95, 0.9, 0.3)],
  [18, linePart([[-1.15, -0.28, 0.45], [-0.8, 0.12, 0.45], [-0.8, -0.28, 0.45], [-0.42, 0.12, 0.45], [-0.42, -0.28, 0.45], [-0.05, 0.12, 0.45], [-0.05, -0.28, 0.45]], 0.014)],
  [12, cylPart(0.45, 0.25, 0, 0.14, 0.12, 1.1, 0, 0.25)],
  [10, cylPart(0.85, 0.05, 0, 0.13, 0.11, 0.7, 0, 0.25)],
  [8, () => { const k = Math.random(); return spherePart(0.45 + k * 0.5, 0.95 + k * 0.45, 0, 0.12 + k * 0.12)(); }],
  [6, () => { const k = Math.random(); return spherePart(0.85 + k * 0.35, 0.55 + k * 0.4, 0, 0.1 + k * 0.1)(); }],
  [10, () => { const col = Math.floor(Math.random() * 6), x = -0.95 + col * 0.38; return [x + rand(-0.1, 0.1), -0.8 + rand(-0.12, 0.12), 0.46]; }],
]);

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

const pin = () => build([
  [40, spherePart(0, 0.45, 0, 0.68, 0.68, 0.55)],
  [26, () => { const t = Math.random(), a = Math.random() * Math.PI * 2; const r = 0.6 * (1 - t) ** 1.2; return [Math.cos(a) * r, 0.2 - t * 1.4, Math.sin(a) * r * 0.8]; }],
  [10, ringPart(0, 0.45, 0.56, 0.24)],
  [8, ringPart(0, -1.25, 0, 0.4, true, 0.01)],
  [8, ringPart(0, -1.25, 0, 0.75, true, 0.01)],
  [8, ringPart(0, -1.25, 0, 1.1, true, 0.01)],
]);

function envelope() {
  const W = 1.1, H = 0.72;
  return build([
    [36, boxPart(0, 0, 0, W * 2, H * 2, 0.12, 0.35)],
    [20, linePart([[-W, H, 0.07], [0, -0.1, 0.07], [W, H, 0.07]], 0.012)],
    [12, linePart([[-W, -H, 0.07], [-0.3, 0.1, 0.07]], 0.012)],
    [12, linePart([[W, -H, 0.07], [0.3, 0.1, 0.07]], 0.012)],
    [20, () => [rand(-W, W), rand(-H, H), 0.065]],
  ]);
}

function chat() {
  const se = (x, y) => Math.pow(Math.abs(x) / 1.3, 4) + Math.pow(Math.abs(y) / 0.85, 4);
  return build([
    [30, () => { const a = Math.random() * Math.PI * 2; const c = Math.cos(a), s = Math.sin(a); const k = Math.pow(Math.pow(Math.abs(c) / 1.3, 4) + Math.pow(Math.abs(s) / 0.85, 4), -0.25); return [c * k, 0.2 + s * k, (Math.random() < 0.5 ? -1 : 1) * 0.08]; }],
    [34, () => { let x, y; do { x = rand(-1.3, 1.3); y = rand(-0.85, 0.85); } while (se(x, y) > 1); return [x, 0.2 + y, jit(0.02)]; }],
    [8, linePart([[-0.75, -0.55, 0], [-0.95, -1.2, 0], [-0.25, -0.62, 0]], 0.014)],
    [9, diskPart(-0.5, 0.2, 0.1, 0.13)], [9, diskPart(0, 0.2, 0.1, 0.13)], [9, diskPart(0.5, 0.2, 0.1, 0.13)],
  ]);
}

/* ------------------------------------------------------------------ */

const GENERATORS = { globe, tower, leaf, shield, spray, bucket, bug, tree, carpet, bin, sprout, target, eye, team, cross, cap, bag, factory, pin, envelope, chat };
const cache = new Map();

// Shuffle point order so any prefix (phones draw only the first half) is an even sample of the shape.
function shuffle(arr) {
  for (let i = COUNT - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    for (let k = 0; k < 3; k++) { const t = arr[i * 3 + k]; arr[i * 3 + k] = arr[j * 3 + k]; arr[j * 3 + k] = t; }
  }
  return arr;
}

export function getShape(name) {
  const key = GENERATORS[name] ? name : 'globe';
  if (!cache.has(key)) cache.set(key, shuffle(GENERATORS[key]()));
  return cache.get(key);
}

export function cloudShape() {
  if (!cache.has('__cloud')) {
    const out = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const r = 3 + Math.random() * 3, th = Math.random() * Math.PI * 2, ph = Math.acos(rand(-1, 1));
      out.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.6, r * Math.cos(ph) * 0.5], i * 3);
    }
    cache.set('__cloud', out);
  }
  return cache.get('__cloud');
}
