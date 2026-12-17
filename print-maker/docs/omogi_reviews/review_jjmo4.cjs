// independent review checks for jjmo4 (reviewer)
const fs = require('fs');
const path = require('path');
const res = {};
// 1: not a^2-b^2 with a>b>=1
{ const ok = new Set(); for (let a = 2; a <= 60; a++) for (let b = 1; b < a; b++) ok.add(a * a - b * b);
  let c = 0; for (let n = 1; n <= 50; n++) if (!ok.has(n)) c++; res[1] = c; }
// 2
{ let c = 0; for (let n = 1; n <= 1000; n++) if (n % 4 && n % 6 && n % 10) c++; res[2] = c; }
// 3: salt water, search x
{ const sol = []; for (let x10 = 1; x10 <= 3000; x10++) { const x = x10 / 10; const sA = 18, sB = 24;
  const sB2 = sB + 0.06 * x, wB2 = 200 + x; const back = sB2 / wB2 * x; const sA2 = sA - 0.06 * x + back;
  if (Math.abs(sA2 / 300 - 0.075) < 1e-9) sol.push(x); } res[3] = sol.length === 1 ? sol[0] : sol; }
// 4: hexagon coordinates
{ const V = []; for (let k = 0; k < 6; k++) V.push([Math.cos(k * Math.PI / 3), Math.sin(k * Math.PI / 3)]);
  const [A, B, C, D, E, F] = V; const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const M = mid(C, D), N = mid(E, F); const ar = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2;
  let hex = 0; for (let k = 0; k < 6; k++) hex += ar([0, 0], V[k], V[(k + 1) % 6]); res[4] = ar(A, M, N) / hex * 240; }
// 5: 4-digit numbers from cards 0..6, multiple of 3
{ let c = 0; for (let n = 1000; n <= 9999; n++) { const s = String(n); if (new Set(s).size === 4 && /^[0-6]+$/.test(s) && n % 3 === 0) c++; } res[5] = c; }
// 6: stairs, enumerate all step sequences
{ let c = 0; const rec = (h, last) => { if (h === 12) { c++; return; } for (const s of [1, 2, 3]) if (s !== last && h + s <= 12) rec(h + s, s); }; rec(0, 0); res[6] = c; }
// 7: lattice points strictly inside triangle
{ const O = [0, 0], A = [12, 8], B = [5, 13]; const cr = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  let c = 0; for (let x = -1; x <= 13; x++) for (let y = -1; y <= 14; y++) { const P = [x, y]; const s = [cr(O, A, P), cr(A, B, P), cr(B, O, P)];
    if (s.every(v => v > 0) || s.every(v => v < 0)) c++; } res[7] = c; }
// 8: sigma(N)=120
{ let t = 0; for (let N = 1; N <= 200; N++) { let s = 0; for (let d = 1; d <= N; d++) if (N % d === 0) s += d; if (s === 120) t += N; } res[8] = t; }
// 9: shortest surface path, chains A -> X(edge) -> Y(edge) -> M, consecutive points share a face
{ const L = [3, 5, 12]; const V = []; for (let i = 0; i < 8; i++) V.push([(i & 1) * L[0], ((i >> 1) & 1) * L[1], ((i >> 2) & 1) * L[2]]);
  const edges = []; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { let d = 0; for (let k = 0; k < 3; k++) if (V[i][k] !== V[j][k]) d++; if (d === 1) edges.push([V[i], V[j]]); }
  const faces = p => { const f = []; for (let k = 0; k < 3; k++) { if (Math.abs(p[k]) < 1e-12) f.push(2 * k); if (Math.abs(p[k] - L[k]) < 1e-12) f.push(2 * k + 1); } return f; };
  const share = (p, q) => faces(p).some(f => faces(q).includes(f)); const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const A = [0, 0, 0], M = [3, 5, 6]; const G = 120; let best = share(A, M) ? dist(A, M) : Infinity;
  const pts = []; for (const [p, q] of edges) for (let i = 0; i <= G; i++) { const t = i / G; pts.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]), p[2] + t * (q[2] - p[2])]); }
  const fromA = pts.map(X => share(A, X) ? dist(A, X) : Infinity), toM = pts.map(Y => share(Y, M) ? dist(Y, M) : Infinity);
  for (let i = 0; i < pts.length; i++) { if (fromA[i] === Infinity) continue; best = Math.min(best, fromA[i] + toM[i]);
    for (let j = 0; j < pts.length; j++) if (toM[j] < Infinity && share(pts[i], pts[j])) best = Math.min(best, fromA[i] + dist(pts[i], pts[j]) + toM[j]); }
  res[9] = best; }
// 10: 8 regions colouring
{ // 0 = inner disk, 1..6 sectors, 7 = outside
  const adj = []; for (let k = 1; k <= 6; k++) { adj.push([0, k], [7, k], [k, k % 6 + 1]); }
  let c = 0; for (let m = 0; m < 4 ** 8; m++) { const col = []; let t = m; for (let i = 0; i < 8; i++) { col.push(t % 4); t = Math.floor(t / 4); }
    if (adj.every(([u, v]) => col[u] !== col[v])) c++; } res[10] = c; }
// 11: simulate operation with exact fractions in random orders
{ const g = (a, b) => b === 0n ? a : g(b, a % b); const red = ([p, q]) => { const d = g(p < 0n ? -p : p, q); return [p / d, q / d]; };
  const results = new Set(); let seed = 7; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  for (let trial = 0; trial < 20; trial++) { let L = []; for (let k = 2; k <= 20; k++) L.push([1n, BigInt(k)]);
    while (L.length > 1) { const i = rnd(L.length); const a = L.splice(i, 1)[0]; const j = rnd(L.length); const b = L.splice(j, 1)[0];
      // a+b+ab
      const [p1, q1] = a, [p2, q2] = b; L.push(red([p1 * q2 + p2 * q1 + p1 * p2, q1 * q2])); }
    results.add(L[0][0] + '/' + L[0][1]); }
  const arr = [...results]; const [p, q] = arr[0].split('/').map(Number); res.old11 = arr.length === 1 ? p / q : arr; }
// 11 (replacement): numbers k(k+1), k=1..19; replace a,b by ab/(a+b+ab); random orders, exact fractions
{ const g = (a, b) => b === 0n ? a : g(b, a % b); const red = ([p, q]) => { const d = g(p, q); return [p / d, q / d]; };
  const results = new Set(); let seed = 11; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  for (let trial = 0; trial < 30; trial++) { let L = []; for (let k = 1; k <= 19; k++) L.push([BigInt(k * (k + 1)), 1n]);
    while (L.length > 1) { const i = rnd(L.length); const a = L.splice(i, 1)[0]; const j = rnd(L.length); const b = L.splice(j, 1)[0];
      const [p1, q1] = a, [p2, q2] = b; // ab/(a+b+ab) = p1p2 / (p1q2+p2q1+p1p2)
      L.push(red([p1 * p2, p1 * q2 + p2 * q1 + p1 * p2])); }
    results.add(L[0][0] + '/' + L[0][1]); }
  const arr = [...results]; const [p, q] = arr[0].split('/').map(Number); res[11] = arr.length === 1 ? p / q : arr; }
// 12: rolling inside, no-slip: psi' = -(R-r)/r ; arc length of P numerically
{ const R = 4, r = 2, N = 200000; let len = 0, prev = null;
  for (let i = 0; i <= N; i++) { const t = 2 * Math.PI * i / N; const psi = -(R - r) / r * t; const P = [(R - r) * Math.cos(t) + r * Math.cos(psi), (R - r) * Math.sin(t) + r * Math.sin(psi)];
    if (prev) len += Math.hypot(P[0] - prev[0], P[1] - prev[1]); prev = P; } res[12] = len; }

// after review: original 問6 (stairs) and 問9 (surface path) were swapped; 問11 replaced
{ const t = res[6]; res[6] = res[9]; res[9] = t; }
console.log(`(old 問11, a+b+ab on 1/2..1/20: ${res.old11}, blind 19/2)`);
// reviewer's answers (blind for all but the new 問11, which is hand-derived: 1+1/x invariant)
const mine = { 1: 15, 2: 634, 3: 120, 4: 90, 5: 264, 6: 10, 7: 56, 8: 292, 9: 58, 10: 288, 11: 20 / 379, 12: 16 };
const src = fs.readFileSync(path.join(__dirname, '../../src/tpl_x/x_omogi_jjmo4.js'), 'utf8');
const fileA = {}; const re = /no: '問(\d+)'[\s\S]*?a: '([^']*)'/g; let m; while ((m = re.exec(src))) fileA[m[1]] = m[2];
const parse = s => { s = s.replace(/\\\\/g, '\\').replace(/\$/g, '').replace(/個|通り|人|cm|g/g, '').trim();
  let mm = s.match(/^\\frac\{(\d+)\}\{(\d+)\}(\\pi)?$/); if (mm) return mm[1] / mm[2] * (mm[3] ? Math.PI : 1);
  mm = s.match(/^(\d+)\\pi$/); if (mm) return mm[1] * Math.PI; return Number(s); };
let all = true;
for (let k = 1; k <= 12; k++) { const fv = parse(fileA[k] || ''); const ok = Math.abs(res[k] - mine[k]) < 1e-3 && Math.abs(res[k] - fv) < 1e-3;
  if (!ok) all = false; console.log(`問${k}: computed ${res[k]} / mine ${mine[k]} / file ${fileA[k]} ${ok ? 'OK' : 'NG'}`); }
console.log(all ? 'ALL OK' : 'MISMATCH');
