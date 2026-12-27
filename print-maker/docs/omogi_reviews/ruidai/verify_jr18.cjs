'use strict';
let allOk = true;
function check(k, computed, expected, ok) {
  if (ok === undefined) ok = Math.abs(computed - expected) < 1e-7 * Math.max(1, Math.abs(expected));
  if (!ok) allOk = false;
  console.log('問' + k + ': ' + computed + ' / ' + expected + (ok ? ' OK' : ' NG'));
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// 1: smallest fraction above 7/19 with denominator at most 100
{
  let p = 1, q = 1;
  for (let b = 1; b <= 100; b++) {
    const a = Math.floor(7 * b / 19) + 1;
    if (a * q < p * b) { p = a; q = b; }
  }
  check(1, p + '/' + q, '31/84', p === 31 && q === 84);
}
// 2: rectangle a x b: diagonal halves have inradius 3, incentres sqrt(85) apart
{
  const sols = [];
  const bOf = a => { // inradius is increasing in b
    let lo = 1e-9, hi = 1e6;
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if ((a + m - Math.hypot(a, m)) / 2 < 3) lo = m; else hi = m; }
    return lo;
  };
  const f = a => {
    const b = bOf(a), c = Math.hypot(a, b);
    const inc = (P, Q, R, p, q, r) => [(p * P[0] + q * Q[0] + r * R[0]) / (p + q + r), (p * P[1] + q * Q[1] + r * R[1]) / (p + q + r)];
    const I = inc([0, 0], [a, 0], [a, b], b, c, a), J = inc([0, 0], [a, b], [0, b], a, b, c);
    return { v: Math.hypot(I[0] - J[0], I[1] - J[1]) - Math.sqrt(85), area: a * b };
  };
  let prev = null, pa = 0;
  for (let i = 0; i <= 20000; i++) {
    const a = 6.01 + i * 0.005, v = f(a).v;
    if (prev !== null && prev * v < 0) {
      let lo = pa, hi = a;
      for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (f(m).v * prev > 0) lo = m; else hi = m; }
      sols.push(f(lo).area);
    }
    prev = v; pa = a;
  }
  check(2, sols.join(' '), 120, sols.length >= 1 && sols.every(s => Math.abs(s - 120) < 1e-5));
}
// 3: 10 spots in a row; while some empty spot has all neighbours empty, park in such a spot
{
  const memo = new Map();
  const f = mask => {
    if (mask === 1023) return 1;
    if (memo.has(mask)) return memo.get(mask);
    const empty = [...Array(10).keys()].filter(i => !(mask >> i & 1));
    const free = empty.filter(i => !(i > 0 && (mask >> (i - 1) & 1)) && !(i < 9 && (mask >> (i + 1) & 1)));
    let s = 0;
    for (const i of free.length ? free : empty) s += f(mask | (1 << i));
    memo.set(mask, s);
    return s;
  };
  check(3, f(0), 259200);
}
// 5: 4 random chords on 8 points: every chord crosses another
{
  let good = 0, all = 0;
  const cross = ([a, b], [c, d]) => (a < c && c < b && b < d) || (c < a && a < d && d < b);
  const rec = (rest, m) => {
    if (!rest.length) {
      all++;
      if (m.every(p => m.some(q => q !== p && cross(p, q)))) good++;
      return;
    }
    for (let i = 1; i < rest.length; i++) rec(rest.filter((_, j) => j !== 0 && j !== i), m.concat([[rest[0], rest[i]]]));
  };
  rec([0, 1, 2, 3, 4, 5, 6, 7], []);
  check(5, good + '/' + all, '31/105', all === 105 && good === 31);
}
// 7: 1 <= a < b <= 100 with (a+b) | ab
{
  let cnt = 0;
  for (let a = 1; a <= 100; a++) for (let b = a + 1; b <= 100; b++) if (a * b % (a + b) === 0) cnt++;
  check(7, cnt, 60);
}
// 8: random map on 6 points: expected number of periodic points
{
  let tot = 0;
  for (let code = 0; code < 6 ** 6; code++) {
    const f = []; let c = code;
    for (let i = 0; i < 6; i++) { f.push(c % 6); c = Math.floor(c / 6); }
    for (let x = 0; x < 6; x++) {
      let y = x;
      for (let k = 0; k < 6; k++) { y = f[y]; if (y === x) { tot++; break; } }
    }
  }
  check(8, tot + '/' + 6 ** 6, '899/324', tot * 324 === 899 * 6 ** 6);
}
// 9: nonnegative coefficients, P(1)=3, P(4)=100, max P(2): LP vertices use at most two degrees
{
  let best = 0;
  for (let i = 0; i <= 20; i++) for (let j = i + 1; j <= 20; j++) {
    const cj = (100 - 3 * 4 ** i) / (4 ** j - 4 ** i), ci = 3 - cj;
    if (ci >= -1e-12 && cj >= -1e-12) best = Math.max(best, ci * 2 ** i + cj * 2 ** j);
  }
  check(9, best, 49 / 3);
}
// 10: spanning trees of the wheel with 6 spokes
{
  const E = [];
  for (let i = 0; i < 6; i++) E.push([i, (i + 1) % 6], [i, 6]);
  let cnt = 0;
  for (let m = 0; m < 1 << 12; m++) {
    const S = E.filter((_, i) => m >> i & 1);
    if (S.length !== 6) continue;
    const seen = new Set([0]);
    for (let k = 0; k < 7; k++) for (const [a, b] of S) if (seen.has(a) || seen.has(b)) { seen.add(a); seen.add(b); }
    if (seen.size === 7) cnt++;
  }
  check(10, cnt, 320);
}
// 11: AB=5, AC=7, angle AIO = 90: find every BC in (2,12), then the inradius
{
  const tri = a => {
    const x = (25 - 49 + a * a) / (2 * a), A = [x, Math.sqrt(25 - x * x)], B = [0, 0], C = [a, 0];
    const I = [0, 1].map(k => (a * A[k] + 7 * B[k] + 5 * C[k]) / (a + 12));
    const oy = (A[0] * A[0] + A[1] * A[1] - 2 * A[0] * a / 2) / (2 * A[1]), O = [a / 2, oy];
    return { dot: (A[0] - I[0]) * (O[0] - I[0]) + (A[1] - I[1]) * (O[1] - I[1]), r: a * A[1] / (a + 12) };
  };
  const roots = [];
  let prevA = null, prev = null;
  for (let k = 1; k < 9999; k++) {
    const a = 2 + k * 0.001 + 0.0000137, v = tri(a).dot;
    if (prev !== null && prev * v < 0) {
      let lo = prevA, hi = a;
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (tri(m).dot * prev > 0) lo = m; else hi = m; }
      roots.push(lo);
    }
    prevA = a; prev = v;
  }
  check(11, tri(roots[0]).r, 2 * Math.sqrt(6) / 3, roots.length === 1 && Math.abs(roots[0] - 6) < 1e-6 && Math.abs(tri(roots[0]).r - 2 * Math.sqrt(6) / 3) < 1e-6);
}
// 12: largest subset of 1..100 with no two distinct members whose product is a cube
{
  const isCube = n => Math.round(Math.cbrt(n)) ** 3 === n;
  const adj = [...Array(101)].map(() => []);
  for (let a = 1; a <= 100; a++) for (let b = 1; b <= 100; b++) if (a !== b && isCube(a * b)) adj[a].push(b);
  const mis = vs => {
    let u = null, deg = 0;
    for (const v of vs) { const d = adj[v].filter(w => vs.has(w)).length; if (d > deg) { deg = d; u = v; } }
    if (u === null) return vs.size;
    const without = new Set(vs); without.delete(u);
    const withU = new Set(without); for (const w of adj[u]) withU.delete(w);
    return Math.max(mis(without), 1 + mis(withU));
  };
  const seen = new Set();
  let total = 0;
  for (let s = 1; s <= 100; s++) {
    if (seen.has(s)) continue;
    const comp = [s]; seen.add(s);
    for (let i = 0; i < comp.length; i++) for (const w of adj[comp[i]]) if (!seen.has(w)) { seen.add(w); comp.push(w); }
    total += mis(new Set(comp));
  }
  check(12, total, 85);
}
// 問4
{
  const got = (function () {
    const P = []; for (let n = 2; n < 100; n++) if (P.every(p => n % p)) P.push(n);
    let best = 0; for (const a of P) for (const b of P) { const c = 100 - a - b; if (P.includes(c)) best = Math.max(best, a * b * c); } return best; })();
  check(4, got, 4514, Math.abs(got - 4514) < 1e-9);
}
// 問6
{
  const got = (function () {
    const d = n => { let c = 0; for (let k = 1; k * k <= n; k++) if (n % k === 0) c += k * k === n ? 1 : 2; return c; };
    let s = 0; for (let n = 1; n <= 1000; n++) if (d(n * n) === 3 * d(n)) s += n; return s; })();
  check(6, got, 1652, Math.abs(got - 1652) < 1e-9);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr18.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問4': '$4514$',
    '問6': '$1652$',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(allOk ? 'ALL OK' : 'SOME NG');
