// Independent checks of replaced items of x_omogi_jjr25 (node docs/omogi_reviews/ruidai/verify_jjr25.cjs)
'use strict';
let all = true;
function check(k, got, want) {
  const good = typeof want === 'number' ? Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want)) : got === want;
  all = all && good;
  console.log(`問${k}: ${got} / ${want} ${good ? 'OK' : 'NG'}`);
}
// 2
{
  const got = (function () {
    const V = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)]), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const area = P => Math.abs(P.reduce((s, p, i) => s + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0)) / 2;
    const clip = (poly, p, q, ref) => { const n = [p[1] - q[1], q[0] - p[0]], f = x => n[0] * (x[0] - p[0]) + n[1] * (x[1] - p[1]), s = Math.sign(f(ref)), out = [];
      poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], fa = s * f(a), fb = s * f(b); if (fa >= -1e-12) out.push(a); if (fa * fb < -1e-18) out.push([a[0] + (b[0] - a[0]) * fa / (fa - fb), a[1] + (b[1] - a[1]) * fa / (fa - fb)]); }); return out; };
    let P = [V[0], V[2], V[4]]; const T = [mid(V[0], V[1]), mid(V[2], V[3]), mid(V[4], V[5])]; for (let i = 0; i < 3; i++) P = clip(P, T[i], T[(i + 1) % 3], T[(i + 2) % 3]);
    return Math.round(area(P) / area(V) * 72 * 1e9) / 1e9; })();
  check(2, got, 45 / 2);
}
// 3
{
  const got = (function () {
    const g = (a, b) => (b ? g(b, a % b) : a); let n = 0; for (let k = 1; k <= 2025; k++) if (Number.isInteger(Math.sqrt(g(k, 2025)))) n++; return n; })();
  check(3, got, 1281);
}
// 6
{
  const got = (function () {
    let s = 0; for (let y = 1; y <= 2000; y++) for (let x = y + 1; x * x * x - y * y * y <= 3367; x++) if (x * x * x - y * y * y === 3367) s += x; return s; })();
  check(6, got, 65);
}
// 8
{
  const got = (function () {
    const A = [8, 15], B = [0, 0], D0 = [28, 0];
    const O = (P, Q, R) => { const d = 2 * (P[0] * (Q[1] - R[1]) + Q[0] * (R[1] - P[1]) + R[0] * (P[1] - Q[1])), s = X => X[0] * X[0] + X[1] * X[1];
      return [(s(P) * (Q[1] - R[1]) + s(Q) * (R[1] - P[1]) + s(R) * (P[1] - Q[1])) / d, (s(P) * (R[0] - Q[0]) + s(Q) * (P[0] - R[0]) + s(R) * (Q[0] - P[0])) / d]; };
    if (Math.abs(Math.hypot(8, 15) - 17) + Math.abs(Math.hypot(20, 15) - 25) > 1e-9) return NaN;
    let best = Infinity; for (let i = 1; i < 28000; i++) { const D = [i / 1000, 0], P = O(A, B, D), Q = O(A, D, D0); best = Math.min(best, Math.abs((P[0] - A[0]) * (Q[1] - A[1]) - (P[1] - A[1]) * (Q[0] - A[0])) / 2); }
    return Math.round(best * 1e6) / 1e6; })();
  check(8, got, 105 / 2);
}
// 9
{
  const got = (function () {
    const P = []; const rec = p => { if (p.length === 5) { P.push(p); return; } for (let v = 0; v < 5; v++) if (!p.includes(v)) rec([...p, v]); }; rec([]);
    let n = 0; for (const f of P) for (const g of P) if (f.every((_, x) => f[g[x]] === g[f[x]])) n++; return n; })();
  check(9, got, 840);
}
// 12
{
  const got = (function () {
    let n = 0; const rec = (r, used) => { if (r === 7) { n++; return; } for (let c = 0; c < 7; c++) if (!(used >> c & 1) && c !== r && c !== 6 - r) rec(r + 1, used | 1 << c); }; rec(0, 0); return n; })();
  check(12, got, 672);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr25.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問12': '$672$ 通り',
    '問2': '$\\frac{45}{2}$',
    '問3': '$1281$ 個',
    '問6': '$65$',
    '問8': '$\\frac{105}{2}$',
    '問9': '$840$ 組',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(all && !process.exitCode ? 'ALL OK' : 'FAILED');
if (!all) process.exitCode = 1;
