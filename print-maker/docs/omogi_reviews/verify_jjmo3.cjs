'use strict';
// verify_jjmo3: independent brute-force / numeric checks
let allOk = true;
function rep(k, computed, expected, tol) {
  const ok = tol ? Math.abs(computed - expected) < tol : computed === expected;
  if (!ok) allOk = false;
  console.log(`問${k}: ${computed} / ${expected} ${ok ? 'OK' : 'NG'}`);
}

// 問1: long division digits of 5/13, sum of first 100 digits
{
  let r = 5, s = 0;
  for (let i = 0; i < 100; i++) { r *= 10; s += Math.floor(r / 13); r %= 13; }
  rep(1, s, 453);
}
// 問2: n in 1..5000 with 2520 n a perfect square
{
  let c = 0;
  for (let n = 1; n <= 5000; n++) { const v = 2520 * n, q = Math.round(Math.sqrt(v)); if (q * q === v) c++; }
  rep(2, c, 8);
}
// 問3: 5 dice, sum == product
{
  let c = 0;
  for (let m = 0; m < 7776; m++) {
    let x = m, s = 0, p = 1;
    for (let i = 0; i < 5; i++) { const d = x % 6 + 1; x = Math.floor(x / 6); s += d; p *= d; }
    if (s === p) c++;
  }
  rep(3, c, 40);
}
// 問4: coordinates on unit circle, arcs 2:3:4:6 (unit 24 deg)
{
  const ang = [0, 48, 120, 216].map((d) => d * Math.PI / 180);
  const [A, B, C, D] = ang.map((t) => [Math.cos(t), Math.sin(t)]);
  // intersect AC and BD
  const d1 = [C[0] - A[0], C[1] - A[1]], d2 = [D[0] - B[0], D[1] - B[1]];
  const det = d1[0] * (-d2[1]) - d1[1] * (-d2[0]);
  const rx = B[0] - A[0], ry = B[1] - A[1];
  const t = (rx * (-d2[1]) - ry * (-d2[0])) / det;
  const P = [A[0] + t * d1[0], A[1] + t * d1[1]];
  const u = [A[0] - P[0], A[1] - P[1]], v = [B[0] - P[0], B[1] - P[1]];
  const cos = (u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v);
  rep(4, Math.acos(cos) * 180 / Math.PI, 72, 1e-9);
}
// 問5: rings on grid, ring k = max(|x|,|y|); center black, ring1 white, alternating; last ring has 88 stones
{
  let white = 0, black = 0, maxk = 0;
  const cnt = {};
  for (let x = -20; x <= 20; x++) for (let y = -20; y <= 20; y++) { const k = Math.max(Math.abs(x), Math.abs(y)); cnt[k] = (cnt[k] || 0) + 1; }
  for (let k = 0; k <= 20; k++) {
    if (k > 0 && cnt[k] === 88) maxk = k;
  }
  for (let k = 0; k <= maxk; k++) { if (k % 2 === 1) white += cnt[k]; else black += cnt[k]; }
  rep(5, white - black, 47);
}
// 問6: trapezoid with coordinates, EF length
{
  const A = [1, 3], D = [5, 3], B = [0, 0], C = [9, 0]; // AD=4, BC=9
  // P = AC ∩ BD
  const d1 = [C[0] - A[0], C[1] - A[1]], d2 = [D[0] - B[0], D[1] - B[1]];
  const det = d1[0] * (-d2[1]) + d1[1] * d2[0];
  const rx = B[0] - A[0], ry = B[1] - A[1];
  const t = (rx * (-d2[1]) + ry * d2[0]) / det;
  const P = [A[0] + t * d1[0], A[1] + t * d1[1]];
  const y = P[1];
  const xAB = A[0] + (B[0] - A[0]) * ((y - A[1]) / (B[1] - A[1]));
  const xDC = D[0] + (C[0] - D[0]) * ((y - D[1]) / (C[1] - D[1]));
  rep(6, xDC - xAB, 72 / 13, 1e-9);
}
// 問7: regular 14-gon, acute triangles
{
  const n = 14, pts = [];
  for (let i = 0; i < n; i++) pts.push([Math.cos(2 * Math.PI * i / n), Math.sin(2 * Math.PI * i / n)]);
  let c = 0;
  const dot = (p, q, r) => (q[0] - p[0]) * (r[0] - p[0]) + (q[1] - p[1]) * (r[1] - p[1]);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    const a = pts[i], b = pts[j], d = pts[k];
    if (dot(a, b, d) > 1e-9 && dot(b, a, d) > 1e-9 && dot(d, a, b) > 1e-9) c++;
  }
  rep(7, c, 70);
}
// 問8: N with 3-digit base 5 abc and base 8 cba
{
  const sols = [];
  for (let N = 1; N < 5000; N++) {
    const d5 = N.toString(5), d8 = N.toString(8);
    if (d5.length === 3 && d8.length === 3 && d8 === d5[2] + d5[1] + d5[0]) sols.push(N);
  }
  if (sols.length !== 1) allOk = false;
  rep(8, sols[0], 91);
}
// 問9: volume of {x,y,z>=0, x+y+z<=6, x+z<=2} by exact polytope volume
{
  // halfspaces n.x <= c
  const H = [[[-1, 0, 0], 0], [[0, -1, 0], 0], [[0, 0, -1], 0], [[1, 1, 1], 6], [[1, 0, 1], 2]];
  const dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const verts = [];
  for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) for (let k = j + 1; k < H.length; k++) {
    const n1 = H[i][0], n2 = H[j][0], n3 = H[k][0];
    const det = dotp(n1, cross(n2, n3));
    if (Math.abs(det) < 1e-12) continue;
    const c1 = cross(n2, n3), c2 = cross(n3, n1), c3 = cross(n1, n2);
    const p = [0, 1, 2].map((m) => (H[i][1] * c1[m] + H[j][1] * c2[m] + H[k][1] * c3[m]) / det);
    if (H.every(([n, c]) => dotp(n, p) <= c + 1e-9)) {
      if (!verts.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1e-9)) verts.push(p);
    }
  }
  const cen = [0, 1, 2].map((m) => verts.reduce((s, v) => s + v[m], 0) / verts.length);
  let vol = 0;
  for (const [n, c] of H) {
    const fv = verts.filter((v) => Math.abs(dotp(n, v) - c) < 1e-9);
    if (fv.length < 3) continue;
    const fc = [0, 1, 2].map((m) => fv.reduce((s, v) => s + v[m], 0) / fv.length);
    // order by angle around fc
    const u = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    const e1 = cross(n, u), l1 = Math.hypot(...e1), E1 = e1.map((x) => x / l1), E2 = cross(n, E1).map((x) => x / Math.hypot(...n));
    fv.sort((p, q) => Math.atan2(dotp(p.map((x, m) => x - fc[m]), E2), dotp(p.map((x, m) => x - fc[m]), E1)) - Math.atan2(dotp(q.map((x, m) => x - fc[m]), E2), dotp(q.map((x, m) => x - fc[m]), E1)));
    let area = [0, 0, 0];
    for (let i = 0; i < fv.length; i++) { const cr = cross(fv[i], fv[(i + 1) % fv.length]); area = area.map((x, m) => x + cr[m]); }
    const A = Math.abs(dotp(area, n)) / Math.hypot(...n) / 2;
    const h = Math.abs(c - dotp(n, cen)) / Math.hypot(...n);
    vol += A * h / 3;
  }
  // cross-check with coarse grid count
  let g = 0; const N = 241, L = 6 / N;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
    const x = (i + .5) * L, y = (j + .5) * L, z = (k + .5) * L;
    if (x + y + z <= 6 && x + z <= 2) g++;
  }
  console.log('  grid volume', g * L * L * L);
  if (Math.abs(g * L * L * L - vol) > 0.05) allOk = false;
  rep(9, vol, 28 / 3, 1e-9);
}
// 問10: 3x3 with 1..9, equal row sums and equal column sums
{
  let c = 0;
  const a = [1, 2, 3, 4, 5, 6, 7, 8, 9], used = new Array(10).fill(false), g = [];
  (function rec(i) {
    if (i === 9) {
      const r = [0, 1, 2].map((k) => g[3 * k] + g[3 * k + 1] + g[3 * k + 2]);
      const cl = [0, 1, 2].map((k) => g[k] + g[k + 3] + g[k + 6]);
      if (r[0] === r[1] && r[1] === r[2] && cl[0] === cl[1] && cl[1] === cl[2]) c++;
      return;
    }
    for (const v of a) if (!used[v]) { used[v] = true; g[i] = v; rec(i + 1); used[v] = false; }
  })(0);
  rep(10, c, 72);
}
// 問11: smallest N with exactly 9 representations as sum of >=2 consecutive positive integers
{
  const ways = (N) => { let w = 0; for (let k = 2; k * (k + 1) / 2 <= N; k++) { const r = N - k * (k - 1) / 2; if (r > 0 && r % k === 0) w++; } return w; };
  let first = -1;
  for (let N = 1; N <= 3000; N++) if (ways(N) === 9) { first = N; break; }
  rep(11, first, 405);
}
// 問12: 42 people; person k says "number of honest is not a multiple of k"
{
  const n = 42, sols = [];
  for (let T = 1; T <= n; T++) {
    let honest = 0;
    for (let k = 1; k <= n; k++) { const stmt = (T % k !== 0); if (stmt) honest++; } // person k honest iff stmt true
    if (honest === T) sols.push(T);
  }
  if (sols.length !== 1) allOk = false;
  rep(12, sols[0], 38);
}
console.log(allOk ? 'ALL OK' : 'SOME NG');
