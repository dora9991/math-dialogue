// Independent checks for jr21 (node docs/omogi_reviews/ruidai/verify_jr21.cjs)
let allOk = true;
const report = (k, got, exp, ok) => {
  if (ok === undefined) ok = String(got) === String(exp);
  if (!ok) allOk = false;
  console.log(`問${k}: ${got} / ${exp} ${ok ? 'OK' : 'NG'}`);
};
const close = (a, b, e = 1e-8) => Math.abs(a - b) < e;
const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const bits = m => { let c = 0; for (; m; m &= m - 1) c++; return c; };

{ // 1: derangements of 8 with exactly one 2-cycle
  let c = 0;
  const p = [], used = [];
  const rec = i => {
    if (i === 8) {
      let two = 0;
      for (let x = 0; x < 8; x++) if (p[p[x]] === x) two++;
      if (two === 2) c++;
      return;
    }
    for (let v = 0; v < 8; v++) if (v !== i && !used[v]) { used[v] = true; p[i] = v; rec(i + 1); used[v] = false; }
  };
  rec(0);
  report(1, c, 4480);
}
{ // 2: exact rational sum over the divisors of 14400
  let num = 0n, den = 1n;
  for (let d = 1; d <= 14400; d++) if (14400 % d === 0) {
    const q = BigInt(d + 120);
    num = num * q + den; den = den * q;
  }
  report(2, `${(num * 80n) / den} rem ${(num * 80n) % den}`, '21 rem 0');
}
{ // 3
  const s = new Set();
  for (let p = 2; p < 60; p++) for (let q = p + 1; q < 60; q++)
    if (isPrime(p) && isPrime(q) && isPrime(p * q - 4) && isPrime(p * q + 4)) s.add(p * q);
  report(3, [...s].sort((a, b) => a - b).join(','), '15,33,57,93,177');
}
{ // 4 (replaced): rotate the line through A, take the second intersections, maximize the area of BPQ
  const A = [0, 12], B = [0, -12], O1 = [-5, 0], O2 = [9, 0];
  const second = (O, u) => { const t = -2 * (u[0] * (A[0] - O[0]) + u[1] * (A[1] - O[1])); return [A[0] + t * u[0], A[1] + t * u[1]]; };
  const area = th => { const u = [Math.cos(th), Math.sin(th)], P = second(O1, u), Q = second(O2, u);
    return Math.abs((P[0] - B[0]) * (Q[1] - B[1]) - (Q[0] - B[0]) * (P[1] - B[1])) / 2; };
  let best = 0, at = 0; const N = 200000;
  for (let i = 0; i < N; i++) { const th = Math.PI * i / N, v = area(th); if (v > best) { best = v; at = th; } }
  for (let h = Math.PI / N; h > 1e-12; h /= 2) for (const th of [at - h, at + h]) if (area(th) > best) { best = area(th); at = th; }
  const radii = close(Math.hypot(A[0] - O1[0], A[1] - O1[1]), 13) && close(Math.hypot(A[0] - O2[0], A[1] - O2[1]), 15);
  report(4, best, 336, radii && close(best, 336, 1e-6));
}
{ // 7: all triples of subsets of a 6-element set
  let c = 0;
  for (let a = 0; a < 64; a++) for (let b = 0; b < 64; b++) for (let d = 0; d < 64; d++)
    if ((a & b) && (b & d) && (d & a) && !(a & b & d)) c++;
  report(7, c, 20460);
}
{ // 8: period of 1/n by the order of 10 (a period-6 denominator divides 999999)
  let c = 0;
  for (let n = 3; n <= 999999; n++) {
    if (n % 2 === 0 || n % 5 === 0) continue;
    let r = 10 % n, k = 1;
    while (r !== 1 && k < 7) { r = r * 10 % n; k++; }
    if (k === 6 && r === 1) c++;
  }
  report(8, c, 53);
}
{ // 10: real roots of f(f(f(x))) = x with f(x) = x^2 - 2 (all 8 lie in [-2, 2])
  const f = x => x * x - 2, g = x => f(f(f(x))) - x;
  const roots = [];
  const N = 400000;
  let lo = -2.5;
  for (let i = 1; i <= N; i++) {
    const hi = -2.5 + 5 * i / N + 1e-9;
    if ((g(lo) < 0) !== (g(hi) < 0)) {
      let a = lo, b = hi;
      for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if ((g(m) < 0) === (g(a) < 0)) a = m; else b = m; }
      roots.push(a);
    }
    lo = hi;
  }
  const sums = new Set();
  for (const a of roots) if (!close(f(a), a, 1e-6)) sums.add(Math.round((a + f(a) + f(f(a))) * 1e6) / 1e6 + 0);
  report(10, `${[...sums].sort((a, b) => a - b).join(',')} (${roots.length} roots)`, '-1,0 (8 roots)');
}
{ // 11: excenters by coordinates
  const B = [0, 0], C = [14, 0], A = [5, 12];
  const a = 14, b = 15, c = 13;
  const ex = (wa, wb, wc) => [0, 1].map(i => (wa * A[i] + wb * B[i] + wc * C[i]) / (wa + wb + wc));
  const P = ex(-a, b, c), Q = ex(a, -b, c), R = ex(a, b, -c);
  const S = Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0])) / 2;
  report(11, S, 1365 / 4, close(S, 1365 / 4, 1e-6) && close(Math.hypot(A[0] - C[0], A[1] - C[1]), 15));
}
{ // 12: expand (1+x+x^2)^2021 over GF(2)
  let p = 1n;
  for (let i = 0; i < 2021; i++) p = p ^ (p << 1n) ^ (p << 2n);
  report(12, p.toString(2).split('1').length - 1, 765);
}
// 問5
{
  const got = (function () {
    let c = 0; for (let n = 1; n <= 1000; n++) { let m = n, cube = true, square = true;
      for (let p = 2; m > 1; p++) { let e = 0; while (m % p === 0) { m /= p; e++; } if ((e * n) % 3) cube = false; if ((e * n) % 2) square = false; }
      if (cube && !square) c++; } return c; })();
  report(5, got, 164, Math.abs(got - 164) < 1e-9);
}
// 問6
{
  const got = (function () {
    const x = (7 * 7 + 12 * 12 - 11 * 11) / 24, A = [x, Math.sqrt(49 - x * x)], B = [0, 0], D = [12, 0];
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], dot = (p, q) => p[0] * q[0] + p[1] * q[1];
    const centre = (T, Q) => { const u = sub(T, A), n = [-u[1], u[0]], w = sub(Q, A), t = dot(w, w) / (2 * dot(n, w)); return [A[0] + t * n[0], A[1] + t * n[1]]; };
    const O1 = centre(B, D), O2 = centre(D, B), v = sub(O2, O1), t = dot(sub(A, O1), v) / dot(v, v), F = [O1[0] + t * v[0], O1[1] + t * v[1]];
    return Math.round(2 * Math.hypot(...sub(A, F)) * 1e9) / 1e9; })();
  report(6, got, 11 / 2, Math.abs(got - 11 / 2) < 1e-9);
}
// 問9
{
  const got = (function () {
    const E = []; for (let v = 0; v < 8; v++) for (const b of [1, 2, 4]) if (!(v & b)) E.push([v, v | b]);
    let n = 0; for (let m = 0; m < 4096; m++) { const o = Array(8).fill(0), i = Array(8).fill(0);
      E.forEach(([u, v], k) => { const [x, y] = (m >> k) & 1 ? [u, v] : [v, u]; o[x]++; i[y]++; }); if (o.every(d => d) && i.every(d => d)) n++; } return n; })();
  report(9, got, 450, Math.abs(got - 450) < 1e-9);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr21.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問4': '$336$',
    '問5': '$164$ 個',
    '問6': '$\\frac{11}{2}$',
    '問9': '$450$ 通り',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(allOk ? 'ALL OK' : 'SOME NG');
