// Independent brute-force / numeric check of every answer of omogi_jjr22.
'use strict';
const fs = require('fs'), path = require('path');
let set;
new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr22.js'), 'utf8'))({ reg: s => { set = s; } });
const items = set.blocks[0].items;
let allOk = items.length === 12;
// レビューで差し替えた問題。値の検算は review_jjr22_new.cjs（末尾で実行）。以下の旧問題の計算は使わない
const REPLACED = {"2":"$3$","3":"$3003$ 通り","4":"$20$ 個","6":"$3500$ 通り","7":"$1314$ 個","8":"$526334$ 通り","9":"$200$ 通り","10":"$4\\sqrt{13}$","11":"$1022$ 通り","12":"$120$"};
function report(k, computed, expectedTex, extraOk = true) {
  if (REPLACED[k]) return;
  const ok = extraOk && items[k - 1].a === expectedTex;
  if (!ok) allOk = false;
  console.log(`問${k}: ${computed} / ${items[k - 1].a} ${ok ? 'OK' : 'NG'}`);
}
const near = (x, y, eps = 1e-7) => Math.abs(x - y) < eps;
const gcd = (a, b) => b ? gcd(b, a % b) : a;

// 問1: every 5-digit number of the form 1+...+k
{
  let ans = null;
  for (let k = 1, t = 1; t <= 99999 && ans === null; k++, t += k)
    if (t >= 10000 && [...String(t)].reduce((s, c) => s + +c, 0) === 12) ans = t;
  report(1, ans, `$${ans}$`);
}
// 問2: coordinates for several radii of the small circle
{
  const got = [];
  for (const r of [2.5, 3, 4.7, 8, 20]) {
    const R = Math.sqrt(r * r + 36); // half of AE = sqrt(R^2 - r^2) = 6
    const ratio = h => Math.sqrt(R * R - h * h) / Math.sqrt(r * r - h * h); // half AB / half CD on the line y=h
    let lo = 0, hi = r - 1e-12;
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (ratio(m) < 3) lo = m; else hi = m; }
    const h = lo, X = Math.sqrt(R * R - h * h), x = Math.sqrt(r * r - h * h);
    const AC = X - x, CD = 2 * x, DB = X - x;
    if (near(AC, CD, 1e-6) && near(CD, DB, 1e-6)) got.push(2 * X);
  }
  report(2, got.map(v => v.toFixed(7)).join(','), '$9\\sqrt{2}$', got.length === 5 && got.every(v => near(v, 9 * Math.SQRT2, 1e-6)));
}
// 問3: all rows with 8 black stones among 20
{
  let cnt = 0;
  for (let m = 0; m < 1 << 20; m++) { // bit set = black
    let ones = 0;
    for (let t = m; t; t &= t - 1) ones++;
    if (ones !== 8) continue;
    let left = 0, right = 0;
    for (let i = 0; i < 20; i++) if (m >> i & 1) {
      if (i > 0 && !(m >> (i - 1) & 1)) left++;
      if (i < 19 && !(m >> (i + 1) & 1)) right++;
    }
    if (left > right) cnt++;
  }
  report(3, cnt, `$${cnt}$ 通り`);
}
// 問4: every integer part 0..1000; fractional part must be 36/n < 1 and terminating
{
  let cnt = 0;
  for (let n = 1; n <= 1000; n++) {
    if (36 >= n) continue;
    let den = n / gcd(n, 36);
    while (den % 2 === 0) den /= 2;
    while (den % 5 === 0) den /= 5;
    if (den === 1) cnt++;
  }
  report(4, cnt, `$${cnt}$ 個`);
}
// 問5: coordinates B=(0,0), A=(0,3), C=(c,0), CD perpendicular to AC, D on the line y=x
{
  const quad = c => { const s = c / (c - 3); return { s, P: [[0, 3], [0, 0], [c, 0], [c + 3 * s, c * s]] }; };
  const convex = P => {
    const z = P.map((p, i) => { const q = P[(i + 1) % 4], r = P[(i + 2) % 4]; return (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]); });
    return z.every(v => v > 1e-9) || z.every(v => v < -1e-9);
  };
  const shoelace = P => Math.abs(P.reduce((t, p, i) => { const q = P[(i + 1) % 4]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const sols = [];
  // similar triangles: CD/AC equals BC/AB or AB/BC
  for (const f of [c => quad(c).s - c / 3, c => quad(c).s - 3 / c]) {
    for (let x = 0.0007; x < 200; x += 0.0131) {
      const y = x + 0.0131;
      if ((x - 3) * (y - 3) <= 0 || f(x) * f(y) >= 0) continue;
      let lo = x, hi = y;
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
      const q = quad(lo);
      if (convex(q.P)) sols.push(shoelace(q.P));
    }
  }
  report(5, sols.map(v => v.toFixed(7)).join(','), '$54$', sols.length === 1 && near(sols[0], 54, 1e-6));
}
// 問6: for each prime, enumerate exponent vectors with minimum 0
{
  const m = [10, 12, 15, 18, 20];
  const v = (x, p) => { let e = 0; while (x % p === 0) { x /= p; e++; } return e; };
  let total = 1;
  for (const p of [2, 3, 5]) {
    const k = m.map(x => v(x, p)), K = 9;
    let cnt = 0;
    for (let code = 0; code < K ** 5; code++) {
      const e = [];
      let t = code;
      for (let i = 0; i < 5; i++) { e.push(t % K); t = Math.floor(t / K); }
      if (Math.min(...e) === 0 && e.every((x, i) => e[(i + 1) % 5] <= x + k[i])) cnt++;
    }
    total *= cnt;
  }
  report(6, total, `$${total}$ 組`);
}
// 問7: move the actual people for small n, then the same recursion up to 10^6
{
  const isSq = x => { const r = Math.round(Math.sqrt(x)); return r * r === x; };
  const simulate = n => {
    let row = [...Array(n).keys()];
    for (let op = 1; ; op++) {
      const next = row.filter((_, i) => !isSq(i + 1));
      if (!next.includes(n - 1)) return op;
      row = next;
    }
  };
  const T = new Int32Array(1000001);
  let cnt = 0, same = true;
  for (let n = 1; n <= 1000000; n++) {
    const r = Math.floor(Math.sqrt(n));
    T[n] = r * r === n ? 1 : 1 + T[n - r];
    if (n <= 3000 && T[n] !== simulate(n)) same = false;
    if (T[n] === 100) cnt++;
  }
  report(7, cnt, `$${cnt}$ 個`, same);
}
// 問8: row-by-row transfer for n = 2..10, compared with the closed form, which is then used at n = 100
{
  const count = n => {
    const succ = new Map();
    const next = row => {
      let s = succ.get(row);
      if (s) return s;
      s = [];
      const a = [...row].map(Number), b = [];
      (function rec(j) {
        if (j === n) { s.push(b.join('')); return; }
        for (let c = 0; c < 3; c++) {
          b[j] = c;
          if (j) {
            const w = [a[j - 1], a[j], b[j - 1], c];
            if (w.filter(x => x === 0).length !== 2 || w.filter(x => x === 1).length !== 1) continue;
          }
          rec(j + 1);
        }
      })(0);
      succ.set(row, s);
      return s;
    };
    let cur = new Map();
    for (let code = 0; code < 3 ** n; code++) cur.set(code.toString(3).padStart(n, '0'), 1);
    for (let i = 1; i < n; i++) {
      const nx = new Map();
      for (const [row, c] of cur) for (const r of next(row)) nx.set(r, (nx.get(r) || 0) + c);
      cur = nx;
    }
    let t = 0;
    for (const c of cur.values()) t += c;
    return t;
  };
  const f = n => 2n ** BigInt(n + 2) + 2n ** BigInt(n / 2 + 2) - 12n;
  let same = true;
  const seen = [];
  for (const n of [2, 4, 6, 8, 10]) { const c = count(n); seen.push(c); if (BigInt(c) !== f(n)) same = false; }
  report(8, `n=2..10: ${seen.join(',')} ; n=100: ${f(100)}`, '$2^{102}+2^{52}-12$ 通り', same && f(100) === 2n ** 102n + 2n ** 52n - 12n);
}
// 問9: depth-first search over all tours with 200 stations (pruned when an unvisited station becomes unreachable)
{
  const count = n => {
    const nb = [];
    for (let k = 1; k <= n; k++) nb.push([k + 1, k - 1, k % 2 ? k + 2 : k - 2].map(x => ((x - 1) % n + n) % n));
    const used = new Uint8Array(n), mark = new Int32Array(n), st = new Int32Array(n);
    let cnt = 0, stamp = 0;
    const reachable = (from, rest) => {
      stamp++;
      let top = 0, found = 0;
      st[top++] = from;
      while (top) for (const y of nb[st[--top]]) if (!used[y] && mark[y] !== stamp) { mark[y] = stamp; st[top++] = y; found++; }
      return found === rest;
    };
    used[0] = 1;
    (function rec(k, len) {
      if (len === n) { cnt++; return; }
      if (!reachable(k, n - len)) return;
      for (const t of nb[k]) if (!used[t]) { used[t] = 1; rec(t, len + 1); used[t] = 0; }
    })(0, 1);
    return cnt;
  };
  let same = true;
  for (let n = 4; n <= 40; n += 2) if (count(n) !== n * (n + 2) / 4) same = false;
  const ans = count(200);
  report(9, ans, `$${ans}$ 通り`, same);
}
// 問10: coordinates, Newton's method in (AB, angle B)
{
  const B = [0, 0], C = [12, 0], D = [1, 0], E = [9, 0];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], cross = (p, q) => p[0] * q[1] - p[1] * q[0];
  const meet = (p, d, q, e) => { const t = cross(sub(q, p), e) / cross(d, e); return [p[0] + t * d[0], p[1] + t * d[1]]; };
  const circle = (p, q, r) => { // centre and squared radius
    const a = sub(q, p), b = sub(r, p), d = 2 * cross(a, b), aa = a[0] ** 2 + a[1] ** 2, bb = b[0] ** 2 + b[1] ** 2;
    const x = (b[1] * aa - a[1] * bb) / d, y = (a[0] * bb - b[0] * aa) / d;
    return { o: [p[0] + x, p[1] + y], r2: x * x + y * y };
  };
  const pow = (c, x) => (x[0] - c.o[0]) ** 2 + (x[1] - c.o[1]) ** 2 - c.r2;
  const res = (c, t) => {
    const A = [c * Math.cos(t), c * Math.sin(t)];
    const F = meet(D, sub(C, A), E, sub(B, A));
    return [pow(circle(A, B, C), F) / 100, pow(circle(D, E, F), [A[0] / 2, A[1] / 2]) / 100];
  };
  const sols = [];
  for (let c0 = 3; c0 <= 24; c0 += 1.5) for (let t0 = 0.15; t0 < 3; t0 += 0.2) {
    let c = c0, t = t0;
    for (let i = 0; i < 60; i++) {
      const r = res(c, t), h = 1e-7, rc = res(c + h, t), rt = res(c, t + h);
      const a = (rc[0] - r[0]) / h, b = (rt[0] - r[0]) / h, cc = (rc[1] - r[1]) / h, d = (rt[1] - r[1]) / h, det = a * d - b * cc;
      c -= (r[0] * d - b * r[1]) / det; t -= (a * r[1] - r[0] * cc) / det;
      if (!(c > 0 && c < 1000 && t > 0 && t < Math.PI)) break;
    }
    if (c > 0 && c < 1000 && t > 0.01 && t < Math.PI - 0.01 && Math.hypot(...res(c, t)) < 1e-9 && !sols.some(s => near(s[0], c, 1e-5) && near(s[1], t, 1e-5))) sols.push([c, t]);
  }
  report(10, sols.map(s => s[0].toFixed(8)).join(','), '$3\\sqrt{13}$', sols.length === 1 && near(sols[0][0], 3 * Math.sqrt(13), 1e-6));
}
// 問11: all 10! seatings
{
  const n = 10, p = [], used = [], words = new Set();
  (function rec(i) {
    if (i === n) {
      let w = 0, up = 0, down = 0;
      for (let k = 0; k < n; k++) {
        const s = Math.sign(p[k] - k);
        if (s > 0) up++; if (s < 0) down++;
        w = w * 3 + s + 1;
      }
      if (up === down) words.add(w);
      return;
    }
    for (let j = 0; j < n; j++) if (!used[j]) { used[j] = 1; p[i] = j; rec(i + 1); used[j] = 0; }
  })(0);
  report(11, words.size, `$${words.size}$ 通り`);
}
// 問12: exact search on the state (x_i, a_i mod 3*2^n) for n <= 12; residues mod 3 for n = 100
{
  const exact = n => {
    const M = 3 * 2 ** n, xs = [];
    for (let a = 0; a <= n; a++) for (const b of [1, 3]) xs.push(b * 2 ** a);
    const len = xs.map(x => x.toString(2).length), memo = new Map(), busy = new Set();
    const best = (i, r) => {
      const key = i * M + r;
      if (memo.has(key)) return memo.get(key);
      if (busy.has(key)) throw new Error('cycle');
      busy.add(key);
      const nr = (r * 2 ** len[i] + xs[i]) % M;
      let m = 1;
      for (let j = 0; j < xs.length; j++) if (j !== i && nr % xs[j] === 0) m = Math.max(m, 1 + best(j, nr));
      busy.delete(key);
      memo.set(key, m);
      return m;
    };
    let res = 0;
    xs.forEach((x, i) => { for (let r = 0; r < M; r += x) res = Math.max(res, best(i, r)); });
    return res;
  };
  const mod3 = n => { // uses only: the exponent of 2 never increases
    const memo = new Map();
    const best = (al, b, r) => {
      const key = `${al},${b},${r}`;
      if (memo.has(key)) return memo.get(key);
      const L = al + 1 + b, x = (b ? 0 : (al % 2 ? 2 : 1));
      const nr = (r * (L % 2 ? 2 : 1) + x) % 3;
      let m = 1;
      for (let a2 = al; a2 >= 0; a2--) for (const b2 of [0, 1]) {
        if ((a2 === al && b2 === b) || (b2 === 1 && nr !== 0)) continue;
        m = Math.max(m, 1 + best(a2, b2, nr));
      }
      memo.set(key, m);
      return m;
    };
    let res = 0;
    for (let al = n; al >= 0; al--) for (const b of [0, 1]) for (let r = 0; r < 3; r++) if (!(b && r)) res = Math.max(res, best(al, b, r));
    return res;
  };
  let same = true;
  for (let n = 1; n <= 12; n++) if (exact(n) !== mod3(n)) same = false;
  const ans = mod3(100);
  report(12, ans, `$${ans}$`, same);
}
for (const k of Object.keys(REPLACED)) if (items[k - 1].a !== REPLACED[k]) { allOk = false; console.log(`問${k}: ${items[k - 1].a} NG`); }
if (allOk && !require('./review_jjr22_new.cjs')) allOk = false;
console.log(allOk ? 'ALL OK' : 'FAILED');
if (!allOk) process.exit(1);
