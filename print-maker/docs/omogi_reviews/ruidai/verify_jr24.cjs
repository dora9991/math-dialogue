// Independent brute-force / numeric checks for jr24.
let ok = true;
function check(k, got, exp, tol = 1e-9) {
  const good = Math.abs(got - exp) <= tol;
  if (!good) ok = false;
  console.log(`問${k}: ${got} / ${exp} ${good ? 'OK' : 'NG'}`);
}

{ // A(0,12), C(16,0), B(b,0), D(d,12) with BD ⟂ AC; the area must not depend on b
  const areas = [];
  for (let b = -8.5; b < 16; b += 1.3) { const d = b + 12 * 12 / 16; const P = [[0, 12], [b, 0], [16, 0], [d, 12]];
    let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % 4]; s += p[0] * q[1] - q[0] * p[1]; });
    if (Math.abs((d - b) * 16 + 12 * -12) > 1e-9 || Math.abs(Math.hypot(16, 12) - 20) > 1e-9) ok = false; areas.push(Math.abs(s) / 2); }
  check(1, areas.every((a) => Math.abs(a - areas[0]) < 1e-9) ? areas[0] : NaN, 150); }
{ let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let d = 1; d <= 6; d++) if (Number.isInteger(Math.sqrt(a * b * d))) c++; check(2, c / 216, 19 / 108); }
{ let s = 0n; for (let k = 1n; k <= 100n; k++) s += k ** 3n / 101n; check(3, Number(s), 252450); }
{ // A at the origin, B(5,0), AC=8 and BC=7; minimise |EF| over P on BC (ternary search, convex)
  const x = (25 + 64 - 49) / 10, C = [x, Math.sqrt(64 - x * x)], B = [5, 0];
  const foot = (P, Q) => { const t = (P[0] * Q[0] + P[1] * Q[1]) / (Q[0] * Q[0] + Q[1] * Q[1]); return [t * Q[0], t * Q[1]]; };
  const len = (s) => { const P = [B[0] + s * (C[0] - B[0]), B[1] + s * (C[1] - B[1])], E = foot(P, B), F = foot(P, C); return Math.hypot(E[0] - F[0], E[1] - F[1]); };
  let lo = 0, hi = 1; for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (len(a) < len(b)) hi = b; else lo = a; }
  check(4, len(lo), 30 / 7); }
{ let s = 0; for (let m = 1; m < 1 << 10; m++) { const v = []; for (let i = 0; i < 10; i++) if (m >> i & 1) v.push(i + 1); s += v[v.length - 1] - v[0]; } check(5, s, 7181); }
{ // x<y forces z<x<√2 z
  let c = 0; for (let z = 1; z <= 200; z++) for (let x = z + 1; x * x < 2 * z * z; x++) { const num = x * x * z * z, den = x * x - z * z; if (num % den) continue; const y = Math.round(Math.sqrt(num / den)); if (y * y * den === num && y > x) c++; }
  check(6, c, 21); }
{ const memo = new Map();
  const E = (blocks) => { // blocks: sorted bitmasks
    if (blocks.some((b) => (b & 3) === 3)) return 0;
    const key = blocks.join(','); if (memo.has(key)) return memo.get(key);
    let s = 0, n = 0; for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) { const nb = blocks.filter((_, t) => t !== i && t !== j); nb.push(blocks[i] | blocks[j]); nb.sort((a, b) => a - b); s += E(nb); n++; }
    const v = 1 + s / n; memo.set(key, v); return v; };
  check(7, E([1, 2, 4, 8, 16, 32]), 197 / 50); }
{ let s = 0; for (let n = 1; n <= 100000; n++) { const v = (n + 1) ** 3 - n ** 3; const m = Math.round(Math.sqrt(v)); if (m * m === v) s += n; } check(8, s, 21838); }
{ const N = 3000, h = Math.sqrt(3); let inside = 0, acute = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = -1 + 2 * (i + 0.5) / N, y = h * (j + 0.5) / N; if (y >= h * (1 - Math.abs(x))) continue; inside++;
    const a = x * x + (y - h) ** 2, b = (x + 1) ** 2 + y * y, c = (x - 1) ** 2 + y * y; if (a < b + c && b < a + c && c < a + b) acute++; }
  check(9, h * acute / inside, 4 * h - 2 * Math.PI, 5e-4); }
{ const memo = new Map([['', true]]);
  const R = (s) => { if (memo.has(s)) return memo.get(s); let r = false; for (let i = 0; i + 3 <= s.length && !r; i++) if (s[i] === s[i + 1] && s[i] === s[i + 2]) r = R(s.slice(0, i) + s.slice(i + 3)); memo.set(s, r); return r; };
  let c = 0; for (let m = 0; m < 1 << 15; m++) { let s = ''; for (let i = 0; i < 15; i++) s += m >> i & 1 ? 'A' : 'B'; if (R(s)) c++; }
  check(10, c, 1062); }
{ let a = [1n, 3n], b = [1n, 2n];
  const g = (x, y) => (y ? g(y, x % y) : x);
  for (let n = 3; n <= 10; n++) { const p = a[0] * b[1] + b[0] * a[1], q = a[1] * b[1] + a[0] * b[0], d = g(p, q); [a, b] = [b, [p / d, q / d]]; }
  const T = 2n ** 21n * 3n ** 34n;
  check(11, b[0] * (T + 1n) === b[1] * (T - 1n) ? 1 : 0, 1); }
{ const n = 10; const x = Array.from({ length: n }, (_, i) => -3.4 + 6.8 * i / (n - 1));
  let res = 1;
  for (let it = 0; it < 100 && res > 1e-13; it++) {
    const M = x.map((xi, i) => { const row = Array(n + 1).fill(0); let f = xi; row[i] = 1; for (let j = 0; j < n; j++) if (j !== i) { const d = xi - x[j]; f -= 1 / d; row[i] += 1 / (d * d); row[j] -= 1 / (d * d); } row[n] = f; return row; });
    res = Math.max(...M.map((r) => Math.abs(r[n])));
    for (let c = 0; c < n; c++) for (let r = 0; r < n; r++) if (r !== c) { const t = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= t * M[c][k]; }
    for (let i = 0; i < n; i++) x[i] -= M[i][n] / M[i][i]; }
  const distinct = x.every((v, i) => i === 0 || v - x[i - 1] > 0.1);
  check(12, res < 1e-10 && distinct ? x.reduce((t, v) => t + v ** 6, 0) : NaN, 15525 / 4, 1e-6); }
console.log(ok ? 'ALL OK' : 'FAILED');
