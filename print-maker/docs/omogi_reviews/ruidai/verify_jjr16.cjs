// Independent check of jjr16 answers: node docs/omogi_reviews/ruidai/verify_jjr16.cjs
const fs = require('fs');
const path = require('path');
let set;
new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr16.js'), 'utf8'))({ reg: (s) => { set = s; } });
const items = set.blocks[0].items;
let allOk = items.length === 12;
function check(k, computed, expected, tex) {
  const ok = Math.abs(computed - expected) < 1e-9 && items[k - 1].a === tex;
  if (!ok) allOk = false;
  console.log(`問${k}: ${computed} / ${items[k - 1].a} ${ok ? 'OK' : 'NG'}`);
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const angle = (p, q, r) => {
  const u = [p[0] - q[0], p[1] - q[1]], v = [r[0] - q[0], r[1] - q[1]];
  return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI;
};

// 1: regular octagon A..H, equilateral ABP with P on the side of the centre
{
  const V = [...Array(8).keys()].map((i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
  const [A, B, C] = V, H = V[7];
  const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const side = Math.hypot(A[0] - B[0], A[1] - B[1]);
  const d = Math.hypot(...M);
  const h = side * Math.sqrt(3) / 2;
  const P = [M[0] * (1 - h / d), M[1] * (1 - h / d)];
  check(1, angle(H, P, C), 165, '$165^\\circ$');
}
// 2: exact half-up rounding
{
  const rd = (p, q) => Math.floor((2 * p + q) / (2 * q));
  let s = 0;
  for (let n = 1; n <= 100000; n++) if (rd(n, 7) - rd(n, 11) === 10) s += n;
  check(2, s, 3850, '$3850$');
}
// 3: trace every ladder
{
  let good = 0;
  for (let w = 0; w < 81; w++) {
    const bars = [w % 3, Math.floor(w / 3) % 3, Math.floor(w / 9) % 3, Math.floor(w / 27) % 3];
    let all = true;
    for (let s = 0; s < 4; s++) {
      let x = s;
      for (const b of bars) { if (x === b) x = b + 1; else if (x === b + 1) x = b; }
      if (x !== s) all = false;
    }
    if (all) good++;
  }
  check(3, good / 81, 17 / 81, '$\\frac{17}{81}$');
}
// 4
{
  let s = 0;
  for (let n = 1; n <= 100; n++) { let m = n; while (m % 3 === 0) m /= 3; s += m; }
  check(4, s, 3782, '$3782$');
}
// 5: centre (r,r); internal tangency |OM| = R - r. Scan for all positive roots.
{
  const f = (r) => Math.hypot(r - 4, r - 7.5) - (8.5 - r);
  const roots = [];
  let prev = f(0.01);
  for (let i = 2; i <= 850; i++) {
    const cur = f(i / 100);
    if ((prev < -1e-12 && cur >= -1e-12) || (prev > 1e-12 && cur <= 1e-12)) {
      let lo = (i - 1) / 100, hi = i / 100;
      for (let t = 0; t < 80; t++) { const m = (lo + hi) / 2; if (f(m) * f(lo) <= 0) hi = m; else lo = m; }
      roots.push(lo);
    }
    prev = cur;
  }
  check(5, roots.length === 1 && roots[0] <= 8 ? +roots[0].toFixed(9) : NaN, 6, '$6$');
}
// 6: all 8! seedings
{
  let total = 0, count = 0;
  const perm = (arr, rest) => {
    if (!rest.length) {
      let r = arr;
      while (r.length > 2) { const nx = []; for (let i = 0; i < r.length; i += 2) nx.push(Math.min(r[i], r[i + 1])); r = nx; }
      total += r[0] + r[1]; count++; return;
    }
    for (const x of rest) perm([...arr, x], rest.filter((y) => y !== x));
  };
  perm([], [1, 2, 3, 4, 5, 6, 7, 8]);
  check(6, total / count, 18 / 5, '$\\frac{18}{5}$');
}
// 7: simulate the shuffle (index 0 = top)
{
  const start = [...Array(19).keys()].map((i) => i + 1);
  let d = start, k = 0;
  do {
    const piles = [[], [], []];
    d.forEach((c, i) => piles[i % 3].unshift(c));
    let stack = piles[0];
    stack = piles[1].concat(stack);
    stack = piles[2].concat(stack);
    d = stack; k++;
  } while (d.join() !== start.join() && k < 10000);
  check(7, k, 52, '$52$ 回目');
}
// 8
{
  let s = 0;
  for (let m = 10; m < 100; m++) for (let n = m + 1; n < 100; n++) {
    let t = 0;
    for (let i = m; i <= n; i++) t += i;
    if (t === 100 * m + n) s += n;
  }
  check(8, s, 295, '$295$');
}
// 9: full game search, state (stones, opponent's last take)
{
  const memo = new Map();
  const win = (n, last) => {
    const key = n * 10 + last;
    if (!memo.has(key)) memo.set(key, [1, 4, 7].some((t) => t !== last && t <= n && !win(n - t, t)));
    return memo.get(key);
  };
  let cnt = 0, n = 0;
  while (cnt < 100) { n++; if (!win(n, 0)) cnt++; }
  check(9, n, 269, '$269$');
}
// 10: count k in 1..n with n | k^2 for each n
{
  let cnt = 0, n = 0;
  while (cnt < 20) {
    n++;
    let c = 0;
    for (let k = 1; k <= n; k++) if ((k * k) % n === 0) c++;
    if (c === 12) cnt++;
  }
  check(10, n, 4464, '$4464$');
}
// 11: scan all AB satisfying the triangle inequality for angle A = 3 angle B
{
  const a = 48, b = 27;
  const f = (c) => Math.acos((b * b + c * c - a * a) / (2 * b * c)) - 3 * Math.acos((a * a + c * c - b * b) / (2 * a * c));
  const roots = [];
  let prev = f(a - b + 1e-6);
  let px = a - b + 1e-6;
  for (let i = 1; i <= 53999; i++) {
    const x = a - b + i / 1000 + 1e-7;
    if (x >= a + b) break;
    const cur = f(x);
    if (prev * cur <= 0) {
      let lo = px, hi = x;
      for (let t = 0; t < 80; t++) { const m = (lo + hi) / 2; if (f(m) * f(lo) <= 0) hi = m; else lo = m; }
      roots.push(lo);
    }
    prev = cur; px = x;
  }
  check(11, roots.length === 1 ? +roots[0].toFixed(8) : NaN, 35, '$35$');
}
// 問12
{
  const got = (function () {
    // a set and its complement never meet, so exactly one of each of the 16 pairs is taken
    let n = 0; for (let m = 0; m < 65536; m++) { const F = []; for (let i = 0; i < 16; i++) F.push((m >> i) & 1 ? 31 ^ i : i);
      if (F.every((x, i) => F.every((y, j) => i === j || (x & y)))) n++; } return n; })();
  check(12, got, 81, '$81$ 通り');
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr16.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問12': '$81$ 通り',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(allOk ? 'ALL OK' : 'NG');
