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
// 2
{
  const got = (function () {
    const B = [0, 0], C = [21, 0], x = (100 - 289 + 441) / 42, A = [x, Math.sqrt(100 - x * x)];
    const unit = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
    const foot = (V, W1, W2) => { const u = unit(V, W1), v = unit(V, W2), w = [u[0] + v[0], u[1] + v[1]];
      const t = ((A[0] - V[0]) * w[0] + (A[1] - V[1]) * w[1]) / (w[0] * w[0] + w[1] * w[1]); return [V[0] + t * w[0], V[1] + t * w[1]]; };
    const P = foot(B, A, C), Q = foot(C, A, B);
    return Math.abs((P[0] - A[0]) * (Q[1] - A[1]) - (Q[0] - A[0]) * (P[1] - A[1])) / 2; })();
  check(2, got, 6);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr22.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問2': '$6$',
    '問3': '$44$ 通り',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(all && !process.exitCode ? 'ALL OK' : 'FAILED');
if (!all) process.exitCode = 1;
