// Brute-force / numeric check of jr37.  node docs/omogi_reviews/ruidai/close_jr37.cjs
const path = require('path'); let items;
global.GK = { reg: o => { items = o.blocks[0].items; } };
require(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr37.js'));
let bad = 0;
function ok(k, tex, got, want) {
  const pass = items[k - 1].a.startsWith('$' + tex + '$') && Math.abs(got - want) < 1e-6 * Math.max(1, Math.abs(want));
  if (!pass) bad++; console.log(`問${k}: ${got} / ${items[k - 1].a} ${pass ? 'OK' : 'NG'}`);
}
{ // 1: Lagrange interpolation
  let s = 0; for (let i = 1; i <= 4; i++) { let t = 2 ** i; for (let j = 1; j <= 4; j++) if (j !== i) t *= (10 - j) / (i - j); s += t; } ok(1, '260', s, 260); }
{ // 2: radius r with I=(r,r): the tangents from C and D must be one line, touching points at distances sqrt(400-r^2), sqrt(225-r^2)
  const g = r => { const p = Math.sqrt(400 - r * r), q = Math.sqrt(225 - r * r); return Math.hypot(2 * r, p - q) - (p + q); };
  let lo = 0.001, hi = 14.999; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(m) > 0) hi = m; else lo = m; }
  const r = lo; ok(2, '588', (2 * r + Math.sqrt(400 - r * r) + Math.sqrt(225 - r * r)) * r, 588); }
{ const V = [...Array(8)].map((_, i) => [i & 1, i >> 1 & 1, i >> 2 & 1]); let c = 0; const sub = (p, q) => p.map((x, i) => x - q[i]);
  for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) for (let d = b + 1; d < 8; d++) for (let e = d + 1; e < 8; e++) { const [u, v, w] = [b, d, e].map(i => sub(V[i], V[a])); if (Math.abs(u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0])) === 1) c++; } ok(3, '56', c, 56); }
{ const w = [false]; let c = 0; for (let n = 1; n <= 100; n++) { w[n] = [1, 3, 4].some(t => t <= n && !w[n - t]); if (!w[n]) c++; } ok(4, '29', c, 29); }
{ // 5: brute force over primes below 3000
  const P = []; for (let p = 2; p < 3000; p++) if (P.every(q => p % q)) P.push(p);
  const out = []; for (const p of P) for (const q of P) if (p < q) { const v = p * p + 13 * p * q + q * q, r = Math.round(Math.sqrt(v)); if (r * r === v) out.push([p, q]); }
  ok(5, '(3,17),\\ (5,7)', JSON.stringify(out) === '[[3,17],[5,7]]' ? 1 : 0, 1); }
{ let p = 1; for (const k of [1, 2, 4]) { const x = 2 * Math.cos(2 * Math.PI * k / 9); if (Math.abs(x ** 3 - 3 * x + 1) > 1e-9) p = NaN; p *= x ** 4 + x * x + 1; } ok(6, '171', p, 171); }
{ // 7: minimise the total distance (unique 120-degree point), then measure XA and the angles
  const A = [0, 0], B = [5, 0], C = [4, 4 * Math.sqrt(3)], d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); let X = [3, 2];
  for (let i = 0; i < 5000; i++) { const w = [A, B, C].map(p => 1 / d(X, p)), s = w[0] + w[1] + w[2]; X = [0, 1].map(k => (A[k] * w[0] + B[k] * w[1] + C[k] * w[2]) / s); }
  const cs = (p, q) => ((p[0] - X[0]) * (q[0] - X[0]) + (p[1] - X[1]) * (q[1] - X[1])) / d(p, X) / d(q, X); const good = Math.abs(d(B, C) - 7) < 1e-9 && Math.abs(d(A, C) - 8) < 1e-9 && [[A, B], [B, C], [C, A]].every(([p, q]) => Math.abs(cs(p, q) + 0.5) < 1e-9);
  ok(7, '\\frac{40}{\\sqrt{129}}', good ? d(A, X) : NaN, 40 / Math.sqrt(129)); }
{ let b = -1e9; for (let i = -600; i <= 600; i++) for (let j = -600; j <= 600; j++) { const x = i / 10, y = j / 10, z = 22 - x - y; b = Math.max(b, 3 * x * y + 4 * y * z + 5 * z * x); } ok(8, '660', b, 660); }
{ const cube = new Set([...Array(20)].map((_, i) => i ** 3)); let m = 1e9; for (let a = 1; a < 800; a++) for (let b = a + 1; a + b < 800; b++) if (cube.has(a + b)) for (let c = b + 1; a + b + c <= 800; c++) if (cube.has(a + c) && cube.has(b + c)) m = Math.min(m, a + b + c); ok(9, '792', m, 792); }
{ const rows = [...Array(32).keys()].filter(r => { let c = 0; for (let i = 0; i < 5; i++) c += r >> i & 1; return c % 2 === 0; }); let n = 0;
  for (const a of rows) for (const b of rows) for (const c of rows) for (const d of rows) { const e = a ^ b ^ c ^ d, R = [a, b, c, d, e]; let p = 0, q = 0; for (let i = 0; i < 5; i++) { p ^= R[i] >> i & 1; q ^= R[i] >> (4 - i) & 1; } if (!p && !q) n++; } ok(10, '16384', n, 16384); }
{ // 11: solve the circumradius, add the six triangles
  let lo = 2.6, hi = 100; const g = R => 6 * Math.asin(1.5 / R) + 6 * Math.asin(2.5 / R) - 2 * Math.PI; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; }
  ok(11, '\\frac{47\\sqrt{3}}{2}', 3 * 1.5 * Math.sqrt(lo * lo - 2.25) + 3 * 2.5 * Math.sqrt(lo * lo - 6.25), 47 * Math.sqrt(3) / 2); }
{ // 12: formula checked on all 2^15 results of 6 teams for every win count of team 0; construction for 21 teams counted directly
  const c2 = w => w * (w - 1) / 2, bound = (n, a) => { const s = n * (n - 1) / 2 - a, q = Math.floor(s / (n - 1)), r = s % (n - 1); return n * (n - 1) * (n - 2) / 6 - c2(a) - r * c2(q + 1) - (n - 1 - r) * c2(q); };
  const cyc = W => { const n = W.length; let c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) if (W[i][j] === W[j][k] && W[j][k] === W[k][i]) c++; return c; };
  const P = [], n = 6, best = Array(n).fill(-1); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) P.push([i, j]);
  for (let m = 0; m < 1 << 15; m++) { const W = Array.from({ length: n }, () => Array(n).fill(0)); P.forEach(([i, j], k) => { if (m >> k & 1) W[i][j] = 1; else W[j][i] = 1; }); const a = W[0].reduce((x, y) => x + y); best[a] = Math.max(best[a], cyc(W)); }
  let good = best.every((b, a) => b <= bound(n, a)); console.log('  6 teams', best.join(), '| bound', best.map((_, a) => bound(n, a)).join());
  const W = Array.from({ length: 21 }, () => Array(21).fill(0)); for (let i = 0; i < 20; i++) { for (let d = 1; d <= 9; d++) W[i][(i + d) % 20] = 1; if (i < 10) W[i][i + 10] = 1; }
  for (let i = 0; i < 20; i++) if (i < 15) W[20][i] = 1; else W[i][20] = 1;
  if (W[20].reduce((x, y) => x + y) !== 15) good = false; ok(12, '370', good && cyc(W) === bound(21, 15) ? cyc(W) : NaN, 370); }
console.log(bad ? 'NG ' + bad : 'ALL OK');
