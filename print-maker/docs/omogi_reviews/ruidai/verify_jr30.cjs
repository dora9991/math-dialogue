// Independent checks for omogi_jr30 (brute force / numeric).
'use strict';
let all = true;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function ok(k, got, want, note) {
  const good = Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want));
  all = all && good;
  console.log(`問${k}: ${got} / ${want} ${good ? 'OK' : 'NG'}${note ? '  ' + note : ''}`);
}
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b) => a.map((v, i) => v + b[i]);
const mul = (a, t) => a.map(v => v * t);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const len = a => Math.sqrt(dot(a, a));

{ const set = new Set(); for (let n = 1; n <= 100000; n++) set.add(gcd(4 * n + 7, 7 * n + 1)); ok(1, [...set].reduce((a, b) => a + b, 0), 78); }

{ // clip the triangle by the half turn of itself about the incentre
  const A = [2, Math.sqrt(45)], B = [0, 0], C = [8, 0];
  ok(2, len(sub(A, B)), 7, 'AB'); ok(2, len(sub(A, C)), 9, 'CA');
  const I = mul(add(add(mul(A, 8), mul(B, 9)), mul(C, 7)), 1 / 24);
  const T = [A, B, C].map(p => sub(mul(I, 2), p)); // same orientation as ABC
  const cr = (p, q, x) => (q[0] - p[0]) * (x[1] - p[1]) - (q[1] - p[1]) * (x[0] - p[0]);
  let poly = [A, B, C];
  for (let i = 0; i < 3; i++) {
    const p = T[i], q = T[(i + 1) % 3], out = [];
    poly.forEach((u, j) => { const v = poly[(j + 1) % poly.length], a = cr(p, q, u), b = cr(p, q, v);
      if (a >= 0) out.push(u);
      if (a * b < 0) out.push(add(u, mul(sub(v, u), a / (a - b)))); });
    poly = out;
  }
  const area = Math.abs(poly.reduce((s, u, i) => { const v = poly[(i + 1) % poly.length]; return s + u[0] * v[1] - u[1] * v[0]; }, 0)) / 2;
  ok(2, area, 47 * Math.sqrt(5) / 6, `vertices=${poly.length}`); }

{ let total = 0, n = 0;
  const rec = (x, y, area) => { if (x === 5 && y === 4) { total += area; n++; return; } if (x < 5) rec(x + 1, y, area + y); if (y < 4) rec(x, y + 1, area); };
  rec(0, 0, 0); ok(3, total, 1260, `paths=${n}`); }

{ const isq = m => { let r = Math.floor(Math.sqrt(m)); while (r * r > m) r--; while ((r + 1) * (r + 1) <= m) r++; return r; };
  let c = 0; for (let n = 1; n < 10000; n++) if (isq(n) === isq(n + 100)) c++; ok(4, c, 2500); }

{ let best = null, ties = 0;
  for (let b = 1; b <= 100; b++) for (let a = 1; a <= 2 * b + 100; a++) {
    if (11 * a === 7 * b) continue;
    const num = Math.abs(11 * a - 7 * b), den = 11 * b;
    if (!best || num * best.den < best.num * den) { best = { a, b, num, den }; ties = 0; }
    else if (num * best.den === best.num * den && a * best.b !== best.a * b) ties++;
  }
  ok(5, best.a / best.b, 61 / 96, `best=${best.a}/${best.b} ties=${ties}`); if (ties) all = false; }

{ // tangential quadrilateral: solve the radius from the angle sum, then place the vertices
  const t = [2, 3, 4, 5];
  let lo = 0.1, hi = 100;
  for (let i = 0; i < 200; i++) { const r = (lo + hi) / 2; const s = t.reduce((q, x) => q + Math.atan(x / r), 0); if (s > Math.PI) lo = r; else hi = r; }
  const r = lo; let th = 0; const V = [];
  for (let i = 0; i < 4; i++) { // vertex i at direction th + half angle
    const h = Math.atan(t[i] / r); th += h; V.push([r / Math.cos(h) * Math.cos(th), r / Math.cos(h) * Math.sin(th)]); th += h; }
  const sides = V.map((v, i) => len(sub(v, V[(i + 1) % 4])));
  ok(6, len(sub(V[2], V[0])), 9, `sides=${sides.map(x => x.toFixed(6)).join(',')}`); }

{ // expected number of throws: exact sum over all strictly increasing continuations
  const E = last => { let e = 1; for (let v = last + 1; v <= 6; v++) e += E(v) / 6; return e; };
  let e = 1; for (let v = 1; v <= 6; v++) e += E(v) / 6;
  ok(7, e, 117649 / 46656); }

{ let c = 0;
  for (let m = 1; m <= 200; m++) for (let n = 1; n <= 200; n++) {
    let k = 0; for (let x = 1; x < m; x++) { const y = Math.floor((n * (m - x) - 1) / m); if (y > 0) k += y; if (k > 28) break; }
    if (k === 28) c++; }
  ok(8, c, 11); }

{ // power iteration on the symmetric matrix of the quadratic form (shifted)
  const A = [[0, .5, 0, 0], [.5, 0, 1, 0], [0, 1, 0, 1.5], [0, 0, 1.5, 0]];
  let v = [1, 1, 1, 1];
  for (let i = 0; i < 5000; i++) { v = v.map((x, r) => dot(A[r], v) + 3 * x); v = mul(v, 1 / len(v)); }
  const val = dot(v, A.map(r => dot(r, v)));
  ok(9, v[3] / v[0], Math.sqrt(5) + 2 * Math.sqrt(2), `max=${val}`);
  let worst = 0; for (let i = 0; i < 200000; i++) { let u = [0, 1, 2, 3].map(() => Math.random() - 0.5); u = mul(u, 1 / len(u)); worst = Math.max(worst, u[0] * u[1] + 2 * u[1] * u[2] + 3 * u[2] * u[3]); }
  if (worst > val + 1e-9) all = false; }

{ const run = occ => { const free = []; for (let i = 0; i < 8; i++) if (!(occ >> i & 1) && !(occ << 1 >> i & 1) && !(occ >> (i + 1) & 1)) free.push(i);
    if (!free.length) { let c = 0; for (let i = 0; i < 8; i++) c += occ >> i & 1; return c === 4 ? 1 : 0; }
    return free.reduce((s, i) => s + run(occ | (1 << i)), 0) / free.length; };
  ok(10, run(0), 34 / 45); }

{ const A = [0, 0, 0], B = [3, 0, 0], C = [0, 4, 0], D = [-1, -2, 2 * Math.sqrt(11)];
  const P = [A, B, C, D];
  const edges = [len(sub(A, B)), len(sub(B, C)), len(sub(C, A)), len(sub(D, A)), len(sub(D, B)), len(sub(D, C))];
  // Newton iteration: centre O and radius r with equal distance r to all six edge lines
  const pairs = [[0, 1], [1, 2], [2, 0], [3, 0], [3, 1], [3, 2]];
  const dist = (O, [i, j]) => { const e = sub(P[j], P[i]), w = sub(O, P[i]), t = dot(w, e) / dot(e, e); return { d: len(sub(w, mul(e, t))), t }; };
  let z = [0.5, 0.5, 0.5, 1];
  for (let it = 0; it < 200; it++) {
    const F = q => pairs.map(p => dist(q.slice(0, 3), p).d - q[3]);
    const f = F(z); const J = f.map(() => []);
    for (let k = 0; k < 4; k++) { const q = z.slice(); q[k] += 1e-7; const g = F(q); g.forEach((v, i) => J[i][k] = (v - f[i]) / 1e-7); }
    const N = [0, 1, 2, 3].map(a => [0, 1, 2, 3].map(b => J.reduce((s, row) => s + row[a] * row[b], 0)).concat(-J.reduce((s, row, i) => s + row[a] * f[i], 0)));
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) if (r !== c) { const m = N[r][c] / N[c][c]; N[r] = N[r].map((v, i) => v - m * N[c][i]); }
    z = z.map((v, i) => v + N[i][4] / N[i][i]);
  }
  const res = pairs.map(p => dist(z.slice(0, 3), p));
  const good = res.every(x => Math.abs(x.d - z[3]) < 1e-9 && x.t > 0 && x.t < 1);
  if (!good) all = false;
  ok(11, Math.round(4 * Math.PI * z[3] * z[3] * 1e8) / 1e8, Math.round(144 * Math.PI / 11 * 1e8) / 1e8, `edges=${edges.map(x => x.toFixed(4)).join(',')} touching=${good}`); }

{ let c = 0; for (let x = 1; x <= 100; x++) for (let y = 1; y <= 100; y++) for (let z = 1; z <= 100; z++) if (x * x + y * y + z * z === 2 * (x * y + y * z + z * x)) c++; ok(12, c, 315); }

console.log(all ? 'ALL OK' : 'SOMETHING FAILED');
