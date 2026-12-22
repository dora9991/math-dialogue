'use strict';
let bad = 0;
function check(k, got, want) {
  const ok = Math.abs(got - want) < 1e-7;
  if (!ok) bad++;
  console.log(`問${k}: ${got} / ${want} ${ok ? 'OK' : 'NG'}`);
}
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const unit = v => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };
function meet(p, d, q, e) { // line p+t d and q+u e
  const det = d[0] * -e[1] - d[1] * -e[0];
  const t = ((q[0] - p[0]) * -e[1] - (q[1] - p[1]) * -e[0]) / det;
  return [p[0] + t * d[0], p[1] + t * d[1]];
}
const angle = (a, b, c) => { // angle ABC in degrees
  const u = unit(sub(a, b)), v = unit(sub(c, b));
  return Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) * 180 / Math.PI;
};

{ let c = 0; for (let n = 1; n <= 10000; n++) if (Math.floor(3000 / n) === 13) c++; check(1, c, 16); }

{ let c = 0; for (let n = 10000; n <= 99999; n++) if (/^[1-7]{5}$/.test(String(n)) && n % 28 === 0) c++; check(2, c, 539); }

{ // triangle AB=4, BC=5 with angle B = 2 angle C (unique)
  const B = [0, 0], C = [5, 0];
  const A = t => [4 * Math.cos(t), 4 * Math.sin(t)];
  const f = t => angle(A(t), B, C) - 2 * angle(A(t), C, B);
  const roots = [];
  for (let i = 1; i < 999; i++) {
    let lo = Math.PI * i / 1000, hi = Math.PI * (i + 1) / 1000;
    if (f(lo) * f(hi) > 0) continue;
    for (let j = 0; j < 80; j++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
    roots.push(lo);
  }
  if (roots.length !== 1) { bad++; console.log('問3 not unique', roots.length); }
  const P = A(roots[0]);
  check(3, Math.abs(P[0] * C[1] - P[1] * C[0]) / 2, 15 * Math.sqrt(7) / 4);
}

{ let c = 0; for (let n = 1; n <= 500; n++) if (gcd(n * n + 11, n + 7) > 1) c++; check(4, c, 367); }

{
  let c = 0;
  for (let m = 0; m < 6 ** 5; m++) {
    let x = m, odd = 0, prod = 1;
    for (let i = 0; i < 5; i++) { const d = x % 6 + 1; x = Math.floor(x / 6); if (d % 2) odd++; prod *= d; }
    if (odd > 5 - odd && prod % 3 === 0) c++;
  }
  check(5, c, 3376);
}

{ // 8 distinct people, 0-3 boys
  let c = 0;
  const rec = (line, used) => {
    if (line.length === 8) {
      if (line.every((p, i) => p >= 4 || line[i - 1] >= 4 || line[i + 1] >= 4)) c++;
      return;
    }
    for (let p = 0; p < 8; p++) if (!(used >> p & 1)) rec([...line, p], used | 1 << p);
  };
  rec([], 0);
  check(6, c, 14976);
}

{ // convex hull of centroids over a grid of positions (region is an affine image of a cube)
  const A = [0, 0], B = [9, 0];
  const x = (81 + 289 - 100) / 18, C = [x, Math.sqrt(289 - x * x)];
  const on = (p, q, t) => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
  const pts = [];
  for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) for (let k = 0; k <= 20; k++) {
    const P = on(B, C, i / 20), Q = on(C, A, j / 20), R = on(A, B, k / 20);
    pts.push([(P[0] + Q[0] + R[0]) / 3, (P[1] + Q[1] + R[1]) / 3]);
  }
  pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => { const h = []; for (const p of list) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 1e-9) h.pop(); h.push(p); } h.pop(); return h; };
  const H = [...half(pts), ...half([...pts].reverse())];
  const area = Math.abs(H.reduce((s, p, i) => { const q = H[(i + 1) % H.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  check(7, area, 24);
}

{
  let c = 0;
  for (let m = 0; m < 5 ** 6; m++) {
    let x = m; const to = [];
    for (let i = 0; i < 6; i++) { let d = x % 5; x = Math.floor(x / 5); if (d >= i) d++; to.push(d); }
    if (to.some((t, i) => to[t] === i)) c++;
  }
  check(8, c, 8265);
}

{ let c = 0; for (let k = 1; k <= 1000; k++) if ((7 * k) % 1001 + (4 * k) % 1001 > 1001) c++; check(9, c, 492); }

{
  let c = 0;
  for (let m = 0; m < 4096; m++) {
    let ok = true;
    for (let x = 1; 2 * x <= 12; x++) if (m >> (x - 1) & 1 && m >> (2 * x - 1) & 1) ok = false;
    if (ok) c++;
  }
  check(10, c, 960);
}

{
  let c = 0;
  for (let n = 1; n <= 1000; n++) { let k = 1; while ((k + 1) * (k + 1) <= n) k++; if ((n + 4) % k === 0) c++; }
  check(11, c, 64);
}

{ // circles through B, C tangent to the incircle of 13-14-15
  const B = [0, 0], C = [14, 0], A = [5, 12];
  const a = dist(B, C), b = dist(C, A), c = dist(A, B);
  const I = [0, 1].map(i => (a * A[i] + b * B[i] + c * C[i]) / (a + b + c));
  const r = I[1];
  const found = [];
  for (const g of [y => dist([7, y], I) - (Math.hypot(7, y) - r), y => dist([7, y], I) - (Math.hypot(7, y) + r)]) {
    for (let y = -2000; y < 2000; y += 0.5) {
      let lo = y, hi = y + 0.5;
      if (g(lo) * g(hi) > 0) continue;
      for (let j = 0; j < 80; j++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; }
      found.push(lo);
    }
  }
  if (found.length !== 1) { bad++; console.log('問12 circle not unique', found.length); }
  const O = [7, found[0]], u = unit(sub(I, O));
  const T = [I[0] + r * u[0], I[1] + r * u[1]];
  if (Math.abs(dist(O, T) - dist(O, B)) > 1e-7) { bad++; console.log('問12 T not on circle'); }
  check(12, dist(T, B) / dist(T, C), 3 / 4);
}

console.log(bad ? `${bad} NG` : 'ALL OK');
process.exit(bad ? 1 : 0);
