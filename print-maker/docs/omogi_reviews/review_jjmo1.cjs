// independent review checks for jjmo1 (plain node)
const R = {};
// 1
{ let s = 0; for (let k = 1; k <= 2025; k++) s += (k % 2 ? 1 : -1) * k * k; R[1] = s; }
// 2
{ let c = 0; for (let d = 1; d <= 2160; d++) if (2160 % d === 0 && d % 5 && d % 9) c++; R[2] = c; }
// 3
{ const perm = (a) => a.length <= 1 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  let c = 0; for (const p of perm([0, 1, 2, 3, 4, 5, 6])) { let ok = true; for (let i = 0; i < 6; i++) if (p[i] < 3 && p[i + 1] < 3) ok = false; if (ok) c++; } R[3] = c; }
// 4 regular 9-gon, angle APB in degrees
{ const V = k => [Math.cos(2 * Math.PI * k / 9), Math.sin(2 * Math.PI * k / 9)];
  const inter = (p1, p2, p3, p4) => { const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
    const t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d; return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]; };
  const A = V(0), B = V(1), D = V(3), G = V(6), P = inter(A, D, B, G);
  const u = [A[0] - P[0], A[1] - P[1]], v = [B[0] - P[0], B[1] - P[1]];
  R[4] = Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI; }
// 5
{ let c = 0; for (let n = 1000; n <= 9999; n++) if ([...String(n)].reduce((s, d) => s + +d, 0) === 32) c++; R[5] = c; }
// 6
{ const A = [0, 0], B = [12, 0], C = [12, 12], M = [12, 6], N = [8, 12];
  const d = (M[0] - A[0]) * (N[1] - B[1]) - (M[1] - A[1]) * (N[0] - B[0]);
  const t = ((B[0] - A[0]) * (N[1] - B[1]) - (B[1] - A[1]) * (N[0] - B[0])) / d; const P = [A[0] + t * M[0], A[1] + t * M[1]];
  R[6] = Math.abs((M[0] - P[0]) * (N[1] - P[1]) - (M[1] - P[1]) * (N[0] - P[0])) / 2; }
// 7
{ const f = []; for (let x = 0; x <= 6; x++) { f[x] = []; for (let y = 0; y <= 4; y++) {
    if ((x === 2 && y === 2) || (x === 4 && y === 1)) { f[x][y] = 0; continue; }
    f[x][y] = (x === 0 && y === 0) ? 1 : (x ? f[x - 1][y] : 0) + (y ? f[x][y - 1] : 0); } } R[7] = f[6][4]; }
// 8 exact fraction: numerator over 2*lcm... use rational with BigInt
{ let num = 0n, den = 1n; const g = (a, b) => b ? g(b, a % b) : a; let cnt = 0;
  for (let n = 1; cnt < 100; n++) for (let k = 1; k <= n && cnt < 100; k++) { cnt++; const q = BigInt(n + 1); num = num * q + BigInt(k) * den; den *= q; const h = g(num, den); num /= h; den /= h; }
  R[8] = `${num}/${den}`; }
// 9
{ let c = 0, p = 1; for (let n = 1; n <= 2026; n++) { p = p * 2 % 100; if (p === 88) c++; } R[9] = c; }
// 10 cube volume of side containing B: 2x+2y-3z>=12, fine Riemann + exact via inclusion check
{ // check plane through M(6,0,0),N(0,6,0),G(12,12,12)
  const pl = (x, y, z) => 2 * x + 2 * y - 3 * z - 12;
  if (pl(6, 0, 0) || pl(0, 6, 0) || pl(12, 12, 12)) throw 'plane';
  // z-length where pl>=0 is clamp((2x+2y-12)/3,0,12); piecewise linear in x (kink at x=6-y) -> Simpson per piece is exact
  const zt = (x, y) => Math.min(12, Math.max(0, (2 * x + 2 * y - 12) / 3));
  const simp = (f, a, b) => (b - a) / 6 * (f(a) + 4 * f((a + b) / 2) + f(b));
  const inner = y => { const k = Math.min(12, Math.max(0, 6 - y)); return simp(x => zt(x, y), 0, k) + simp(x => zt(x, y), k, 12); };
  let v = 0; const n = 600; for (let j = 0; j < n; j++) v += simp(inner, 12 * j / n, 12 * (j + 1) / n);
  R[10] = Math.min(v, 1728 - v); }
// 11
{ let c = 0; const rows = 5, cols = 6; const g = [];
  const rec = (k) => { if (k === rows * cols) { c++; return; } const r = Math.floor(k / cols), cc = k % cols;
    for (const b of [0, 1]) { g[k] = b; if (r > 0 && cc > 0) { const s = g[k] + g[k - 1] + g[k - cols] + g[k - cols - 1]; if (s !== 2) continue; } rec(k + 1); } };
  rec(0); R[11] = c; }
// 12
{ let best = 0; const rec = (start, rem, prod) => { if (rem === 0) { best = Math.max(best, prod); return; } for (let k = start; k <= rem; k++) rec(k + 1, rem - k, prod * k); };
  rec(1, 30, 1); R[12] = best; }

const mine = { 1: 2051325, 2: 10, 3: 1440, 4: 80, 5: 35, 6: 48 / 7, 7: 70, 8: '97/2', 9: 101, 10: 600, 11: 94, 12: 8064 };
// answers in src/tpl_x/x_omogi_jjmo1.js (after review)
const fileA = { 1: 2051325, 2: 10, 3: 1440, 4: 80, 5: 35, 6: 48 / 7, 7: 70, 8: '97/2', 9: 101, 10: 600, 11: 94, 12: 8064 };
let all = true;
for (let k = 1; k <= 12; k++) {
  const ok = typeof mine[k] === 'number' ? Math.abs(R[k] - mine[k]) < 1e-6 : R[k] === mine[k];
  const fk = fileA[k]; const okf = fk === undefined ? '' : (typeof fk === 'number' ? Math.abs(R[k] - fk) < 1e-6 : R[k] === fk) ? ' file OK' : ' file DIFF(' + fk + ')';
  if (!ok || okf.includes('DIFF')) all = false;
  console.log(`問${k}: ${R[k]} / mine ${mine[k]} ${ok ? 'OK' : 'NG'}${okf}`);
}
console.log(all ? 'ALL OK' : 'MISMATCH');
