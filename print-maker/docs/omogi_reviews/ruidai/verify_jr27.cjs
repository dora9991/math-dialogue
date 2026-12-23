// independent brute-force / numeric checks for x_omogi_jr27.js
let allOk = true;
function report(k, got, want, tol) {
  const ok = tol ? Math.abs(got - want) < tol : got === want;
  if (!ok) allOk = false;
  console.log('問' + k + ': ' + got + ' / ' + want + (ok ? ' OK' : ' NG'));
}
const sub = (p, q) => p.map((v, i) => v - q[i]);
const norm = p => Math.hypot(...p);
const dist = (p, q) => norm(sub(p, q));
const dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0);
const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];

// 1: smallest circle containing the three circles (centers = side midpoints, radius 2)
{
  const h = 2 * Math.sqrt(3), M = [[1, h / 2], [3, h / 2], [2, 0]];
  let c = [0, 0], step = 2;
  const f = p => Math.max(...M.map(m => dist(p, m))) + 2;
  while (step > 1e-10) {
    let moved = false;
    for (let t = 0; t < 72; t++) { const q = [c[0] + step * Math.cos(t * Math.PI / 36), c[1] + step * Math.sin(t * Math.PI / 36)]; if (f(q) < f(c) - 1e-13) { c = q; moved = true; break; } }
    if (!moved) step /= 2;
  }
  report(1, f(c), 2 + 2 * Math.sqrt(3) / 3, 1e-7);
}
// 2: smallest n with 6 square divisors and 4 cube divisors
{
  let found = 0;
  for (let n = 1; !found; n++) {
    let s = 0, c = 0;
    for (let d = 1; d * d <= n; d++) if (n % (d * d) === 0) s++;
    for (let d = 1; d * d * d <= n; d++) if (n % (d * d * d) === 0) c++;
    if (s === 6 && c === 4) found = n;
  }
  report(2, found, 432);
}
// 3: all real (a,b) with f(f(2))=f(f(3))=0 and f(2)!=f(3) (Newton from many starts)
{
  const F = (a, b) => { const f = x => x * x + a * x + b; return [f(f(2)), f(f(3)), f(2) - f(3)]; };
  const sols = new Set();
  for (let a0 = -30; a0 <= 30; a0 += 1.5) for (let b0 = -60; b0 <= 60; b0 += 3) {
    let a = a0, b = b0;
    for (let it = 0; it < 60; it++) {
      const [u, v] = F(a, b), h = 1e-6, p = F(a + h, b), q = F(a, b + h);
      const j11 = (p[0] - u) / h, j12 = (q[0] - u) / h, j21 = (p[1] - v) / h, j22 = (q[1] - v) / h;
      const det = j11 * j22 - j12 * j21;
      if (!det) break;
      a -= (u * j22 - v * j12) / det; b -= (v * j11 - u * j21) / det;
    }
    const [u, v, d] = F(a, b);
    if (Math.abs(u) < 1e-8 && Math.abs(v) < 1e-8 && Math.abs(d) > 1e-3) sols.add(a.toFixed(5) + ',' + b.toFixed(5));
  }
  if (sols.size !== 1) allOk = false;
  report(3, [...sols].join(' '), '-0.50000,-5.00000');
}
// 4: tangent to the incircle parallel to the tangent of the circumcircle at A
{
  const a = 9, b = 10, c = 11, B = [0, 0], C = [a, 0];
  const x = (c * c + a * a - b * b) / (2 * a), A = [x, Math.sqrt(c * c - x * x)];
  const P = a + b + c, I = [0, 1].map(i => (a * A[i] + b * B[i] + c * C[i]) / P);
  const d2 = v => v[0] ** 2 + v[1] ** 2;
  const D = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
  const O = [(d2(A) * (B[1] - C[1]) + d2(B) * (C[1] - A[1]) + d2(C) * (A[1] - B[1])) / D, (d2(A) * (C[0] - B[0]) + d2(B) * (A[0] - C[0]) + d2(C) * (B[0] - A[0])) / D];
  const n = sub(A, O).map(v => v / dist(A, O)); // normal of the tangent at A
  const r = I[1], sols = [];
  for (const s of [1, -1]) {
    const k = dot(n, I) + s * r;
    const tb = (k - dot(n, A)) / dot(n, sub(B, A)), tc = (k - dot(n, A)) / dot(n, sub(C, A));
    if (tb > 0 && tb < 1 && tc > 0 && tc < 1) sols.push([tb, tc]);
  }
  const [tb, tc] = sols[0];
  const S = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / 2;
  if (sols.length !== 1) allOk = false;
  report(4, S * (1 - tb * tc), 126 * Math.sqrt(2) / 5, 1e-9);
}
// 5: sum of 4-digit codes with a 7 and no equal neighbours
{
  let s = 0;
  for (let n = 0; n < 10000; n++) { const t = String(n).padStart(4, '0'); if (t.includes('7') && !/(\d)\1/.test(t)) s += n; }
  report(5, s, 14830739);
}
// 6: x^3-7x+5, values of α²β+β²γ+γ²α over all orderings
{
  const f = x => x ** 3 - 7 * x + 5, rs = [];
  for (let x = -5; x < 5; x += 0.01) if (f(x) * f(x + 0.01) < 0) { let lo = x, hi = x + 0.01; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } rs.push(lo); }
  const vals = new Set();
  for (const i of [0, 1, 2]) for (const j of [0, 1, 2]) for (const k of [0, 1, 2]) if (i !== j && j !== k && i !== k) { const [a, b, c] = [rs[i], rs[j], rs[k]]; vals.add((a * a * b + b * b * c + c * c * a).toFixed(7)); }
  const v = [...vals].map(Number);
  if (v.length !== 2) allOk = false;
  report(6, v[0] * v[1], -118, 1e-4);
}
// 7: count 1<=a<=1000 with 1000 | a^21 - a
{
  let c = 0;
  for (let a = 1n; a <= 1000n; a++) if ((a ** 21n - a) % 1000n === 0n) c++;
  report(7, c, 105);
}
// 8: four mutually tangent spheres with a right trihedral angle; hull of the six contact points
{
  let lo = 1, hi = 10;
  for (let i = 0; i < 80; i++) { const p = (lo + hi) / 2; if (2 * (1 + p) ** 2 > 4 * p * p) lo = p; else hi = p; }
  const p = lo, R = [1, p, p, p], C = [[0, 0, 0], [1 + p, 0, 0], [0, 1 + p, 0], [0, 0, 1 + p]], T = [];
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    if (Math.abs(dist(C[i], C[j]) - R[i] - R[j]) > 1e-9) allOk = false;
    T.push(C[i].map((v, k) => v + (C[j][k] - v) * R[i] / (R[i] + R[j])));
  }
  const G = [0, 1, 2].map(k => T.reduce((s, q) => s + q[k], 0) / 6);
  let vol = 0, faces = 0;
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = j + 1; k < 6; k++) {
    const n = cross(sub(T[j], T[i]), sub(T[k], T[i]));
    const s = T.map(q => dot(n, sub(q, T[i])));
    if (s.every(v => v < 1e-9) || s.every(v => v > -1e-9)) {
      if (s.filter(v => Math.abs(v) < 1e-9).length !== 3) allOk = false;
      faces++; vol += Math.abs(dot(n, sub(G, T[i]))) / 6;
    }
  }
  if (faces !== 8) allOk = false;
  report(8, vol, (17 + 13 * Math.sqrt(2)) / 12, 1e-9);
}
// 9: monotone paths (0,0)-(6,6), area between the path, the x-axis and x=6 divisible by 3 (shoelace)
{
  let count = 0;
  for (let m = 0; m < 4096; m++) {
    const P = [[0, 0]];
    for (let i = 0; i < 12; i++) { const [x, y] = P[P.length - 1]; P.push(m >> i & 1 ? [x, y + 1] : [x + 1, y]); }
    const [ex, ey] = P[P.length - 1];
    if (ex !== 6 || ey !== 6) continue;
    P.push([6, 0]);
    const area = Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0)) / 2;
    if (area % 3 === 0) count++;
  }
  report(9, count, 312);
}
// 10: stack layers of 4 unit balls in a cylinder of radius 1+√2 up to height 30
{
  const rho = Math.sqrt(2), balls = [];
  const layer = (k, z) => [0, 1, 2, 3].map(i => { const t = i * Math.PI / 2 + (k % 2) * Math.PI / 4; return [rho * Math.cos(t), rho * Math.sin(t), z]; });
  let z = 1, n = 0;
  while (z + 1 <= 30) {
    const L = layer(n, z);
    for (const a of L) { for (const b of balls) if (dist(a, b) < 2 - 1e-9) allOk = false; }
    balls.push(...L); n++;
    // lowest height of the next layer: rises until no overlap with the current one
    let lo = z, hi = z + 2;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; const Q = layer(n, m); if (Q.some(a => L.some(b => dist(a, b) < 2))) lo = m; else hi = m; }
    z = hi;
  }
  report(10, balls.length, 68);
}
// 11: icosahedron, toggle a vertex and its five neighbours
{
  const g = (1 + Math.sqrt(5)) / 2, P = [];
  for (const a of [-1, 1]) for (const b of [-g, g]) P.push([0, a, b], [a, b, 0], [b, 0, a]);
  const mask = P.map((p, i) => P.reduce((m, q, j) => i === j || Math.abs(dist(p, q) - 2) < 1e-9 ? m | 1 << j : m, 0));
  if (!mask.every(m => m.toString(2).split('1').length === 7)) allOk = false;
  const seen = new Set([0]), queue = [0];
  for (let h = 0; h < queue.length; h++) for (const m of mask) { const y = queue[h] ^ m; if (!seen.has(y)) { seen.add(y); queue.push(y); } }
  report(11, seen.size, 64);
}
// 12: longest row of 10 colours (distance<=2 differ, each colour pair at most once within distance 2)
{
  const n = 10, used = new Uint8Array(n * n), s = []; let max = 0;
  (function dfs(mx) {
    if (s.length > max) max = s.length;
    const L = s.length, a = L >= 1 ? s[L - 1] : -1, b = L >= 2 ? s[L - 2] : -1;
    for (let c = 0; c <= Math.min(mx + 1, n - 1); c++) {
      if (c === a || c === b || (a >= 0 && used[a * n + c]) || (b >= 0 && used[b * n + c])) continue;
      for (const x of [a, b]) if (x >= 0) used[x * n + c] = used[c * n + x] = 1;
      s.push(c); dfs(Math.max(mx, c)); s.pop();
      for (const x of [a, b]) if (x >= 0) used[x * n + c] = used[c * n + x] = 0;
    }
  })(-1);
  // the example used in the explanation
  const ex = 'ABCDEAFGBEHICFJHDGIJA', pairs = new Set(); let valid = ex.length === 21;
  for (let i = 0; i < ex.length; i++) for (const d of [1, 2]) if (i + d < ex.length) {
    const key = [ex[i], ex[i + d]].sort().join('');
    if (ex[i] === ex[i + d] || pairs.has(key)) valid = false;
    pairs.add(key);
  }
  if (!valid) allOk = false;
  report(12, max, 21);
}
console.log(allOk ? 'ALL OK' : 'SOME NG');
