'use strict';
let allOk = true;
function check(k, computed, expected, ok) {
  if (ok === undefined) ok = Math.abs(computed - expected) < 1e-7 * Math.max(1, Math.abs(expected));
  if (!ok) allOk = false;
  console.log('問' + k + ': ' + computed + ' / ' + expected + (ok ? ' OK' : ' NG'));
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// 1: six pairwise coprime integers from 1..50, maximum sum
{
  let best = 0;
  const ch = [];
  const rec = (top, sum) => {
    const need = 6 - ch.length;
    if (!need) { if (sum > best) best = sum; return; }
    for (let x = top; x >= need; x--) {
      if (sum + need * x - need * (need - 1) / 2 <= best) break;
      if (ch.every(c => gcd(c, x) === 1)) { ch.push(x); rec(x - 1, sum + x); ch.pop(); }
    }
  };
  rec(50, 0);
  check(1, best, 271);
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
// 3: seats 4 and 9 of 12 are taken; count orders in which the other 10 get filled
{
  const memo = new Map();
  const f = mask => {
    if (mask === 4095) return 1;
    if (memo.has(mask)) return memo.get(mask);
    let s = 0;
    for (let i = 0; i < 12; i++) if (!(mask >> i & 1) && ((i > 0 && (mask >> (i - 1) & 1)) || (mask >> (i + 1) & 1))) s += f(mask | (1 << i));
    memo.set(mask, s);
    return s;
  };
  check(3, f((1 << 3) | (1 << 8)), 33600);
}
// 4: sum of even divisors = 576 (n is itself one of them, so n <= 576)
{
  const s = [];
  for (let n = 1; n <= 576; n++) { let t = 0; for (let d = 2; d <= n; d += 2) if (n % d === 0) t += d; if (t === 576) s.push(n); }
  const exp = '276 308 330 426 470 506';
  check(4, s.join(' '), exp, s.join(' ') === exp);
}
// 5: probability a_k <= 2k for all k over all permutations of 1..10
{
  let good = 0, all = 0;
  const used = new Array(11).fill(false);
  const rec = (k, ok) => {
    if (k === 11) { all++; if (ok) good++; return; }
    for (let v = 1; v <= 10; v++) if (!used[v]) { used[v] = true; rec(k + 1, ok && v <= 2 * k); used[v] = false; }
  };
  rec(1, true);
  check(5, good / all, 1 / 42);
}
// 6: smallest N whose first two digits moved to the end give a multiple (2 times or more) of N
{
  let found = 0;
  for (let N = 100; N <= 200000 && !found; N++) {
    const s = String(N), M = Number(s.slice(2) + s.slice(0, 2));
    if (M % N === 0 && M / N >= 2) found = N;
  }
  check(6, found, 109890);
}
// 7: number of distinct values of floor(sqrt(1000k)), k = 1..3000
{
  const S = new Set();
  for (let k = 1; k <= 3000; k++) { let r = Math.floor(Math.sqrt(1000 * k)); while (r * r > 1000 * k) r--; while ((r + 1) * (r + 1) <= 1000 * k) r++; S.add(r); }
  check(7, S.size, 1482);
}
// 8: 9 points on a circle, random non-crossing disjoint chords until stuck: exact expectation
{
  const chords = [];
  for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) chords.push([i, j]);
  const compatible = ([a, b], [c, d]) => a !== c && a !== d && b !== c && b !== d && ((a < c && c < b) === (a < d && d < b));
  const g = (a, b) => (b ? g(b, a % b) : a);
  const memo = new Map();
  const f = list => {
    const key = list.slice().sort((x, y) => x - y).join(',');
    if (memo.has(key)) return memo.get(key);
    const next = [];
    chords.forEach((c, i) => { if (list.every(k => compatible(c, chords[k]))) next.push(i); });
    let n = 0n, d = 1n;
    for (const i of next) { const [p, q] = f(list.concat(i)); n = n * q + p * d; d *= q; const h = g(n, d); if (h) { n /= h; d /= h; } }
    let res = [0n, 1n];
    if (next.length) { d *= BigInt(next.length); n += d; const h = g(n, d); res = [n / h, d / h]; }
    memo.set(key, res);
    return res;
  };
  const [n, d] = f([]);
  check(8, n + '/' + d, '169/45', n === 169n && d === 45n);
}
// 9: moves P -> rotate(P + (1,0)); minimise |x_0 + ... + x_890|
{
  // lower bound: the sum equals (|P_891|^2 - 891)/2 with x+y of P_891 odd and |x|+|y| <= 891
  let bound = 1e18;
  for (let x = -891; x <= 891; x++) for (let y = -891; y <= 891; y++) {
    if (Math.abs(x) + Math.abs(y) > 891 || ((x + y) & 1) === 0) continue;
    bound = Math.min(bound, Math.abs(x * x + y * y - 891) / 2);
  }
  // exhaustive check of the identity for all move sequences of length 9
  let idOk = true;
  for (let code = 0; code < 4 ** 9; code++) {
    let x = 0, y = 0, c = code, sum = 0;
    for (let k = 0; k < 9; k++) {
      sum += x; x += 1;
      for (let r = c % 4; r > 0; r--) [x, y] = [-y, x];
      c = Math.floor(c / 4);
    }
    if (2 * sum !== x * x + y * y - 9) idOk = false;
  }
  // explicit sequence of 890 moves attaining the bound
  const turns = [];
  for (let i = 0; i < 425; i++) turns.push(2, 0); // go to (-1,0), then back to the origin
  for (let i = 0; i < 16; i++) turns.push(i === 15 ? 1 : 0);
  for (let i = 0; i < 24; i++) turns.push(0);
  let x = 0, y = 0, sum = 0;
  for (const t of turns) {
    x += 1;
    for (let r = 0; r < t; r++) [x, y] = [-y, x];
    sum += x;
  }
  check(9, bound, 5, bound === 5 && idOk && turns.length === 890 && Math.abs(sum) === 5);
}
// 10: strings of length 30 that some cyclic shift maps to themselves or to their complement
{
  const found = new Set();
  for (let k = 1; k < 30; k++) for (const flip of [0, 1]) {
    const par = [...Array(30).keys()], rel = new Array(30).fill(0);
    const find = i => { if (par[i] === i) return [i, 0]; const [r, p] = find(par[i]); par[i] = r; rel[i] ^= p; return [r, rel[i]]; };
    let ok = true;
    for (let i = 0; i < 30; i++) {
      const [a, pa] = find(i), [b, pb] = find((i + k) % 30);
      if (a === b) { if ((pa ^ pb) !== flip) ok = false; } else { par[a] = b; rel[a] = pa ^ pb ^ flip; }
    }
    if (!ok) continue;
    const info = [...Array(30).keys()].map(find);
    const roots = [...new Set(info.map(v => v[0]))];
    for (let m = 0; m < 2 ** roots.length; m++) {
      let s = 0;
      for (let i = 0; i < 30; i++) s |= (((m >> roots.indexOf(info[i][0])) & 1) ^ info[i][1]) << i;
      found.add(s);
    }
  }
  check(10, found.size, 66544);
}
// 11: AB = 6, trisection points D, E of BC with AD = 5, AE^2 = 40; area by Newton for C
{
  let x = 2, y = 5;
  const F = (x, y) => [((12 + x) ** 2 + y * y) / 9 - 25, ((6 + 2 * x) ** 2 + 4 * y * y) / 9 - 40];
  for (let i = 0; i < 60; i++) {
    const [f, g] = F(x, y), h = 1e-6, [fx, gx] = F(x + h, y), [fy, gy] = F(x, y + h);
    const a = (fx - f) / h, b = (fy - f) / h, c = (gx - g) / h, d = (gy - g) / h, det = a * d - b * c;
    x -= (d * f - b * g) / det; y -= (a * g - c * f) / det;
  }
  const [f, g] = F(x, y);
  check(11, 3 * Math.abs(y), 27, Math.abs(f) + Math.abs(g) < 1e-8 && Math.abs(3 * Math.abs(y) - 27) < 1e-6);
}
// 12: distinct positive integers with sum 100, maximum product of (a-1): enumerate all of them
{
  let best = 0n;
  const rec = (min, rest, prod) => {
    if (rest === 0) { if (prod > best) best = prod; return; }
    for (let a = min; a <= rest; a++) rec(a + 1, rest - a, prod * BigInt(a - 1));
  };
  rec(1, 100, 1n);
  check(12, String(best), '3353011200', best === 3353011200n);
}
console.log(allOk ? 'ALL OK' : 'SOME NG');
