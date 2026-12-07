import * as THREE from 'three';
import { isDark, reduceMotion as reduce, wideQuery as wide } from './env.js';

// Behind the diagram, a pictogram made of particles for each step.
// When the step changes, the particles sweep from left to right to form the next one.
const HUES = { light: ['#0891B2', '#7C3AED', '#DB2777', '#D97706', '#059669'], dark: ['#22D3EE', '#A78BFA', '#F472B6', '#FBBF24', '#34D399'] };
const N = 1400, D = 160;

// Samplers: each returns a function that gives one random point [x, y, z] of a part of a pictogram.
const rnd = (s = 1) => (Math.random() - 0.5) * s;
const along = (pts, th = 0.07, dz = 0.25) => { // on a polyline (closed when its last point repeats the first)
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = lens.reduce((a, b) => a + b);
  return () => {
    let r = Math.random() * tot, i = 0;
    while (r > lens[i] && i < lens.length - 1) r -= lens[i++];
    const t = r / lens[i], a = pts[i], b = pts[i + 1];
    return [a[0] + (b[0] - a[0]) * t + rnd(th), a[1] + (b[1] - a[1]) * t + rnd(th), rnd(dz)];
  };
};
const ring = (R, cx = 0, cy = 0, th = 0.07, dz = 0.25) => () => { const a = Math.random() * 6.2832, r = R + rnd(th); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, rnd(dz)]; };
const disc = (R, cx = 0, cy = 0, dz = 0.25) => () => { const a = Math.random() * 6.2832, r = R * Math.sqrt(Math.random()); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, rnd(dz)]; };
const faces = (f, z) => () => { const p = f(); p[2] = Math.random() < 0.5 ? -z : z; return p; }; // front and back face, so it reads as a solid
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
const arc = (cx, cy, r, a0, a1) => Array.from({ length: 7 }, (_, i) => { const a = a0 + (a1 - a0) * i / 6; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const gear = (cx, cy, rin, rout, n) => {
  const s = 2 * Math.PI / n, p = [];
  for (let k = 0; k < n; k++) for (const [f, r] of [[-0.25, rin], [-0.15, rout], [0.15, rout], [0.25, rin]]) p.push([cx + r * Math.cos(k * s + f * s), cy + r * Math.sin(k * s + f * s)]);
  return [...p, p[0]];
};
const build = parts => { // parts: [share, sampler, moving group, extra delay in seconds]
  const pos = new Float32Array(N * 3), tag = new Uint8Array(N), extra = new Float32Array(N), sum = parts.reduce((a, p) => a + p[0], 0);
  let i = 0;
  parts.forEach(([w, f, t = 0, dl = 0], k) => {
    const end = k === parts.length - 1 ? N : Math.min(N, i + Math.round(N * w / sum));
    for (; i < end; i++) { pos.set(f(), i * 3); tag[i] = t; extra[i] = dl; }
  });
  return { pos, tag, extra };
};
const tilt = (shape, az, ax) => { // turn a flat shape in its plane, then lean it back like a sheet on a desk
  const p = shape.pos, cz = Math.cos(az), sz = Math.sin(az), cx = Math.cos(ax), sx = Math.sin(ax);
  for (let i = 0; i < p.length; i += 3) { const x = p[i] * cz - p[i + 1] * sz, y = p[i] * sz + p[i + 1] * cz, z = p[i + 2]; p[i] = x; p[i + 1] = y * cx - z * sx; p[i + 2] = y * sx + z * cx; }
  return shape;
};

const tip = [0.15, 0.12], back = [2.7, 2.05], len = Math.hypot(back[0] - tip[0], back[1] - tip[1]);
const ad = [(back[0] - tip[0]) / len, (back[1] - tip[1]) / len], an = [-ad[1], ad[0]];
const A = (a, b) => [back[0] + ad[0] * a + an[0] * b, back[1] + ad[1] * a + an[1] * b]; // a point along / across the arrow, from its back
const lid = s => Array.from({ length: 13 }, (_, i) => { const t = -2.5 + i * 5 / 12; return [t, s * 1.35 * (1 - (t / 2.5) ** 2)]; });
const lashes = () => {
  const t = [-1.6, -0.8, 0, 0.8, 1.6][Math.floor(Math.random() * 5)], y = 1.35 * (1 - (t / 2.5) ** 2), l = Math.hypot(t * 0.3, 1), k = 0.12 + Math.random() * 0.4;
  return [t + t * 0.3 / l * k, y + k / l, rnd(0.2)];
};
const bubble = [[-0.7, -1.2], ...arc(2.05, -0.75, 0.45, -Math.PI / 2, 0), ...arc(2.05, 1.25, 0.45, 0, Math.PI / 2),
  ...arc(-2.05, 1.25, 0.45, Math.PI / 2, Math.PI), ...arc(-2.05, -0.75, 0.45, Math.PI, 1.5 * Math.PI), [-1.5, -1.2], [-2.05, -2.2], [-0.7, -1.2]];
const GEARS = [[-0.95, 0.25, 0.45], [1.11, -0.78, -0.45 * 10 / 7]]; // centre and spin of each gear; the small one turns faster, the other way

const SHAPES = [
  build([ // Objectif : une cible, et la flèche qui vient se planter au centre
    [40, ring(2)], [27, ring(1.35)], [14, ring(0.7)], [6, disc(0.25)],
    [11, along([tip, back], 0.05, 0.08), 0, 0.5],
    [6, along([A(0.1, 0.34), A(-0.35, 0), A(0.1, -0.34)], 0.05, 0.08), 0, 0.5],
    [5, along([A(-0.25, 0.34), A(-0.7, 0), A(-0.25, -0.34)], 0.05, 0.08), 0, 0.5]
  ]),
  tilt(build([ // Plan : une liste d'étapes qui se cochent une à une, sur une feuille inclinée
    [20, along(rect(-2.6, -2, 2.6, 1.8), 0.05)], [6, along(rect(-0.6, 1.62, 0.6, 2.15), 0.05)],
    ...[1, 0, -1].flatMap((y, r) => [
      [8, along(rect(-2.05, y - 0.25, -1.55, y + 0.25), 0.04)],
      [9, along([[-1.1, y], [[2.1, 1.5, 1.8][r], y]], 0.06)],
      [8, along([[-1.95, y + 0.02], [-1.8, y - 0.15], [-1.45, y + 0.38]], 0.04), 0, 0.6 + r * 0.5]
    ])
  ]), -0.2, -0.5),
  build([ // Action : deux engrenages qui tournent ensemble
    [62, faces(along(gear(-0.95, 0.25, 1.25, 1.62, 10), 0.05, 0), 0.22), 1], [10, ring(0.45, -0.95, 0.25), 1],
    [22, faces(along(gear(1.11, -0.78, 0.66, 0.92, 7), 0.05, 0), 0.22), 2], [6, ring(0.28, 1.11, -0.78), 2]
  ]),
  build([ // Observation : un œil qui regarde autour de lui
    [22, along(lid(1))], [22, along(lid(-1))], [12, lashes],
    [24, ring(0.85, 0, 0, 0.08), 1], [20, disc(0.42, 0, 0, 0.5), 1]
  ]),
  build([ // Réponse : une bulle de réponse, avec une coche
    [58, along(bubble)], [42, along([[-1, 0.3], [-0.25, -0.4], [1.25, 1.05]], 0.1), 0, 0.3]
  ])
];

// Draws into `canvas` while `story` is on screen; getStep() gives the active step (-1 means all of them).
// Returns a function that stops everything and frees the GPU memory.
export function startParticles(canvas, story, getStep) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); // throws without WebGL
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100), group = new THREE.Group();
  camera.position.z = 9;
  scene.add(group);

  const dot = document.createElement('canvas'); dot.width = dot.height = 64; // soft round sprite for every particle
  const g2 = dot.getContext('2d'), grad = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, '#fff'); grad.addColorStop(0.45, '#fff'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g2.fillStyle = grad; g2.fillRect(0, 0, 64, 64);
  const sprite = new THREE.CanvasTexture(dot);
  const mat = new THREE.PointsMaterial({ size: 0.09, map: sprite, vertexColors: true, transparent: true, depthWrite: false });
  const dmat = mat.clone(); dmat.size = 0.06;

  const pos = SHAPES[0].pos.slice(), from = pos.slice(), delay = new Float32Array(N), col = new Float32Array(N * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  group.add(new THREE.Points(geo, mat));

  const dpos = new Float32Array(D * 3), dcol = new Float32Array(D * 3), dspeed = new Float32Array(D); // dust drifting left to right
  for (let i = 0; i < D; i++) { dpos.set([rnd(9), rnd(5.6), rnd(3) - 0.5], i * 3); dspeed[i] = 0.15 + Math.random() * 0.3; }
  const dgeo = new THREE.BufferGeometry();
  dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  dgeo.setAttribute('color', new THREE.BufferAttribute(dcol, 3));
  scene.add(new THREE.Points(dgeo, dmat));

  let to = SHAPES[0], shown = 0, t0 = -1e9, last = 0, raf = 0, running = false, visible = false, dark = null, cw = 0, ch = 0;
  const paint = () => { // additive glow at night, plain colour on the light page
    dark = isDark();
    const c = new THREE.Color(), hues = HUES[dark ? 'dark' : 'light'];
    for (const [arr, n] of [[col, N], [dcol, D]]) for (let i = 0; i < n; i++) { c.set(hues[i % 5]); arr.set([c.r, c.g, c.b], i * 3); }
    geo.attributes.color.needsUpdate = true; dgeo.attributes.color.needsUpdate = true;
    for (const m of [mat, dmat]) { m.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending; m.opacity = dark ? 0.9 : 0.75; m.needsUpdate = true; }
  };
  const morph = (step, now) => {
    from.set(pos); to = SHAPES[step]; shown = step; t0 = reduce ? -1e9 : now;
    for (let i = 0; i < N; i++) delay[i] = 0.1 + 0.9 * (to.pos[i * 3] + 3) / 6 + to.extra[i]; // each particle leaves when the sweep reaches its new place
  };
  const frame = now => {
    if (!visible || !wide.matches) { running = false; return; }
    raf = requestAnimationFrame(frame);
    const dt = Math.min(64, now - (last || now)) / 1000, sec = now / 1000; last = now;
    const step = Math.max(0, getStep());
    if (step !== shown) morph(step, now);
    if (isDark() !== dark) paint();
    if (canvas.clientWidth !== cw || canvas.clientHeight !== ch) {
      cw = canvas.clientWidth; ch = canvas.clientHeight;
      renderer.setSize(cw, ch, false); camera.aspect = cw / Math.max(ch, 1); camera.updateProjectionMatrix();
    }
    const T = (now - t0) / 1000, P = to.pos;
    for (let i = 0; i < N; i++) {
      let tx = P[i * 3], ty = P[i * 3 + 1];
      const g = to.tag[i];
      if (g && !reduce && shown === 2) { // the gears turn
        const [cx, cy, sp] = GEARS[g - 1], c = Math.cos(sec * sp), s = Math.sin(sec * sp), dx = tx - cx, dy = ty - cy;
        tx = cx + dx * c - dy * s; ty = cy + dx * s + dy * c;
      }
      if (g && !reduce && shown === 3) { tx += Math.sin(sec * 0.9) * 0.45; ty += Math.sin(sec * 0.6) * 0.12; } // the eye looks around
      const k = Math.min(1, Math.max(0, (T - delay[i]) / 0.9)), e = k * k * (3 - 2 * k);
      pos[i * 3] = from[i * 3] + (tx - from[i * 3]) * e;
      pos[i * 3 + 1] = from[i * 3 + 1] + (ty - from[i * 3 + 1]) * e;
      pos[i * 3 + 2] = from[i * 3 + 2] + (P[i * 3 + 2] - from[i * 3 + 2]) * e + Math.sin(Math.PI * e) * 0.8; // rise toward the viewer mid-flight
    }
    geo.attributes.position.needsUpdate = true;
    if (!reduce) {
      group.rotation.y = Math.sin(now / 4000) * 0.3; group.rotation.x = Math.sin(now / 5500) * 0.1;
      for (let i = 0; i < D; i++) if ((dpos[i * 3] += dspeed[i] * dt) > 4.5) dpos[i * 3] = -4.5;
      dgeo.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, camera);
  };
  const kick = () => { if (visible && wide.matches && !running) { running = true; last = 0; raf = requestAnimationFrame(frame); } };
  const observer = new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); });
  observer.observe(story);
  wide.addEventListener('change', kick);

  return () => {
    observer.disconnect();
    wide.removeEventListener('change', kick);
    cancelAnimationFrame(raf);
    visible = false;
    geo.dispose(); dgeo.dispose(); sprite.dispose(); mat.dispose(); dmat.dispose(); renderer.dispose();
  };
}
