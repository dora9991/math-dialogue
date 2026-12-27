// Independent checks for jr20 (node docs/omogi_reviews/ruidai/verify_jr20.cjs)
let allOk = true;
const report = (k, got, exp, ok) => {
  if (ok === undefined) ok = String(got) === String(exp);
  if (!ok) allOk = false;
  console.log(`問${k}: ${got} / ${exp} ${ok ? 'OK' : 'NG'}`);
};
const close = (a, b, e = 1e-8) => Math.abs(a - b) < e;
const perms = (arr, fn) => {
  const a = arr.slice();
  const rec = k => {
    if (k === a.length) { fn(a); return; }
    for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; rec(k + 1); [a[k], a[i]] = [a[i], a[k]]; }
  };
  rec(0);
};

{ // 1: all 7^7 ballots
  let c = 0;
  for (let m = 0; m < 7 ** 7; m++) {
    const got = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0, x = m; i < 7; i++, x = Math.floor(x / 7)) got[x % 7]++;
    const mx = Math.max(...got);
    if (mx === 3 && got.filter(v => v === mx).length === 1) c++;
  }
  report(1, c, 286650);
}
{ // 2
  let tot = 0, cnt = 0;
  perms([1, 2, 3, 4, 5, 6, 7, 8, 9], a => {
    cnt++;
    for (let i = 0; i < 9; i++) if ((i === 0 || a[i] > a[i - 1]) && (i === 8 || a[i] > a[i + 1])) tot += a[i];
  });
  report(2, `${tot}/${cnt}`, '145/6', tot * 6 === cnt * 145);
}
{ // 4: chord AB of length 13 on the line y = h; find all points P with |OP| = 9 or 13
  const h = Math.sqrt(121 - 6.5 * 6.5), A = -6.5, vals = new Set();
  for (const op of [11 - 2, 11 + 2]) {
    const x = Math.sqrt(op * op - h * h);
    for (const px of [x, -x]) vals.add(Math.round(Math.abs(px - A) * 1e8) / 1e8);
  }
  report(4, [...vals].sort((a, b) => a - b).join(','), '3,5,8,16');
}
{ // 5: all pairs of nonempty subsets of a 10-element set
  let c = 0;
  for (let a = 1; a < 1024; a++) for (let b = 1; b < 1024; b++) if (31 - Math.clz32(a) < 31 - Math.clz32(b & -b)) c++;
  report(5, c, 4097);
}
{ // 6
  let c = 0;
  for (let m = 0; m < 1 << 20; m++) if ((m & (m >> 3)) === 0) c++;
  report(6, c, 24276);
}
{ // 7: simulate
  let c = 0;
  for (let n = 1; n <= 1000; n++) {
    let x = n;
    const seen = new Set();
    while (x !== 1 && !seen.has(x)) { seen.add(x); x = x % 2 ? x + 31 : x / 2; }
    if (x === 1) c++;
  }
  report(7, c, 164);
}
{ // 8: project the 8 vertices along many directions, take the convex hull area, and climb to the maximum
  const V = [];
  for (const x of [0, 3]) for (const y of [0, 4]) for (const z of [0, 12]) V.push([x, y, z]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => a.map(x => x / Math.hypot(...a));
  const shadow = dir => {
    const n = unit(dir), u = unit(cr(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cr(n, u);
    const P = V.map(p => [dot(p, u), dot(p, v)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = pts => { const h = []; for (const p of pts) { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
    const H = half(P).concat(half(P.slice().reverse()));
    return Math.abs(H.reduce((s, p, i) => s + p[0] * H[(i + 1) % H.length][1] - p[1] * H[(i + 1) % H.length][0], 0)) / 2;
  };
  let best = 0, arg;
  for (let i = 0; i <= 200; i++) for (let j = 0; j < 400; j++) {
    const th = Math.PI * i / 200, ph = 2 * Math.PI * j / 400;
    const d = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)], s = shadow(d);
    if (s > best) { best = s; arg = d; }
  }
  for (let step = 0.02; step > 1e-7; step /= 2) {
    let moved = true;
    while (moved) {
      moved = false;
      for (let k = 0; k < 6; k++) {
        const d = arg.slice(); d[k >> 1] += k % 2 ? step : -step;
        const s = shadow(d);
        if (s > best + 1e-12) { best = s; arg = unit(d); moved = true; }
      }
    }
  }
  report(8, best, 12 * Math.sqrt(26), close(best, 12 * Math.sqrt(26), 1e-5));
}
{ // 10
  let p = 1n;
  for (let n = 2n; n <= 1000n; n++) p *= n;
  while (p % 7n === 0n) p /= 7n;
  report(10, p % 7n, 4);
}
{ // 11: build the triangle, cut it by the tangent parallels, measure the three small inradii
  const B = [-27, 0], C = [27, 0], A = [0, 20.25];
  const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const area = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2;
  const S = area(A, B, C), r = 2 * S / (d(A, B) + d(B, C) + d(C, A));
  const small = [[A, B, C], [B, C, A], [C, A, B]].map(([P, Q, R]) => {
    const height = 2 * S / d(Q, R);
    const k = (height - 2 * r) / height;
    const Q2 = [0, 1].map(i => P[i] + k * (Q[i] - P[i])), R2 = [0, 1].map(i => P[i] + k * (R[i] - P[i]));
    return 2 * area(P, Q2, R2) / (d(P, Q2) + d(Q2, R2) + d(R2, P));
  });
  report(11, `${S} radii ${small.join(',')}`, 2187 / 4, close(S, 2187 / 4) && close(small[0], 1) && close(small[1], 4) && close(small[2], 4));
}
{ // 12: for a fixed a the best b centres the range of x^3 - a x, so M(a) = (max - min) / 2 (convex in a)
  const M = a => {
    let lo = Math.min(0, 27 - 3 * a), hi = Math.max(0, 27 - 3 * a);
    const x = a > 0 ? Math.sqrt(a / 3) : 0;
    if (x < 3) { const v = x ** 3 - a * x; lo = Math.min(lo, v); hi = Math.max(hi, v); }
    return (hi - lo) / 2;
  };
  let l = -100, h = 100;
  for (let i = 0; i < 300; i++) { const p = l + (h - l) / 3, q = h - (h - l) / 3; if (M(p) < M(q)) h = q; else l = p; }
  report(12, M(l), 3 * Math.sqrt(3), close(M(l), 3 * Math.sqrt(3), 1e-6));
}
// 問3
{
  const got = (function () {
    let s = 0; for (let n = 1; n <= 1000; n++) { let t = 0; for (let d = 1; d <= n; d++) if (n % d === 0) t += d; if ((t & (t - 1)) === 0) s += n; } return s; })();
  report(3, got, 2421, Math.abs(got - 2421) < 1e-9);
}
// 問9
{
  const got = (function () {
    let n = 0; for (let m = 0; m < 65536; m++) { const g = []; for (let i = 0; i < 8; i++) g.push((m >> (2 * i)) & 3);
      if (g.every((v, i) => (i % 4 === 3 || v >= g[i + 1]) && (i >= 4 || v >= g[i + 4]))) n++; } return n; })();
  report(9, got, 490, Math.abs(got - 490) < 1e-9);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr20.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問3': '$2421$',
    '問9': '$490$ 通り',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(allOk ? 'ALL OK' : 'SOME NG');
