// Independent brute-force / numeric check of every answer of omogi_jjr23.
'use strict';
const fs = require('fs'), path = require('path');
let set;
new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr23.js'), 'utf8'))({ reg: s => { set = s; } });
const items = set.blocks[0].items;
let allOk = items.length === 12;
// レビューで差し替えた問題。値の検算は review_jjr23_new.cjs（末尾で実行）。以下の旧問題の計算は使わない
const REPLACED = {"5":"$2000000$ 輪","7":"$\\frac{3}{2}$","8":"$8$ 個","9":"$11$","11":"$53$","12":"$\\frac{176}{3^{30}}$"};
function report(k, computed, expectedTex, extraOk = true) {
  if (REPLACED[k]) return;
  const ok = extraOk && items[k - 1].a === expectedTex;
  if (!ok) allOk = false;
  console.log(`問${k}: ${computed} / ${items[k - 1].a} ${ok ? 'OK' : 'NG'}`);
}
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const near = (x, y, eps = 1e-7) => Math.abs(x - y) < eps;

// 問1: all 4 distinct positive integers with sum 1001
{
  let best = 0;
  for (let a = 1; 4 * a < 1001; a++) for (let b = a + 1; a + 3 * b < 1001; b++) {
    const g = gcd(a, b);
    if (g <= best) continue;
    for (let c = b + 1; a + b + 2 * c < 1001; c++) best = Math.max(best, gcd(gcd(g, c), 1001 - a - b - c));
  }
  report(1, best, `$${best}$`);
}
// 問2: all labellings of the cube vertices (values are at most 8-3=5)
{
  const faces = [];
  for (let axis = 0; axis < 3; axis++) for (let side = 0; side < 2; side++)
    faces.push([0, 1, 2, 3, 4, 5, 6, 7].filter(v => ((v >> axis) & 1) === side));
  let cnt = 0; const x = new Array(8);
  for (let code = 0; code < 5 ** 8; code++) {
    let t = code;
    for (let i = 0; i < 8; i++) { x[i] = t % 5 + 1; t = Math.floor(t / 5); }
    if (faces.every(f => x[f[0]] + x[f[1]] + x[f[2]] + x[f[3]] === 8)) cnt++;
  }
  report(2, cnt, `$${cnt}$ 通り`);
}
// 問3: coordinates. P=(0,0), B=(b,0), C=12v, D=25v, A = 2nd meeting of circle BCD with the x-axis
{
  const solve = th => { // for a given angle at P find b with BQ // AC
    const v = [Math.cos(th), Math.sin(th)], C = [12 * v[0], 12 * v[1]], D = [25 * v[0], 25 * v[1]], Q = [9 * v[0], 9 * v[1]];
    const aOf = b => { // circle x^2+y^2+px+qy+r=0 through B, C, D; other x-axis root
      const M = [[b, 0, 1], [C[0], C[1], 1], [D[0], D[1], 1]];
      const rhs = [-b * b, -(C[0] ** 2 + C[1] ** 2), -(D[0] ** 2 + D[1] ** 2)];
      const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      const sol = [0, 1, 2].map(j => det(M.map((row, i) => row.map((e, k) => k === j ? rhs[i] : e))) / det(M));
      return -sol[0] - b;
    };
    const f = b => (Q[0] - b) * (C[1] - 0) - Q[1] * (C[0] - aOf(b));
    const roots = [];
    let prev = null;
    for (let b = 0.5013; b < 60; b += 0.0507) {
      const val = f(b);
      if (prev !== null && val * prev.val < 0) {
        let lo = prev.b, hi = b;
        for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
        const a = aOf(lo);
        if (a > lo && Math.abs(f(lo)) < 1e-6) roots.push({ b: lo, a });
      }
      prev = { b, val };
    }
    return roots.map(r => ({ ...r, BC: Math.hypot(C[0] - r.b, C[1]), AD: Math.hypot(D[0] - r.a, D[1]) }));
  };
  const found = [];
  let prev = null;
  for (let th = 0.02; th < 3.1; th += 0.01) {
    const r = solve(th);
    if (r.length !== 1) { prev = null; continue; }
    const g = r[0].BC - 6;
    if (prev && g * prev.g < 0) {
      let lo = prev.th, hi = th;
      for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if ((solve(lo)[0].BC - 6) * (solve(m)[0].BC - 6) <= 0) hi = m; else lo = m; }
      found.push(solve(lo)[0]);
    }
    prev = { th, g };
  }
  const ok = found.length > 0 && found.every(r => near(r.AD, 10, 1e-6));
  report(3, found.map(r => r.AD.toFixed(8)).join(','), '$10$', ok);
}
// 問4: all sets of six non-overlapping 2x2 tiles
{
  const R = 5, C = 7, pos = [];
  for (let i = 0; i + 1 < R; i++) for (let j = 0; j + 1 < C; j++) {
    const cells = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]];
    if (cells.some(([a, b]) => a === 2 && b === 1)) continue;
    pos.push(cells.reduce((m, [a, b]) => m | (1n << BigInt(a * C + b)), 0n));
  }
  let cnt = 0;
  (function rec(s, used, k) {
    if (k === 6) { cnt++; return; }
    for (let p = s; p < pos.length; p++) if (!(pos[p] & used)) rec(p + 1, used | pos[p], k + 1);
  })(0, 0n, 0);
  report(4, cnt, `$${cnt}$ 通り`);
}
// 問5: direct simulation for small N, run-length simulation (no pattern assumed) for N=10^12
{
  const naive = N => {
    let boxes = [N, N];
    for (let t = 0; t < N; t++) { const k = boxes.length; boxes = boxes.map(x => x - 1).filter(x => x > 0); boxes.push(k); }
    return boxes.length;
  };
  const fast = N => { // v = size of the box made at operation k; death times kept as intervals
    let k = 1, v = 2, head = 0;
    const q = [];
    const push = (lo, hi) => {
      if (q.length > head && q[q.length - 1][1] + 1 === lo) q[q.length - 1][1] = hi; else q.push([lo, hi]);
    };
    while (k <= N) {
      if (head < q.length && q[head][0] === k) {
        const hi = Math.min(q[head][1], N), len = hi - k + 1;
        if (hi === q[head][1]) head++; else q[head][0] = hi + 1;
        push(k + v, hi + v);
        k += len;
      } else {
        push(k + v, k + v);
        v++; k++;
      }
    }
    return v - 2;
  };
  let ok = true;
  for (const N of [2, 3, 5, 10, 37, 100, 1000, 4000]) if (naive(N) !== fast(N)) ok = false;
  const ans = fast(1e12);
  report(5, ans, `$${ans}$ 個`, ok);
}
// 問6: all (a, c) with b = a + c
{
  let cnt = 0;
  for (let c = 1; c < 10000; c++) for (let a = 1; a + c <= 10000; a++)
    if (a * a + c * c * c + 2 * c * c === a * c * c + 3 * (a + c)) cnt++;
  report(6, cnt, `$${cnt}$ 組`);
}
// 問7: coordinates. solve F on AB, E on AC from the three area ratios, then D
{
  const A = [0.7, 2.1], B = [0, 0], C = [3.3, 0];
  const lerp = (P, Q, t) => [P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])];
  const area = (P, Q, R) => Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0])) / 2;
  const meet = (P, Q, R, S) => {
    const d = (Q[0] - P[0]) * (S[1] - R[1]) - (Q[1] - P[1]) * (S[0] - R[0]);
    return lerp(P, Q, ((R[0] - P[0]) * (S[1] - R[1]) - (R[1] - P[1]) * (S[0] - R[0])) / d);
  };
  const res = (f, e) => {
    const F = lerp(A, B, f), E = lerp(A, C, e), P = meet(B, E, C, F);
    return [area(B, P, F) / area(B, P, C) - 15 / 45, area(C, P, E) / area(B, P, C) - 27 / 45];
  };
  const sols = [];
  for (let f0 = 0.1; f0 < 1; f0 += 0.2) for (let e0 = 0.1; e0 < 1; e0 += 0.2) {
    let f = f0, e = e0;
    for (let i = 0; i < 60; i++) {
      const r = res(f, e), h = 1e-7, rf = res(f + h, e), re = res(f, e + h);
      const a = (rf[0] - r[0]) / h, b = (re[0] - r[0]) / h, c = (rf[1] - r[1]) / h, d = (re[1] - r[1]) / h;
      const det = a * d - b * c;
      f -= (r[0] * d - b * r[1]) / det; e -= (a * r[1] - r[0] * c) / det;
      if (!(f > 0 && f < 1 && e > 0 && e < 1)) break;
    }
    if (f > 0 && f < 1 && e > 0 && e < 1 && Math.hypot(...res(f, e)) < 1e-9 && !sols.some(s => near(s[0], f) && near(s[1], e))) sols.push([f, e]);
  }
  const ratios = [];
  for (const [f, e] of sols) {
    const F = lerp(A, B, f), E = lerp(A, C, e), P = meet(B, E, C, F);
    const unit = 45 / area(B, P, C);
    const g = d => area(lerp(B, C, d), E, F) * unit - 31;
    for (let i = 0; i < 1000; i++) {
      let lo = i / 1000, hi = (i + 1) / 1000;
      if (g(lo) * g(hi) < 0) {
        for (let j = 0; j < 60; j++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; }
        ratios.push(lo / (1 - lo));
      }
    }
  }
  report(7, ratios.map(x => x.toFixed(9)).join(','), '$\\frac{7}{5}$', sols.length === 1 && ratios.length === 1 && near(ratios[0], 7 / 5, 1e-6));
}
// 問8: lemma by brute force for n=8 (residues mod lcm(1..3)=6), then the criterion for 6..100 with BigInt
{
  let lemma = true;
  const x = new Array(8);
  for (let code = 0; code < 6 ** 8; code++) {
    let t = code;
    for (let i = 0; i < 8; i++) { x[i] = t % 6; t = Math.floor(t / 6); }
    let P = true;
    for (let i = 0; P && i < 8; i++) for (let j = i + 1; P && j < 8; j++) {
      if ((x[i] + x[j]) % 2) P = false;
      for (let k = j + 1; P && k < 8; k++) if ((x[i] + x[j] + x[k]) % 3) P = false;
    }
    if (P !== x.every(v => v === x[0])) lemma = false;
  }
  const bg = (a, b) => b ? bg(b, a % b) : a;
  let cnt = 0; const list = [];
  for (let n = 6; n <= 100; n++) {
    let L = 1n;
    for (let k = 1n; k <= BigInt(n - 5); k++) L = L / bg(L, k) * k;
    // extreme assignment: one card L, the others 0, must give integer means for every size
    let all = true;
    for (let k = n - 4; k <= n; k++) if (L % BigInt(k) !== 0n) all = false;
    if (all) { cnt++; list.push(n); }
  }
  report(8, `${cnt} (${list.join(',')})`, `$${cnt}$ 個`, lemma);
}
// 問9: construct cyclic quadrilaterals satisfying both conditions and measure BD
{
  const on = t => [Math.cos(t), Math.sin(t)];
  const dist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
  const build = (al, be, ga, de, s) => {
    const A = on(al), B = on(be), C = on(ga), D = on(de), E = [C[0] + s * (D[0] - C[0]), C[1] + s * (D[1] - C[1])];
    const dx = D[0] - A[0], dy = D[1] - A[1], ex = E[0] - B[0], ey = E[1] - B[1];
    const det = dx * -ey + ex * dy;
    const u = ((B[0] - A[0]) * -ey + ex * (B[1] - A[1])) / det;
    const w = (dx * (B[1] - A[1]) - dy * (B[0] - A[0])) / det;
    const F = [A[0] + u * dx, A[1] + u * dy];
    return { A, B, C, D, E, F, u, w };
  };
  const roots = (g, lo, hi, n) => {
    const out = [];
    let px = lo, pv = g(lo);
    for (let i = 1; i <= n; i++) {
      const x = lo + (hi - lo) * i / n, v = g(x);
      if (pv !== null && v !== null && pv * v < 0) {
        let a = px, b = x;
        for (let j = 0; j < 60; j++) { const m = (a + b) / 2; if (g(a) * g(m) <= 0) b = m; else a = m; }
        out.push(a);
      }
      px = x; pv = v;
    }
    return out;
  };
  const found = [];
  for (const [al, be, de] of [[2.6, 3.6, 7.0], [2.0, 3.3, 6.9], [2.4, 3.9, 6.6], [1.8, 3.0, 6.8], [2.8, 3.8, 7.6]]) {
    const sOf = ga => {
      const h = s => {
        const q = build(al, be, ga, de, s);
        if (!(q.u > 1 && q.w > 1)) return null;
        return dist(q.D, q.F) / dist(q.D, q.E) - dist(q.A, q.B) / dist(q.B, q.C);
      };
      return roots(h, 0.0005, 0.9995, 400);
    };
    const k = ga => {
      const s = sOf(ga);
      if (s.length !== 1) return null;
      const q = build(al, be, ga, de, s[0]);
      return dist(q.E, q.F) / dist(q.B, q.E) - 7 / 9;
    };
    for (const ga of roots(k, be + 0.01, de - 0.01, 300)) {
      const s = sOf(ga)[0], q = build(al, be, ga, de, s), scale = 9 / dist(q.B, q.E);
      if (near(dist(q.E, q.F) * scale, 7, 1e-6)) found.push(dist(q.B, q.D) * scale);
    }
  }
  report(9, `${found.length} figures, BD=${found.map(x => x.toFixed(7)).join(',')}`, '$12$', found.length >= 3 && found.every(x => near(x, 12, 1e-6)));
}
// 問10: all 8! paintings, flood fill of the white cells
{
  const n = 8, p = [], used = [];
  let cnt = 0;
  const seen = new Uint8Array(n * n), stack = new Int32Array(n * n);
  const connected = () => {
    seen.fill(0);
    const start = p[0] === 0 ? 1 : 0;
    seen[start] = 1; stack[0] = start;
    let top = 1, found = 1;
    while (top) {
      const c = stack[--top], i = c >> 3, j = c & 7;
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
        if (a < 0 || b < 0 || a >= n || b >= n || p[a] === b || seen[a * n + b]) continue;
        seen[a * n + b] = 1; found++; stack[top++] = a * n + b;
      }
    }
    return found === n * n - n;
  };
  (function rec(i) {
    if (i === n) { if (connected()) cnt++; return; }
    for (let j = 0; j < n; j++) if (!used[j]) { used[j] = 1; p[i] = j; rec(i + 1); used[j] = 0; }
  })(0);
  report(10, cnt, `$${cnt}$ 通り`);
}
// 問11: smallest a7 by exhaustive search over increasing a1..a7 (order is forced by (い))
{
  const n = 7;
  const pc = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
  const less = (x, y) => pc(x) !== pc(y) ? pc(x) - pc(y) : ((x & ((x ^ y) & -(x ^ y))) ? -1 : 1);
  const order = [];
  for (let k = 1; k <= n; k++) order.push([...Array(1 << k).keys()].sort((x, y) => x === y ? 0 : less(x, y)));
  const valid = (a, k) => {
    let prev = -1;
    for (const m of order[k]) {
      let s = 0;
      for (let i = 0; i <= k; i++) if (m >> i & 1) s += a[i];
      if (s <= prev) return false;
      prev = s;
    }
    return true;
  };
  let best = null;
  for (let top = n; !best && top <= 80; top++) {
    const a = [];
    (function rec(k) {
      if (best) return;
      if (k === n - 1) { a[k] = top; if (valid(a, k)) best = a.slice(); return; }
      for (let v = k ? a[k - 1] + 1 : 1; v <= top - (n - 1 - k) && !best; v++) { a[k] = v; if (valid(a, k)) rec(k + 1); }
    })(0);
  }
  report(11, `${best[6]} (${best.join(',')})`, `$${best[6]}$`);
}
// 問12: brute force of small cases against the formula, then evaluate the formula for 102
if (!REPLACED[12]) {
  const pairsOf = n => { const e = []; for (let j = 1; j < n; j++) for (let i = 0; i < j; i++) if (!(j === i + 1 && i % 2 === 0)) e.push([i, j]); return e; };
  const run = (n, limit) => { // fixed draw pairs {0,1},{2,3},...; count good groups (vertex sets of directed cycles)
    const edges = pairsOf(n), out = new Array(n).fill(0), has = new Uint8Array(1 << n), list = [];
    let leaves = 0, smallest = Infinity;
    const add = (u, v) => { // register every cycle through the new edge u->v
      (function walk(x, mask) {
        if (x === u) { if (!has[mask]) { has[mask] = 1; list.push(mask); } return; }
        let m = out[x] & ~mask;
        while (m) { const b = m & -m; m ^= b; walk(31 - Math.clz32(b), mask | b); }
      })(v, 1 << v);
    };
    (function rec(k) {
      if (k === edges.length) {
        let cover = 0;
        for (const m of list) cover |= m;
        if (cover === (1 << n) - 1) { smallest = Math.min(smallest, list.length); if (list.length === limit) leaves++; }
        return;
      }
      for (const [u, v] of [edges[k], [edges[k][1], edges[k][0]]]) {
        const before = list.length;
        add(u, v);
        if (list.length <= limit) { out[u] |= 1 << v; rec(k + 1); out[u] &= ~(1 << v); }
        while (list.length > before) has[list.pop()] = 0;
      }
    })(0);
    return { leaves, smallest };
  };
  const fact = n => n <= 1 ? 1n : BigInt(n) * fact(n - 1);
  const choose = (n, k) => fact(n) / fact(k) / fact(n - k);
  const formula = (fours, threes) => { // N for the minimal structure
    const n = 4 * fours + 3 * threes, m = fours + threes;
    return choose(m, threes) * fact(n) / (6n ** BigInt(threes) * 24n ** BigInt(fours)) * 2n ** BigInt(threes) * 6n ** BigInt(fours) * (threes === 2 ? 6n : 1n);
  };
  let small = true;
  for (const [n, fours, threes] of [[6, 0, 2], [8, 2, 0], [10, 1, 2]]) {
    const m = fours + threes, r = run(n, m);
    let matchings = 1;
    for (let k = n - 1; k > 0; k -= 2) matchings *= k; // all draw-pair choices are equivalent
    const N = BigInt(r.leaves) * BigInt(matchings);
    console.log(`  n=${n}: min groups ${r.smallest}, N=${N}, formula ${formula(fours, threes)}`);
    if (r.smallest !== m || N !== formula(fours, threes)) small = false;
  }
  // strongly connected parts of 5, 6, 7 players (each in at most one draw) have more than (k+2)/4 groups
  for (const k of [5, 6, 7]) {
    let least = Infinity;
    for (let drawn = 0; drawn <= Math.floor(k / 2); drawn++) {
      const edges = [];
      for (let j = 1; j < k; j++) for (let i = 0; i < j; i++) if (!(j === i + 1 && i % 2 === 0 && i / 2 < drawn)) edges.push([i, j]);
      for (let code = 0; code < 1 << edges.length; code++) {
        const out = new Array(k).fill(0), inn = new Array(k).fill(0);
        edges.forEach(([i, j], t) => { const [u, v] = code >> t & 1 ? [i, j] : [j, i]; out[u] |= 1 << v; inn[v] |= 1 << u; });
        const reach = g => { let s = 1, p = 0; while (s !== p) { p = s; for (let v = 0; v < k; v++) if (s >> v & 1) s |= g[v]; } return s; };
        if (reach(out) !== (1 << k) - 1 || reach(inn) !== (1 << k) - 1) continue;
        const has = new Set();
        for (let s = 0; s < k; s++) (function walk(x, mask) {
          if (out[x] >> s & 1) if (mask !== (1 << s)) has.add(mask);
          for (let y = s + 1; y < k; y++) if ((out[x] >> y & 1) && !(mask >> y & 1)) walk(y, mask | 1 << y);
        })(s, 1 << s);
        least = Math.min(least, has.size);
      }
    }
    if (!(least > (k + 2) / 4)) small = false;
  }
  let num = formula(24, 2), den = fact(102);
  const bg = (a, b) => b ? bg(b, a % b) : a;
  const g = bg(num, den);
  num /= g; den /= g;
  const expNum = 325n, expDen = 3n * 2n ** 47n;
  report(12, `${num}/${den}`, '$\\frac{325}{3\\times 2^{47}}$', small && num === expNum && den === expDen);
}
for (const k of Object.keys(REPLACED)) if (items[k - 1].a !== REPLACED[k]) { allOk = false; console.log(`問${k}: ${items[k - 1].a} NG`); }
if (allOk && !require('./review_jjr23_new.cjs')) allOk = false;
console.log(allOk ? 'ALL OK' : 'FAILED');
if (!allOk) process.exit(1);
