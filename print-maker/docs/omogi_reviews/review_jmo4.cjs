// independent review checks for jmo4 (plain node)
const out = [];
const rep = (k, v, exp) => out.push(`問${k}: ${v} / ${exp} ${Math.abs(Number(v) - Number(exp)) < 1e-9 ? 'OK' : 'NG'}`);

// 1
{ const n = 2025n; const v = (n ** 3n + 1n) / (n * n - n + 1n) + (n ** 3n - 1n) / (n * n + n + 1n);
  const ok = (n ** 3n + 1n) % (n * n - n + 1n) === 0n && (n ** 3n - 1n) % (n * n + n + 1n) === 0n;
  rep(1, ok ? v : -1, 4050); }

// 2
{ const M = 1000000; const sv = new Uint8Array(M + 20).fill(1); sv[0] = sv[1] = 0;
  for (let i = 2; i * i < M + 20; i++) if (sv[i]) for (let j = i * i; j < M + 20; j += i) sv[j] = 0;
  const hits = [];
  for (let p = 2; p < M; p++) if ([0, 2, 6, 8, 12, 14].every(d => sv[p + d])) hits.push(p);
  rep(2, hits.length === 1 ? 6 * hits[0] + 42 : -hits.length, 72); }

// 3 cube walk: vertices 0..7 as bitmasks, A=0, G=7
{ let cnt = 0; const rec = (v, s) => { if (s === 7) { if (v === 7) cnt++; return; } if (v === 7) return;
    for (const b of [1, 2, 4]) rec(v ^ b, s + 1); };
  rec(0, 0); rep(3, cnt, 294); }

// 4 trapezoid: B(0,0) C(19,0) A(x,h) D(x+5,h); scan x for AB=13, CD=15
{ const f = x => (169 - x * x) - (225 - (19 - x - 5) ** 2); const sols = [];
  for (let x = -13; x < 13; x += 0.001) { if (f(x) === 0 || f(x) * f(x + 0.001) < 0) { let lo = x, hi = x + 0.001;
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } sols.push(lo); } }
  const x = sols[0], h = Math.sqrt(169 - x * x);
  const A = [x, h], B = [0, 0], C = [19, 0], D = [x + 5, h];
  // intersection AC, BD
  const t = ((B[0] - A[0]) * (D[1] - B[1]) - (B[1] - A[1]) * (D[0] - B[0])) / ((C[0] - A[0]) * (D[1] - B[1]) - (C[1] - A[1]) * (D[0] - B[0]));
  const P = [A[0] + t * (C[0] - A[0]), A[1] + t * (C[1] - A[1])];
  const ar = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2;
  rep(4, sols.length === 1 && Math.hypot(C[0] - D[0], C[1] - D[1]) - 15 < 1e-9 ? ar(P, A, B) : -1, 95 / 4); }

// 5
{ const g = (a, b) => b ? g(b, a % b) : a; let s = 0; for (let k = 1; k <= 36; k++) s += k * 36 / g(k, 36); rep(5, s, 12096); }

// 6
{ let c = 0; for (let n = 10000; n < 100000; n++) { const s = String(n); if (s === [...s].reverse().join('') && n % 7 === 0) c++; } rep(6, c, 131); }

// 7 roots by bisection
{ const f = x => x ** 3 - 2 * x * x - 5 * x + 1; const r = [];
  for (let x = -10; x < 10; x += 0.01) if (f(x) * f(x + 0.01) < 0) { let lo = x, hi = x + 0.01;
    for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } r.push(lo); }
  rep(7, r.length === 3 ? r.reduce((p, a) => p * (a * a + 1), 1) : -1, 45); }

// 8
{ const A = [4, 4 * Math.sqrt(3)], B = [0, 0], C = [8, 0]; const D = [3, 0];
  const E = [C[0] + 3 * (A[0] - C[0]) / 8, C[1] + 3 * (A[1] - C[1]) / 8];
  const t = ((B[0] - A[0]) * (E[1] - B[1]) - (B[1] - A[1]) * (E[0] - B[0])) / ((D[0] - A[0]) * (E[1] - B[1]) - (D[1] - A[1]) * (E[0] - B[0]));
  const P = [A[0] + t * (D[0] - A[0]), A[1] + t * (D[1] - A[1])];
  rep(8, Math.hypot(P[0] - A[0], P[1] - A[1]), 40 / 7); }

// 9 exact: for a<b<c find d with 1/d = k - 1/a-1/b-1/c
{ let c9 = 0; const g = (a, b) => b ? g(b, a % b) : a;
  for (let a = 1; a <= 10; a++) for (let b = a + 1; b <= 300; b++) for (let c = b + 1; c <= 3000; c++) {
    const den = a * b * c, num = b * c + a * c + a * b;
    for (let k = 1; k <= 3; k++) { const rn = k * den - num; if (rn <= 0) continue; if (den % rn === 0) { const d = den / rn; if (d > c) c9++; } } }
  rep(11, c9, 7); } // (swapped: Egyptian fractions is now 問11)

// 10 exact cover 7x7 minus one cell by 1x3
{ const N = 7; let good = 0;
  for (let rc = 0; rc < 49; rc++) { const used = new Array(49).fill(false); used[rc] = true;
    const solve = () => { const i = used.indexOf(false); if (i < 0) return true; const r = Math.floor(i / N), c = i % N;
      if (c + 2 < N && !used[i + 1] && !used[i + 2]) { used[i] = used[i + 1] = used[i + 2] = true; if (solve()) return true; used[i] = used[i + 1] = used[i + 2] = false; }
      if (r + 2 < N && !used[i + N] && !used[i + 2 * N]) { used[i] = used[i + N] = used[i + 2 * N] = true; if (solve()) return true; used[i] = used[i + N] = used[i + 2 * N] = false; }
      return false; };
    if (solve()) good++; }
  rep(10, good, 9); }

// 11 step function constant on [k/6,(k+1)/6)
{ let best = null; for (let k = -1000; k < 2000; k++) { const x = k / 6 + 1e-9; if (Math.floor(x) + Math.floor(2 * x) + Math.floor(3 * x) === 99) { best = k / 6; break; } }
  rep(9, best, 50 / 3); } // (swapped: floor equation is now 問9)

// 12 tetrahedron by trilateration
{ const AB = Math.sqrt(13), AC = 2 * Math.sqrt(10), AD = 3 * Math.sqrt(5), BC = 3 * Math.sqrt(5), BD = 2 * Math.sqrt(10), CD = Math.sqrt(13);
  const A = [0, 0, 0], B = [AB, 0, 0]; const cx = (AC * AC - BC * BC + AB * AB) / (2 * AB); const C = [cx, Math.sqrt(AC * AC - cx * cx), 0];
  const dx = (AD * AD - BD * BD + AB * AB) / (2 * AB); const dy = (AD * AD - CD * CD + C[0] * C[0] + C[1] * C[1] - 2 * C[0] * dx) / (2 * C[1]);
  const D = [dx, dy, Math.sqrt(AD * AD - dx * dx - dy * dy)];
  const sub = (p, q) => p.map((v, i) => v - q[i]); const cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; const nrm = u => Math.sqrt(dot(u, u));
  const V = Math.abs(dot(sub(B, A), cr(sub(C, A), sub(D, A)))) / 6; const fa = (p, q, r) => nrm(cr(sub(q, p), sub(r, p))) / 2;
  const S = fa(A, B, C) + fa(A, B, D) + fa(A, C, D) + fa(B, C, D);
  rep(12, 3 * V / S, 3 * Math.sqrt(14) / 14); }

out.sort((x, y) => parseInt(x.slice(1)) - parseInt(y.slice(1)));
// compare with the answers actually in the file
global.GK = { reg: o => { o.blocks[0].items.forEach((it, i) => { const k = i + 1; const l = out.findIndex(s => parseInt(s.slice(1)) === k);
  out[l] += `  [file ${it.no}: ${it.a}]`; }); } };
require('../../src/tpl_x/x_omogi_jmo4.js');
console.log(out.join('\n')); console.log(out.every(l => l.includes(' OK')) ? 'ALL OK' : 'SOME NG');
