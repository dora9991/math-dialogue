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
{ // 4: coordinates
  const B = [0, 0], C = [8, 0];
  const ax = (49 - 81 + 64) / 16, A = [ax, Math.sqrt(49 - ax * ax)];
  const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const D = -8, E = -(G[0] ** 2 + G[1] ** 2 + D * G[0]) / G[1];
  const u = [G[0] - A[0], G[1] - A[1]];
  const qa = u[0] ** 2 + u[1] ** 2, qb = 2 * (A[0] * u[0] + A[1] * u[1]) + D * u[0] + E * u[1];
  const t2 = -qb / qa - 1; // other root (t=1 is G)
  const AE = t2 * Math.sqrt(qa);
  report(4, AE, 97 / 7, close(AE, 97 / 7) && t2 > 1);
}
{ // 5
  let c = 0, v = 1;
  for (let n = 1; n <= 1000; n++) { v = v * 3 % 13; if ((v + n * n) % 13 === 0) c++; }
  report(5, c, 156);
}
{ // 6: A=(0,0), B=(12,0), C on circle radius 5 with angle C - angle B = 90 deg
  const ang = (P, Q, R) => Math.acos(((Q[0] - P[0]) * (R[0] - P[0]) + (Q[1] - P[1]) * (R[1] - P[1])) / Math.hypot(Q[0] - P[0], Q[1] - P[1]) / Math.hypot(R[0] - P[0], R[1] - P[1]));
  const A = [0, 0], B = [12, 0];
  const g = t => { const C = [5 * Math.cos(t), 5 * Math.sin(t)]; return ang(C, A, B) - ang(B, A, C) - Math.PI / 2; };
  const roots = [];
  for (let i = 1; i < 2999; i++) {
    let lo = i * Math.PI / 3000, hi = (i + 1) * Math.PI / 3000;
    if ((g(lo) < 0) === (g(hi) < 0)) continue;
    for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if ((g(m) < 0) === (g(lo) < 0)) lo = m; else hi = m; }
    roots.push(Math.hypot(5 * Math.cos(lo) - 12, 5 * Math.sin(lo)));
  }
  report(6, roots.join(','), 119 / 13, roots.length === 1 && close(roots[0], 119 / 13));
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
{ // 9: all tournaments on 6 teams
  const pairs = [];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) pairs.push([i, j]);
  let c = 0;
  for (let m = 0; m < 1 << 15; m++) {
    const w = [...Array(6)].map(() => []);
    pairs.forEach(([i, j], k) => { const f = m >> k & 1; w[i][j] = f; w[j][i] = 1 - f; });
    let cyc = 0;
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = j + 1; k < 6; k++)
      if (w[i][j] === w[j][k] && w[j][k] === w[k][i]) cyc++;
    if (cyc === 2) c++;
  }
  report(9, c, 2240);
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
console.log(allOk ? 'ALL OK' : 'SOME NG');
