'use strict';
let bad = 0;
function check(k, got, want) {
  const ok = Math.abs(got - want) < 1e-6;
  if (!ok) bad++;
  console.log(`問${k}: ${got} / ${want} ${ok ? 'OK' : 'NG'}`);
}
const sub = (p, q) => p.map((v, i) => v - q[i]);
function meet(p, d, q, e) { // line p+t d and q+u e (2D)
  const det = d[0] * -e[1] - d[1] * -e[0];
  const t = ((q[0] - p[0]) * -e[1] - (q[1] - p[1]) * -e[0]) / det;
  return [p[0] + t * d[0], p[1] + t * d[1]];
}
const area = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

{
  for (const [h, sx] of [[5, 0.3], [7, -2], [2, 4]]) {
    let k = 1;
    const build = () => {
      const B = [0, 0], C = [3 * k, 0], A = [sx, h], D = [sx + 2 * k, h];
      const P = meet(A, sub(C, A), B, sub(D, B));
      return { A, B, C, D, P };
    };
    for (let i = 0; i < 5; i++) { const g = build(); k *= 20 / area([g.A, g.P, g.D]); } // height fixed, so area ∝ k
    const { A, B, C, D, P } = build();
    const Q = meet(P, [1, 0], A, sub(B, A)), R = meet(P, [1, 0], D, sub(C, D));
    check(1, area([Q, B, C, R]), 81);
  }
}

{
  let c = 0;
  for (let a = 1; a <= 20; a++) for (let b = a + 1; b <= 20; b++) if ((a * b) % 6 === 0) c++;
  check(2, c, 75);
}

{ // positive integer roots p <= q
  const ks = new Set();
  for (let p = 1; p <= 2000; p++) for (let q = p; q <= 2000; q++) if (p * q === 2 * (p + q - 3) + 10) ks.add(p + q - 3);
  check(3, [...ks].reduce((s, k) => s + k, 0), 17);
}

{
  let c = 0;
  for (let n = 100; n <= 999; n++) { const m = Number([...String(n)].reverse().join('')); if ((n - m) % 7 === 0) c++; }
  check(4, c, 140);
}

{ // the two incircles touch AD at the same point
  const B = [0, 0], C = [8, 0];
  const x = (49 + 64 - 81) / 16, A = [x, Math.sqrt(49 - x * x)];
  const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const incentre = (P, Q, R) => { const a = len(Q, R), b = len(R, P), c = len(P, Q); return [0, 1].map(i => (a * P[i] + b * Q[i] + c * R[i]) / (a + b + c)); };
  const foot = (I, D) => ((I[0] - D[0]) * (A[0] - D[0]) + (I[1] - D[1]) * (A[1] - D[1])) / len(A, D);
  const f = d => foot(incentre(A, B, [d, 0]), [d, 0]) - foot(incentre(A, [d, 0], C), [d, 0]);
  const roots = [];
  for (let i = 1; i < 799; i++) {
    let lo = i / 100, hi = (i + 1) / 100;
    if (f(lo) * f(hi) > 0) continue;
    for (let j = 0; j < 80; j++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
    if (!roots.some(r => Math.abs(r - lo) < 1e-6)) roots.push(lo);
  }
  if (roots.length !== 1) { bad++; console.log('問5 D not unique', roots.length); }
  check(5, len(A, [roots[0], 0]), Math.sqrt(46));
}

{
  let sum = 0;
  for (let n = 1; n <= 3000; n++) {
    const v = (1n << BigInt(n)) + 65n;
    let r = 1n << BigInt(Math.ceil((n + 8) / 2)), t = (r + v / r) / 2n;
    while (t < r) { r = t; t = (r + v / r) / 2n; }
    if (r * r === v) sum += n;
  }
  check(6, sum, 14);
}

{
  const V = [];
  for (let i = 0; i < 12; i++) V.push([Math.cos(Math.PI * i / 6), Math.sin(Math.PI * i / 6)]);
  let count = 0;
  for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let c = b + 1; c < 12; c++) for (let d = c + 1; d < 12; d++) {
    const S = [V[a], V[b], V[c], V[d]];
    let sym = false;
    for (let m = 0; m < 360 && !sym; m++) {
      const t = 2 * Math.PI * m / 360;
      sym = S.every(p => {
        const r = [Math.cos(t) * p[0] + Math.sin(t) * p[1], Math.sin(t) * p[0] - Math.cos(t) * p[1]];
        return S.some(q => Math.hypot(q[0] - r[0], q[1] - r[1]) < 1e-9);
      });
    }
    if (sym) count++;
  }
  check(7, count, 159);
}

check(8, Number(BigInt('2026'.repeat(2026)) % 792n), 730);

{
  const O = [0, 0, 4], A = [-3, -3, 0], B = [3, -3, 0], C = [3, 3, 0], D = [-3, 3, 0];
  const cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const planeDist = (X, P, Q, R) => { const n = cr(sub(Q, P), sub(R, P)); return Math.abs(dot(n, sub(X, P))) / Math.hypot(...n); };
  let lo = 0, hi = 4;
  for (let i = 0; i < 100; i++) { const r = (lo + hi) / 2; if (planeDist([0, 0, r], O, A, B) > r) lo = r; else hi = r; }
  const r = lo;
  for (const F of [[O, B, C], [O, C, D], [O, D, A]]) if (Math.abs(planeDist([0, 0, r], ...F) - r) > 1e-9) { bad++; console.log('問9 not tangent'); }
  // plane ABI: z = k (y + 3). Integrate the part above it (side of O) slice by slice.
  const k = r / 3;
  const slice = z => { const s = 3 * (1 - z / 4); return 2 * s * Math.max(0, Math.min(s, z / k - 3) + s); };
  const zs = (6 * k) / (1 + 3 * k / 4); // kink: the plane reaches the face y = +s
  const simpson = (a, b, n) => { let s = 0; const h = (b - a) / n; for (let i = 0; i <= n; i++) s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * slice(a + i * h); return s * h / 3; };
  check(9, simpson(0, zs, 2000) + simpson(zs, 4, 2000), 1920 / 121);
}

{ // every real 3-cycle of x -> (x^2 - k) / 3 found numerically, for several k
  let cycles = 0;
  for (const k of [16, 18, 25, 40]) {
    const g = x => (x * x - k) / 3, f = x => g(g(g(x))) - x;
    for (let i = -20000; i < 20000; i++) {
      let lo = i / 1000, hi = (i + 1) / 1000;
      if (f(lo) * f(hi) > 0) continue;
      for (let j = 0; j < 80; j++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
      const a = lo, b = g(a), c = g(b);
      if (Math.abs(a - b) < 1e-4) continue; // a = b = c
      cycles++;
      const v = (a + b) * (b + c) * (c + a);
      if (Math.abs(v - 27) > 1e-4) { bad++; console.log('問10 NG', k, v); }
    }
  }
  if (!cycles) { bad++; console.log('問10 no solution'); }
  const [a, b, c] = [2, 4, 8].map(m => 6 * Math.cos(m * Math.PI / 7));
  check(10, (a + b) * (b + c) * (c + a), 27);
  if (Math.abs((a * a - 3 * b) - (b * b - 3 * c)) > 1e-9 || Math.abs((b * b - 3 * c) - (c * c - 3 * a)) > 1e-9) { bad++; console.log('問10 example NG'); }
}

{
  let count = 0;
  for (let m = 0; m < 4096; m++) {
    const st = [0, 1, 2].map(i => (m >> (4 * i)) & 15);
    const pop = x => [0, 1, 2, 3].filter(i => x >> i & 1).length;
    if (pop(st[0] & st[1]) <= 1 && pop(st[0] & st[2]) <= 1 && pop(st[1] & st[2]) <= 1) count++;
  }
  check(11, count, 1952);
}

{
  let c = 1n, count = 0;
  for (let n = 1n; n <= 1000n; n++) {
    c = c * (2n * n) * (2n * n - 1n) / (n * n);
    if (c % 3n !== 0n) count++;
  }
  check(12, count, 105);
}

console.log(bad ? `${bad} NG` : 'ALL OK');
process.exit(bad ? 1 : 0);
