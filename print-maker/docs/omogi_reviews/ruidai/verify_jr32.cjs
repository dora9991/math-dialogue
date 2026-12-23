// Independent checks for x_omogi_jr32 (answers computed by brute force / numerics).
const results = [];
function check(no, got, want) {
  const ok = Math.abs(got - want) < 1e-7;
  results.push(ok);
  console.log(`問${no}: ${got} / ${want} ${ok ? 'OK' : 'NG'}`);
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// 1
{
  let s = 0;
  for (let n = 10; n <= 99; n++) if ((n * (n - 1)) % 90 === 0) s += n;
  check(1, s, 454);
}
// 2: several chords parallel to AB (centre at origin, P = (-3, 0))
{
  const v = [-4.9, -3, -1, 0.5, 2, 4.5].map(h => {
    const a = Math.sqrt(25 - h * h);
    return (a + 3) ** 2 + h * h + (-a + 3) ** 2 + h * h;
  });
  check(2, v.every(x => Math.abs(x - v[0]) < 1e-9) ? v[0] : NaN, 68);
}
// 3
{
  let c = 0;
  for (let n = 100; n <= 999; n++) {
    const d = String(n).split('').map(Number), t = d[0] + d[1] + d[2];
    if (d.some(x => 2 * x === t)) c++;
  }
  check(3, c, 126);
}
// 4: trace the ray inside the triangle for every primitive direction and count reflections
{
  const V = [[0, 0], [1, 0], [0.5, Math.sqrt(3) / 2]];
  const sides = [[V[0], V[1]], [V[1], V[2]], [V[2], V[0]]];
  const trace = (m, n) => {
    let p = [0, 0], d = [m + n / 2, (n * Math.sqrt(3)) / 2];
    const l = Math.hypot(...d);
    d = [d[0] / l, d[1] / l];
    let len = 0, count = 0, last = -1;
    for (let step = 0; step < 200; step++) {
      let best = Infinity, side = -1;
      sides.forEach(([a, b], i) => {
        if (i === last) return;
        const e = [b[0] - a[0], b[1] - a[1]], den = d[0] * e[1] - d[1] * e[0];
        if (Math.abs(den) < 1e-12) return;
        const t = ((a[0] - p[0]) * e[1] - (a[1] - p[1]) * e[0]) / den;
        const u = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / den;
        if (t > 1e-9 && u > -1e-7 && u < 1 + 1e-7 && t < best) { best = t; side = i; }
      });
      p = [p[0] + best * d[0], p[1] + best * d[1]];
      len += best;
      if (V.some(v => Math.hypot(p[0] - v[0], p[1] - v[1]) < 1e-6)) return { count, len };
      count++;
      const [a, b] = sides[side], e = [b[0] - a[0], b[1] - a[1]];
      const k = 2 * (d[0] * e[0] + d[1] * e[1]) / (e[0] ** 2 + e[1] ** 2);
      d = [k * e[0] - d[0], k * e[1] - d[1]];
      last = side;
    }
    return null;
  };
  let min = Infinity;
  for (let m = 1; m <= 30; m++) for (let n = 1; n <= 30; n++) {
    if (gcd(m, n) !== 1) continue;
    const r = trace(m, n);
    if (r && r.count === 25) min = Math.min(min, r.len);
  }
  check(4, min, Math.sqrt(151));
}
// 5: n^n mod 37 by repeated multiplication
{
  let c = 0;
  for (let n = 1; n <= 1332; n++) {
    let p = 1;
    for (let i = 0; i < n; i++) p = (p * n) % 37;
    if (p === 1) c++;
  }
  check(5, c, 168);
}
// 7: scan t = BD = CE and take the smallest circumradius of ADE
{
  const B = [0, 0], C = [8, 0], x = (49 - 81 + 64) / 16, A = [x, Math.sqrt(49 - x * x)];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  let min = Infinity;
  for (let k = 0; k <= 400000; k++) {
    const t = k / 10000;
    const D = B.map((v, i) => v + ((A[i] - v) * t) / 7);
    const E = C.map((v, i) => v + ((A[i] - v) * t) / 9);
    const S = Math.abs((D[0] - A[0]) * (E[1] - A[1]) - (D[1] - A[1]) * (E[0] - A[0])) / 2;
    if (S < 1e-9) continue;
    min = Math.min(min, (dist(D, E) * dist(A, E) * dist(A, D)) / (4 * S));
  }
  check(7, min, Math.sqrt(105) / 10);
}
// 11: count square roots modulo 5^8
{
  const M = 5 ** 8, sq = new Array(M).fill(0);
  for (let x = 0; x < M; x++) sq[(x * x) % M]++;
  let c = 0;
  for (let y = 0; y < M; y++) c += sq[(((y * y) % M) * y) % M];
  check(11, c, 49 * 5 ** 7);
}
// 12: place the four spheres, find the sphere through the six contact points
{
  const r = [1, 2, 3, 6];
  const P = [[0, 0, 0], [3, 0, 0], [0, 4, 0], [-1, -2, 2 * Math.sqrt(11)]];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const T = [];
  let ok = true;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    if (Math.abs(dist(P[i], P[j]) - r[i] - r[j]) > 1e-9) ok = false;
    T.push(P[i].map((v, k) => v + ((P[j][k] - v) * r[i]) / (r[i] + r[j])));
  }
  // linear equations 2 (T_a - T_0).X = |T_a|^2 - |T_0|^2 for three independent contact points
  const n2 = a => a[0] ** 2 + a[1] ** 2 + a[2] ** 2;
  const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  let X = null;
  for (let a = 1; a < 6 && !X; a++) for (let b = a + 1; b < 6 && !X; b++) for (let c = b + 1; c < 6 && !X; c++) {
    const A = [a, b, c].map(i => T[i].map((v, k) => 2 * (v - T[0][k])));
    const D = det(A);
    if (Math.abs(D) < 1e-6) continue;
    const h = [a, b, c].map(i => n2(T[i]) - n2(T[0]));
    X = [0, 1, 2].map(k => det(A.map((row, i) => row.map((v, j) => (j === k ? h[i] : v)))) / D);
  }
  const R = dist(X, T[0]);
  if (!T.every(t => Math.abs(dist(X, t) - R) < 1e-9)) ok = false;
  check(12, ok ? R : NaN, 6 / Math.sqrt(11));
}
// 問6
{
  const got = (function () {
    let n = 0; for (let a = 1; a < 16; a++) for (let b = 1; a + b < 16; b++) for (let c = 1; a + b + c < 16; c++) {
      const d = 16 - a - b - c; if (a !== b && b !== c && c !== d && d !== a) n++; } return n; })();
  check(6, got, 290);
}
// 問8
{
  const got = (function () {
    let n = 0; for (let m = 1; m <= 200; m++) { let s = 0; for (let x = 1; x <= m; x++) if ((x * x - 1) % m === 0) s++; if (s === 8) n++; } return n; })();
  check(8, got, 27);
}
// 問9
{
  const got = (function () {
    const faces = []; for (const bit of [1, 2, 4]) for (const val of [0, bit]) {
      const f = [0, 1, 2, 3, 4, 5, 6, 7].filter(v => (v & bit) === val), par = v => ((v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1)) & 1;
      faces.push([f.filter(v => par(v) === 0), f.filter(v => par(v) === 1)]); }
    let n = 0; for (let m = 0; m < 64; m++) { const s = new Set(); faces.forEach((F, i) => F[(m >> i) & 1].forEach(v => s.add(v))); if (s.size === 8) n++; } return n; })();
  check(9, got, 22);
}
// 問10
{
  const got = (function () {
    let n = 0; for (let m = 0; m < 19683; m++) { const g = []; let x = m; for (let i = 0; i < 9; i++) { g.push(x % 3); x = Math.floor(x / 3); }
      if (g.every((v, i) => (i % 3 === 2 || Math.abs(v - g[i + 1]) <= 1) && (i >= 6 || Math.abs(v - g[i + 3]) <= 1))) n++; } return n; })();
  check(10, got, 2021);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr32.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問6': '$290$ 組',
    '問8': '$27$ 個',
    '問9': '$22$ 通り',
    '問10': '$2021$ 通り',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(results.length === 12 && results.every(Boolean) ? 'ALL OK' : 'FAILED');
