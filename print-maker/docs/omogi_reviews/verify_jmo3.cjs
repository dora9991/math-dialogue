'use strict';
// verify_jmo3: brute-force / numeric checks, independent of the written solutions
let allok = true;
function rep(k, computed, expected, tol) {
  const ok = tol ? Math.abs(computed - expected) < tol : String(computed) === String(expected);
  if (!ok) allok = false;
  console.log(`問${k}: ${computed} / ${expected} ${ok ? 'OK' : 'NG'}`);
}

// 1: largest n with 72^n | 50!   (BigInt)
{
  let f = 1n; for (let i = 2n; i <= 50n; i++) f *= i;
  let n = 0, p = 72n; while (f % p === 0n) { n++; p *= 72n; }
  rep(1, n, 11);
}
// 2: x+y+z=3, x^2+y^2+z^2=11, x^3+y^3+z^3=27 -> x^4+y^4+z^4 ; integer solutions + numeric Newton from many starts
{
  const vals = new Set();
  for (let x = -30; x <= 30; x++) for (let y = -30; y <= 30; y++) { const z = 3 - x - y;
    if (x * x + y * y + z * z === 11 && x ** 3 + y ** 3 + z ** 3 === 27) vals.add(x ** 4 + y ** 4 + z ** 4); }
  // numeric: random-start Gauss-Newton on real solutions
  const F = ([x, y, z]) => [x + y + z - 3, x * x + y * y + z * z - 11, x ** 3 + y ** 3 + z ** 3 - 27];
  const J = ([x, y, z]) => [[1, 1, 1], [2 * x, 2 * y, 2 * z], [3 * x * x, 3 * y * y, 3 * z * z]];
  function solve3(M, b) { // Cramer
    const d = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = d(M); if (Math.abs(D) < 1e-12) return null;
    return [0, 1, 2].map((c) => d(M.map((row, i) => row.map((v, j) => (j === c ? b[i] : v)))) / D);
  }
  const numeric = new Set(); let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let t = 0; t < 4000; t++) {
    let p = [(rnd() - .5) * 20, (rnd() - .5) * 20, (rnd() - .5) * 20];
    for (let it = 0; it < 80; it++) { const d = solve3(J(p), F(p).map((v) => -v)); if (!d) break; p = p.map((v, i) => v + d[i]); }
    if (F(p).every((v) => Math.abs(v) < 1e-9)) numeric.add(Math.round(p.reduce((s, v) => s + v ** 4, 0) * 1e6) / 1e6);
  }
  rep(2, vals.size === 1 && numeric.size === 1 ? [...vals][0] : `${[...vals]}|${[...numeric]}`, 83);
}
// 3: four dice, product multiple of 12
{
  let c = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let d = 1; d <= 6; d++) for (let e = 1; e <= 6; e++) if ((a * b * d * e) % 12 === 0) c++;
  rep(3, c, 791);
}
// 4: fold A onto C in rectangle AB=6, BC=8 : crease = perpendicular bisector of AC clipped by rectangle
{
  const A = [0, 0], C = [6, 8];
  const M = [3, 4], dir = [-8, 6]; // direction perpendicular to AC
  // clip line M + t*dir to rectangle [0,6]x[0,8]
  let lo = -1e9, hi = 1e9;
  for (const [k, mn, mx] of [[0, 0, 6], [1, 0, 8]]) {
    const t1 = (mn - M[k]) / dir[k], t2 = (mx - M[k]) / dir[k];
    lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
  }
  const len = (hi - lo) * Math.hypot(dir[0], dir[1]);
  // check: reflection of A across crease is C
  const nrm = [C[0] - A[0], C[1] - A[1]]; const nn = Math.hypot(nrm[0], nrm[1]);
  const dd = ((A[0] - M[0]) * nrm[0] + (A[1] - M[1]) * nrm[1]) / nn;
  const refl = [A[0] - 2 * dd * nrm[0] / nn, A[1] - 2 * dd * nrm[1] / nn];
  const okRef = Math.hypot(refl[0] - C[0], refl[1] - C[1]) < 1e-9;
  rep(4, okRef ? len : -1, 7.5, 1e-9);
}
// 5: n whose base-5 3-digit form is abc and base-7 form is cba ; sum of all such n
{
  const dig = (n, b) => { const r = []; while (n) { r.unshift(n % b); n = Math.floor(n / b); } return r; };
  let s = 0; const found = [];
  for (let n = 1; n <= 5000; n++) {
    const d5 = dig(n, 5), d7 = dig(n, 7);
    if (d5.length === 3 && d7.length === 3 && d5.join('') === d7.slice().reverse().join('')) { s += n; found.push(n); }
  }
  rep(5, s, 153);
}
// 6: sum over nonempty subsets of {1..10} of (max+min)
{
  let s = 0;
  for (let m = 1; m < 1024; m++) { let mx = 0, mn = 99; for (let i = 0; i < 10; i++) if (m >> i & 1) { mx = Math.max(mx, i + 1); mn = Math.min(mn, i + 1); } s += mx + mn; }
  rep(6, s, 11253);
}
// 7: min of |x|+|y|+|x+y-6|+|x-2y+3|+|2x+y-9|  (piecewise linear: minimum at a vertex of the line arrangement; also fine grid)
{
  const lines = [[1, 0, 0], [0, 1, 0], [1, 1, -6], [1, -2, 3], [2, 1, -9]];
  const f = (x, y) => lines.reduce((s, [a, b, c]) => s + Math.abs(a * x + b * y + c), 0);
  let best = Infinity;
  for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
    const [a1, b1, c1] = lines[i], [a2, b2, c2] = lines[j]; const D = a1 * b2 - a2 * b1; if (Math.abs(D) < 1e-12) continue;
    const x = (-c1 * b2 + c2 * b1) / D, y = (-a1 * c2 + a2 * c1) / D; best = Math.min(best, f(x, y));
  }
  let g = Infinity; for (let x = -20; x <= 20; x += 0.05) for (let y = -20; y <= 20; y += 0.05) g = Math.min(g, f(x, y));
  rep(7, Math.abs(best - g) < 1e-6 ? best : -1, 6, 1e-9);
}
// 8: circle through A,B,C,D with perpendicular chords AB, CD at P: PA=1, PB=12, PC=3 ; D from intersecting chords
{
  // P=origin, A=(-1,0), B=(12,0), C=(0,3); D=(0,-d) on the circle through A,B,C
  // circle through A,B,C : find center
  const A = [-1, 0], B = [12, 0], C = [0, 3];
  const ux = (A[0] + B[0]) / 2; // center x
  // |O-A|=|O-C| -> (ux+1)^2+uy^2 = ux^2+(uy-3)^2
  const uy = (ux * ux + 9 - (ux + 1) ** 2) / 6;
  const R = Math.hypot(ux - A[0], uy - A[1]);
  // D on circle on the y axis other than C: (ux)^2+(y-uy)^2=R^2 -> y = uy +- sqrt(R^2-ux^2)
  const ys = [uy + Math.sqrt(R * R - ux * ux), uy - Math.sqrt(R * R - ux * ux)];
  const okD = ys.some((y) => Math.abs(y + 4) < 1e-9) && ys.some((y) => Math.abs(y - 3) < 1e-9);
  rep(8, okD ? R : -1, Math.sqrt(170) / 2, 1e-9);
}
// 9: n <= 200 with exactly 12 divisors
{
  let c = 0;
  for (let n = 1; n <= 200; n++) { let d = 0; for (let i = 1; i <= n; i++) if (n % i === 0) d++; if (d === 12) c++; }
  rep(9, c, 14);
}
// 10: 5x5 0/1 matrices with every row and column sum 2 (row by row)
{
  const rows = []; for (let m = 0; m < 32; m++) { let b = 0; for (let i = 0; i < 5; i++) b += m >> i & 1; if (b === 2) rows.push(m); }
  let cnt = 0;
  function go(r, col) {
    if (r === 5) { if (col.every((v) => v === 2)) cnt++; return; }
    for (const m of rows) {
      const nc = col.map((v, i) => v + (m >> i & 1));
      if (nc.some((v) => v > 2)) continue;
      go(r + 1, nc);
    }
  }
  go(0, [0, 0, 0, 0, 0]);
  rep(10, cnt, 2040);
}
// 11: a_{n+2}=(a_{n+1}+1)/a_n ; count positive integer (a1,a2) with all terms integer (check 60 terms with exact fractions)
{
  let cnt = 0; const list = [];
  for (let a = 1n; a <= 400n; a++) for (let b = 1n; b <= 400n; b++) {
    // fractions as [num,den]
    let p = [a, 1n], q = [b, 1n], ok = true;
    for (let k = 0; k < 60 && ok; k++) {
      // r = (q+1)/p = (qn+qd)/qd / (pn/pd) = (qn+qd)*pd / (qd*pn)
      let num = (q[0] + q[1]) * p[1], den = q[1] * p[0];
      const G = (x, y) => (y ? G(y, x % y) : x); const g = G(num, den); num /= g; den /= g;
      if (den !== 1n) ok = false;
      p = q; q = [num, den];
    }
    if (ok) { cnt++; list.push(`(${a},${b})`); }
  }
  rep(11, cnt, 5);
  console.log('   pairs:', list.join(' '));
}
// 12: parabola y=x^2, x-coords p,q,r with p+q+r=0, p^2+q^2+r^2=6 : max triangle area (shoelace), scan angle on the circle
{
  let best = 0;
  const s6 = Math.sqrt(6);
  for (let i = 0; i < 2000000; i++) {
    const th = 2 * Math.PI * i / 2000000;
    const u = [1 / Math.SQRT2, -1 / Math.SQRT2, 0], v = [1 / Math.sqrt(6), 1 / Math.sqrt(6), -2 / Math.sqrt(6)];
    const x = [0, 1, 2].map((k) => s6 * (Math.cos(th) * u[k] + Math.sin(th) * v[k]));
    const P = x.map((t) => [t, t * t]);
    const area = Math.abs((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1])) / 2;
    if (area > best) best = area;
  }
  rep(12, best, 3 * Math.sqrt(3), 1e-6);
}
console.log(allok ? 'ALL OK' : 'SOME NG');
