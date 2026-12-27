// jjr12: independent brute-force / numeric check of every answer
const fs = require('fs'), path = require('path');
let set;
new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr12.js'), 'utf8'))({ reg: s => { set = s; } });
const items = set.blocks[0].items;
let ok = items.length === 12;
function report(k, computed, expectStr, good) {
  const inFile = items[k - 1].a;
  const pass = good && inFile === expectStr;
  if (!pass) ok = false;
  console.log(`問${k}: ${computed} / ${inFile} ${pass ? 'OK' : 'NG'}`);
}
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const mul = (p, t) => [p[0] * t, p[1] * t], dot = (p, q) => p[0] * q[0] + p[1] * q[1];
const cr = (p, q) => p[0] * q[1] - p[1] * q[0], len = p => Math.hypot(p[0], p[1]);
const dist = (p, q) => len(sub(p, q));
const foot = (p, a, b) => { const d = sub(b, a); return add(a, mul(d, dot(sub(p, a), d) / dot(d, d))); };
const meet = (p, d, q, e) => add(p, mul(d, cr(sub(q, p), e) / cr(d, e)));
function circum(a, b, c) {
  const B = sub(b, a), C = sub(c, a), D = 2 * cr(B, C);
  return add(a, [(C[1] * dot(B, B) - B[1] * dot(C, C)) / D, (B[0] * dot(C, C) - C[0] * dot(B, B)) / D]);
}
const near = (x, y) => Math.abs(x - y) < 1e-7;

{ // Q1: acute triangles with AB=26, angle C = acos(5/13)
  const A = [0, 0], B = [26, 0], g = Math.acos(5 / 13), vals = [];
  let good = true;
  for (let al = Math.PI / 2 - g + 0.02; al < Math.PI / 2 - 0.02; al += 0.03) {
    const b = 26 * Math.sin(Math.PI - al - g) / Math.sin(g);
    const C = [b * Math.cos(al), b * Math.sin(al)];
    const D = foot(A, B, C), E = foot(B, C, A), M = [13, 0];
    const h = dist(M, foot(M, D, E));
    if (!near(dist(D, E), 10) || !near(h, 12)) good = false;
    vals.push(h);
  }
  report(1, vals[0].toFixed(6), '$12$', good && vals.length > 3);
}
{ // Q2: all digit triples against the exact product
  let p = 1n;
  for (let k = 1n; k <= 31n; k += 2n) p *= k;
  const res = [];
  for (let A = 0; A <= 9; A++) for (let B = 0; B <= 9; B++) for (let C = 0; C <= 9; C++)
    if (`191898${A}83${B}62510${C}25` === String(p)) res.push([A, B, C].join(','));
  report(2, res.join(' | '), '$A=7,\\ B=9,\\ C=6$', res.length === 1 && res[0] === '7,9,6' && String(p).length === 18);
}
{ // Q3: all 3^10 words, every maximal run of odd length
  let cnt = 0;
  for (let m = 0; m < 3 ** 10; m++) {
    let x = m, prev = -1, run = 0, good = true;
    for (let i = 0; i < 10; i++) {
      const c = x % 3; x = Math.floor(x / 3);
      if (c === prev) run++;
      else { if (prev >= 0 && run % 2 === 0) good = false; prev = c; run = 1; }
    }
    if (good && run % 2 === 1) cnt++;
  }
  report(3, cnt, '$7134$ 通り', cnt === 7134);
}
{ // Q4: all BC in (2,14) with C - B = 90 degrees
  const f = a => Math.acos((a * a + 36 - 64) / (12 * a)) - Math.acos((a * a + 64 - 36) / (16 * a)) - Math.PI / 2;
  const roots = [];
  let prev = 2 + 1e-9;
  for (let i = 1; i <= 12000; i++) {
    const a = 2 + i * 0.001 - (i === 12000 ? 1e-9 : 0);
    if (f(prev) * f(a) < 0) {
      let lo = prev, hi = a;
      for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
      roots.push(lo);
    }
    prev = a;
  }
  report(4, roots.map(r => r.toFixed(6)).join(','), '$\\frac{14}{5}$', roots.length === 1 && near(roots[0], 14 / 5));
}
{ // Q5: all divisor chains with sum exactly 1000
  let best = 0;
  const go = (last, sum, n) => {
    if (sum === 1000) best = Math.max(best, n);
    for (let x = 2 * last; sum + x <= 1000; x += last) go(x, sum + x, n + 1);
  };
  for (let a = 1; a <= 1000; a++) go(a, a, 1);
  report(5, best, '$8$', best === 8);
}
{ // Q7: fill the 2x8 board cell by cell with monominoes and L-trominoes
  const N = 8, used = Array(2 * N).fill(false); let cnt = 0;
  const go = () => {
    let i = 0; while (i < 2 * N && used[i]) i++; // cell i = (column i>>1, row i&1)
    if (i === 2 * N) { cnt++; return; }
    used[i] = true; go(); used[i] = false;
    for (let x = 0; x + 1 < N; x++) for (let miss = 0; miss < 4; miss++) {
      const cells = [2 * x, 2 * x + 1, 2 * x + 2, 2 * x + 3].filter((_, k) => k !== miss);
      if (!cells.includes(i) || cells.some(c => used[c])) continue;
      cells.forEach(c => { used[c] = true; }); go(); cells.forEach(c => { used[c] = false; });
    }
  };
  go();
  report(7, cnt, '$1793$ 通り', cnt === 1793);
}
{ // Q8: for several angles, find PB/PA = r giving AB=10, CE=9
  let good = true; const vals = [];
  for (const th of [0.3, 0.7, 1.1, 1.9, 2.6]) {
    const build = r => {
      const P = [0, 0], A = [1, 0], u = [Math.cos(th), Math.sin(th)];
      const B = mul(u, r), C = mul(u, 1 / r), h = [Math.cos(th / 2), Math.sin(th / 2)];
      const D = meet(P, h, A, sub(B, A)), E = meet(P, h, A, sub(C, A)), s = 10 / dist(A, B);
      const O = circum(A, B, C);
      return { CE: dist(C, E) * s, AD: dist(A, D) * s, tan: dot(sub(A, O), sub(A, P)) };
    };
    const roots = [];
    for (let i = 1; i < 999; i++) {
      let lo = i / 1000, hi = (i + 1) / 1000;
      if ((build(lo).CE - 9) * (build(hi).CE - 9) <= 0) {
        for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if ((build(lo).CE - 9) * (build(m).CE - 9) <= 0) hi = m; else lo = m; }
        roots.push(lo);
      }
    }
    if (roots.length !== 1) good = false;
    const q = build(roots[0]);
    if (!near(q.AD, 6) || Math.abs(q.tan) > 1e-7) good = false;
    vals.push(q.AD);
  }
  report(8, vals[0].toFixed(6), '$6$', good);
}
{ // Q9: minimax DP over the number of remaining candidates (any yes/no question = a split)
  const M = [0, 0];
  for (let n = 2; n <= 200; n++) {
    let best = Infinity;
    for (let k = 1; k < n; k++) best = Math.min(best, Math.max(100 + M[k], 200 + M[n - k]));
    M[n] = best;
  }
  report(9, M[200], '$1200$ 円', M[200] === 1200);
}
{ // Q10: every y up to 2e6, exact check by prime exponents
  const Y = 2e6, L = 1.7e7, spf = new Int32Array(L);
  for (let i = 2; i < L; i++) if (!spf[i]) for (let j = i; j < L; j += i) if (!spf[j]) spf[j] = i;
  const fac = n => { const m = new Map(); while (n > 1) { const p = spf[n]; m.set(p, (m.get(p) || 0) + 1); n /= p; } return m; };
  const sol = [];
  for (let y = 1; y <= Y; y++) {
    const t = 8 * y * Math.log(y);
    let x = Math.max(1, 8 * y);
    if (y > 1) for (let k = 0; k < 60; k++) x -= (x * Math.log(x) - t) / (Math.log(x) + 1);
    else x = 1;
    const xi = Math.round(x);
    if (Math.abs(xi * Math.log(xi) - t) > 1e-6 * (t + 1)) continue;
    const fx = fac(xi), fy = fac(y);
    const primes = new Set([...fx.keys(), ...fy.keys()]);
    if ([...primes].every(p => xi * (fx.get(p) || 0) === 8 * y * (fy.get(p) || 0))) sol.push(`(${xi},${y})`);
  }
  const want = [[1, 1], [16, 4], [1296, 216], [7 ** 8, 7 ** 7]].map(([a, b]) => `(${a},${b})`).join(' ');
  report(10, sol.join(' '), '$(1,1),\\ (16,4),\\ (1296,216),\\ (7^8,7^7)$', sol.join(' ') === want);
}
{ // Q11: every sequence in {1..8}^8, number of operations until it stops changing
  const s = new Int32Array(8), t = new Int32Array(8), c = new Int32Array(9);
  let max = 0, cnt = 0;
  for (let m = 0; m < 8 ** 8; m++) {
    for (let i = 0, x = m; i < 8; i++, x >>= 3) s[i] = (x & 7) + 1;
    let k = 0;
    for (;;) {
      c.fill(0);
      for (let i = 0; i < 8; i++) c[s[i]]++;
      let same = true;
      for (let i = 0; i < 8; i++) { t[i] = c[s[i]]; if (t[i] !== s[i]) same = false; }
      if (same) break;
      s.set(t); k++;
    }
    if (k > max) { max = k; cnt = 1; } else if (k === max) cnt++;
  }
  report(11, `${cnt} (max ${max})`, '$705600$ 通り', max === 4 && cnt === 705600);
}
{ // Q12: triangles with b > c, incircle touch points from coordinates
  let good = true; const vals = [];
  for (const [a, b, c] of [[7, 8, 5], [6, 7, 4], [10, 9, 4], [5, 13, 12], [9, 11, 5]]) {
    const B = [0, 0], C = [a, 0], x = (c * c + a * a - b * b) / (2 * a), A = [x, Math.sqrt(c * c - x * x)];
    const I = mul(add(add(mul(A, a), mul(B, b)), mul(C, c)), 1 / (a + b + c));
    const D = foot(I, B, C), E = foot(I, C, A), F = foot(I, A, B);
    const T = meet(E, sub(F, E), B, sub(C, B));
    const u = sub(A, D), tg = -2 * dot(sub(D, I), u) / dot(u, u), G = add(D, mul(u, tg));
    const want = (a + b - c) * (a - b + c) / (2 * (b - c));
    if (!(tg > 1e-6 && tg < 1) || !near(dist(G, I), dist(D, I)) || !near(dist(T, G), want) || T[0] >= 0) good = false;
    vals.push(dist(T, G));
  }
  report(12, vals.map(v => v.toFixed(4)).join(','), '$\\frac{(a+b-c)(a-b+c)}{2(b-c)}$', good);
}
// 問6
{
  const got = (function () {
    let out = ''; for (let a = 1; a <= 450; a++) for (let b = 1; b < a; b++) if (a % b === 0 && 2 * a + a * b + a / b === 450) out += `(${a},${b})`; return out; })();
  report(6, got, '$(28,14),\\ (72,4),\\ (100,2)$', got === '(28,14)(72,4)(100,2)');
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr12.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問6': '$(28,14),\\ (72,4),\\ (100,2)$',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(ok ? 'ALL OK' : 'FAILED');
if (!ok) process.exit(1);
