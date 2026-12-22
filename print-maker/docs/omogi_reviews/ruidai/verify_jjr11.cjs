// jjr11: independent brute-force / numeric check of every answer
const fs = require('fs'), path = require('path');
let set;
new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr11.js'), 'utf8'))({ reg: s => { set = s; } });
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
const meet = (p, d, q, e) => add(p, mul(d, cr(sub(q, p), e) / cr(d, e)));
const dir = deg => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
const near = (x, y) => Math.abs(x - y) < 1e-7;
function circum(a, b, c) {
  const B = sub(b, a), C = sub(c, a), D = 2 * cr(B, C);
  return add(a, [(C[1] * dot(B, B) - B[1] * dot(C, C)) / D, (B[0] * dot(C, C) - C[0] * dot(B, B)) / D]);
}
function bisect(f, lo, hi) {
  for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
  return lo;
}

{ // Q1: several trapezoids with AD=4, BC=8, height 12
  let good = true; const vals = [];
  for (const s of [-3, 0, 2, 5]) {
    const B = [0, 0], C = [8, 0], A = [s, 12], D = [s + 4, 12], E = mul(add(C, D), 0.5);
    const F = meet(A, sub(E, A), B, sub(D, B));
    const P = [B, C, E, F];
    const area = Math.abs(P.reduce((t, p, i) => t + cr(p, P[(i + 1) % 4]), 0)) / 2;
    if (!near(area, 42)) good = false;
    vals.push(area);
  }
  report(1, vals[0].toFixed(6), '$42$', good);
}
{ // Q2
  const res = [];
  for (let a = 10; a <= 99; a++) for (let b = a + 1; b <= Math.min(99, a + 10); b++)
    for (let c = b + 1; c <= Math.min(99, a + 10); c++) for (let d = c + 1; d <= Math.min(99, a + 10); d++)
      if (a * b * c * d === 5489640) res.push([a, b, c, d].join(','));
  report(2, res.join(' | '), '$45,\\ 46,\\ 51,\\ 52$', res.length === 1 && res[0] === '45,46,51,52');
}
{ // Q3: scan angle C, build the figure with angle A = angle B + 12, require AD = DE
  const f = g => {
    const b = (168 - g) / 2, B = [0, 0], C = [1, 0];
    const A = meet(B, dir(b), C, dir(180 - g));
    const D = [2 * A[0], 0];
    const E = meet([(D[0] + 1) / 2, 0], [0, 1], C, sub(A, C));
    return { v: dist(A, D) - dist(D, E), inside: D[0] > 0 && D[0] < 1 && E[1] > 0 && E[1] < A[1] };
  };
  const roots = [];
  for (let g = 0.5; g < 89; g += 0.25) {
    const p = f(g), q = f(g + 0.25);
    if (p.inside && q.inside && p.v * q.v <= 0) {
      const r = bisect(x => f(x).v, g, g + 0.25);
      if (!roots.some(s => near(s, r))) roots.push(r);
    }
  }
  report(3, roots.map(r => r.toFixed(6)).join(','), '$24^\\circ$', roots.length === 1 && near(roots[0], 24));
}
{ // Q4: choose 7 of 21 pairs
  const E = [];
  for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) E.push([i, j]);
  let cnt = 0; const deg = Array(7).fill(0);
  const go = (s, n) => {
    if (n === 7) { if (deg.every(d => d === 2)) cnt++; return; }
    for (let k = s; k < 21; k++) {
      const [i, j] = E[k];
      if (deg[i] < 2 && deg[j] < 2) { deg[i]++; deg[j]++; go(k + 1, n + 1); deg[i]--; deg[j]--; }
    }
  };
  go(0, 0);
  report(4, cnt, '$465$ 通り', cnt === 465);
}
{ // Q5: angle A = 135, |AB| = 1, |AC| = b; D, E from the right isosceles condition
  const f = b => {
    const A = [0, 0], B = [1, 0], C = mul(dir(135), b), d = sub(C, B);
    // AD at angle t from AB, AE at t+90, |AD| = |AE|
    const hit = t => meet(A, dir(t), B, d);
    const t = bisect(x => len(hit(x)) - len(hit(x + 90)), 0.001, 44.999);
    const D = hit(t), E = hit(t + 90);
    return { r: dist(B, D) / dist(E, C), s: dist(B, D) / dist(D, E), t, iso: len(D) - len(E) };
  };
  const b = bisect(x => f(x).r - 8 / 9, 0.3, 3);
  const q = f(b);
  report(5, q.s.toFixed(6), '$2:3$', near(q.r, 8 / 9) && near(q.s, 2 / 3) && Math.abs(q.iso) < 1e-7);
}
{ // Q6
  let best = 0;
  for (let a = 1; a <= 100; a++) for (let b = a + 1; b <= 100; b++) if (a * b % 97 === 1) best = Math.max(best, a + b);
  report(6, best, '$173$', best === 173);
}
{ // Q7: all quadrilaterals of the regular 20-gon, with coordinates
  const V = Array.from({ length: 20 }, (_, i) => dir(18 * i));
  let cnt = 0;
  for (let i = 0; i < 20; i++) for (let j = i + 1; j < 20; j++) for (let k = j + 1; k < 20; k++) for (let l = k + 1; l < 20; l++) {
    const [a, b, c, d] = [V[i], V[j], V[k], V[l]];
    const par = Math.abs(cr(sub(b, a), sub(d, c))) < 1e-9 || Math.abs(cr(sub(c, b), sub(a, d))) < 1e-9;
    const perp = Math.abs(dot(sub(c, a), sub(d, b))) < 1e-9;
    if (par || perp) cnt++;
  }
  report(7, cnt, '$1085$ 個', cnt === 1085);
}
{ // Q8
  let cnt = 0;
  for (let x = 1; x <= 4000; x++) for (let y = 1; y <= 4000; y++) if ((3 * y + 1) % x === 0 && (4 * x + 1) % y === 0) cnt++;
  report(8, cnt, '$9$ 組', cnt === 9);
}
{ // Q9
  const N = 3628800, divs = [];
  for (let i = 1; i <= N; i++) if (N % i === 0) divs.push(i);
  const g = (a, b) => b ? g(b, a % b) : a;
  let cnt = 0;
  for (const a of divs) for (const b of divs) {
    if ((N / a) % b) continue;
    if ((N / a / b) % g(a, b) === 0) cnt++;
  }
  report(9, cnt, '$5940$ 組', cnt === 5940);
}
{ // Q10: A=(0,0), B=(10,0), line x=18, P moving on the circle
  const R = t => {
    const A = [0, 0], B = [10, 0], P = add([5, 0], mul(dir(t), 5)), L = [18, 0], up = [0, 1];
    const Q = meet(A, sub(P, A), L, up), S = meet(B, sub(P, B), L, up);
    return dist(A, circum(A, Q, S));
  };
  let best = Infinity, at = 0;
  for (let t = 0.05; t < 360; t += 0.01) {
    if (Math.abs(t - 180) < 0.05) continue;
    const v = R(t); if (v < best) { best = v; at = t; }
  }
  let lo = at - 0.02, hi = at + 0.02;
  for (let k = 0; k < 200; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (R(m1) < R(m2)) hi = m2; else lo = m1; }
  best = R(lo);
  report(10, best.toFixed(8), '$13$', Math.abs(best - 13) < 1e-6);
}
{ // Q11: exhaustive over all orientations of the icosahedron (one edge fixed by reversal symmetry)
  const F = [];
  for (let i = 0; i < 5; i++) {
    const u = 1 + i, v = 1 + (i + 1) % 5, l = 6 + i, m = 6 + (i + 1) % 5;
    F.push([0, u, v], [u, v, l], [l, m, v], [11, l, m]);
  }
  const E = [], id = new Map(), faceMask = Array(20).fill(0), want = Array(20).fill(0);
  F.forEach((f, n) => {
    for (let k = 0; k < 3; k++) {
      const a = f[k], b = f[(k + 1) % 3], key = Math.min(a, b) * 100 + Math.max(a, b);
      if (!id.has(key)) { id.set(key, E.length); E.push([]); }
      const e = id.get(key);
      E[e].push(n); faceMask[n] |= 1 << e;
      if (a > b) want[n] |= 1 << e;
    }
  });
  const E0 = new Int32Array(30), E1 = new Int32Array(30);
  E.forEach((x, i) => { E0[i] = x[0]; E1[i] = x[1]; });
  const st = new Int32Array(20), cyc = new Int32Array(20);
  // state bit = edge orientation (low->high = 0) xor traversal direction; face is cyclic iff all three equal
  let cnt = 0;
  for (let n = 0; n < 20; n++) {
    st[n] = want[n];
    cyc[n] = (st[n] === 0 || st[n] === faceMask[n]) ? 1 : 0;
    cnt += cyc[n];
  }
  let best = cnt;
  const M = Int32Array.from(faceMask);
  const total = 1 << 29;
  for (let i = 1; i < total; i++) {
    const e = 31 - Math.clz32(i & -i), bit = 1 << e;
    const a = E0[e], b = E1[e];
    const sa = st[a] ^= bit, sb = st[b] ^= bit;
    const ca = (sa === 0 || sa === M[a]) ? 1 : 0, cb = (sb === 0 || sb === M[b]) ? 1 : 0;
    cnt += ca - cyc[a] + cb - cyc[b];
    cyc[a] = ca; cyc[b] = cb;
    if (cnt > best) best = cnt;
  }
  report(11, `${best} (edges ${E.length})`, '$14$', E.length === 30 && best === 14);
}
{ // Q12: rays A,B,...,F from P=(0,0) at 0,60,...,300 degrees
  const P = [0, 0], A = mul(dir(0), 18), B = mul(dir(60), 12), D = mul(dir(180), 10);
  const O = circum(A, B, D), R = dist(O, A);
  const far = deg => { const u = dir(deg), t = dot(u, O); return t + Math.sqrt(t * t - dot(O, O) + R * R); };
  const PC = far(120), PE = far(240), PF = far(300);
  report(12, PC.toFixed(8), '$9$', near(PC, 9) && near(PE, 15) && near(PF, 20) && dist(P, O) < R);
}
console.log(ok ? 'ALL OK' : 'FAILED');
if (!ok) process.exit(1);
