// Independent checks of replaced items of x_omogi_jr36 (node docs/omogi_reviews/ruidai/verify_jr36.cjs)
'use strict';
let all = true;
function check(k, got, want) {
  const good = typeof want === 'number' ? Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want)) : got === want;
  all = all && good;
  console.log(`問${k}: ${got} / ${want} ${good ? 'OK' : 'NG'}`);
}
// 1
{
  const got = (function () {
    let out = '', f = 1n; for (let m = 1n; m <= 40n; m++) { f *= m; const v = f + 76n; let x = v, y = (x + 1n) / 2n; while (y < x) { x = y; y = (x + v / x) / 2n; } if (x * x === v) out += `(${m},${x})`; } return out; })();
  check(1, got, '(4,10)(5,14)');
}
// 5
{
  const got = (function () {
    let n = 0; for (let a = 1; a < 100; a++) for (let b = 2 * a; a + b < 300; b += a) { const c = 300 - a - b; if (c > b && c % b === 0) n++; } return n; })();
  check(5, got, 15);
}
// 12
{
  const got = (function () {
    const g = (a, b) => (b ? g(b, a % b) : a); let v = 0n; for (let a = 3n; a <= 1001n; a += 2n) v = g(v, a ** 61n - a); return Number(v); })();
  check(12, got, 454293840);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr36.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問1': '$(4,10),\\ (5,14)$',
    '問5': '$15$ 組',
    '問12': '$454293840$',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(all && !process.exitCode ? 'ALL OK' : 'FAILED');
if (!all) process.exitCode = 1;
