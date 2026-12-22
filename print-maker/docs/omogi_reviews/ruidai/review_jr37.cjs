// Independent check of jr37 (after review).  node docs/omogi_reviews/ruidai/review_jr37.cjs
const path = require('path'); let items;
global.GK = { reg: o => { items = o.blocks[0].items; } };
require(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr37.js'));
let bad = 0;
function ok(k, tex, got, want) {
  const pass = items[k - 1].a.startsWith('$' + tex + '$') && (typeof got === 'number' ? Math.abs(got - want) < 1e-6 * Math.max(1, Math.abs(want)) : got === want);
  if (!pass) bad++; console.log(`問${k}: ${got} / ${items[k - 1].a} ${pass ? 'OK' : 'NG'}`);
}
const tri = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2;
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
{ // 1: solve radii for every assignment of the 5 lengths to 5 of the 6 edges
  const S = new Set(), L = [5, 7, 8, 11, 13];
  (function perm(a, rest) {
    if (rest.length) { rest.forEach((v, i) => perm([...a, v], rest.filter((_, j) => j !== i))); return; }
    const [ab, ac, bc, ad, bd] = a; // cd missing
    const r = [(ab + ac - bc) / 2, (ab + bc - ac) / 2, (ac + bc - ab) / 2]; r.push(ad - r[0]);
    if (Math.min(...r) <= 0 || r[1] + r[3] !== bd || new Set(r).size < 4) return;
    const k = r.map(x => 1 / x), s1 = k.reduce((x, y) => x + y), s2 = k.reduce((x, y) => x + y * y, 0);
    if (s1 * s1 <= 2 * s2) return; // four mutually tangent balls exist (non-flat)
    S.add(r.reduce((x, y) => x + y));
  })([], L);
  ok(1, '18', [...S].join(), '18');
}
{ // 2: hexagon side 1, scan X on PE
  const V = [...Array(6)].map((_, i) => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)]), P = [(V[0][0] + V[1][0]) / 2, (V[0][1] + V[1][1]) / 2];
  const X = u => [P[0] + u * (V[4][0] - P[0]), P[1] + u * (V[4][1] - P[1])];
  const g = u => 13 * tri(X(u), V[1], V[2]) - 11 * tri(X(u), V[2], V[3]); let lo = 0, hi = 1;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(m) > 0) hi = m; else lo = m; }
  ok(2, '60', 1.5 * Math.sqrt(3) * 11 / tri(X(lo), V[1], V[2]), 60);
}
{ // 3: state DP on 8 lamp states
  let f = Array(8).fill(0n); f[0] = 1n;
  for (let i = 0; i < 100; i++) { const g = Array(8).fill(0n); for (let s = 0; s < 8; s++) for (const b of [1, 2, 4, 7]) if (s ^ b) g[s ^ b] += f[s]; f = g; }
  ok(3, '12^{50}', f.reduce((a, b) => a + b), 12n ** 50n);
}
{ // 4: all bracketings by interval DP
  const n = 9, E = {}; const get = (i, j) => E[i + ',' + j];
  for (let l = 0; l < n; l++) for (let i = 0; i + l < n; i++) {
    const S = new Set(); if (!l) S.add(3 ** i);
    for (let k = i; k < i + l; k++) for (const a of get(i, k)) for (const b of get(k + 1, i + l)) S.add((k + 1) % 2 ? a - b : a + b);
    E[i + ',' + (i + l)] = S;
  }
  ok(4, '70', get(0, n - 1).size, 70);
}
{ let s = 0; for (let n = 1; n <= 5000; n++) { let c = 0; for (let d = 1; d <= n; d++) if (n % d === 0) c += (d % 2 === 0) - (d % 3 === 0); if (c === 5) s += n; } ok(5, '7428', s, 7428); }
{ let s = 0, p = 0; for (let n = 1; n <= 50; n++) { const q = Math.floor(Math.sqrt(7) * n); s += (q - p) * (q * q + p * p); p = q; } ok(6, '766824', s / 2, 766824); }
{ // 7: rotate the line through D
  const A = [5, 12], D = [5, -12], res = [];
  const at = th => { const u = [Math.cos(th), Math.sin(th)], t1 = -2 * (D[0] * u[0] + D[1] * u[1]), t2 = -2 * ((D[0] - 14) * u[0] + D[1] * u[1]); return [t1, t2, u]; };
  const g = th => { const [a, b] = at(th); return 5 * a + 9 * b; }; const N = 100000;
  for (let i = 0; i < N; i++) { let lo = Math.PI * i / N, hi = Math.PI * (i + 1) / N; if (g(lo) * g(hi) > 0) continue; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } const [a, b, u] = at(lo); res.push(tri(A, [D[0] + a * u[0], D[1] + a * u[1]], [D[0] + b * u[0], D[1] + b * u[1]])); }
  ok(7, '\\frac{1512}{5}', res.length === 1 ? res[0] : NaN, 302.4);
}
{ // 8: LP vertices: all d but one at +-1
  let best = -1e9;
  for (let f = 0; f < 12; f++) for (let m = 0; m < 4096; m++) { if (m >> f & 1) continue; let s = 0, p = 0; for (let j = 0; j < 12; j++) if (j !== f) { const d = m >> j & 1 ? 1 : -1; s += (12 - j) * d; p += Math.max(0, 5 - j) * d; } const x = -s / (12 - f); if (Math.abs(x) <= 1) best = Math.max(best, p + Math.max(0, 5 - f) * x); }
  ok(8, '\\frac{35}{3}', best, 35 / 3);
}
{ // 9
  let min = 1e9;
  for (let x = 1; x < 20; x++) for (let y = x + 1; y < 20; y++) for (let z = y + 1; z < 20; z++) {
    let can = false; for (let s = 1; s <= 20 && !can; s++) for (let t = 1; t <= 20 && !can; t++) can = [x, y, z].every(v => [0, 1, 2, 3].some(k => v === k * t || v === s + k * t));
    if (!can) min = Math.min(min, x + y + z);
  } ok(9, '16', min, 16);
}
{ const S = n => { let s = 0; while (n) { s += n % 10; n = Math.floor(n / 10); } return s; }; let c = 0; for (let X = 0; X < 100; X++) for (let Y = 0; Y < 1000; Y++) if (S(10101 * X + 1001 * Y) === S(10101 * X) + S(1001 * Y) - 9) c++; ok(10, '12474', c, 12474); }
{ // 11: coordinates A=(0,0), C=(9,0), D above; B = D + k * (direction making the given angle)
  const A = [0, 0], C = [9, 0], dx = (18 - 72 + 81) / 18, D = [dx, Math.sqrt(18 - dx * dx)], P = [1, 0];
  const arg = p => Math.atan2(p[1] - D[1], p[0] - D[0]), th = arg(C) - (arg(P) - arg(A)), u = [Math.cos(th), Math.sin(th)];
  const O = -D[1] / u[1], g = k => { const B = [D[0] + k * u[0], D[1] + k * u[1]], an = p => Math.acos(((p[0] - B[0]) * -u[0] + (p[1] - B[1]) * -u[1]) / dist(p, B)); return [an(A) - an(C), B]; };
  const r = []; let h = 0.0007; for (let k = O + 0.01; k < 200; k += h) { if (g(k)[0] * g(k + h)[0] <= 0) { let lo = k, hi = k + h; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (g(lo)[0] * g(m)[0] <= 0) hi = m; else lo = m; } const B = g(lo)[1]; r.push(tri(A, B, C) + tri(A, D, C)); } }
  ok(11, '\\frac{135\\sqrt{7}}{8}', r.length === 1 ? r[0] : NaN, 135 * Math.sqrt(7) / 8);
}
{ // 12: the stated example is valid (weights = |f diff| are positive, Dijkstra via f); bound proved by hand (see review)
  const X = t => Math.min(t, 100 - t), hi = (j, t) => { const x = X(t); return x === 50 || (j === 50 && x) || (x === 49 && j % 2 === 0) || (j >= 1 && j <= 49 && x <= 47 && x % 2 === 1); };
  const f = (j, t) => j + X(t) + (hi(j, t) ? 20 : 0); let sum = 0, good = f(0, 0) === 0 && f(50, 50) === 120;
  for (let j = 0; j <= 50; j++) for (let t = 0; t < 100; t++) {
    const v = f(j, t), nb = [f(j, (t + 1) % 100), f(j, (t + 99) % 100)]; if (j) nb.push(f(j - 1, t)); if (j < 50) nb.push(f(j + 1, t));
    if (nb.includes(v)) good = false; if (!(j === 0 && t === 0) && !nb.some(w => w < v)) good = false; if (!(j === 50 && t === 50) && !nb.some(w => w > v)) good = false;
    nb.forEach(w => { if (w > v) sum += w - v; });
  }
  ok(12, '105336', good ? sum : NaN, 5000 * 21 + 2 * 99 + 2 * 70 - 2);
}
console.log(bad ? 'NG ' + bad : 'ALL OK');
