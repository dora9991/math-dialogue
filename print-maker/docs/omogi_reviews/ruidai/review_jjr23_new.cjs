'use strict';
// 差し替えた問題の独立な検算（jjr23: 問5,7,8,9,11,12）
let bad = 0;
const T = (k, v, w) => { const ok = typeof w === 'number' ? Math.abs(v - w) < 1e-6 : v === w; if (!ok) bad++; console.log(`問${k}: ${v} / ${w} ${ok ? 'OK' : 'NG'}`); };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
// 問5: 直接の模擬で「N 日目 = m(m+1)/2>=N の最小の m」を確認
{ const g = N => { let m = Math.max(1, Math.floor(Math.sqrt(2 * N)) - 3); while (m * (m + 1) / 2 < N) m++; return m; };
  let end = []; for (let d = 1; d <= 3000; d++) { end = end.filter(x => x >= d); const c = end.length + 1; end.push(d + c); if (c !== g(d)) throw Error('q5 ' + d); }
  T(5, g(2e12), 2000000); }
// 問7: P 原点, 対角線を軸にとる。AP=1, PC=2。BP=1(正規化), PD=s, 面積の倍率は PAB=10 で決める
{ const S = (P, Q, R) => Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2 * 20; const A = [-1, 0], C = [2, 0], B = [0, -1], P = [0, 0], sol = [];
  T('7a', S(P, A, B), 10); T('7b', S(P, B, C), 20);
  const Qt = (s, t) => [A[0] * (1 - t), s * t]; const F = s => { const D = [0, s], t = 15 / S(A, B, D); return t < 1 ? S(Qt(s, t), C, D) - 18 : NaN; };
  for (let i = 1; i < 20000; i++) { let a = i / 1000, b = a + 1e-3; if (F(a) * F(b) < 0) { for (let k = 0; k < 80; k++) { const m = (a + b) / 2; F(a) * F(m) <= 0 ? b = m : a = m; } const t = 15 / S(A, B, [0, a]); sol.push(t / (1 - t)); } }
  T('7n', sol.length, 1); T(7, sol[0], 1.5); }
// 問8: 指数で考えた条件（L に合同な数の組）と，小さい n での直接の反例探索
{ const L = n => { let l = 1n; for (let i = 1n; i <= BigInt(n); i++) l = l / gcd(l, i) * i; return l; }; const r = [];
  for (let n = 7; n <= 150; n++) if (L(n - 6) % L(n) === 0n) r.push(n); console.log(r.join(' ')); T(8, r.length, 8);
  // k<=m の全 k 個の和が k の倍数 <=> 全部が法 lcm(1..m) で合同（m<n），を n=5, m=1..4, 値 0..12 で確認
  const n = 5; for (let m = 1; m <= 4; m++) { const l = Number(L(m)); for (let x = 0; x < 13 ** 4; x++) { const v = [0, x % 13, (x / 13 | 0) % 13, (x / 169 | 0) % 13, x / 2197 | 0]; for (const s of [0, 1]) { const w = v.map(y => y + s); let ok = true; for (let q = 1; q < 32 && ok; q++) { let c = 0, t = 0; for (let i = 0; i < n; i++) if (q >> i & 1) { c++; t += w[i]; } if (c <= m && t % c) ok = false; } if (ok !== w.every(y => (y - w[0]) % l === 0)) throw Error('q8'); } } } }
// 問9: ABE=6,4,5 の三角形。D を BE の延長上に動かし，円上の C で BC=9, BE:CD=AB:AC となる D を探す
{ const x = (36 + 25 - 16) / 10, A = [x, Math.sqrt(36 - x * x)], B = [0, 0], d2 = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
  const C = b => { const k = (x * x + A[1] ** 2 - b * x) / A[1], O = [b / 2, k / 2], R = Math.hypot(...O); const th = 2 * Math.asin(9 / 2 / R), a = Math.atan2(-O[1], -O[0]); return [th, -th].map(t => [O[0] + R * Math.cos(a + t), O[1] + R * Math.sin(a + t)]).filter(c => c[1] < 0 && c[0] > 0); };
  const sol = []; for (let i = 0; i < 40000; i++) { const f = (b, j) => { const c = C(b)[j]; return c ? d2(c, [b, 0]) * 6 - 5 * d2(A, c) : NaN; }; for (const j of [0, 1]) { let a = 5 + i / 1000 + 1e-7, b = a + 1e-3; if (f(a, j) * f(b, j) < 0) { for (let k = 0; k < 80; k++) { const m = (a + b) / 2; f(a, j) * f(m, j) <= 0 ? b = m : a = m; } if (Math.abs(f(a, j)) < 1e-6) sol.push(a); } } }
  console.log('q9', sol); T('9n', sol.length, 1); T(9, sol[0], 11); }
// 問11: 4 種 3 本ずつ，全花束の対で判定。a4 を小さい順に
{ const V = []; for (let i = 0; i < 256; i++) V.push([i >> 6, i >> 4 & 3, i >> 2 & 3, i & 3]);
  const pr = []; for (let i = 0; i < 256; i++) for (let j = 0; j < 256; j++) if (i !== j) { const u = V[i], v = V[j], c = u.reduce((a, b) => a + b) - v.reduce((a, b) => a + b); if (c > 0 || (c === 0 && u[u.findIndex((x, k) => x !== v[k])] < v[u.findIndex((x, k) => x !== v[k])])) pr.push(u.map((x, k) => x - v[k])); }
  const uq = [...new Map(pr.map(p => [p.join(), p])).values()]; let ans;
  for (let d = 1; !ans; d++) for (let a = 1; a < d; a++) for (let b = a + 1; b < d; b++) for (let c = b + 1; c < d; c++) if (!ans && uq.every(p => p[0] * a + p[1] * b + p[2] * c + p[3] * d > 0)) { ans = d; console.log('q11', a, b, c, d); }
  T(11, ans, 53); }
// 問12: 強連結な s 町の周回組の最小個数と個数，あとは分割の DP
{ const f = s => { const E = []; for (let i = 0; i < s; i++) for (let j = i + 1; j < s; j++) E.push([i, j]); let best = 1e9, cnt = 0; const full = (1 << s) - 1;
    for (let x = 0; x < 2 ** E.length; x++) { const o = Array(s).fill(0); E.forEach(([a, b], i) => { x >> i & 1 ? o[a] |= 1 << b : o[b] |= 1 << a; });
      const strong = m => { const st = m & -m; for (const rev of [0, 1]) { let r = st, q = 0; while (r !== q) { q = r; for (let i = 0; i < s; i++) if (m >> i & 1) for (let j = 0; j < s; j++) if (m >> j & 1 && (rev ? o[j] >> i & 1 : o[i] >> j & 1) && r >> i & 1) r |= 1 << j; } if (r !== m) return false; } return true; };
      if (!strong(full)) continue; let c = 0; for (let m = 7; m <= full; m++) { let k = 0; for (let y = m; y; y &= y - 1) k++; if (k >= 3 && strong(m)) c++; } // 総当たり戦では 強連結 <=> 一周できる
      if (c < best) { best = c; cnt = 1; } else if (c === best) cnt++; } return [best, cnt]; };
  const w = {}; for (let s = 3; s <= 6; s++) { w[s] = f(s); console.log('q12', s, w[s]); if (w[s][0] !== (s - 1) * (s - 2) / 2) throw Error(); }
  for (let s = 7; s <= 101; s++) w[s] = [(s - 1) * (s - 2) / 2, 0]; // 個数は使われれば 0 になり検出される
  const fac = [1n]; for (let i = 1n; i <= 101n; i++) fac.push(fac[fac.length - 1] * i);
  const dp = [[0, 1n, 1n]]; for (let n = 1; n <= 101; n++) { let b = 1e9, p = 0n, q = 1n; for (let s = 3; s <= n; s++) { const d = dp[n - s]; if (!d) continue; const c = d[0] + w[s][0]; if (c < b) { b = c; p = 0n; q = 1n; } if (c === b) { if (!w[s][1]) throw Error('big'); const P = d[1] * BigInt(w[s][1]), Q = d[2] * fac[s]; p = p * Q + P * q; q *= Q; const h = gcd(p, q); p /= h; q /= h; } } dp[n] = b < 1e9 ? [b, p, q] : null; }
  console.log('min', dp[101][0]); T(12, `${dp[101][1]}/${dp[101][2]}`, `176/${3n ** 30n}`); }
console.log(bad ? 'NG' : 'ALL OK');
module.exports = !bad;
