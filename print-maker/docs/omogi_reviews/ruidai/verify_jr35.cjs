// Independent checks of replaced items of x_omogi_jr35 (node docs/omogi_reviews/ruidai/verify_jr35.cjs)
'use strict';
let all = true;
function check(k, got, want) {
  const good = typeof want === 'number' ? Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want)) : got === want;
  all = all && good;
  console.log(`問${k}: ${got} / ${want} ${good ? 'OK' : 'NG'}`);
}
// 8
{
  const got = (function () {
    // coefficients up to degree 8 of (x-16)P(2x) = 16(x-1)P(x): the solution space must be one-dimensional
    const N = 9, rows = []; for (let k = 0; k <= N; k++) { const r = Array(N).fill(0); if (k >= 1) r[k - 1] += 2 ** (k - 1) - 16; if (k < N) r[k] += -16 * 2 ** k + 16; rows.push(r); }
    let rank = 0; const piv = []; for (let c = 0; c < N; c++) { let p = rank; for (let i = rank + 1; i < rows.length; i++) if (Math.abs(rows[i][c]) > Math.abs(rows[p][c])) p = i; if (p >= rows.length || Math.abs(rows[p][c]) < 1e-9) continue;
      [rows[rank], rows[p]] = [rows[p], rows[rank]]; rows[rank] = rows[rank].map((v, _, a) => v / a[c]); for (let i = 0; i < rows.length; i++) if (i !== rank) { const f = rows[i][c]; rows[i] = rows[i].map((v, j) => v - f * rows[rank][j]); } piv.push(c); rank++; }
    const free = [...Array(N).keys()].filter(c => !piv.includes(c)); if (free.length !== 1) return NaN;
    const co = Array(N).fill(0); co[free[0]] = 1; piv.forEach((c, i) => { co[c] = -rows[i][free[0]]; });
    const P = x => co.reduce((s, a, i) => s + a * x ** i, 0); return Math.round(315 * P(10) / P(1) * 1e6) / 1e6; })();
  check(8, got, -576);
}
// 9
{
  const got = (function () {
    let seed = 11; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const unit = () => { let v, n; do { v = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]; n = Math.hypot(...v); } while (n > 1 || n < 0.1); return v.map(x => x / n); };
    const vol = (A, B, C, D) => { const s = q => q.map((v, i) => v - A[i]), [u, v, w] = [s(B), s(C), s(D)];
      return Math.abs(u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0])) / 6; };
    const chord = len => { const n = unit(), r = len / 2, dd = Math.sqrt(25 - r * r); let e = unit(); const p = e.reduce((a, x, i) => a + x * n[i], 0); e = e.map((x, i) => x - p * n[i]); const l = Math.hypot(...e);
      return [n.map((x, i) => x * dd + e[i] / l * r), n.map((x, i) => x * dd - e[i] / l * r)]; };
    let mx = 0; for (let k = 0; k < 200000; k++) { const [A, B] = chord(8), [C2, D2] = chord(6); mx = Math.max(mx, vol(A, B, C2, D2)); }
    const best = vol([4, 0, 3], [-4, 0, 3], [0, 3, -4], [0, -3, -4]); return mx <= best + 1e-9 && mx > best - 0.5 ? Math.round(best * 1e9) / 1e9 : NaN; })();
  check(9, got, 56);
}
// 12
{
  const got = (function () {
    const H = (A, B, C3) => { const a = [C3[0] - B[0], C3[1] - B[1]], b = [C3[0] - A[0], C3[1] - A[1]], r1 = a[0] * A[0] + a[1] * A[1], r2 = b[0] * B[0] + b[1] * B[1], D = a[0] * b[1] - a[1] * b[0];
      return [(r1 * b[1] - a[1] * r2) / D, (a[0] * r2 - r1 * b[0]) / D]; };
    const area = V => Math.abs(V.reduce((s, p, i) => s + p[0] * V[(i + 1) % 4][1] - V[(i + 1) % 4][0] * p[1], 0)) / 2;
    const s = 2 / 3, res = []; for (const c of [Math.sqrt(5) / 3, -Math.sqrt(5) / 3]) for (const [p, q] of [[3, 4], [2, 5], [6.5, 1.5]]) {
      const V = [[-p, 0], [-q * c, -q * s], [8 - p, 0], [(9 - q) * c, (9 - q) * s]], O = [0, 0];
      if (Math.abs(area(V) - 24) > 1e-9) return NaN; res.push(area([0, 1, 2, 3].map(i => H(O, V[i], V[(i + 1) % 4])))); }
    return res.every(x => Math.abs(x - 60) < 1e-8) ? 60 : NaN; })();
  check(12, got, 60);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr35.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問8': '$-576$',
    '問9': '$56$',
    '問12': '$60$',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(all && !process.exitCode ? 'ALL OK' : 'FAILED');
if (!all) process.exitCode = 1;
