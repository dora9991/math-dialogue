// Independent checks for jr21 (node docs/omogi_reviews/ruidai/verify_jr21.cjs)
let allOk = true;
const report = (k, got, exp, ok) => {
  if (ok === undefined) ok = String(got) === String(exp);
  if (!ok) allOk = false;
  console.log(`問${k}: ${got} / ${exp} ${ok ? 'OK' : 'NG'}`);
};
const close = (a, b) => Math.abs(a - b) < 1e-8;
const perms = (arr, fn) => {
  const a = arr.slice();
  const rec = k => {
    if (k === a.length) { fn(a); return; }
    for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; rec(k + 1); [a[k], a[i]] = [a[i], a[k]]; }
  };
  rec(0);
};
const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };

{ // 1
  let c = 0;
  for (let a = 1; a <= 20; a++) for (let b = a + 1; b <= 20; b++) for (let x = b + 1; x <= 20; x++) for (let d = x + 1; d <= 20; d++)
    if (b - a < x - b && x - b < d - x) c++;
  report(1, c, 564);
}
{ // 2
  let A = 0, B = 0;
  for (let i = 1; i <= 999; i += 2) A += i * (1000 - i);
  for (let i = 2; i <= 998; i += 2) B += i * (1000 - i);
  report(2, A - B, 500);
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
  // circle x^2+y^2+Dx+Ey+F=0 through B, C, G
  const F = 0, D = -8, E = -(G[0] ** 2 + G[1] ** 2 + D * G[0]) / G[1];
  const u = [G[0] - A[0], G[1] - A[1]];
  const qa = u[0] ** 2 + u[1] ** 2, qb = 2 * (A[0] * u[0] + A[1] * u[1]) + D * u[0] + E * u[1];
  const t2 = -qb / qa - 1; // other root (t=1 is G)
  const AE = t2 * Math.sqrt(qa);
  report(4, AE, 97 / 7, close(AE, 97 / 7) && t2 > 1 && F === 0);
}
{ // 5
  let p = 1n;
  for (let n = 1; n <= 130; n++) if (n % 7) p *= BigInt(n) ** BigInt(n);
  report(5, p % 7n, 2);
}
{ // 6: A=(0,0), B=(12,0), C on circle radius 5; find C with angle C - angle B = 90 deg
  const ang = (P, Q, R) => Math.acos(((Q[0] - P[0]) * (R[0] - P[0]) + (Q[1] - P[1]) * (R[1] - P[1])) / Math.hypot(Q[0] - P[0], Q[1] - P[1]) / Math.hypot(R[0] - P[0], R[1] - P[1]));
  const A = [0, 0], B = [12, 0];
  const g = t => { const C = [5 * Math.cos(t), 5 * Math.sin(t)]; return ang(C, A, B) - ang(B, A, C) - Math.PI / 2; };
  const roots = [];
  for (let i = 1; i < 3000; i++) {
    let lo = i * Math.PI / 3000, hi = (i + 1) * Math.PI / 3000;
    if (i + 1 >= 3000 || (g(lo) < 0) === (g(hi) < 0)) continue;
    for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if ((g(m) < 0) === (g(lo) < 0)) lo = m; else hi = m; }
    roots.push(Math.hypot(5 * Math.cos(lo) - 12, 5 * Math.sin(lo)));
  }
  report(6, roots.join(','), 119 / 13, roots.length === 1 && close(roots[0], 119 / 13));
}
{ // 7
  let c = 0;
  perms([1, 2, 3, 4, 5, 6, 7, 8, 9], a => {
    for (let i = 0; i + 4 <= 9; i++) if (a.slice(i, i + 4).sort((x, y) => y - x)[1] < 6) return;
    c++;
  });
  report(7, c, 17280);
}
{ // 8
  const s = [];
  for (let N = 100; N <= 999; N++) {
    const d = String(N);
    const t = N.toString(9);
    if (t.length === 3 && t === d[1] + d[2] + d[0]) s.push(N);
  }
  report(8, s.join(','), 227);
}
{ // 9: enumerate group boundaries and leader positions
  let c = 0;
  const n = 10;
  for (let mask = 0; mask < 1 << (n - 1); mask++) {
    const blocks = []; let st = 0;
    for (let i = 0; i < n; i++) if (i === n - 1 || (mask >> i & 1)) { blocks.push([st, i]); st = i + 1; }
    const rec = (k, prev) => {
      if (k === blocks.length) { c++; return; }
      for (let p = blocks[k][0]; p <= blocks[k][1]; p++) if (p - prev !== 1) rec(k + 1, p);
    };
    rec(0, -5);
  }
  report(9, c, 1429);
}
{ // 10
  // construction
  const d = [-1, 1, 1, 0, 0, 0, 0, 1, 0, 0];
  const f = n => Math.floor(2 * n / 5) + d[n % 10];
  let good = f(10) === 3 && f(2021) === 809;
  for (let m = 1; m <= 2100; m++) for (let n = 1; n <= 2100; n++) { const x = f(m + n) - f(m) - f(n); if (x < -1 || x > 1) good = false; }
  // upper bound on small analogues: exhaustive backtracking over f(1..L) with f(10)=3, f(t)=v
  const feasible = (t, v, L) => {
    const g = [0];
    const rec = n => {
      if (n > L) return true;
      let lo = -1e9, hi = 1e9;
      for (let i = 1; 2 * i <= n; i++) { const s = g[i] + g[n - i]; lo = Math.max(lo, s - 1); hi = Math.min(hi, s + 1); }
      if (n === 1) { lo = -3; hi = 3; }
      if (n === 10) { lo = Math.max(lo, 3); hi = Math.min(hi, 3); }
      if (n === t) { lo = Math.max(lo, v); hi = Math.min(hi, v); }
      for (let x = lo; x <= hi; x++) { g[n] = x; if (rec(n + 1)) return true; }
      return false;
    };
    return rec(1);
  };
  const res = [];
  for (const t of [11, 16, 21, 26, 31]) {
    const bound = Math.floor((4 * t + 8) / 10);
    // the maximum over all valid f equals the bound given by the formula
    const ok = feasible(t, bound, 10 * t) && !feasible(t, bound + 1, 10 * t) && !feasible(t, bound + 2, 10 * t);
    res.push(`${t}:${bound}:${ok}`);
    if (!ok) good = false;
  }
  const ans = Math.floor((4 * 2021 + 8) / 10);
  report(10, `${ans} [small ${res.join(' ')}]`, 809, good && ans === 809);
}
{ // 11: coordinates, several chord directions
  const R = 3, P = [2, 0], vals = [];
  for (const th of [0.1, 0.5, 0.9, 1.3, 1.5]) {
    const angs = [];
    for (const t of [th, th + Math.PI / 2]) {
      const u = [Math.cos(t), Math.sin(t)];
      const b = P[0] * u[0] + P[1] * u[1], c = P[0] ** 2 + P[1] ** 2 - R * R;
      for (const s of [-b + Math.sqrt(b * b - c), -b - Math.sqrt(b * b - c)]) angs.push(Math.atan2(P[1] + s * u[1], P[0] + s * u[0]));
    }
    angs.sort((a, b) => a - b);
    const V = angs.map((a, i) => {
      const b = angs[(i + 1) % 4], n1 = [Math.cos(a), Math.sin(a)], n2 = [Math.cos(b), Math.sin(b)];
      const det = n1[0] * n2[1] - n1[1] * n2[0];
      return [R * (n2[1] - n1[1]) / det, R * (n1[0] - n2[0]) / det];
    });
    const [p, q, r] = V;
    const d = 2 * (p[0] * (q[1] - r[1]) + q[0] * (r[1] - p[1]) + r[0] * (p[1] - q[1]));
    const sq = v => v[0] ** 2 + v[1] ** 2;
    const cx = (sq(p) * (q[1] - r[1]) + sq(q) * (r[1] - p[1]) + sq(r) * (p[1] - q[1])) / d;
    const cy = (sq(p) * (r[0] - q[0]) + sq(q) * (p[0] - r[0]) + sq(r) * (q[0] - p[0])) / d;
    const rad = Math.hypot(p[0] - cx, p[1] - cy);
    const cyc = close(Math.hypot(V[3][0] - cx, V[3][1] - cy), rad);
    vals.push(cyc ? rad / R : NaN);
  }
  const e = 3 * Math.sqrt(14) / 5;
  report(11, vals.join(','), e, vals.every(v => close(v, e)));
}
{ // 12: exact DP over a grid of step 1/400 with at most 100 positive terms
  const h = 400, N = 7 * h;
  const g = x => x * x * (4 - x);
  let best = new Array(N + 1).fill(-Infinity); best[0] = 0;
  for (let k = 1; k <= 8; k++) { // at most 8 terms (subset of 100); the unbounded DP below is a superset
    const nx = best.slice();
    for (let s = 1; s <= N; s++) for (let x = 1; x <= s; x++) { const v = best[s - x] + g(x / h); if (v > nx[s]) nx[s] = v; }
    best = nx;
  }
  // unbounded number of terms (superset of 100 terms)
  const un = new Array(N + 1).fill(0);
  for (let s = 1; s <= N; s++) { let m = -Infinity; for (let x = 1; x <= s; x++) m = Math.max(m, un[s - x] + g(x / h)); un[s] = m; }
  report(12, `${best[N]} (unbounded ${un[N]})`, 441 / 16, close(best[N], 441 / 16) && close(un[N], 441 / 16));
}
console.log(allOk ? 'ALL OK' : 'SOME NG');
