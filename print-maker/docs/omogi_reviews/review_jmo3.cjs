// independent review checks for jmo3 (plain node)
const out = (k, v) => console.log('問' + k + ': ' + v);
// 1: 50! as BigInt, divide by 72 repeatedly
{ let f = 1n; for (let i = 1n; i <= 50n; i++) f *= i; let n = 0; while (f % 72n === 0n) { f /= 72n; n++; } out(1, n); }
// 2: find real solutions numerically: roots of cubic t^3-3t^2+e2 t-e3 search via scanning e2,e3? -> direct: scan triples numerically
{
  // Newton's identities are the "solution"; independent: search real x<=y<=z on grid then refine is heavy; instead solve
  // the system by random Newton iterations in 3D and evaluate x^4+y^4+z^4 at every converged point
  const F = v => [v[0] + v[1] + v[2] - 3, v[0] ** 2 + v[1] ** 2 + v[2] ** 2 - 11, v[0] ** 3 + v[1] ** 3 + v[2] ** 3 - 27];
  const vals = new Set();
  for (let trial = 0; trial < 300; trial++) {
    let v = [Math.random() * 10 - 5, Math.random() * 10 - 5, Math.random() * 10 - 5];
    for (let it = 0; it < 200; it++) {
      const f = F(v), J = [[1, 1, 1], [2 * v[0], 2 * v[1], 2 * v[2]], [3 * v[0] ** 2, 3 * v[1] ** 2, 3 * v[2] ** 2]];
      // solve J d = f by Cramer
      const det3 = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
      const D = det3(J); if (Math.abs(D) < 1e-14) break;
      const d = [0, 1, 2].map(k => det3(J.map((row, i) => row.map((x, j) => j === k ? f[i] : x))) / D);
      v = v.map((x, i) => x - d[i]);
    }
    const f = F(v); if (Math.hypot(...f) < 1e-9) vals.add((v[0] ** 4 + v[1] ** 4 + v[2] ** 4).toFixed(6));
  }
  out(2, [...vals].join(','));
}
// 3
{ let c = 0; for (let m = 0; m < 1296; m++) { let t = m, p = 1; for (let i = 0; i < 4; i++) { p *= (t % 6) + 1; t = (t / 6) | 0; } if (p % 12 === 0) c++; } out(3, c); }
// 4: A(0,0) B(6,0) C(6,8) D(0,8) ; crease = perp bisector of AC clipped to rectangle
{
  const M = [3, 4], dir = [-8, 6]; const pts = [];
  // intersect M + t*dir with 4 edges x=0,x=6,y=0,y=8
  for (const [axis, val] of [[0, 0], [0, 6], [1, 0], [1, 8]]) {
    const t = (val - M[axis]) / dir[axis]; const P = [M[0] + t * dir[0], M[1] + t * dir[1]];
    if (P[0] >= -1e-9 && P[0] <= 6 + 1e-9 && P[1] >= -1e-9 && P[1] <= 8 + 1e-9) pts.push(P);
  }
  let best = 0; for (const P of pts) for (const Q of pts) best = Math.max(best, Math.hypot(P[0] - Q[0], P[1] - Q[1]));
  out(4, best.toFixed(12));
}
// 5
{
  let s = 0, list = [];
  for (let n = 1; n < 1000; n++) {
    const b5 = n.toString(5), b7 = n.toString(7);
    if (b5.length === 3 && b7.length === 3 && b5 === b7.split('').reverse().join('')) { s += n; list.push(n); }
  }
  out(5, s + ' [' + list.join(',') + ']');
}
// 6
{ let s = 0; for (let m = 1; m < 1024; m++) { let mn = 99, mx = 0; for (let i = 0; i < 10; i++) if (m >> i & 1) { mn = Math.min(mn, i + 1); mx = Math.max(mx, i + 1); } s += mn + mx; } out(6, s); }
// 7: all pairwise intersections of the 5 lines + fine grid
{
  const L = [[1, 0, 0], [0, 1, 0], [1, 1, -6], [1, -2, 3], [2, 1, -9]];
  const g = (x, y) => L.reduce((s, [a, b, c]) => s + Math.abs(a * x + b * y + c), 0);
  let best = Infinity, arg = null;
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
    const [a1, b1, c1] = L[i], [a2, b2, c2] = L[j]; const D = a1 * b2 - a2 * b1; if (!D) continue;
    const x = (-c1 * b2 + c2 * b1) / D, y = (-a1 * c2 + a2 * c1) / D; const v = g(x, y); if (v < best) { best = v; arg = [x, y]; }
  }
  let gb = Infinity; for (let x = -5; x <= 10; x += 0.01) for (let y = -5; y <= 10; y += 0.01) gb = Math.min(gb, g(x, y));
  out(7, best.toFixed(9) + ' at ' + arg.map(t => t.toFixed(4)) + ' grid ' + gb.toFixed(4));
}
// 8: P origin, A(-1,0), B(12,0), C(0,3); circle through A,B,C
{
  const A = [-1, 0], B = [12, 0], C = [0, 3];
  const cx = (A[0] + B[0]) / 2; // center on perpendicular bisector of AB
  // |O-A|=|O-C| : (cx+1)^2 + cy^2 = cx^2 + (cy-3)^2
  const cy = (cx * cx + 9 - (cx + 1) ** 2) / 6;
  const R = Math.hypot(cx - A[0], cy - A[1]);
  // D: other intersection of line x=0
  const ys = [cy + Math.sqrt(R * R - cx * cx), cy - Math.sqrt(R * R - cx * cx)];
  out(8, R.toFixed(12) + ' (sqrt170/2=' + (Math.sqrt(170) / 2).toFixed(12) + ') D y=' + ys.map(t => t.toFixed(6)));
}
// 9
{ let c = 0; for (let n = 1; n <= 200; n++) { let d = 0; for (let k = 1; k <= n; k++) if (n % k === 0) d++; if (d === 12) c++; } out(9, c); }
// 10
{
  const rows = []; for (let m = 0; m < 32; m++) { let b = 0; for (let i = 0; i < 5; i++) b += m >> i & 1; if (b === 2) rows.push(m); }
  let c = 0;
  const rec = (k, col) => { if (k === 5) { if (col.every(x => x === 2)) c++; return; } for (const r of rows) { const nc = col.map((x, i) => x + (r >> i & 1)); if (nc.every(x => x <= 2)) rec(k + 1, nc); } };
  rec(0, [0, 0, 0, 0, 0]); out(10, c);
}
// 11: brute force a1,a2 <= 300, run 40 terms (BigInt)
{
  const ok = [];
  for (let a = 1n; a <= 300n; a++) for (let b = 1n; b <= 300n; b++) {
    let x = a, y = b, good = true;
    for (let k = 0; k < 40; k++) { if ((y + 1n) % x !== 0n) { good = false; break; } const z = (y + 1n) / x; x = y; y = z; }
    if (good) ok.push('(' + a + ',' + b + ')');
  }
  out(11, ok.length + ' ' + ok.join(''));
}
// 12: parametrize (p,q,r) on circle sum=0, sumsq=6
{
  const u = [1 / Math.SQRT2, -1 / Math.SQRT2, 0], v = [1 / Math.sqrt(6), 1 / Math.sqrt(6), -2 / Math.sqrt(6)];
  let best = 0;
  for (let i = 0; i < 2000000; i++) {
    const th = 2 * Math.PI * i / 2000000; const P = [0, 1, 2].map(k => Math.sqrt(6) * (Math.cos(th) * u[k] + Math.sin(th) * v[k]));
    const [p, q, r] = P; const area = Math.abs((q - p) * (r * r - p * p) - (r - p) * (q * q - p * p)) / 2;
    best = Math.max(best, area);
  }
  out(12, best.toFixed(9) + ' (3sqrt3=' + (3 * Math.sqrt(3)).toFixed(9) + ')');
}
