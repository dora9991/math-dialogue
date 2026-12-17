// independent review checks for jmo1
const R = {};
function nd(n) { let c = 0; for (let k = 1; k * k <= n; k++) if (n % k === 0) c += (k * k === n) ? 1 : 2; return c; }
// 1
{ for (let n = 10; ; n += 10) if (nd(n) === 30) { R[1] = n; break; } }
// 2 roots of t^3 - e1 t^2 + e2 t - e3 from power sums, check real, then p5
{ const p1 = 1, p2 = 9, p3 = 16; const e1 = p1, e2 = (e1 * p1 - p2) / 2, e3 = (p3 - e1 * p2 + e2 * p1) / 3;
  const f = t => t ** 3 - e1 * t ** 2 + e2 * t - e3; const roots = [];
  for (let k = -100000; k < 100000; k++) { const a = k / 10000, b = (k + 1) / 10000; if (f(a) === 0 || f(a) * f(b) < 0) { let lo = a, hi = b; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } roots.push(lo); } }
  R['2roots'] = roots.length; R['2p3'] = roots.reduce((s, r) => s + r ** 3, 0); R[2] = roots.reduce((s, r) => s + r ** 5, 0); }
// 3
{ const W = []; for (let x = 0; x <= 7; x++) { W[x] = []; for (let y = 0; y <= 7; y++) {
    if (y > x || (x === 4 && y === 2)) { W[x][y] = 0; continue; } if (x === 0 && y === 0) { W[x][y] = 1; continue; }
    W[x][y] = (x > 0 ? W[x - 1][y] : 0) + (y > 0 ? W[x][y - 1] : 0); } } R[3] = W[7][7]; }
// 4 coordinates
{ const A = [0, 0], B = [10, 0], C = [3, 24]; // area 120
  const D = [B[0] + (C[0] - B[0]) * 2 / 5, B[1] + (C[1] - B[1]) * 2 / 5], E = [C[0] + (A[0] - C[0]) / 3, C[1] + (A[1] - C[1]) / 3];
  // P = A + s(D-A) = B + t(E-B)
  const a1 = D[0] - A[0], b1 = -(E[0] - B[0]), c1 = B[0] - A[0], a2 = D[1] - A[1], b2 = -(E[1] - B[1]), c2 = B[1] - A[1];
  const s = (c1 * b2 - c2 * b1) / (a1 * b2 - a2 * b1); const P = [A[0] + s * a1, A[1] + s * a2];
  const area = pts => Math.abs(pts.reduce((acc, p, i) => { const q = pts[(i + 1) % pts.length]; return acc + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  R['4abc'] = area([A, B, C]); R[4] = area([P, D, C, E]); }
// 5
{ let c = 0; for (let n = 1; n <= 2026; n++) if ((n * n + n + 1) % 91 === 0) c++; R[5] = c; }
// 6 exact with BigInt fractions
{ const g = (a, b) => b ? g(b, a % b) : a; let num = 0n, den = 1n;
  for (let n = 1n; n <= 98n; n++) { const d = n * (n + 1n) * (n + 2n); num = num * d + den; den = den * d; const q = g(num, den); num /= q; den /= q; }
  R['6frac'] = num + '/' + den; R[6] = Number(num) / Number(den); }
// 7
{ const seen = new Set(); let c = 0; function rec(s, cnt) { if (s.length === 9) { c++; return; } for (let d = 1; d <= 3; d++) if (cnt[d] > 0 && s[s.length - 1] !== d) { cnt[d]--; s.push(d); rec(s, cnt); s.pop(); cnt[d]++; } }
  rec([], [0, 3, 3, 3]); R[7] = c; }
// 8 coordinates: line y=0, circles (x1,4),(x2,9) externally tangent; small circle (x,r) between them
{ const x1 = 0, x2 = Math.sqrt((4 + 9) ** 2 - (9 - 4) ** 2);
  // solve for r by bisection: tangent to circle1 => x = x1 + 2 sqrt(4 r), tangent to circle2 => x = x2 - 2 sqrt(9 r)
  let lo = 1e-9, hi = 4; const h = r => (x1 + 2 * Math.sqrt(4 * r)) - (x2 - 2 * Math.sqrt(9 * r));
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (h(lo) * h(m) <= 0) hi = m; else lo = m; }
  const r = lo, x = x1 + 2 * Math.sqrt(4 * r); R['8chk'] = [Math.hypot(x - x1, r - 4) - (4 + r), Math.hypot(x - x2, r - 9) - (9 + r)].map(v => v.toExponential(1)).join(',');
  R[8] = r; }
// 9
{ let c = 0; for (let x = 1; x <= 1000; x++) for (let y = 1; y <= 1000; y++) { const num = x * y, den = x * y - 2 * x - 2 * y; // 1/z = 1/2 - 1/x - 1/y = (xy - 2y - 2x)/(2xy)
    const n2 = x * y - 2 * y - 2 * x; if (n2 <= 0) continue; if ((2 * x * y) % n2 === 0) c++; } R[9] = c; }
// 10 max independent set: components m*2^a*3^b
{ let total = 0;
  for (let m = 1; m <= 100; m++) { if (m % 2 === 0 || m % 3 === 0) continue;
    const V = []; for (let p = 1; m * p <= 100; p *= 2) for (let q = p; m * q <= 100; q *= 3) V.push(m * q);
    const n = V.length; let best = 0;
    for (let mask = 0; mask < (1 << n); mask++) { let ok = true; let cnt = 0;
      for (let i = 0; i < n && ok; i++) if (mask >> i & 1) { cnt++; for (let j = 0; j < n; j++) if ((mask >> j & 1) && (V[j] === 2 * V[i] || V[j] === 3 * V[i])) { ok = false; break; } }
      if (ok && cnt > best) best = cnt; }
    total += best; }
  R[10] = total; }
// 11 numeric min
{ let best = Infinity; for (let k = 1; k <= 2000000; k++) { const x = k / 20000; const y = Math.cbrt(11664 / (x * x)); best = Math.min(best, 3 * x + 2 * y); } R[11] = best; }
// 12 numeric: choose arcs AB=p,BC=q,CD=q,DA=360-p-2q on a unit circle, search for E,F angles 44,28
{ const pt = t => [Math.cos(t * Math.PI / 180), Math.sin(t * Math.PI / 180)];
  function inter(P1, P2, P3, P4) { const d = (P2[0] - P1[0]) * (P4[1] - P3[1]) - (P2[1] - P1[1]) * (P4[0] - P3[0]);
    const t = ((P3[0] - P1[0]) * (P4[1] - P3[1]) - (P3[1] - P1[1]) * (P4[0] - P3[0])) / d; return [P1[0] + t * (P2[0] - P1[0]), P1[1] + t * (P2[1] - P1[1]), t]; }
  const ang = (P, Q, S) => { const u = [P[0] - Q[0], P[1] - Q[1]], v = [S[0] - Q[0], S[1] - Q[1]]; return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI; };
  const sols = [];
  for (let p = 1; p < 360; p += 0.5) for (let q = 0.5; p + 2 * q < 359.5; q += 0.5) {
    const A = pt(0), B = pt(p), C = pt(p + q), D = pt(p + 2 * q);
    const E = inter(A, B, D, C), F = inter(A, D, B, C);
    if (!(E[2] > 1) || !(F[2] > 1)) continue; // E beyond B on AB, F beyond D on AD
    const tE2 = inter(D, C, A, B)[2], tF2 = inter(B, C, A, D)[2]; if (!(tE2 > 1) || !(tF2 > 1)) continue; // beyond C
    if (Math.abs(ang(A, E, D) - 44) < 1e-6 && Math.abs(ang(A, F, B) - 28) < 1e-6) sols.push([p, q, ang(A, C, D)]); }
  R['12sols'] = JSON.stringify(sols); R[12] = sols.length ? sols[0][2] : NaN; }
// after review: old 問10 <-> 問12 swapped
{ const t = R[10]; R[10] = R[12]; R[12] = t; R['10sols'] = R['12sols']; delete R['12sols']; }
const exp = {1:720,2:126,3:177,4:32,5:90,6:4949/19800,7:174,8:36/25,9:46,10:71,11:30,12:61,'2p3':16,'4abc':120};
let all = true;
for (const k of Object.keys(R)) { if (exp[k] === undefined) { console.log('問' + k + ': ' + R[k]); continue; }
  const ok = Math.abs(R[k] - exp[k]) < 1e-6; if (!ok) all = false; console.log('問' + k + ': ' + R[k] + ' / ' + exp[k] + (ok ? ' OK' : ' NG')); }
console.log(all ? 'ALL AGREE' : 'DISAGREE');
