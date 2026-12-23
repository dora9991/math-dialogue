/* 問3・9・10 は後で差し替えた。この下の該当する判定は数えない（差し替え後の検算は verify_*.cjs） */
const REPLACED=new Set([3, 9, 10]);
{const log=console.log;console.log=(...a)=>{const m=String(a.join(' ')).match(/問\s*(\d+)/);if(m&&REPLACED.has(+m[1])){if(/NG/.test(a.join(' ')))bad--;return;}log(...a)};}
// jjr20: 全 12 問の答えを全探索・数値計算で確かめる
const fs = require('fs'), path = require('path');
let set; new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr20.js'), 'utf8'))({ reg: s => { set = s; } });
const items = set.blocks[0].items;
let bad = 0;
const val = a => {
  const s = a.match(/\$(.*)\$/)[1].replace(/\\frac\{(.*)\}\{(\d+)\}/, '($1)/$2').replace(/(\d)\\sqrt/g, '$1*\\sqrt').replace(/\\sqrt\{(\d+)\}/g, 'Math.sqrt($1)');
  return new Function('return ' + s)();
};
const chk = (k, v) => { const w = val(items[k - 1].a), ok = Math.abs(v - w) < 1e-6; if (!ok) bad++; console.log('問' + k, v, w, ok ? 'OK' : 'NG'); };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const D = (p, q) => Math.hypot(...p.map((x, i) => x - q[i]));

{ let c = 0; const rec = (used, s, n) => { if (n === 6) { c++; return; } for (let i = 1; i <= 6; i++) if (!(used >> i & 1)) { const t = s + i; if (n < 5 && t % 3 === 0) continue; rec(used | 1 << i, t, n + 1); } }; rec(0, 0, 0); chk(1, c); }
{ let c = 0; for (let b = 1; b <= 91; b++) for (let a = 1; a < b; a++) { const g = gcd(a, b); if (g + a * b / g === 91) c++; } chk(2, c); }
{ // A(0,0) B(12,0) C(12,12) D(0,12) E(5,12): A に近い側の面積
  let s = 0; const N = 200000; for (let i = 0; i < N; i++) { const x = (i + .5) * 12 / N; const y = (169 / 2 - 5 * x) / 12; s += Math.max(0, Math.min(12, y)) * 12 / N; } chk(3, s); }
{ const B = [0, 0], C = [10, 0], x = (81 + 100 - 36) / 20, A = [x, Math.sqrt(81 - x * x)], M = [(A[0] + 10) / 2, A[1] / 2];
  const u = [(B[0] - A[0]) / 9 + (C[0] - A[0]) / 6, (B[1] - A[1]) / 9 + (C[1] - A[1]) / 6];
  const t = -(A[0] * M[1] - A[1] * M[0]) / (u[0] * M[1] - u[1] * M[0]); chk(4, D(A, [A[0] + t * u[0], A[1] + t * u[1]])); }
{ let c = 0; for (let m = 1; m <= 200; m++) if (m % 3) { let p = 0, q = 0; for (let k = m; k <= 200; k *= 3) [p, q] = [Math.max(p, q), p + 1]; c += Math.max(p, q); } chk(5, c); }
{ // 表面に細かい点をとらず，辺を順にこえる折れ線の長さを最小化（3 面以上も含む）
  const h = Math.sqrt(3), O = [0, 0, 0], A = [6, 0, 0], B = [3, 3 * h, 0], C = [3, h, 2 * Math.sqrt(6)];
  const mix = (P, Q, t) => P.map((v, i) => v + (Q[i] - v) * t), M = mix(O, A, 1 / 3), N = mix(B, C, 1 / 3);
  const V = { O, A, B, C }, E = ['OA', 'OB', 'OC', 'AB', 'AC', 'BC'], opp = { OA: 'BC', BC: 'OA', OB: 'AC', AC: 'OB', OC: 'AB', AB: 'OC' };
  let best = 1e9;
  const solve = seq => { const T = seq.map(() => .5); const pt = i => i < 0 ? M : i >= seq.length ? N : mix(V[seq[i][0]], V[seq[i][1]], T[i]);
    for (let it = 0; it < 400; it++) for (let i = 0; i < seq.length; i++) { let l = 0, r = 1; const f = t => { T[i] = t; return D(pt(i - 1), pt(i)) + D(pt(i), pt(i + 1)); }; for (let k = 0; k < 50; k++) { const a = l + (r - l) / 3, b = r - (r - l) / 3; if (f(a) < f(b)) r = b; else l = a; } T[i] = (l + r) / 2; }
    let s = 0; for (let i = 0; i <= seq.length; i++) s += D(pt(i - 1), pt(i)); best = Math.min(best, s); };
  const rec = (seq, last) => { if (seq.length && opp[last] !== 'BC' && last !== 'BC') solve(seq); if (seq.length === 3) return; for (const e of E) if (e !== last && opp[last] !== e) rec([...seq, e], e); };
  rec([], 'OA'); chk(6, best); }
{ let c = 0; for (let x = 0; x <= 10; x++) for (let y = 0; y <= 50; y++) { const z = (5000 - 500 * x - 100 * y) / 50; if (z >= 0 && (x + y + z) % 5 === 0) c++; } chk(7, c); }
{ let c = 0; const rec = (used, lo, hi, n, no) => { if (no > 1) return; if (n === 8) { if (no === 1) c++; return; } for (let i = 1; i <= 8; i++) if (!(used >> i & 1)) rec(used | 1 << i, Math.min(lo, i), Math.max(hi, i), n + 1, no + (i > lo && i < hi ? 1 : 0)); }; rec(0, 99, 0, 0, 0); chk(8, c); }
{ let c = 0; for (let b = 1; b <= 30; b++) for (let a = 1; a < b; a++) if (a * b % (b - a) === 0) c++; chk(9, c); }
{ const f = [0, 0]; for (let n = 2; n <= 100; n++) { let m = 1e9; for (let y = 1; y < n; y++) m = Math.min(m, Math.max(100 + f[y], 200 + f[n - y])); f[n] = m; } chk(10, f[100]); }
{ // BC=7 を固定し AB+AC, 内心を座標で計算して AI=4, ID=2 を解く
  const sols = []; const F = (b, c) => { const x = (c * c + 49 - b * b) / 14, y = Math.sqrt(c * c - x * x), s = b + c + 7, I = [(7 * x + 7 * c) / s, 7 * y / s], d = 7 * c / (b + c); return [D([x, y], I), D(I, [d, 0])]; };
  // ID/AI = 7/(b+c) なので b+c を走査し，さらに c を走査
  for (let s = 7.01; s < 30; s += .01) { const r = F(s / 2, s / 2); const g = r[1] / r[0] - .5, r2 = F((s + .01) / 2, (s + .01) / 2), g2 = r2[1] / r2[0] - .5; if (g * g2 <= 0) { let l = s, h = s + .01; for (let k = 0; k < 60; k++) { const m = (l + h) / 2, q = F(m / 2, m / 2); if (q[1] / q[0] > .5) l = m; else h = m; } const S = l; const G = c => F(S - c, c)[0] - 4; for (let c = S / 2; c < (S + 7) / 2 - .001; c += .001) if (G(c) * G(c + .001) < 0) { let a = c, b = c + .001, sg = G(a) > 0; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (G(m) > 0 === sg) a = m; else b = m; } sols.push(a); } } }
  if (sols.length !== 1) bad++; chk(11, sols[0]); }
{ let c = 0; const rec = (free, ch, x) => { if (x > 1) return; if (!free.length) { if (x === 1) c++; return; } const a = free[0]; for (let i = 1; i < free.length; i++) { const b = free[i]; let k = 0; for (const [p, q] of ch) if (p < a && a < q && q < b) k++; rec(free.filter(v => v !== a && v !== b), [...ch, [a, b]], x + k); } }; rec([...Array(12).keys()], [], 0); chk(12, c); }
console.log(bad ? 'NG ' + bad : 'ALL OK'); process.exitCode = bad ? 1 : 0;
