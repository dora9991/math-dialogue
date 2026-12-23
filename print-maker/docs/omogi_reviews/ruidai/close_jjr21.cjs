/* 問5・9・10 は後で差し替えた。この下の該当する判定は数えない（差し替え後の検算は verify_*.cjs） */
const REPLACED=new Set([5, 9, 10]);
{const log=console.log;console.log=(...a)=>{const m=String(a.join(' ')).match(/問\s*(\d+)/);if(m&&REPLACED.has(+m[1])){if(/NG/.test(a.join(' ')))bad--;return;}log(...a)};}
// jjr21: 全 12 問の答えを全探索・数値計算で確かめる
const fs = require('fs'), path = require('path');
let set; new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr21.js'), 'utf8'))({ reg: s => { set = s; } });
const items = set.blocks[0].items;
let bad = 0;
const val = a => {
  const s = a.match(/\$(.*)\$/)[1].replace(/\\frac\{(.*)\}\{(\d+)\}/, '($1)/$2').replace(/(\d)\\sqrt/g, '$1*\\sqrt').replace(/\\sqrt\{(\d+)\}/g, 'Math.sqrt($1)');
  return new Function('return ' + s)();
};
const chk = (k, v) => { const w = val(items[k - 1].a), ok = Math.abs(v - w) < 1e-6; if (!ok) bad++; console.log('問' + k, v, w, ok ? 'OK' : 'NG'); };
const D = (p, q) => Math.hypot(...p.map((x, i) => x - q[i]));
const sq = n => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;

{ let s = 0; for (let n = 1; n <= 100000; n++) if (sq(n + 20) && sq(n - 25)) s += n; chk(1, s); }
{ const foot = (P, A, B) => { const u = [B[0] - A[0], B[1] - A[1]], t = ((P[0] - A[0]) * u[0] + (P[1] - A[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2); return [A[0] + t * u[0], A[1] + t * u[1]]; };
  const A = [0, 8], B = [-6, 0], C = [6, 0]; let l = -6, r = 6; const g = p => { const P = [p, 0]; return D(P, foot(P, A, B)) * 2 - D(P, foot(P, A, C)); }; for (let i = 0; i < 100; i++) { const m = (l + r) / 2; if (g(m) < 0) l = m; else r = m; } chk(2, D(foot([l, 0], A, B), foot([l, 0], A, C))); }
{ let c = 0; for (let z = 1; z <= 8; z++) for (let y = 1; y < z; y++) for (let x = 1; x < y; x++) if (x + y > z) c++; chk(3, c); }
{ let best = 1e9; const rec = (k, max, left, top) => { if (k === 8) { if (left === 0) best = Math.min(best, top); return; } const r = 8 - k; for (let x = Math.min(max, left); x >= r; x--) { if (r * x - r * (r - 1) / 2 < left) break; rec(k + 1, x - 1, left - x, k < 3 ? top + x : top); } }; rec(0, 60, 150, 0); chk(4, best); }
{ const s = []; const ang = (a, b, c) => Math.acos((b * b + c * c - a * a) / (2 * b * c)); const g = c => ang(12, 9, c) - 2 * ang(9, 12, c); for (let c = 3.0005; c < 20.99; c += .001) if (g(c) * g(c + .001) < 0) { let l = c, r = c + .001; const p = g(l) > 0; for (let i = 0; i < 60; i++) { const m = (l + r) / 2; if (g(m) > 0 === p) l = m; else r = m; } s.push(l); } if (s.length !== 1) bad++; chk(5, s[0]); }
{ let c = 0; for (let x = -100; x <= 100; x++) for (let y = -100; y <= 100; y++) if (Math.abs(x) + Math.abs(y) + Math.abs(x + y) <= 100) c++; chk(6, c); }
{ // 1 つの蛇口に集まる人の集合ごとに，順番も DP で最小化
  const N = 1024, one = Array(N).fill(1e9), sum = m => { let s = 0; for (let i = 0; i < 10; i++) if (m >> i & 1) s += i + 1; return s; }; one[0] = 0;
  for (let m = 1; m < N; m++) for (let i = 0; i < 10; i++) if (m >> i & 1) one[m] = Math.min(one[m], one[m ^ 1 << i] + sum(m));
  let two = one; for (let r = 0; r < 2; r++) { const n = Array(N).fill(1e9); for (let m = 0; m < N; m++) for (let s = m; ; s = (s - 1) & m) { n[m] = Math.min(n[m], two[s] + one[m ^ s]); if (!s) break; } two = n; } chk(7, two[N - 1]); }
{ const A = [5, 12], B = [0, 0], C = [14, 0], P = (U, V, t) => [U[0] + (V[0] - U[0]) * t, U[1] + (V[1] - U[1]) * t];
  let T = [.5, .5, .5]; const f = t => { const X = P(B, C, t[0]), Y = P(C, A, t[1]), Z = P(A, B, t[2]); return D(X, Y) + D(Y, Z) + D(Z, X); };
  for (let it = 0; it < 3000; it++) for (let i = 0; i < 3; i++) { let l = 0, r = 1; for (let k = 0; k < 50; k++) { const a = l + (r - l) / 3, b = r - (r - l) / 3; const Ta = [...T], Tb = [...T]; Ta[i] = a; Tb[i] = b; if (f(Ta) < f(Tb)) r = b; else l = a; } T[i] = (l + r) / 2; } chk(8, f(T)); }
{ let s = 0; for (let m = 1; m < 1024; m++) { let lo = 0, hi = 0; for (let i = 1; i <= 10; i++) if (m >> (i - 1) & 1) { if (!lo) lo = i; hi = i; } s += hi - lo; } chk(9, s); }
{ let c = 0; for (let x = 1; x <= 98; x++) for (let y = 1; y <= 98; y++) if ((x * x + x * y + y * y) % 49 === 0) c++; chk(10, c); }
{ // 上界：差 1, 2 は必ず不可。構成：3k+1 の全組を確認。小さい N は最大値を全探索して式と比べる
  let ok = true; for (let a = 1; a < 500; a++) for (const d of [1, 2]) if (a + d <= 500 && (2 * a + d) % d) ok = false;
  const S = []; for (let i = 1; i <= 500; i += 3) S.push(i); for (const a of S) for (const b of S) if (a < b && (a + b) % (b - a) === 0) ok = false;
  for (let N = 1; N <= 24; N++) { let best = 0; const rec = (i, ch) => { if (i > N) { best = Math.max(best, ch.length); return; } rec(i + 1, ch); if (ch.every(a => (a + i) % (i - a))) rec(i + 1, [...ch, i]); }; rec(1, []); if (best !== Math.ceil(N / 3)) ok = false; }
  if (!ok) bad++; chk(11, S.length); }
{ // 辺の長さから座標をつくり，体積と表面積（座標計算）から半径を出し，中心から 4 面への距離も確認
  const A = [0, 0, 0], B = [5, 0, 0], cx = (25 + 36 - 49) / 10, C = [cx, Math.sqrt(36 - cx * cx), 0];
  const dx = (25 + 49 - 36) / 10, dy = (49 + 36 - 25 - 2 * dx * cx) / (2 * C[1]), Dd = [dx, dy, Math.sqrt(49 - dx * dx - dy * dy)];
  const sub = (p, q) => p.map((v, i) => v - q[i]), cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], n = u => Math.hypot(...u), dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  if (Math.abs(D(C, Dd) - 5) + Math.abs(D(B, Dd) - 6) + Math.abs(D(B, C) - 7) > 1e-9) bad++;
  const V = [A, B, C, Dd], ar = V.map((_, i) => { const [p, q, r] = V.filter((_, j) => j !== i); return n(cr(sub(q, p), sub(r, p))) / 2; }), S = ar.reduce((a, b) => a + b);
  const I = [0, 1, 2].map(k => V.reduce((s, p, i) => s + ar[i] * p[k], 0) / S);
  const ds = V.map((_, i) => { const [p, q, r] = V.filter((_, j) => j !== i), m = cr(sub(q, p), sub(r, p)); return Math.abs(dot(sub(I, p), m)) / n(m); });
  if (Math.max(...ds) - Math.min(...ds) > 1e-9) bad++; chk(12, ds[0]); }
console.log(bad ? 'NG ' + bad : 'ALL OK'); process.exitCode = bad ? 1 : 0;
