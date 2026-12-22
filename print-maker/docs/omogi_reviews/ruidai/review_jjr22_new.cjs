'use strict';
// 差し替えた問題の独立な検算（jjr22: 問2,3,4,6,7,8,9,10,11,12）
let bad = 0;
const T = (k, v, w) => { const ok = typeof w === 'number' ? Math.abs(v - w) < 1e-6 : v === w; if (!ok) bad++; console.log(`問${k}: ${v} / ${w} ${ok ? 'OK' : 'NG'}`); };
// 問2: 接線 = x 軸, S(0,0) T(12,0), 半径 r,R。PQ=9 となる r を探し，MP を測る
{ const f = (r, R) => { const d = Math.hypot(12, R - r); if (d >= r + R || d <= Math.abs(r - R)) return null; const a = (d * d + r * r - R * R) / 2 / d, h = Math.sqrt(r * r - a * a), u = [12 / d, (R - r) / d], X = [a * u[0], r + a * u[1]], P = [X[0] - h * u[1], X[1] + h * u[0]], Q = [X[0] + h * u[1], X[1] - h * u[0]]; const L = P[1] < Q[1] ? P : Q, H = L === P ? Q : P; return [2 * h, L, H]; };
  let n = 0; for (const q of [1, 1.3, 2]) { let a = 1, b = 60; const g = r => { const z = f(r, q * r); return z ? z[0] - 9 : -9; }; for (let k = 0; k < 100; k++) { const m = (a + b) / 2; g(m) < 0 ? a = m : b = m; } const [, P, Q] = f(b, q * b), x = P[0] - P[1] * (Q[0] - P[0]) / (Q[1] - P[1]); T('2M', x, 6); T(2, Math.hypot(P[0] - x, P[1]), 3); n++; } }
// 問3: 東 9 北 7 の最短経路
{ let c = 0; for (let m = 0; m < 1 << 16; m++) { let k = 0, l = 0, r = 0; for (let i = 0; i < 16; i++) k += m >> i & 1; if (k !== 7) continue; for (let i = 0; i < 15; i++) { const a = m >> i & 1, b = m >> (i + 1) & 1; if (!a && b) l++; if (a && !b) r++; } if (l > r) c++; } T(3, c, 3003); }
// 問4
{ let c = 0; for (let n = 1; n <= 1000; n++) if (8400 % n === 0 && 840 % n !== 0) c++; T(4, c, 20); }
// 問6: 比を素因数の指数の組（最小 0）で数える
{ const f = w => { const S = w.reduce((a, b) => a + b); let c = 0; const v = []; const rec = i => { if (i === 4) { if (Math.min(...v) === 0 && v.every((x, j) => v[(j + 1) % 4] <= x + w[j])) c++; return; } for (let x = 0; x <= S; x++) { v[i] = x; rec(i + 1); } }; rec(0); return c; };
  T(6, f([1, 1, 0, 2]) * f([1, 0, 1, 0]) * f([0, 1, 1, 0]), 3500); }
// 問7: 最後尾の番号を追う
{ const tri = m => { let k = Math.floor((Math.sqrt(8 * m + 1) - 1) / 2); while (k * (k + 1) / 2 > m) k--; while ((k + 1) * (k + 2) / 2 <= m) k++; return k; }; let c = 0;
  for (let n = 1; n <= 1e6; n++) { let m = n, t = 1; for (;;) { const k = tri(m); if (k * (k + 1) / 2 === m) break; m -= k; if (++t > 100) break; } if (t === 100) c++; } T(7, c, 1314); }
// 問8: 小さい表で 2^(m-1)+2^(n-1)-2
{ const f = (m, n) => { const g = []; let c = 0; const rec = p => { if (p === m * n) { c++; return; } const i = p % m, j = p / m | 0; for (let x = 0; x < 4; x++) { if (p === 0 && x !== 0) continue; if (i === 0 && j === n - 1 && x !== 2) continue; if (i && j && new Set([x, g[p - 1], g[p - m], g[p - m - 1]]).size < 4) continue; g[p] = x; rec(p + 1); } }; rec(0); return c; };
  for (const [m, n] of [[2, 4], [4, 4], [4, 6], [6, 4], [3, 6], [5, 6]]) if (f(m, n) !== 2 ** (m - 1) + 2 ** (n - 1) - 2) throw Error(`q8 ${m} ${n} ${f(m, n)}`); T(8, 2 ** 11 + 2 ** 19 - 2, 526334); }
// 問9: 偶数 n で 2n
{ const f = n => { let c = 0; const u = Array(2 * n).fill(false); const rec = (v, k) => { if (k === 2 * n) { c++; return; } const i = v % n, o = v >= n; for (const w of o ? [i, n + (i + 1) % n, n + (i + n - 1) % n] : [n + i, (i + 1) % n]) if (!u[w]) { u[w] = true; rec(w, k + 1); u[w] = false; } }; u[0] = true; rec(0, 1); return c; };
  for (let n = 4; n <= 20; n += 2) if (f(n) !== 2 * n) throw Error('q9 ' + n + ' ' + f(n)); T(9, 200, 200); }
// 問10: B(0,0) C(27,0) A(p,q) D(p+12,q)
{ const sol = []; const G = (p, q) => { const P = [p + (27 - p) * 4 / 13, q * 9 / 13]; const k = (P[0] ** 2 + P[1] ** 2 - 27 * P[0]) / P[1]; /* 円 x²+y²-27x-ky=0, B での接線 27x+ky=0 */ const M = [(p + 39) / 2, q / 2]; return [27 * p + k * q, M[0] ** 2 + M[1] ** 2 - 27 * M[0] - k * M[1]]; };
  for (let i = -40; i < 60; i += 2) for (let j = 1; j < 60; j += 2) { let p = i + .3, q = j, ok = false; for (let t = 0; t < 60; t++) { const e = 1e-6, [a, b] = G(p, q), [a1, b1] = G(p + e, q), [a2, b2] = G(p, q + e), ap = (a1 - a) / e, bp = (b1 - b) / e, aq = (a2 - a) / e, bq = (b2 - b) / e, D = ap * bq - aq * bp; if (!isFinite(D) || !D) break; if (Math.abs(a) + Math.abs(b) < 1e-8) { ok = true; break; } p -= (a * bq - b * aq) / D; q -= (ap * b - bp * a) / D; } if (ok && q > 1e-3 && !sol.some(x => Math.abs(x - Math.hypot(p, q)) < 1e-4)) sol.push(Math.hypot(p, q)); }
  T('10n', sol.length, 1); T(10, sol[0], 4 * Math.sqrt(13)); }
// 問11: 不動点なし・ちょうど 2 つの輪の置換から出る矢印の列
{ for (let n = 4; n <= 9; n++) { const S = new Set(), p = [], u = []; const rec = i => { if (i === n) { let c = 0; const s = []; for (let k = 0; k < n; k++) if (!s[k]) { c++; for (let x = k; !s[x]; x = p[x]) s[x] = 1; } if (c === 2) S.add(p.map((x, k) => x > k ? 1 : 0).join('')); return; } for (let j = 0; j < n; j++) if (j !== i && !u[j]) { u[j] = 1; p[i] = j; rec(i + 1); u[j] = 0; } }; rec(0); if (S.size !== 2 ** (n - 2) - 2) throw Error('q11 ' + n + ' ' + S.size); } T(11, 2 ** 10 - 2, 1022); }
// 問12: 小さい K（偶数）で法 3*2^K の全状態探索 → 2K
{ for (let K = 2; K <= 10; K += 2) { const M = 3 * 2 ** K, xs = []; for (let k = 1; k <= K; k++) xs.push(2 ** k, 3 * 2 ** k); const memo = new Map(); const L = (a, l) => { const key = a * 1e6 + l; if (memo.has(key)) return memo.get(key); memo.set(key, NaN); let b = 0; for (const x of xs) if (x !== l && a % x === 0) b = Math.max(b, 1 + L(x * (a + 1) % M, x)); memo.set(key, b); return b; }; let b = 0; for (let a = 0; a < M; a++) b = Math.max(b, L(a, 0)); if (b !== 2 * K) throw Error('q12 ' + K + ' ' + b); } T(12, 120, 120); }
console.log(bad ? 'NG' : 'ALL OK');
module.exports = !bad;
