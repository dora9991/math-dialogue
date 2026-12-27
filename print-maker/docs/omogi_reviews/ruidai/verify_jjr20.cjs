// Independent checks of replaced items of x_omogi_jjr20 (node docs/omogi_reviews/ruidai/verify_jjr20.cjs)
'use strict';
let all = true;
function check(k, got, want) {
  const good = typeof want === 'number' ? Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want)) : got === want;
  all = all && good;
  console.log(`問${k}: ${got} / ${want} ${good ? 'OK' : 'NG'}`);
}
// 3
{
  const got = (function () {
    const area = V => Math.abs(V.reduce((s, p, i) => s + p[0] * V[(i + 1) % 4][1] - V[(i + 1) % 4][0] * p[1], 0)) / 2;
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); const res = [];
    for (const p of [2, 4, 7]) for (const q of [1, 5, 9]) { const diff = t => { const V = [[-p, 0], [-q * Math.cos(t), -q * Math.sin(t)], [10 - p, 0], [(12 - q) * Math.cos(t), (12 - q) * Math.sin(t)]];
        return { v: d(mid(V[0], V[1]), mid(V[2], V[3])) - d(mid(V[1], V[2]), mid(V[3], V[0])), V }; };
      let lo = 0.01, hi = Math.PI - 0.01; if (p === 4 && q === 5) { /* symmetric case handled by the same bisection */ }
      for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (diff(lo).v * diff(m).v <= 0) hi = m; else lo = m; } res.push(area(diff(lo).V)); }
    return res.every(x => Math.abs(x - 60) < 1e-6) ? 60 : NaN; })();
  check(3, got, 60);
}
// 9
{
  const got = (function () {
    const f = [1n]; for (let i = 1n; i <= 50n; i++) f.push(f[f.length - 1] * i);
    const isSq = v => { let x = v, y = (x + 1n) / 2n; while (y < x) { x = y; y = (x + v / x) / 2n; } return x * x === v; };
    let n = 0; for (let a = 1; a < 50; a++) for (let b = a + 1; b <= 50; b++) { const v = f[a] * f[b]; if (v % 2n === 0n && isSq(v / 2n)) n++; } return n; })();
  check(9, got, 7);
}
// 10
{
  const got = (function () {
    let n = 0; for (let m = 0; m < 1 << 14; m++) { let ok = true; for (let i = 0; i < 14; i++) { const h = (m >> i) & 1, l = (m >> ((i + 13) % 14)) & 1, r = (m >> ((i + 1) % 14)) & 1; if (h !== (!l && !r ? 1 : 0)) { ok = false; break; } } if (ok) n++; } return n; })();
  check(10, got, 51);
}
// 5
{
  let got = 0; for (let n = 1000; n <= 9999; n++) { const [a, b, c, d] = String(n).split('').map(Number); if (a > b && b < c && c > d) got++; }
  check(5, got, 1695);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr20.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問5': '$1695$ 個',
    '問3': '$60$',
    '問9': '$7$ 組',
    '問10': '$51$ 通り',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(all && !process.exitCode ? 'ALL OK' : 'FAILED');
if (!all) process.exitCode = 1;
