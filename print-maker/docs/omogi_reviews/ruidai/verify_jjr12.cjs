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
{ // Q2
  const res = [];
  for (let n = 1000; n <= 9999; n++) {
    if (String(n).split('').reduce((s, c) => s + +c, 0) !== 27) continue;
    let d = 0; for (let i = 1; i <= n; i++) if (n % i === 0) d++;
    if (d === 14) res.push(n);
  }
  report(2, res.join(','), '$9477$', res.length === 1 && res[0] === 9477);
}
{ // Q3
  let cnt = 0;
  for (let m = 0; m < 3 ** 8; m++) {
    let x = m, p = 0;
    for (let i = 0; i < 8; i++) { p = (p + [1, 9, 5][x % 3]) % 10; x = Math.floor(x / 3); }
    if (p === 0) cnt++;
  }
  report(3, cnt, '$1331$ 通り', cnt === 1331);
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
{ // Q6
  const sol = [];
  for (let a = 1; a <= 3000; a++) for (let b = 1; b <= 3000; b++)
    if (a * a + a * b - 2 * b * b - a + 7 * b === 66) sol.push(`(${a},${b})`);
  report(6, sol.join(' '), '$(7,3),\\ (7,4),\\ (11,11)$', sol.join(' ') === '(7,3) (7,4) (11,11)');
}
{ // Q7: all pairings of 12 points
  let cnt = 0;
  const pairs = [], used = Array(12).fill(false);
  const cross = ([a, b], [c, d]) => (a < c && c < b && b < d) || (c < a && a < d && d < b);
  const go = () => {
    const i = used.indexOf(false);
    if (i < 0) { if (pairs.every(p => pairs.filter(q => cross(p, q)).length <= 1)) cnt++; return; }
    used[i] = true;
    for (let j = i + 1; j < 12; j++) if (!used[j]) { used[j] = true; pairs.push([i, j]); go(); pairs.pop(); used[j] = false; }
    used[i] = false;
  };
  go();
  report(7, cnt, '$979$ 通り', cnt === 979);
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
{ // Q11
  let cnt = 0;
  for (let m = 0; m < 6 ** 6; m++) {
    const f = []; let x = m;
    for (let i = 0; i < 6; i++) { f.push(x % 6); x = Math.floor(x / 6); }
    let good = true;
    for (let s = 0; s < 6 && good; s++) { const y = f[f[f[s]]]; if (f[f[f[y]]] !== y) good = false; }
    if (good) cnt++;
  }
  report(11, cnt, '$20727$ 通り', cnt === 20727);
}
{ // Q12
  let good = true; const vals = [];
  for (const [a, b, c] of [[7, 8, 5], [7, 5, 8], [10, 9, 4], [6, 4, 7], [9, 11, 5]]) {
    const B = [0, 0], C = [a, 0], x = (c * c + a * a - b * b) / (2 * a), A = [x, Math.sqrt(c * c - x * x)];
    const D = [a * c / (b + c), 0];
    const tx = (dot(A, A) - D[0] * D[0]) / (2 * (A[0] - D[0])), T = [tx, 0];
    const O = circum(A, B, C);
    const Fp = foot(A, O, T), F = sub(mul(Fp, 2), A);
    const onBoth = near(dist(F, T), dist(A, T)) && near(dist(F, O), dist(A, O)) && near(dist(T, A), dist(T, D));
    const want = a * c / Math.sqrt(2 * b * b + 2 * c * c - a * a);
    if (!onBoth || dist(F, A) < 1e-6 || !near(dist(B, F), want)) good = false;
    vals.push(dist(B, F));
  }
  report(12, vals.map(v => v.toFixed(4)).join(','), '$\\frac{ac}{\\sqrt{2b^2+2c^2-a^2}}$', good);
}
console.log(ok ? 'ALL OK' : 'FAILED');
if (!ok) process.exit(1);
