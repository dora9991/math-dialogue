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

// 問2
{
  const got = (function () {
    const A = [5, 12], B = [0, 0], D = [14, 0], d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), per = d(A, B) + d(B, D) + d(D, A);
    const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const solve = f => { let lo = 0, hi = 1; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return lo; };
    const P = lerp(B, D, solve(t => d(A, B) + d(B, lerp(B, D, t)) - per / 2)), E = lerp(D, A, solve(t => d(B, D) + d(D, lerp(D, A, t)) - per / 2));
    const u = [P[0] - A[0], P[1] - A[1]], v = [E[0] - B[0], E[1] - B[1]], s = ((B[0] - A[0]) * v[1] - (B[1] - A[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]), N = lerp(A, P, s);
    const area = Math.abs((B[0] - A[0]) * (N[1] - A[1]) - (B[1] - A[1]) * (N[0] - A[0])) / 2;
    return Math.round(area * 1e9) / 1e9; })();
  ok(2, got, 32);
}
// 問9
{
  const got = (function () {
    const F = ([x, y, z]) => [x * x - y * z - 2, y * y - z * x - 3, z * z - x * y - 7];
    let seed = 3; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647; const vals = [];
    for (let it = 0; it < 300; it++) { let v = [0, 1, 2].map(() => 8 * rnd() - 4);
      for (let s = 0; s < 60; s++) { const [x, y, z] = v, r = F(v), J = [[2 * x, -z, -y], [-z, 2 * y, -x], [-y, -x, 2 * z]], M = J.map((row, i) => [...row, -r[i]]);
        for (let c = 0; c < 3; c++) { let p = c; for (let i = c + 1; i < 3; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]];
          for (let i = 0; i < 3; i++) if (i !== c) { const f = M[i][c] / M[c][c]; for (let j = c; j < 4; j++) M[i][j] -= f * M[c][j]; } }
        v = v.map((t, i) => t + M[i][3] / M[i][i]); if (!v.every(Number.isFinite)) break; }
      if (v.every(Number.isFinite) && F(v).every(t => Math.abs(t) < 1e-9)) vals.push(v.reduce((a, t) => a + t * t, 0)); }
    return vals.length && vals.every(t => Math.abs(t - 103 / 12) < 1e-7) ? 103 / 12 : NaN; })();
  ok(9, got, 103 / 12);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr30.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問2': '$32$',
    '問9': '$\\frac{103}{12}$',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(all ? 'ALL OK' : 'SOMETHING FAILED');
