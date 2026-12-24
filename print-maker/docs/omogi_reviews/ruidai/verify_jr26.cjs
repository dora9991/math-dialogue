// independent brute-force / numeric checks for x_omogi_jr26.js
let allOk = true;
function report(k, got, want, tol) {
  const ok = tol ? Math.abs(got - want) < tol : got === want;
  if (!ok) allOk = false;
  console.log('問' + k + ': ' + got + ' / ' + want + (ok ? ' OK' : ' NG'));
}
const gcd = (a, b) => b ? gcd(b, a % b) : a;

// 1: for many x, solve (x+sqrt(x^2+4))(y+sqrt(y^2+9))=12 for y by bisection
{
  let worst = 4.5;
  for (let x = -3; x <= 3.001; x += 0.25) {
    const g = y => (x + Math.hypot(x, 2)) * (y + Math.hypot(y, 3)) - 12;
    let lo = -100, hi = 100;
    for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (g(m) < 0) lo = m; else hi = m; }
    const v = x * Math.hypot(lo, 3) + lo * Math.hypot(x, 2);
    if (Math.abs(v - 4.5) > Math.abs(worst - 4.5)) worst = v;
  }
  report(1, worst, 4.5, 1e-8);
}
// 2: second smallest multiple of 11 with digit sum 40
{
  const f = [];
  for (let n = 11; f.length < 2; n += 11) if ([...String(n)].reduce((s, c) => s + +c, 0) === 40) f.push(n);
  report(2, f[1], 239899);
}
// 3: midpoint quadrilateral of convex ABCD with AD=BC=8, angle A + angle B = 120 (random samples)
{
  const want = 8 * Math.sqrt(3), rad = Math.PI / 180;
  let worst = want, used = 0;
  for (let t = 0; t < 2000; t++) {
    const al = 1 + 118 * Math.random(), be = 120 - al, AB = 2 + 30 * Math.random();
    const A = [0, 0], B = [AB, 0], D = [8 * Math.cos(al * rad), 8 * Math.sin(al * rad)], C = [AB - 8 * Math.cos(be * rad), 8 * Math.sin(be * rad)];
    const V = [A, B, C, D], turn = V.map((p, i) => { const q = V[(i + 1) % 4], r = V[(i + 2) % 4]; return (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]); });
    if (!turn.every(v => v > 0)) continue;
    used++;
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const Q = [mid(A, B), mid(A, C), mid(C, D), mid(B, D)];
    const s = Math.abs(Q.reduce((u, p, i) => { const q = Q[(i + 1) % 4]; return u + p[0] * q[1] - p[1] * q[0]; }, 0)) / 2;
    if (Math.abs(s - want) > Math.abs(worst - want)) worst = s;
  }
  if (used < 100) allOk = false;
  report(3, worst, want, 1e-9);
}
// 4: cube vertices paired by 4 segments, no two with a common point
{
  const P = [...Array(8).keys()].map(v => [v & 1, v >> 1 & 1, v >> 2 & 1]);
  const sub = (p, q) => p.map((v, i) => v - q[i]);
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  // segments with four distinct endpoints meet: coplanar and each separates the other's ends
  const meet = ([a, b], [c, d]) => {
    const u = sub(P[b], P[a]), v = sub(P[d], P[c]), w = sub(P[c], P[a]), n = cross(u, v);
    if (dot(n, w) !== 0 || dot(n, n) === 0) return false;
    const s = dot(cross(w, v), n) / dot(n, n), t = dot(cross(w, u), n) / dot(n, n);
    return s >= 0 && s <= 1 && t >= 0 && t <= 1;
  };
  let count = 0;
  const rec = (free, segs) => {
    if (!free.length) { count++; return; }
    const [a, ...rest] = free;
    for (const b of rest) if (segs.every(s => !meet(s, [a, b]))) rec(rest.filter(v => v !== b), [...segs, [a, b]]);
  };
  rec([...Array(8).keys()], []);
  report(4, count, 77);
}
// 5: volume under both planes over right triangle 8,15
{
  const n = 1500, f1 = [2, 7, 8], f2 = [5, 6, 6];
  const val = (f, u, v) => f[0] * (1 - u - v) + f[1] * u + f[2] * v;
  let sum = 0;
  const add = (u, v) => { sum += Math.min(val(f1, u, v), val(f2, u, v)); };
  for (let i = 0; i < n; i++) for (let j = 0; i + j < n; j++) {
    add((i + 1 / 3) / n, (j + 1 / 3) / n);
    if (i + j < n - 1) add((i + 2 / 3) / n, (j + 2 / 3) / n);
  }
  report(5, sum / (n * n) * 60, 313, 1e-3);
}
// 6: all 252 orders of 5 red and 5 black cards, guess the colour that is more numerous (tie: red)
{
  let total = 0, decks = 0;
  for (let m = 0; m < 1024; m++) {
    const d = [...Array(10).keys()].map(i => m >> i & 1);
    if (d.reduce((a, b) => a + b, 0) !== 5) continue;
    decks++;
    const left = [5, 5];
    for (const c of d) { if (c === (left[1] > left[0] ? 1 : 0)) total++; left[c]--; }
  }
  const h = gcd(total, decks);
  report(6, total / h + '/' + decks / h, '823/126');
}
// 7: cubic with 0<=f(k)<=1 (k=0..3), max f(6) (linear in the values: check vertices and random points)
{
  const f6 = v => { const d = v.slice(); for (let k = 1; k < 4; k++) for (let i = 3; i >= k; i--) d[i] -= d[i - 1];
    // Newton forward form at x=6
    let s = 0, c = 1; for (let k = 0; k < 4; k++) { s += d[k] * c; c = c * (6 - k) / (k + 1); } return s; };
  let best = -1e9;
  for (let m = 0; m < 16; m++) best = Math.max(best, f6([0, 1, 2, 3].map(i => m >> i & 1)));
  for (let t = 0; t < 100000; t++) if (f6([0, 1, 2, 3].map(() => Math.random())) > best) allOk = false;
  report(7, best, 56);
}
// 8: incircle and A-excircle touching points, then the nearer intersection of AE with the incircle
{
  const a = 11, b = 13, c = 8, B = [0, 0], C = [a, 0];
  const x = (c * c + a * a - b * b) / (2 * a), A = [x, Math.sqrt(c * c - x * x)];
  const I = [0, 1].map(i => (a * A[i] + b * B[i] + c * C[i]) / (a + b + c));
  const J = [0, 1].map(i => (-a * A[i] + b * B[i] + c * C[i]) / (-a + b + c));
  const D = [I[0], 0], E = [J[0], 0], v = [E[0] - A[0], E[1] - A[1]], w = [A[0] - I[0], A[1] - I[1]];
  const qa = v[0] ** 2 + v[1] ** 2, qb = 2 * (v[0] * w[0] + v[1] * w[1]), qc = w[0] ** 2 + w[1] ** 2 - I[1] ** 2;
  const t = (-qb - Math.sqrt(qb * qb - 4 * qa * qc)) / (2 * qa), F = [A[0] + t * v[0], A[1] + t * v[1]];
  const S = Math.abs((E[0] - D[0]) * (F[1] - D[1]) - (E[1] - D[1]) * (F[0] - D[0])) / 2;
  if (!(t > 0 && t < 1)) allOk = false;
  const fs2 = require('fs'), path2 = require('path'); let set2; new Function('GK', fs2.readFileSync(path2.join(__dirname, '../../../src/tpl_x/x_omogi_jr26.js'), 'utf8'))({ reg: o => { set2 = o; } }); const fileA = set2.blocks[0].items[7].a;
  if (fileA !== '$\\frac{5\\sqrt{30}}{2}$') allOk = false;
  report(8, S, 5 * Math.sqrt(30) / 2, 1e-9);
}

// 9: integer right triangles, legs differ by 7, hypotenuse <= 1000
{
  let sum = 0; const list = [];
  for (let c = 1; c <= 1000; c++) for (let a = 1; a + 7 < c; a++) if (a * a + (a + 7) ** 2 === c * c) { sum += c; list.push(c); }
  console.log('  c:', list.join(' '));
  report(9, sum, 1428);
}
// 10: 24 lamps, all off for the first time after exactly 3 operations
{
  const M = (1 << 24) - 1, step = x => (((x << 1) | (x >>> 23)) ^ ((x >>> 1) | (x << 23))) & M;
  let count = 0;
  for (let x = 1; x <= M; x++) { const y = step(x); if (!y) continue; const z = step(y); if (z && !step(z)) count++; }
  report(10, count, 48);
}
// 11: three-digit n such that the number written as 100101...n is divisible by 999
{
  let s = '';
  const list = [];
  for (let n = 100; n <= 999; n++) { s += n; if (BigInt(s) % 999n === 0n) list.push(n); }
  report(11, list.join(','), '899,936');
}
// 12: 4 judges; SAT (small CDCL) for n=12 (satisfiable) and n=13 (unsatisfiable)
function solve(nv, clauses) {
  const val = new Int8Array(nv + 1), level = new Int32Array(nv + 1), reason = new Array(nv + 1).fill(null);
  const act = new Float64Array(nv + 1), phase = new Int8Array(nv + 1), seen = new Uint8Array(nv + 1);
  const watch = Array.from({ length: 2 * nv + 2 }, () => []), trail = [], lim = [];
  const idx = l => l > 0 ? 2 * l : -2 * l + 1, V = l => l > 0 ? val[l] : -val[-l];
  let qh = 0, inc = 1, conflicts = 0, restartAt = 100;
  const attach = c => { watch[idx(c[0])].push(c); watch[idx(c[1])].push(c); };
  const enq = (l, r) => { const v = Math.abs(l); val[v] = l > 0 ? 1 : -1; level[v] = lim.length; reason[v] = r; trail.push(l); };
  for (const c of clauses) { if (c.length === 1) { if (V(c[0]) < 0) return null; if (!V(c[0])) enq(c[0], null); } else attach(c.slice()); }
  const propagate = () => {
    while (qh < trail.length) {
      const f = -trail[qh++], ws = watch[idx(f)];
      let j = 0, confl = null;
      for (let i = 0; i < ws.length; i++) {
        const c = ws[i];
        if (confl) { ws[j++] = c; continue; }
        if (c[0] === f) { c[0] = c[1]; c[1] = f; }
        if (V(c[0]) > 0) { ws[j++] = c; continue; }
        let k = 2; while (k < c.length && V(c[k]) < 0) k++;
        if (k < c.length) { c[1] = c[k]; c[k] = f; watch[idx(c[1])].push(c); continue; }
        ws[j++] = c;
        if (V(c[0]) < 0) confl = c; else enq(c[0], c);
      }
      ws.length = j;
      if (confl) return confl;
    }
    return null;
  };
  const cancel = lv => { while (trail.length > lim[lv]) { const v = Math.abs(trail.pop()); phase[v] = val[v]; val[v] = 0; reason[v] = null; } lim.length = lv; qh = trail.length; };
  for (;;) {
    let c = propagate();
    if (c) {
      if (!lim.length) return null;
      conflicts++;
      const learnt = [0]; let count = 0, p = 0, i = trail.length - 1;
      for (;;) {
        for (const l of c) { const v = Math.abs(l); if (l !== p && !seen[v] && level[v] > 0) { seen[v] = 1; act[v] += inc; if (level[v] === lim.length) count++; else learnt.push(l); } }
        while (!seen[Math.abs(trail[i])]) i--;
        p = trail[i--]; const v = Math.abs(p); seen[v] = 0; count--;
        if (!count) break;
        c = reason[v];
      }
      learnt[0] = -p;
      let back = 0, bi = 1;
      for (let k = 1; k < learnt.length; k++) { const v = Math.abs(learnt[k]); seen[v] = 0; if (level[v] > back) { back = level[v]; bi = k; } }
      cancel(back);
      if (learnt.length > 1) { [learnt[1], learnt[bi]] = [learnt[bi], learnt[1]]; attach(learnt); enq(learnt[0], learnt); } else enq(learnt[0], null);
      inc *= 1.05; if (inc > 1e100) { for (let v = 1; v <= nv; v++) act[v] *= 1e-100; inc *= 1e-100; }
      if (conflicts > 3000000) return 'timeout';
    } else {
      if (conflicts > restartAt && lim.length) { restartAt = conflicts + 100 + conflicts / 4; cancel(0); continue; }
      let best = 0, ba = -1;
      for (let v = 1; v <= nv; v++) if (!val[v] && act[v] > ba) { ba = act[v]; best = v; }
      if (!best) return val;
      lim.push(trail.length); enq(phase[best] > 0 ? best : -best, null);
    }
  }
}
function judges(n) {
  let nv = 0; const id = {}, cl = [];
  // above(j,x,y): literal "judge j ranks x above y"; judge 0 = order 0,1,2,...
  for (let j = 1; j < 4; j++) for (let x = 0; x < n; x++) for (let y = x + 1; y < n; y++) id[[j, x, y]] = ++nv;
  const T = ++nv; cl.push([T]);
  const above = (j, x, y) => j === 0 ? (x < y ? T : -T) : x < y ? id[[j, x, y]] : -id[[j, y, x]];
  for (let j = 1; j < 4; j++) for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++)
    if (x !== y && y !== z && x !== z && x < y && x < z) cl.push([-above(j, x, y), -above(j, y, z), above(j, x, z)]);
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = y + 1; z < n; z++) if (x !== y && x !== z) {
    const or = [];
    for (let j = 0; j < 4; j++) { const a = ++nv; or.push(a); cl.push([-a, above(j, x, y)], [-a, above(j, x, z)]); }
    cl.push(or);
  }
  // symmetry: judges 2,3,4 are interchangeable (order them by their first comparisons)
  for (let j = 1; j < 3; j++) cl.push([above(j, 0, 1), -above(j + 1, 0, 1)]);
  const r = solve(nv, cl);
  if (r === 'timeout') return 'timeout';
  if (!r) return 'no';
  const pos = l => (l > 0 ? r[l] : -r[-l]) > 0;
  const orders = [0, 1, 2, 3].map(j => [...Array(n).keys()].sort((x, y) => pos(above(j, x, y)) ? -1 : 1));
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) if (x !== y && x !== z && y !== z)
    if (!orders.some(o => o.indexOf(x) < o.indexOf(y) && o.indexOf(x) < o.indexOf(z))) return 'bad';
  console.log('  orders:', orders.map(o => o.map(i => 'ABCDEFGHIJKLM'[i]).join('')).join(' '));
  return 'yes';
}
{
  // the counting step of the bound: up-closed intersecting families of subsets of the other 3 judges
  let fam = 0;
  for (let m = 0; m < 256; m++) {
    const S = []; for (let s = 0; s < 8; s++) if (m >> s & 1) S.push(s);
    if (S.every(a => S.every(b => a & b) && [0, 1, 2, 3, 4, 5, 6, 7].every(c => (c & a) !== a || S.includes(c)))) fam++;
  }
  console.log('  up-closed intersecting families:', fam);
  const r12 = judges(12), r13 = judges(13);
  console.log('  n=12:', r12, ' n=13:', r13);
  // the 12-student example written in the explanation
  const ex = 'ABCDEFGHIJKL JEDCBLHGKFIA IHFLGKDBECJA KGLFHCEBDIJA'.split(' '), S = [...'ABCDEFGHIJKL'];
  const exOk = ex.every(o => [...o].sort().join('') === S.join('')) && S.every(x => S.every(y => S.every(z =>
    x === y || x === z || y === z || ex.some(o => o.indexOf(x) < o.indexOf(y) && o.indexOf(x) < o.indexOf(z)))));
  report(12, exOk && r12 === 'yes' && r13 === 'no' && fam === 12 ? 12 : -1, 12);
}
console.log(allOk ? 'ALL OK' : 'SOME NG');
