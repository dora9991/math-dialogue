// Independent checks of replaced items of x_omogi_jjr21 (node docs/omogi_reviews/ruidai/verify_jjr21.cjs)
'use strict';
let all = true;
function check(k, got, want) {
  const good = typeof want === 'number' ? Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want)) : got === want;
  all = all && good;
  console.log(`問${k}: ${got} / ${want} ${good ? 'OK' : 'NG'}`);
}
// 5
{
  const got = (function () {
    const u = [1, 0], v = [0.5, Math.sqrt(3) / 2]; const g = x => Math.hypot(u[0] * (5 - x) - v[0] * (8 - x), u[1] * (5 - x) - v[1] * (8 - x)) - x;
    const sols = []; let p = g(0); for (let i = 1; i <= 5000; i++) { const x = 5 * i / 5000, q = g(x); if (p * q <= 0) { let lo = x - 0.001, hi = x; for (let j = 0; j < 60; j++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } sols.push(lo); } p = q; }
    return sols.length === 1 && Math.abs(sols[0] - 49 / 13) < 1e-9 ? 49 / 13 : NaN; })();
  check(5, got, 49 / 13);
}
// 9
{
  const got = (function () {
    let n = 0; for (let m = 0; m < 4096; m++) { const b = []; for (let i = 0; i < 12; i++) b.push((m >> i) & 1);
      if (b.reduce((a, x) => a + x, 0) === 6 && b.every((x, i) => !(x === b[(i + 1) % 12] && x === b[(i + 2) % 12]))) n++; } return n; })();
  check(9, got, 174);
}
// 10
{
  const got = (function () {
    const sq = n => Number.isInteger(Math.sqrt(n)); let n = 0; for (let x = 1; x <= 100; x++) for (let y = x + 1; y <= 100; y++) if (sq(x + y) && sq(x * y)) n++; return n; })();
  check(10, got, 6);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr21.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問5': '$\\frac{49}{13}$',
    '問9': '$174$ 通り',
    '問10': '$6$ 組',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(all && !process.exitCode ? 'ALL OK' : 'FAILED');
if (!all) process.exitCode = 1;
