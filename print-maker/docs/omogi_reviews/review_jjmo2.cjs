// independent review checks for jjmo2 (plain node)
const R = {};
const gcd = (a, b) => b ? gcd(b, a % b) : a;
// 1 exact fraction
{ let num = 0n, den = 1n; const g = (a, b) => b ? g(b, a % b) : a;
  for (let a = 2; a <= 35; a += 3) { const q = BigInt(a * (a + 3)); num = num * q + den; den *= q; const h = g(num, den); num /= h; den /= h; }
  R[1] = `${num}/${den}`; }
// 2
{ let c = 0; for (let a = 1; a <= 840; a++) for (let b = a + 1; b <= 840; b++) if (gcd(a, b) === 12 && a * b / 12 === 840) c++; R[2] = c; }
// 3
{ let c = 0; for (let d = 0; d <= 2; d++) for (let h = 0; h <= 10; h++) for (let f = 0; f <= 20; f++) for (let t = 0; t <= 100; t++) if (500 * d + 100 * h + 50 * f + 10 * t === 1000) c++; R[3] = c; }
// 4 coordinates with a generic triangle, scaled to area 120
{ const A = [1.3, 7.1], B = [0, 0], C = [9.4, 0.6];
  const ar = (P, Q, S) => Math.abs((Q[0] - P[0]) * (S[1] - P[1]) - (Q[1] - P[1]) * (S[0] - P[0])) / 2;
  const L = (P, Q, t) => [P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])];
  const D = L(B, C, 1 / 3), E = L(C, A, 1 / 4);
  const d = (D[0] - A[0]) * (E[1] - B[1]) - (D[1] - A[1]) * (E[0] - B[0]);
  const t = ((B[0] - A[0]) * (E[1] - B[1]) - (B[1] - A[1]) * (E[0] - B[0])) / d; const P = L(A, D, t);
  const quad = ar(C, E, P) + ar(C, P, D); R[8] = quad / ar(A, B, C) * 120; } // (was 問4 before the swap)
// 5
{ let p = 1n; for (let n = 1n; n <= 20n; n++) { let f = 1n; for (let k = 1n; k <= n; k++) f *= k; p *= f; }
  let s = p.toString(), c = 0; while (s[s.length - 1 - c] === '0') c++; R[5] = c; }
// 6 numeric: circle center (r,r) tangent to arc: bisection on r
{ let lo = 0, hi = 6; for (let i = 0; i < 200; i++) { const r = (lo + hi) / 2; if (r * Math.SQRT2 + r < 6) lo = r; else hi = r; } R[6] = Math.PI * lo * lo; }
// 7 enumerate perfect matchings of 8
{ let c = 0; const rec = (left, pairs) => { if (!left.length) { if (pairs.every(([x, y]) => !(x < 3 && y < 3))) c++; return; }
    const a = left[0]; for (let i = 1; i < left.length; i++) rec(left.filter((_, j) => j && j !== i), [...pairs, [a, left[i]]]); };
  rec([0, 1, 2, 3, 4, 5, 6, 7], []); R[7] = c; }
// 8 brute force ages
{ const sols = []; for (let f = 0; f <= 99; f++) for (let m = 0; m <= 99; m++) { const c = 99 - f - m; if (c < 5) continue;
    if (f - 5 === 7 * (c - 5) && m - 5 === 6 * (c - 5)) for (let x = 0; x <= 200; x++) if (f + m + 2 * x === 4 * (c + x)) sols.push(x); } R[4] = sols.join(','); } // (was 問8 before the swap)
// 9
{ let c = 0; for (let x = 1; x <= 10000; x++) { const num = 10 * x, den = x - 6; if (den > 0 && num % den === 0) c++; } R[9] = c; } // y = 10x/(x-6) from 6y+10x=xy
// 10 fold line = perpendicular bisector of BM clipped to rectangle
{ const B = [12, 0], M = [0, 4]; const f = (x, y) => (x - B[0]) ** 2 + (y - B[1]) ** 2 - (x - M[0]) ** 2 - (y - M[1]) ** 2;
  const pts = []; // walk boundary, find sign changes
  const edges = [[[0, 0], [12, 0]], [[12, 0], [12, 8]], [[12, 8], [0, 8]], [[0, 8], [0, 0]]];
  for (const [P, Q] of edges) { let lo = 0, hi = 1; const g = t => f(P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1]));
    if (g(0) * g(1) > 0) continue; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; }
    pts.push([P[0] + lo * (Q[0] - P[0]), P[1] + lo * (Q[1] - P[1])]); }
  R[10] = Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]); }
// 11 all 2^15 tournaments
{ const pr = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) pr.push([i, j]); let best = 1e9;
  for (let m = 0; m < 1 << 15; m++) { const w = [0, 0, 0, 0, 0, 0]; pr.forEach(([i, j], k) => w[(m >> k) & 1 ? i : j]++); best = Math.min(best, w.reduce((s, x) => s + x * x, 0)); } R[11] = best; }
// 12
{ let n = 1; while (!(n % 7 === 3 && n % 9 === 4 && n % 11 === 5)) n++; R[12] = n; }

// my blind answers, renumbered after swapping 問4 <-> 問8
const mine = { 1: '3/19', 2: 4, 3: 158, 4: '22', 5: 34, 6: (108 - 72 * Math.SQRT2) * Math.PI, 7: 60, 8: 26, 9: 12, 10: 8 * Math.sqrt(10) / 3, 11: 39, 12: 346 };
// answers in src/tpl_x/x_omogi_jjmo2.js (after review)
const fileA = { 1: '3/19', 2: 4, 3: 158, 4: '22', 5: 34, 6: (108 - 72 * Math.SQRT2) * Math.PI, 7: 60, 8: 26, 9: 12, 10: 8 * Math.sqrt(10) / 3, 11: 39, 12: 346 };
let all = true;
for (let k = 1; k <= 12; k++) {
  const eq = v => typeof v === 'number' ? Math.abs(R[k] - v) < 1e-6 : String(R[k]) === v;
  const ok = eq(mine[k]), okf = eq(fileA[k]);
  if (!ok || !okf) all = false;
  console.log(`問${k}: ${R[k]} / mine ${mine[k]} ${ok ? 'OK' : 'NG'} / file ${fileA[k]} ${okf ? 'OK' : 'DIFF'}`);
}
console.log(all ? 'ALL OK' : 'MISMATCH');
