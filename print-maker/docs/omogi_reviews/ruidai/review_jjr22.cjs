'use strict';
// 独立な解き直し（jjr22）
const out = {};
// 問1
for (let k = 1, t = 1; ; k++, t += k) if (t >= 10000 && [...String(t)].reduce((s, d) => s + +d, 0) === 12) { out[1] = t; break; }
// 問2: 大円 R, 小円 r: R^2-r^2=36, 弦心距離 h: AB=2√(R²-h²)=3*2√(r²-h²)
{ const r = 7, R2 = 36 + 49, h2 = (9 * r * r - R2) / 8; out[2] = 2 * Math.sqrt(R2 - h2) / Math.sqrt(2) + '√2'; }
// 問3
{ const W = 12, B = 8; let c = 0; for (let m = 0; m < 1 << 20; m++) { let k = 0; for (let x = m; x; x &= x - 1) k++; if (k !== B) continue; let l = 0, r = 0; for (let i = 0; i < 20; i++) if (m >> i & 1) { if (i > 0 && !(m >> (i - 1) & 1)) l++; if (i < 19 && !(m >> (i + 1) & 1)) r++; } if (l > r) c++; } out[3] = c; }
// 問4: n*f=36, 0<f<1
{ let c = 0; for (let n = 37; n <= 1000; n++) if (36n * 10n ** 20n % BigInt(n) === 0n) c++; out[4] = c; }
// 問5: B原点 A(0,3) C(c,0) D=C+r(3,c): 走査で相似条件 r=c/3 または 3/c
{ const s = []; for (const g of [c => c / 3, c => 3 / c]) { const h = c => c + 3 * g(c) - g(c) * c; for (let i = 1; i < 100000; i++) { const a = i / 1000 + 1e-5, b = a + 0.001; if (h(a) * h(b) < 0) { let l = a, u = b; for (let k = 0; k < 80; k++) { const m = (l + u) / 2; h(l) * h(m) <= 0 ? u = m : l = m; } s.push(1.5 * l + g(l) * (9 + l * l) / 2); } } } out[5] = s; }
// 問6: 素数ごとに指数の組（最小 0）を数える
{ const f = w => { const S = w.reduce((a, b) => a + b); let c = 0; const v = []; const rec = i => { if (i === 5) { if (Math.min(...v) === 0 && v.every((x, j) => v[(j + 1) % 5] <= x + w[j])) c++; return; } for (let x = 0; x <= S; x++) { v[i] = x; rec(i + 1); } }; rec(0); return c; };
  out[6] = f([1, 2, 0, 1, 2]) * f([0, 1, 1, 2, 0]) * f([1, 0, 1, 0, 1]); }
// 問7
{ let c = 0; for (let n = 1; n <= 1e6; n++) { let m = n, t = 1; for (;;) { const s = Math.floor(Math.sqrt(m)); if (s * s === m) break; m -= s; t++; if (t > 100) break; } if (t === 100) c++; } out[7] = c; }
// 問8: 小さい n の総数と式
{ const f = n => { let cur = new Map(), rows = []; const g = r => { if (r.length === n) { rows.push(r); return; } for (let x = 0; x < 3; x++) g([...r, x]); }; g([]); let v = rows.map(() => 1); const ok = rows.map(a => rows.map((b, j) => j).filter(j => { const b = rows[j]; for (let i = 0; i + 1 < n; i++) { const q = [a[i], a[i + 1], b[i], b[i + 1]].sort().join(''); if (q !== '0012') return false; } return true; }));
    for (let r = 1; r < n; r++) { const w = rows.map(() => 0); v.forEach((x, i) => { if (x) ok[i].forEach(j => { w[j] += x; }); }); v = w; } return v.reduce((a, b) => a + b); };
  const p = n => 2 ** (n + 2) + 2 ** (n / 2 + 2) - 12; for (const n of [2, 4, 6]) if (f(n) !== p(n)) throw Error('q8 ' + n); out[8] = '2^102+2^52-12'; }
// 問9: 小さい駅数
{ const f = n => { let c = 0; const u = Array(n).fill(false); const rec = (v, k) => { if (k === n) { c++; return; } const s = new Set([(v + 1) % n, (v + n - 1) % n, v % 2 === 0 ? (v + 2) % n : (v + n - 2) % n]); for (const w of s) if (!u[w]) { u[w] = true; rec(w, k + 1); u[w] = false; } }; u[0] = true; rec(0, 1); return c; };
  for (let n = 4; n <= 40; n += 2) if (f(n) !== n / 2 * (n / 2 + 1)) throw Error('q9 ' + n); out[9] = 100 * 101; }
// 問10
{ const sols = []; const circ = (P, Q, R) => { const M = [P, Q, R].map(p => [p[0], p[1], 1, -(p[0] ** 2 + p[1] ** 2)]); for (let i = 0; i < 3; i++) { let k = i; for (let j = i; j < 3; j++) if (Math.abs(M[j][i]) > Math.abs(M[k][i])) k = j; [M[i], M[k]] = [M[k], M[i]]; for (let j = 0; j < 3; j++) if (j !== i) { const t = M[j][i] / M[i][i]; for (let l = 0; l < 4; l++) M[j][l] -= t * M[i][l]; } } const [a, b, c] = M.map((m, i) => m[3] / m[i]); return p => p[0] ** 2 + p[1] ** 2 + a * p[0] + b * p[1] + c; };
  const F = (p, q) => { const s = 2 / 3; return [1 + s * (12 - p), -s * q]; };
  const g1 = (p, q) => circ([0, 0], [12, 0], [p, q])(F(p, q)), g2 = (p, q) => circ([1, 0], [9, 0], F(p, q))([p / 2, q / 2]);
  for (let i = -300; i < 420; i++) for (let j = 1; j < 300; j += 10) { let p = i / 10 + .03, q = j / 10; let ok = false; for (let k = 0; k < 40; k++) { const e = 1e-6, a = g1(p, q), b = g2(p, q), ap = (g1(p + e, q) - a) / e, aq = (g1(p, q + e) - a) / e, bp = (g2(p + e, q) - b) / e, bq = (g2(p, q + e) - b) / e, D = ap * bq - aq * bp; if (!isFinite(D) || D === 0) break; p -= (a * bq - b * aq) / D; q -= (ap * b - bp * a) / D; if (Math.abs(a) + Math.abs(b) < 1e-9) ok = true; } if (ok && q > 1e-3) { const L = p * p + q * q; if (!sols.some(x => Math.abs(x - L) < 1e-4)) sols.push(L); } } out[10] = sols.map(x => '√' + x); }
// 問11
{ const n = 10, S = new Set(), u = []; const rec = (i, w, b) => { if (i === n) { if (b === 0) S.add(w); return; } for (let j = 0; j < n; j++) if (!u[j]) { u[j] = 1; rec(i + 1, w * 3 + (j > i ? 2 : j < i ? 0 : 1), b + Math.sign(j - i)); u[j] = 0; } }; rec(0, 0, 0); out[11] = S.size; }
// 問12: 小さい K で直接（a を法 3*2^K の剰余で追う長さの最大）と DP
{ const brute = K => { const M = 3 * 2 ** K, xs = []; for (let k = 0; k <= K; k++) xs.push(2 ** k, 3 * 2 ** k); const memo = new Map(); const L = (a, last) => { const key = a + ',' + last; if (memo.has(key)) return memo.get(key); memo.set(key, -1e9); let b = 0; for (const x of xs) if (x !== last && a % x === 0) b = Math.max(b, 1 + L((a * 2 ** x.toString(2).length + x) % M, x)); memo.set(key, b); return b; }; let b = 0; for (let a = 0; a < M; a++) b = Math.max(b, L(a, 0)); return b; };
  const dp = K => { let v = [0, 0, 0]; for (let k = K; k >= 0; k--) { const w = v.slice(); const f = r => (k % 2 ? 2 : 1) * (2 * r + 1) % 3; for (let r = 0; r < 3; r++) { const st = [[r, 0, '']]; while (st.length) { const [s, c, l] = st.pop(); w[s] = Math.max(w[s], v[r] + c); if (l !== 'p') st.push([f(s), c + 1, 'p']); if (l !== 't' && s === 0) st.push([0, c + 1, 't']); } } v = w; } return Math.max(...v); };
  for (let K = 1; K <= 9; K++) if (brute(K) !== dp(K)) throw Error('q12 ' + K + ' ' + brute(K) + ' ' + dp(K)); out[12] = dp(100); }
// 残した問題（問1, 問5）の照合。ほかは差し替えたので review_jjr22_new.cjs で検算
console.log('差し替え前の問題も含む私の答え', out);
if (out[1] !== 10731 || out[5].length !== 1 || Math.abs(out[5][0] - 54) > 1e-6) throw Error('NG');
console.log('問1, 問5: OK');
require('./review_jjr22_new.cjs');
