'use strict';
let allOk = true;
function check(k, computed, expected, ok) {
  if (ok === undefined) ok = Math.abs(computed - expected) < 1e-7 * Math.max(1, Math.abs(expected));
  if (!ok) allOk = false;
  console.log('問' + k + ': ' + computed + ' / ' + expected + (ok ? ' OK' : ' NG'));
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// 1: the two largest proper divisors of n add to 42 (then n/p <= 41 with p <= n/p, so n <= 1681)
{
  const s = [];
  for (let n = 2; n <= 20000; n++) {
    const d = [];
    for (let k = n - 1; k >= 1 && d.length < 2; k--) if (n % k === 0) d.push(k);
    if (d.length === 2 && d[0] + d[1] === 42) s.push(n);
  }
  const exp = '56 185 341 377 437 1681';
  check(1, s.join(' '), exp, s.join(' ') === exp);
}
// 2: four equal circles in a row on BC inside the 13-14-15 triangle; bisection on the radius
{
  const B = [0, 0], C = [14, 0], A = [5, 12];
  const dist = (P, U, V) => Math.abs((V[0] - U[0]) * (P[1] - U[1]) - (V[1] - U[1]) * (P[0] - U[0])) / Math.hypot(V[0] - U[0], V[1] - U[1]);
  // x-coordinate of a centre at height r that is at distance r from line UV
  const solveX = (r, U, V, lo, hi) => {
    const sLo = dist([lo, r], U, V) - r;
    for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if ((dist([m, r], U, V) - r) * sLo > 0) lo = m; else hi = m; }
    return lo;
  };
  const centres = r => {
    const x1 = solveX(r, A, B, r * 0.5, 7), x4 = solveX(r, A, C, 7, 14 - r * 0.5);
    return { x1, x4 };
  };
  let lo = 0.01, hi = 2;
  for (let i = 0; i < 100; i++) { const r = (lo + hi) / 2, c = centres(r); if (c.x4 - c.x1 > 6 * r) lo = r; else hi = r; }
  const r = lo, c = centres(r);
  const inside = [0, 1, 2, 3].every(i => {
    const P = [c.x1 + 2 * r * i, r];
    return dist(P, A, B) > r - 1e-9 && dist(P, A, C) > r - 1e-9;
  });
  check(2, r, 28 / 19, inside && Math.abs(r - 28 / 19) < 1e-9 && Math.abs(Math.hypot(14 - 5, 12) - 15) < 1e-12);
}
// 3: a < b with lcm + gcd - a - b = 60
{
  let cnt = 0, maxB = 0;
  for (let a = 1; a <= 1000; a++) for (let b = a + 1; b <= 2000; b++) {
    const g = gcd(a, b);
    if (a / g * b + g - a - b === 60) { cnt++; maxB = Math.max(maxB, b); }
  }
  check(3, cnt, 21, cnt === 21 && maxB <= 121);
}
// 4: AB = 8, BC = 6, angle B = 30 deg, angle PBA = angle PCB = t: minimise AP
{
  const d = Math.PI / 180, A = [8 * Math.cos(30 * d), 8 * Math.sin(30 * d)];
  let best = Infinity, at = null;
  for (let i = 1; i < 1000000; i++) {
    const t = 30 * d * i / 1000000, u = 30 * d - t;
    const s = 6 * Math.sin(t) / Math.sin(u + t);
    const P = [s * Math.cos(u), s * Math.sin(u)];
    const v = Math.hypot(P[0] - A[0], P[1] - A[1]);
    if (v < best) { best = v; at = P; }
  }
  const side = (U, V, P) => (V[0] - U[0]) * (P[1] - U[1]) - (V[1] - U[1]) * (P[0] - U[0]);
  const B = [0, 0], C = [6, 0];
  const inside = side(B, C, at) > 0 && side(C, A, at) > 0 && side(A, B, at) > 0;
  check(4, best, 4, inside && Math.abs(best - 4) < 1e-8);
}
// 5: 7 people round a table (7 fixed in one seat): exactly two local maxima
{
  let cnt = 0;
  const rec = s => {
    if (s.length === 7) {
      let c = 0;
      for (let i = 0; i < 7; i++) if (s[i] > s[(i + 6) % 7] && s[i] > s[(i + 1) % 7]) c++;
      if (c === 2) cnt++;
      return;
    }
    for (let v = 1; v <= 6; v++) if (!s.includes(v)) rec(s.concat(v));
  };
  rec([7]);
  check(5, cnt, 416);
}
// 6: regular tetrahedron, distances of the vertices from a plane (same side) are 1,3,4,8
{
  const base = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
  const d = [1, 3, 4, 8];
  // plane normal n (unit) and offset c with n.V_i + c = d_i, V_i = s/(2 sqrt2) * base_i
  const normLen = s => {
    const k = s / (2 * Math.SQRT2);
    const M = base.map((v, i) => [k * v[0], k * v[1], k * v[2], 1, d[i]]);
    for (let c = 0; c < 4; c++) {
      let p = c;
      for (let r = c + 1; r < 4; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < 4; r++) if (r !== c) { const q = M[r][c] / M[c][c]; for (let j = c; j <= 4; j++) M[r][j] -= q * M[c][j]; }
    }
    const x = M.map((row, i) => row[4] / row[i]);
    return Math.hypot(x[0], x[1], x[2]);
  };
  let lo = 0.1, hi = 1000;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (normLen(m) > 1) lo = m; else hi = m; }
  check(6, lo, 2 * Math.sqrt(13));
}
// 7: max of ab+2bc+cd on the unit sphere = top eigenvalue (shifted power iteration)
{
  const M = [[0, 0.5, 0, 0], [0.5, 0, 1, 0], [0, 1, 0, 0.5], [0, 0, 0.5, 0]];
  let v = [1, 0.3, 0.2, 0.1], lam = 0;
  for (let it = 0; it < 4000; it++) {
    const w = M.map((row, i) => row.reduce((s, x, j) => s + x * v[j], 2 * v[i]));
    const n = Math.hypot(...w);
    v = w.map(x => x / n);
  }
  lam = v.reduce((s, x, i) => s + x * M[i].reduce((t, y, j) => t + y * v[j], 0), 0);
  check(7, lam, (1 + Math.SQRT2) / 2);
}
// 8: sum of 1/(1+x+x^2) over the 2009th roots of unity
{
  let re = 0, im = 0;
  for (let k = 0; k < 2009; k++) {
    const t = 2 * Math.PI * k / 2009;
    const a = 1 + Math.cos(t) + Math.cos(2 * t), b = Math.sin(t) + Math.sin(2 * t);
    re += a / (a * a + b * b); im -= b / (a * a + b * b);
  }
  check(8, re, 4018 / 3, Math.abs(re - 4018 / 3) < 1e-7 && Math.abs(im) < 1e-7);
}
// 9: 6 people each point at another; every chase ends in a mutual pair
{
  let cnt = 0;
  for (let code = 0; code < 5 ** 6; code++) {
    const f = []; let c = code;
    for (let i = 0; i < 6; i++) { const t = c % 5; c = Math.floor(c / 5); f.push(t >= i ? t + 1 : t); }
    let ok = true;
    for (let i = 0; i < 6 && ok; i++) { let v = i; for (let k = 0; k < 6; k++) v = f[v]; if (f[f[v]] !== v) ok = false; }
    if (ok) cnt++;
  }
  check(9, cnt, 7575);
}
// 10: roots a<b<c of x^3-3x+1: a/b + b/c + c/a
{
  const f = x => x * x * x - 3 * x + 1;
  const root = (lo, hi) => { for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return lo; };
  const a = root(-2, -1), b = root(0, 1), c = root(1, 2);
  check(10, a / b + b / c + c / a, -6);
}
// 11: max of the sum of cubes, 10 numbers in [-1,1] with sum 0: exact DP on the grid k/420
{
  const D = 420, N = 10, off = N * D;
  let cur = new Float64Array(2 * off + 1).fill(-Infinity);
  cur[off] = 0;
  const cube = [];
  for (let k = -D; k <= D; k++) cube.push((k / D) ** 3);
  for (let i = 0; i < N; i++) {
    const nxt = new Float64Array(2 * off + 1).fill(-Infinity);
    for (let s = -i * D; s <= i * D; s++) {
      const v = cur[s + off];
      if (v === -Infinity) continue;
      for (let k = -D; k <= D; k++) { const t = v + cube[k + D], j = s + k + off; if (t > nxt[j]) nxt[j] = t; }
    }
    cur = nxt;
  }
  check(11, cur[off], 120 / 49);
}
// 12: 6-team round robin: number of results with the most 3-cycles
{
  const pairs = [];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) pairs.push([i, j]);
  let max = -1, cnt = 0;
  for (let m = 0; m < 1 << 15; m++) {
    const w = [...Array(6)].map(() => Array(6).fill(false));
    pairs.forEach(([i, j], k) => { if (m >> k & 1) w[i][j] = true; else w[j][i] = true; });
    let c = 0;
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let d = b + 1; d < 6; d++)
      if ((w[a][b] && w[b][d] && w[d][a]) || (w[b][a] && w[d][b] && w[a][d])) c++;
    if (c > max) { max = c; cnt = 1; } else if (c === max) cnt++;
  }
  check(12, cnt, 2640, max === 8 && cnt === 2640);
}
console.log(allOk ? 'ALL OK' : 'SOME NG');
