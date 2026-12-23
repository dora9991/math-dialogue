// Independent checks of replaced items of x_omogi_jjr22 (node docs/omogi_reviews/ruidai/verify_jjr22.cjs)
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
    let n = 0; for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) for (let z = 1; z <= 6; z++) if ((x * y * z) % (x + y + z) === 0) n++; return n; })();
  check(3, got, 44);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr22.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問3': '$44$ 通り',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(all && !process.exitCode ? 'ALL OK' : 'FAILED');
if (!all) process.exitCode = 1;
