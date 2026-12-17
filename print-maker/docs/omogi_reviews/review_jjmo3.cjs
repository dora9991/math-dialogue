// independent review checks for jjmo3 (reviewer)
const fs = require('fs');
const path = require('path');
const res = {};
// 1: digits of 5/13
{ let r = 5, s = 0; for (let i = 0; i < 100; i++) { r *= 10; s += Math.floor(r / 13); r %= 13; } res[1] = s; }
// 2: 2520 n square, n<=5000
{ let c = 0; for (let n = 1; n <= 5000; n++) { const v = 2520 * n, q = Math.round(Math.sqrt(v)); if (q * q === v) c++; } res[2] = c; }
// 3: 5 dice sum = product
{ let c = 0; for (let i = 0; i < 6 ** 5; i++) { let t = i, s = 0, p = 1; for (let k = 0; k < 5; k++) { const d = t % 6 + 1; t = Math.floor(t / 6); s += d; p *= d; } if (s === p) c++; } res[3] = c; }
// 4: arcs 2:3:4:6, angle APB (numeric, degrees)
{ const ang = [0, 2, 5, 9].map(k => k * 2 * Math.PI / 15); const [A, B, C, D] = ang.map(t => [Math.cos(t), Math.sin(t)]);
  // intersection of AC and BD
  const d1 = [C[0] - A[0], C[1] - A[1]], d2 = [D[0] - B[0], D[1] - B[1]];
  const den = d1[0] * d2[1] - d1[1] * d2[0]; const t = ((B[0] - A[0]) * d2[1] - (B[1] - A[1]) * d2[0]) / den;
  const P = [A[0] + t * d1[0], A[1] + t * d1[1]];
  const u = [A[0] - P[0], A[1] - P[1]], v = [B[0] - P[0], B[1] - P[1]];
  res[4] = Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI; }
// 5: square rings, build grid explicitly; outermost ring white 88
{ for (let k = 0; k < 30; k++) { if (8 * k === 88 && k % 2 === 1) { const n = 2 * k + 1; let w = 0, b = 0;
  for (let x = -k; x <= k; x++) for (let y = -k; y <= k; y++) { const r = Math.max(Math.abs(x), Math.abs(y)); if (r % 2) w++; else b++; }
  res[5] = w - b; } } }
// 6: trapezoid coordinates
{ const A = [1, 5], D = [5, 5], B = [0, 0], C = [9, 0];
  const d1 = [C[0] - A[0], C[1] - A[1]], d2 = [D[0] - B[0], D[1] - B[1]];
  const den = d1[0] * d2[1] - d1[1] * d2[0]; const t = ((B[0] - A[0]) * d2[1] - (B[1] - A[1]) * d2[0]) / den;
  const Py = A[1] + t * d1[1]; const s = Py / 5; // fraction up from BC
  const E = [B[0] + s * (A[0] - B[0])], F = [C[0] + s * (D[0] - C[0])]; res[6] = F[0] - E[0]; }
// 7: acute triangles in regular 14-gon
{ const n = 14; let c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
  const g = [j - i, k - j, n - k + i]; if (g.every(x => 2 * x < n)) c++; } res[7] = c; }
// 8: base 5 abc = base 8 cba
{ const sol = []; for (let N = 1; N < 2000; N++) { const d5 = N.toString(5), d8 = N.toString(8);
  if (d5.length === 3 && d8.length === 3 && d5 === d8.split('').reverse().join('')) sol.push(N); } res[8] = sol.length === 1 ? sol[0] : sol; }
// 9: Monte-Carlo-free: exact integration by fine grid of plane x+z<=2 check, compute via numeric
{ const P = [2, 0, 0], Q = [2, 4, 0], R = [0, 4, 2];
  const u = Q.map((x, i) => x - P[i]), v = R.map((x, i) => x - P[i]);
  const nrm = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const f = X => nrm[0] * (X[0] - P[0]) + nrm[1] * (X[1] - P[1]) + nrm[2] * (X[2] - P[2]);
  const so = Math.sign(f([0, 0, 0])); const M = 300, h = 6 / M; let vol = 0;
  for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) { const x = (i + 0.5) * h, y = (j + 0.5) * h; if (x + y >= 6) continue;
    // z range [0, 6-x-y], side of O: linear in z
    const zmax = 6 - x - y; const f0 = f([x, y, 0]) * so, f1 = f([x, y, zmax]) * so; let len;
    if (f0 >= 0 && f1 >= 0) len = zmax; else if (f0 < 0 && f1 < 0) len = 0; else { const z0 = zmax * f0 / (f0 - f1); len = f0 >= 0 ? z0 : zmax - z0; }
    vol += len * h * h; }
  res[9] = vol; }
// 10: 3x3 arrangements, equal row sums and equal column sums
{ let c = 0; const a = []; const used = Array(10).fill(false);
  const rec = k => { if (k === 9) { const r = [0, 1, 2].map(i => a[3 * i] + a[3 * i + 1] + a[3 * i + 2]); const col = [0, 1, 2].map(j => a[j] + a[j + 3] + a[j + 6]);
    if (r.every(x => x === r[0]) && col.every(x => x === col[0])) c++; return; }
    for (let d = 1; d <= 9; d++) if (!used[d]) { used[d] = true; a[k] = d; rec(k + 1); used[d] = false; } };
  rec(0); res[10] = c; }
// 11: smallest N with exactly 9 ways
{ for (let N = 1; N < 100000; N++) { let w = 0; for (let k = 2; k * (k + 1) / 2 <= N; k++) { const t = N - k * (k - 1) / 2; if (t % k === 0) w++; } if (w === 9) { res[11] = N; break; } } }
// 12: liars puzzle, brute force over h
{ const sol = []; for (let h = 0; h <= 42; h++) { let honest = 0; for (let k = 1; k <= 42; k++) if (h % k !== 0) honest++; if (honest === h && h >= 1) sol.push(h); } res[12] = sol.length === 1 ? sol[0] : sol; }

// reviewer's blind answers
const mine = { 1: 453, 2: 8, 3: 40, 4: 72, 5: 47, 6: 72 / 13, 7: 70, 8: 91, 9: 28 / 3, 10: 72, 11: 405, 12: 38 };
// file answers
const src = fs.readFileSync(path.join(__dirname, '../../src/tpl_x/x_omogi_jjmo3.js'), 'utf8');
const fileA = {}; const re = /no: '問(\d+)'[\s\S]*?a: '([^']*)'/g; let m; while ((m = re.exec(src))) fileA[m[1]] = m[2];
const parse = s => { s = s.replace(/\\\\/g, '\\').replace(/\$/g, '').replace(/\\circ|\^|個|通り|人|cm|g/g, '').trim();
  let mm = s.match(/^\\frac\{(\d+)\}\{(\d+)\}$/); if (mm) return mm[1] / mm[2]; return Number(s); };
let all = true;
for (let k = 1; k <= 12; k++) { const fv = parse(fileA[k] || ''); const ok = Math.abs(res[k] - mine[k]) < 1e-3 && Math.abs(res[k] - fv) < 1e-3;
  if (!ok) all = false; console.log(`問${k}: computed ${res[k]} / mine ${mine[k]} / file ${fileA[k]} ${ok ? 'OK' : 'NG'}`); }
console.log(all ? 'ALL OK' : 'MISMATCH');
