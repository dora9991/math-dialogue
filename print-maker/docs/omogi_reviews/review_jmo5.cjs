// independent review checks for jmo5 (plain node)
const out = [];
const rep = (k, v, exp) => out.push(`問${k}: ${v} / ${exp} ${Math.abs(Number(v) - Number(exp)) < 1e-9 ? 'OK' : 'NG'}`);
const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));

// 1
{ let c = 0; for (const p of perms([0, 1, 2, 3, 4])) if (p[0] && Number(p.join('')) % 4 === 0) c++; rep(1, c, 30); }

// 2 expand (x^2+2/x)^9 as map exponent->coef (BigInt)
{ let poly = new Map([[0, 1n]]);
  for (let i = 0; i < 9; i++) { const nx = new Map(); for (const [e, c] of poly) { nx.set(e + 2, (nx.get(e + 2) || 0n) + c); nx.set(e - 1, (nx.get(e - 1) || 0n) + 2n * c); } poly = nx; }
  rep(2, poly.get(0) || 0n, 5376); }

// 3
{ let c = 0; for (let a = 1; a <= 15; a++) for (let b = a + 1; b <= 15; b++) for (let d = b + 1; d <= 15; d++) if ((a + b + d) % 3 === 0) c++; rep(3, c, 155); }

// 4 B(0,0) C(L,0) A(L/2,h), AB=2, D=(L-2,0) (CD=2); need DA=DB. scan L in (2,4)
{ const g = L => { const h = Math.sqrt(4 - L * L / 4); return Math.hypot(L / 2 - (L - 2), h) - (L - 2); }; const sols = [];
  for (let L = 2.0001; L < 3.9999; L += 1e-4) if (g(L) * g(L + 1e-4) < 0) { let lo = L, hi = L + 1e-4;
    for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } sols.push(lo); }
  rep(4, sols.length === 1 ? sols[0] : -1, 1 + Math.sqrt(5)); }

// 5
{ const mp = (b, e, m) => { let r = 1n; b %= m; while (e) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
  rep(5, mp(7n, 7n ** 7n, 1000n), 343); }

// 6 a_n = 3+(n-1)d ; (a4)^2 = a2*a9, d != 0 ; scan
{ const g = d => (3 + 3 * d) ** 2 - (3 + d) * (3 + 8 * d); const sols = [];
  for (let d = -1000; d < 1000; d += 0.01) { const a = g(d), b = g(d + 0.01); if (a === 0 || a * b < 0) { let lo = d, hi = d + 0.01;
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } if (Math.abs(lo) > 1e-6) sols.push(lo); } }
  rep(7 - 1, sols.length === 1 ? 3 + 19 * sols[0] : -1, 174); }

// 7 all seatings, strength 1 strongest
{ let c = 0; const w = (a, b) => Math.min(a, b), l = (a, b) => Math.max(a, b);
  for (const p of perms([1, 2, 3, 4, 5, 6, 7, 8])) { const s1 = w(w(p[0], p[1]), w(p[2], p[3])), s2 = w(w(p[4], p[5]), w(p[6], p[7])); if (l(s1, s2) === 3) c++; }
  rep(7, c, 11520); }

// 8 coordinates, scale to area 455
{ const B = [0, 0], C = [5, 0], A = [1.3, 182]; // area = 5*182/2 = 455
  const D = [2, 0], E = [C[0] + 3 / 7 * (A[0] - C[0]), C[1] + 3 / 7 * (A[1] - C[1])];
  const t = ((B[0] - A[0]) * (E[1] - B[1]) - (B[1] - A[1]) * (E[0] - B[0])) / ((D[0] - A[0]) * (E[1] - B[1]) - (D[1] - A[1]) * (E[0] - B[0]));
  const P = [A[0] + t * (D[0] - A[0]), A[1] + t * (D[1] - A[1])];
  const poly = [P, D, C, E]; let s = 0; for (let i = 0; i < 4; i++) { const p = poly[i], q = poly[(i + 1) % 4]; s += p[0] * q[1] - p[1] * q[0]; }
  rep(8, Math.abs(s) / 2, 153); }

// 9
{ let c = 0; for (let x = 1; x <= 2026; x++) { const r = 2026 - 2 * x; if (r > 0 && r % (x + 3) === 0) c++; } rep(9, c, 6); }

// 10 game DP: win[n]
{ const win = []; for (let n = 0; n <= 2026; n++) win[n] = [2, 3, 7].some(m => m <= n && !win[n - m]);
  let c = 0; for (let n = 1; n <= 2026; n++) if (!win[n]) c++; rep(10, c, 811); }

// 11 forced-value propagation from f(0)=5 using f(a)=b => f(b)=a+2
{ const f = new Map([[0, 5]]); let cur = 0; for (let i = 0; i < 5000; i++) { const b = f.get(cur); if (f.has(b) && f.get(b) !== cur + 2) throw 'contradiction'; f.set(b, cur + 2); cur = b; }
  rep(11, f.has(2025) ? f.get(2025) : -1, 2022); }

// 12 A(0,0) B(12,0) C(12,12) D(0,12); S center (6,0) r=6 upper half; T center (12-r,12-r)
{ const g = r => Math.hypot(6 - r, 12 - r) - (6 + r); const sols = [];
  for (let r = 0.001; r < 6; r += 0.001) if (g(r) * g(r + 0.001) < 0) { let lo = r, hi = r + 0.001;
    for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } sols.push(lo); }
  rep(12, sols.length === 1 ? sols[0] : -1, 24 - 12 * Math.sqrt(3)); }

// show the answers actually in the file next to each check
global.GK = { reg: o => { o.blocks[0].items.forEach((it, i) => { out[i] += `  [file ${it.no}: ${it.a}]`; }); } };
require('../../src/tpl_x/x_omogi_jmo5.js');
console.log(out.join('\n')); console.log(out.every(l => l.includes(' OK')) ? 'ALL OK' : 'SOME NG');
