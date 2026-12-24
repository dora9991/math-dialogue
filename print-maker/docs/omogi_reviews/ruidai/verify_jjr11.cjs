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

{ // Q1: several triangles of area 45, built from coordinates
  let good = true; const vals = [];
  for (const [bx, ax, ay] of [[10, 3, 9], [6, -2, 15], [9, 7, 10], [15, 5, 6]]) {
    const B = [0, 0], C = [bx, 0], A = [ax, 90 / bx];
    const P = add(B, mul(sub(C, B), 1 / 3));
    const Q = meet(P, sub(A, B), C, sub(A, C)), R = meet(P, sub(A, C), A, sub(B, A));
    const S = meet(Q, sub(R, Q), B, sub(C, B));
    const area = Math.abs(cr(sub(Q, C), sub(S, C))) / 2;
    if (!near(Math.abs(cr(sub(B, A), sub(C, A))) / 2, 45) || !near(area, 40)) good = false;
    vals.push(area);
  }
  report(1, vals[0].toFixed(6), '$40$', good);
}
{ // Q2: every (n, k) with C(n,k) = 1623160 and 2 <= k <= n/2
  const V = 1623160, res = [];
  for (let n = 4; n * (n - 1) / 2 <= V; n++) {
    let c = n;
    for (let k = 2; k <= n / 2; k++) {
      c = c * (n - k + 1) / k;
      if (c === V) res.push(`(${n},${k})`);
      if (c > V) break;
    }
  }
  report(2, res.join(' '), '$n=35,\\ k=6$', res.join(' ') === '(35,6)');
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
{ // Q4: all subsets of {1..20}
  const bad = [];
  for (let a = 1; a <= 20; a++) for (let b = a + 1; b <= 20; b++)
    if (a + b === 21 || a + b === 22) bad.push((1 << (a - 1)) | (1 << (b - 1)));
  let cnt = 0;
  for (let s = 0; s < 1 << 20; s++) if (bad.every(m => (s & m) !== m)) cnt++;
  report(4, cnt, '$17711$ 通り', cnt === 17711);
}
{ // Q5: the point minimising PA+PB+PC (Weiszfeld), then check the angles
  const V = [[0, 0], [4, 0], mul(dir(60), 6)], [A, B, C] = V;
  let P = mul(add(add(A, B), C), 1 / 3);
  for (let i = 0; i < 100000; i++) {
    let s = [0, 0], w = 0;
    for (const v of V) { const d = dist(P, v); s = add(s, mul(v, 1 / d)); w += 1 / d; }
    P = mul(s, 1 / w);
  }
  const ang = (x, y) => Math.acos(dot(sub(x, P), sub(y, P)) / (dist(x, P) * dist(y, P))) * 180 / Math.PI;
  const D = meet(A, sub(P, A), B, sub(C, B));
  const r = dist(B, D) / dist(D, C);
  report(5, r.toFixed(8), '$4:9$', Math.abs(ang(A, B) - 120) < 1e-6 && Math.abs(ang(A, C) - 120) < 1e-6 && near(r, 4 / 9));
}
{ // Q6
  let best = 0;
  for (let n = 1; n <= 10000; n++) if ((n * n + 1) % 3125 === 0) best = n;
  report(6, best, '$8307$', best === 8307);
}
{ // Q7: all triples of the 5x5 lattice points
  const P = [];
  for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) P.push([x, y]);
  let cnt = 0, line = 0;
  for (let i = 0; i < 25; i++) for (let j = i + 1; j < 25; j++) for (let k = j + 1; k < 25; k++) {
    const d = Math.abs(cr(sub(P[j], P[i]), sub(P[k], P[i])));
    if (d === 0) line++; else if (d % 2 === 0) cnt++;
  }
  report(7, `${cnt} (collinear ${line})`, '$1248$ 個', cnt === 1248 && line === 152);
}
{ // Q8
  let cnt = 0;
  for (let n = 1; n < 225; n++) {
    let k = 0;
    while ((k + 1) * (k + 1) <= n) k++;
    const r = n - k * k;
    if (r !== 0 && n % r === 0) cnt++;
  }
  report(8, cnt, '$56$ 個', cnt === 56);
}
{ // Q9
  const D = [];
  for (let i = 1; i <= 720; i++) if (720 % i === 0) D.push(i);
  let cnt = 0;
  for (const a of D) for (const b of D) for (const c of D)
    if (b * b % a === 0 && c * c % b === 0 && a * a % c === 0) cnt++;
  report(9, cnt, '$738$ 組', cnt === 738);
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
