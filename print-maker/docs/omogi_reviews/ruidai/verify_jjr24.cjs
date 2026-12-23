// Independent checks of replaced items of x_omogi_jjr24 (node docs/omogi_reviews/ruidai/verify_jjr24.cjs)
'use strict';
let all = true;
function check(k, got, want) {
  const good = typeof want === 'number' ? Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want)) : got === want;
  all = all && good;
  console.log(`問${k}: ${got} / ${want} ${good ? 'OK' : 'NG'}`);
}
// 7
{
  const got = (function () {
    const P = []; const rec = (p) => { if (p.length === 5) { P.push(p); return; } for (let v = 0; v < 5; v++) if (!p.includes(v) && v !== p.length) rec([...p, v]); }; rec([]);
    let n = 0; for (const s of P) for (const t of P) if (s.every((v, i) => v !== t[i])) n++; return n; })();
  check(7, got, 552);
}
// 10
{
  const got = (function () {
    const g = (a, b) => (b ? g(b, a % b) : a); let s = 0; for (let b = 2; b <= 2000; b++) for (let a = 1; a < b; a++) if (a / g(a, b) * b === (b - a) * (b - a)) s += b; return s; })();
  check(10, got, 5434);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr24.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問7': '$552$ 通り',
    '問10': '$5434$',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(all && !process.exitCode ? 'ALL OK' : 'FAILED');
if (!all) process.exitCode = 1;
