'use strict';
// 独立な解き直し（jjr23）
const out = {};
const near = (x, y) => Math.abs(x - y) < 1e-7;
// 問1
{ let best = 0; for (let d = 1; d <= 1001; d++) if (1001 % d === 0) { const s = 1001 / d; if (s >= 10) best = Math.max(best, d); } out[1] = best; }
// 問2
{ const F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 4, 5], [2, 3, 6, 7], [0, 2, 4, 6], [1, 3, 5, 7]]; let c = 0; const v = [];
  const rec = i => { if (i === 8) { if (F.every(f => f.reduce((s, j) => s + v[j], 0) === 8)) c++; return; }
    for (let x = 1; x <= 5; x++) { v[i] = x; if (i === 3 && v[0] + v[1] + v[2] + v[3] !== 8) continue; rec(i + 1); } };
  rec(0); out[2] = c; }
// 問3: P 原点, C=(12,0), D=(25,0), B は PB=r, BC=6; A=4/3 B; 共円から r
{ const PB = Math.sqrt(12 * 25 * 3 / 4), x = (PB * PB + 144 - 36) / 24, y = Math.sqrt(PB * PB - x * x);
  out[3] = Math.hypot(4 * x / 3 - 25, 4 * y / 3); }
// 問4
{ const H = 5, W = 7, pos = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const cs = [[r, c], [r + 1, c], [r, c + 1], [r + 1, c + 1]]; if (!cs.some(p => p[0] === 2 && p[1] === 1)) pos.push(cs.reduce((m, p) => m | (1n << BigInt(p[0] * W + p[1])), 0n)); }
  let c = 0; const rec = (i, m, k) => { if (k === 6) { c++; return; } for (let j = i; j < pos.length; j++) if (!(m & pos[j])) rec(j + 1, m | pos[j], k + 1); }; rec(0, 0n, 0); out[4] = c; }
// 問5: 小さい M で模擬し，式を当てる
{ const sim = M => { let b = [M, M]; for (let t = 0; t < M; t++) { const k = b.length; b = b.map(x => x - 1).filter(x => x > 0); b.push(k); } return b.length; };
  const seq = []; for (let M = 1; M <= 1500; M++) seq.push(sim(M));
  let first = {}, last = {}; seq.forEach((v, i) => { if (!(v in first)) first[v] = i + 1; last[v] = i + 1; });
  console.log('q5 seq', seq.slice(0, 60).join(' '));
  out.q5seq = seq; }
// 問6: c を動かし a の 2 次方程式を整数で全探索（小範囲の総当たりとの照合つき）
{ const cnt = L => { let n = 0; for (let c = 1; c <= L; c++) { const B = BigInt(c) * BigInt(c) + 3n, C = BigInt(c) ** 3n + 2n * BigInt(c) ** 2n - 3n * BigInt(c), D = B * B - 4n * C; if (D < 0n) continue;
      let s = BigInt(Math.floor(Math.sqrt(Number(D)))); while (s * s > D) s--; while ((s + 1n) * (s + 1n) <= D) s++; if (s * s !== D) continue;
      for (const r of new Set([B + s, B - s])) if (r % 2n === 0n) { const a = r / 2n; if (a >= 1n && a + BigInt(c) <= BigInt(L)) n++; } } return n; };
  const br = L => { let n = 0; for (let a = 1; a <= L; a++) for (let c = 1; a + c <= L; c++) if (a * a + c ** 3 + 2 * c * c === a * c * c + 3 * (a + c)) n++; return n; };
  if (cnt(300) !== br(300)) throw Error('q6'); out[6] = cnt(10000); }
// 問7: B(0,0) C(1,0) A(0,1) とし P=(p,q)
{ const S = (P, Q, R) => Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2;
  const at = (f, e) => { const F = [0, f], E = [1 - e, e], t = 1 / ((1 - e) + e / f), P = [(1 - e) * t, e * t]; return { F, E, P }; };
  // f=BF/BA, e=CE/CA を 2 分法で
  const eAt = f => { let lo = 1e-9, hi = 1 - 1e-9; for (let i = 0; i < 200; i++) { const e = (lo + hi) / 2, { F, P } = at(f, e); (S([0, 0], [1, 0], P) / S([0, 0], P, F) < 3 ? lo = e : hi = e); } return (lo + hi) / 2; };
  let sols = []; const g = f => { const e = eAt(f), { E, P } = at(f, e); return S([0, 0], [1, 0], P) / S([1, 0], P, E) - 45 / 27; };
  for (let i = 1; i < 2000; i++) { let a = i / 2000, b = (i + 1) / 2000 - 1e-9; if (g(a) * g(b) < 0) { for (let k = 0; k < 100; k++) { const m = (a + b) / 2; g(a) * g(m) <= 0 ? b = m : a = m; } if (Math.abs(g(a)) < 1e-6) sols.push(a); } }
  out.q7n = sols.length; const f = sols[0], { F, E, P } = at(f, eAt(f)), u = 45 / S([0, 0], [1, 0], P); let lo = 0, hi = 1; const h = t => S([t, 0], E, F) * u - 31; for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; h(lo) * h(m) <= 0 ? hi = m : lo = m; } out[7] = lo / (1 - lo); }
// 問8: 条件 = n-4..n がすべて lcm(1..n-5) を割る（小さい n で L に合同な反例も直接）
{ const g = (a, b) => b ? g(b, a % b) : a; let c = 0; for (let n = 6; n <= 100; n++) { let L = 1n; for (let i = 1n; i <= BigInt(n - 5); i++) L = L / g(L, i) * i; let ok = true; for (let k = n - 4; k <= n; k++) if (L % BigInt(k)) ok = false; if (ok) c++; } out[8] = c; }
// 問9: 円上に A,B,C を乱択し，D を条件 DF:DE=AB:BC から求め，BD^2/(BE*BF)=1 を確認
{ const X = (P, Q, R, S) => { const d = (Q[0] - P[0]) * (S[1] - R[1]) - (Q[1] - P[1]) * (S[0] - R[0]), t = ((R[0] - P[0]) * (S[1] - R[1]) - (R[1] - P[1]) * (S[0] - R[0])) / d; return [P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]; };
  const D2 = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]), p = t => [Math.cos(t), Math.sin(t)]; let bd = [];
  for (const [b, c, d] of [[1, 2, 3.5], [0.7, 2.2, 3], [1.5, 2.5, 4], [1.2, 3, 4.5]]) { const A = p(0), B = p(b), C = p(c), D = p(d), r = D2(A, B) / D2(B, C); const EF = s => { const E = [D[0] + s * (C[0] - D[0]), D[1] + s * (C[1] - D[1])]; return [E, X(B, E, A, D)]; };
    const h = s => { const [E, F] = EF(s); const on = (F[0] - D[0]) * (D[0] - A[0]) + (F[1] - D[1]) * (D[1] - A[1]) > 0; return on ? D2(D, F) / D2(D, E) - r : NaN; };
    for (let i = 1; i < 4000; i++) { let a = i / 4000, z = (i + 1) / 4000; if (h(a) * h(z) < 0) { for (let k = 0; k < 80; k++) { const m = (a + z) / 2; h(a) * h(m) <= 0 ? z = m : a = m; } const [E, F] = EF(a); if (Math.abs(h(a)) < 1e-6) bd.push(D2(B, D) / Math.sqrt(D2(B, E) * D2(B, F)) * 12); } } }
  console.log('q9', bd); out[9] = bd.length && bd.every(x => near(x, 12)) ? 12 : NaN; }
// 問10
{ const f = n => { let c = 0; const p = [], u = []; const chk = () => { const seen = Array(n * n).fill(false); const s = p[0] === 0 ? 1 : 0, st = [s]; seen[s] = true; let k = 1; while (st.length) { const v = st.pop(), r = v / n | 0, q = v % n; for (const [a, b] of [[r + 1, q], [r - 1, q], [r, q + 1], [r, q - 1]]) if (a >= 0 && b >= 0 && a < n && b < n && p[a] !== b && !seen[a * n + b]) { seen[a * n + b] = true; k++; st.push(a * n + b); } } return k === n * n - n; };
    const rec = i => { if (i === n) { if (chk()) c++; return; } for (let j = 0; j < n; j++) if (!u[j]) { u[j] = 1; p[i] = j; rec(i + 1); u[j] = 0; } }; rec(0); return c; }; out[10] = f(8); }
// 問11: d_i=a_7-a_i の必要条件で上限までの全探索（条件は部分集合の全対で判定）
{ const lim = 46; let best = 1e9, ex; const n = 7;
  const ok = a => { const o = 7 - a.length, m = a.length, S = []; for (let x = 0; x < 1 << m; x++) { let s = 0, c = 0; for (let i = 0; i < m; i++) if (x >> i & 1) { s += a[i]; c++; } S.push([s, c]); }
    for (let x = 0; x < 1 << m; x++) for (let y = x + 1; y < 1 << m; y++) { const [s, c] = S[x], [t, e] = S[y]; if (c !== e) { if ((c > e) !== (s > t) || s === t) return false; } else { const l = (x ^ y) & -(x ^ y); if ((x & l) ? s >= t : t >= s) return false; } } return true; };
  // 後ろ（番号の大きい的）から決める：後ろだけの列も条件をみたす必要がある
  for (let C = 1; C <= lim && best > lim; C++) { const rec = a => { if (best <= lim) return; if (!ok(a)) return; if (a.length === n) { best = C; ex = a; return; } for (let v = a[0] - 1; v > 0; v--) rec([v, ...a]); }; rec([C]); }
  console.log('q11', ex); out[11] = best; }
// 問12: 強連結成分 s 人（うち d 組が引き分け）での「すくみ組」の最小個数と，その実現数
{ const f = (s, d) => { const E = []; for (let i = 0; i < s; i++) for (let j = i + 1; j < s; j++) if (!(j === i + 1 && i % 2 === 0 && i < 2 * d)) E.push([i, j]);
    const subs = []; for (let m = 0; m < 1 << s; m++) { let c = 0; for (let i = 0; i < s; i++) c += m >> i & 1; if (c >= 3) subs.push(m); }
    let best = 1e9, cnt = 0; const N = 2 ** E.length, o = Array(s), full = (1 << s) - 1;
    for (let x = 0; x < N; x++) { o.fill(0); for (let i = 0; i < E.length; i++) { const [a, b] = E[i]; if (x >> i & 1) o[a] |= 1 << b; else o[b] |= 1 << a; }
      const reach = g => { let r = 1, q = 0; while (r !== q) { q = r; for (let i = 0; i < s; i++) if (r >> i & 1) r |= g[i]; } return r === full; };
      if (!reach(o)) continue; const inn = Array(s).fill(0); for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) if (o[i] >> j & 1) inn[j] |= 1 << i; if (!reach(inn)) continue;
      let c = 0; for (const m of subs) { const st = 31 - Math.clz32(m & -m); const go = (v, r) => r === 0 ? !!(o[v] >> st & 1) : (() => { for (let w = 0; w < s; w++) if ((r & o[v]) >> w & 1 && go(w, r & ~(1 << w))) return true; return false; })(); if (go(st, m & ~(1 << st))) { c++; if (c > best) break; } }
      if (c < best) { best = c; cnt = 1; } else if (c === best) cnt++; }
    return [best, cnt]; };
  for (let s = 3; s <= 7; s++) for (let d = s === 7 ? 2 : 0; 2 * d <= s; d++) console.log('q12 s', s, 'd', d, f(s, d)); }
// 問5 の式: 個数 v = 最大の v で [(v+1)^2/4] ≦ M
{ const g = M => { let v = Math.floor(2 * Math.sqrt(M)) + 2; while (Math.floor((v + 1) ** 2 / 4) > M) v--; return v; };
  out.q5seq.forEach((v, i) => { if (g(i + 1) !== v) throw Error('q5 ' + (i + 1)); }); out[5] = g(1e12); }
// 問12: 24 個の 4 人組（各 6 通り）と 2 個の 3 人組（各 2 通り，組の間の引き分け 3! 通り）を一列に並べる
{ const g = (a, b) => b ? g(b, a % b) : a; const n = 325n * 6n ** 24n * 4n * 6n, d = 24n ** 24n * 36n, h = g(n, d); out[12] = `${n / h}/${d / h}`; if ((n / h) * 3n * 2n ** 47n !== 325n * (d / h)) throw Error('q12'); }
delete out.q5seq;
// 残した問題（問1〜4, 6, 10）の照合。ほかは差し替えたので review_jjr23_new.cjs で検算
console.log('差し替え前の問題も含む私の答え', out);
for (const [k, v] of [[1, 91], [2, 57], [3, 10], [4, 140], [6, 5096], [10, 36928]]) if (!near(out[k], v)) throw Error('NG ' + k);
console.log('問1〜4, 6, 10: OK');
require('./review_jjr23_new.cjs');
