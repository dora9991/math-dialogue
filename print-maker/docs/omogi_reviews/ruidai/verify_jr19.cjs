'use strict';
let allOk = true;
function check(k, computed, expected, ok) {
  if (ok === undefined) ok = Math.abs(computed - expected) < 1e-7 * Math.max(1, Math.abs(expected));
  if (!ok) allOk = false;
  console.log('問' + k + ': ' + computed + ' / ' + expected + (ok ? ' OK' : ' NG'));
}

// 1: integer part of a square root (exact, BigInt)
{
  const N = 2000n * 2002n * 2005n * 2007n + 9n * 2000n * 2007n;
  let lo = 0n, hi = N;
  while (lo < hi) { const m = (lo + hi + 1n) / 2n; if (m * m <= N) lo = m; else hi = m - 1n; }
  check(1, Number(lo), 4014009);
}
// 2: circles of radius 4 and 6 touching at the origin; line through it at angle th
{
  const tan = th => { const t = -8 * Math.cos(th); const x = t * Math.cos(th) - 6, y = t * Math.sin(th); return Math.sqrt(x * x + y * y - 36); };
  let lo = 0, hi = Math.PI / 2;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (tan(m) > 10) lo = m; else hi = m; }
  check(2, 20 * Math.cos(lo), 5 * Math.sqrt(10));
}
// 3: ab-c=52, bc-a=28
{
  const s = [];
  for (let a = 1; a <= 3000; a++) for (let b = 1; b <= 100; b++) { const c = a * b - 52; if (c >= 1 && b * c - a === 28) s.push([a, b, c].join(',')); }
  const got = s.sort().join(' '), exp = ['44,2,36', '23,3,17', '12,5,8', '5,11,3'].sort().join(' ');
  check(3, got, exp, got === exp);
}
// 4: AB=13, AC=5, maximise angle BAM, report BC
{
  const f = A => { const mx = (13 + 5 * Math.cos(A)) / 2, my = 5 * Math.sin(A) / 2; return Math.atan2(my, mx); };
  let lo = 0, hi = Math.PI;
  for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (f(a) < f(b)) lo = a; else hi = b; }
  const bc = Math.sqrt(169 + 25 - 130 * Math.cos(lo));
  check(4, bc, 2 * Math.sqrt(61), Math.abs(bc - 2 * Math.sqrt(61)) < 1e-5);
}
// 5: 12 slots, 3 tents (not adjacent), 4 stalls each next to a tent
{
  const n = 12; let cnt = 0, total = 1;
  for (let i = 0; i < n; i++) total *= 3;
  for (let code = 0; code < total; code++) {
    const s = []; let c = code;
    for (let i = 0; i < n; i++) { s.push(c % 3); c = Math.floor(c / 3); }
    if (s.filter(v => v === 1).length !== 3 || s.filter(v => v === 2).length !== 4) continue;
    let ok = true;
    for (let i = 0; i < n && ok; i++) {
      if (s[i] === 1 && s[i + 1] === 1) ok = false;
      if (s[i] === 2 && s[i - 1] !== 1 && s[i + 1] !== 1) ok = false;
    }
    if (ok) cnt++;
  }
  check(5, cnt, 636);
}
// 6: quadrilateral 5,8,7,10 whose diagonals meet at 60 degrees
{
  const quad = e => {
    const xb = (25 + e * e - 64) / (2 * e), yb = Math.sqrt(25 - xb * xb);
    const xd = (100 + e * e - 49) / (2 * e), yd = Math.sqrt(100 - xd * xd);
    const t = yb / (yb + yd), cross = xb + t * (xd - xb); // BD meets line AC at x=cross
    const dx = xd - xb, dy = -yd - yb;
    const ang = Math.acos(Math.abs(dx) / Math.hypot(dx, dy));
    return { ang, area: e * (yb + yd) / 2, convex: cross > 0 && cross < e };
  };
  const lo = 3.0001, hi = 12.9999, areas = [];
  let prev = null, pe = 0;
  for (let i = 0; i <= 200000; i++) {
    const e = lo + (hi - lo) * i / 200000, v = quad(e).ang - Math.PI / 3;
    if (prev !== null && prev * v < 0) {
      let a = pe, b = e;
      for (let k = 0; k < 80; k++) { const m = (a + b) / 2; if ((quad(m).ang - Math.PI / 3) * prev > 0) a = m; else b = m; }
      if (quad(a).convex) areas.push(quad(a).area);
    }
    prev = v; pe = e;
  }
  const exp = 45 * Math.sqrt(3) / 2;
  check(6, areas.join(' '), exp, areas.length >= 1 && areas.every(s => Math.abs(s - exp) < 1e-6));
}
// 7: all real solutions of x_i^2 = (sum of the other four) + 5, by Newton from random starts
{
  let seed = 1;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const found = [];
  for (let trial = 0; trial < 40000; trial++) {
    let x = [0, 0, 0, 0, 0].map(() => rnd() * 16 - 8);
    let res = 1;
    for (let it = 0; it < 80; it++) {
      const S = x.reduce((a, b) => a + b, 0);
      const F = x.map(v => v * v - (S - v) - 5);
      res = Math.max(...F.map(Math.abs));
      if (res < 1e-11) break;
      const M = x.map((v, i) => x.map((_, j) => (i === j ? 2 * v : -1)).concat(F[i]));
      for (let c = 0; c < 5; c++) {
        let p = c;
        for (let r = c + 1; r < 5; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
        [M[c], M[p]] = [M[p], M[c]];
        for (let r = 0; r < 5; r++) if (r !== c) { const q = M[r][c] / M[c][c]; for (let j = c; j <= 5; j++) M[r][j] -= q * M[c][j]; }
      }
      x = x.map((v, i) => v - M[i][5] / M[i][i]);
    }
    if (res < 1e-8) { const S = x.reduce((a, b) => a + b, 0); if (!found.some(t => Math.abs(t - S) < 1e-5)) found.push(S); }
  }
  const exp = [-5, 25, -2 + Math.sqrt(3), -2 - Math.sqrt(3), 2 + 3 * Math.sqrt(5), 2 - 3 * Math.sqrt(5)].sort((a, b) => a - b);
  found.sort((a, b) => a - b);
  check(7, found.map(v => v.toFixed(6)).join(' '), exp.map(v => v.toFixed(6)).join(' '),
    found.length === 6 && found.every((v, i) => Math.abs(v - exp[i]) < 1e-5));
}
// 8: close {2i} under conjugation and z -> 1/(1-z); evaluate the monic product at 3
{
  const set = [[0, 2]];
  const add = z => { if (!set.some(w => Math.hypot(w[0] - z[0], w[1] - z[1]) < 1e-9)) set.push(z); };
  for (let i = 0; i < set.length && set.length < 50; i++) {
    const [a, b] = set[i];
    add([a, -b]);
    const d = (1 - a) * (1 - a) + b * b;
    add([(1 - a) / d, b / d]);
  }
  let p = [1, 0];
  for (const [a, b] of set) p = [p[0] * (3 - a) + p[1] * b, -p[0] * b + p[1] * (3 - a)];
  check(8, p[0], 442, set.length === 6 && Math.abs(p[0] - 442) < 1e-7 && Math.abs(p[1]) < 1e-7);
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
// 10: A/B with exact rationals
{
  const g = (a, b) => (b ? g(b, a % b) : a < 0n ? -a : a);
  const add = (x, p, q) => { const n = x[0] * q + p * x[1], d = x[1] * q, h = g(n, d); return [n / h, d / h]; };
  let A = [0n, 1n], B = [0n, 1n];
  for (let k = 1n; k <= 100n; k++) {
    A = add(add(add(A, 1n, 3n * k - 2n), 1n, 3n * k - 1n), -2n, 3n * k);
    B = add(B, 1n, (100n + k) * (301n - k));
  }
  const num = A[0] * B[1], den = A[1] * B[0];
  check(10, num % den === 0n ? Number(num / den) : NaN, 401);
}
// 11: distinct values of [2x][3x] on [-10,10] (both floors are constant on [j/60,(j+1)/60))
{
  const S = new Set();
  for (let j = -600; j <= 600; j++) S.add(Math.floor(j / 30) * Math.floor(j / 20));
  check(11, [...S].reduce((a, b) => a + b, 0), 10300);
}
// 12: total number of distinct subsequences over strings of length 10 with no equal neighbours
{
  let total = 0, strings = 0;
  const rec = s => {
    if (s.length === 10) {
      const set = new Set();
      for (let m = 0; m < 1024; m++) { let t = ''; for (let i = 0; i < 10; i++) if (m >> i & 1) t += s[i]; set.add(t); }
      total += set.size; strings++;
      return;
    }
    for (const c of 'ABC') if (s[s.length - 1] !== c) rec(s + c);
  };
  rec('');
  check(12, total, 697218, total === 697218 && strings === 1536);
}
console.log(allOk ? 'ALL OK' : 'SOME NG');
