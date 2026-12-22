// independent review of jjr20 (blind)
let ok = true;
const out = (k, got, exp) => { const o = typeof exp === 'number' ? Math.abs(got - exp) < 1e-6 : got === exp; if (!o) ok = false; console.log(`問${k}: ${got} / ${exp} ${o ? 'OK' : 'NG'}`); };
// 1
{ const E = [[0, 1], [1, 2], [0, 2], [3, 4], [4, 5], [3, 5], [0, 3], [1, 4], [2, 5]]; let c = 0; for (let m = 0; m < 729; m++) { const v = [0, 1, 2, 3, 4, 5].map(i => (m / 3 ** i | 0) % 3); if (E.every(([a, b]) => v[a] !== v[b])) c++; } out(1, c, 12); }
// 2 (q | 21(p+21) and p<=q bound everything; range 6000 is far beyond)
{ const s = new Uint8Array(6001).fill(1), P = []; for (let i = 2; i <= 6000; i++) if (s[i]) { P.push(i); for (let j = i * i; j <= 6000; j += i) s[j] = 0; } let t = 0; const L = []; for (const p of P) for (const q of P) if (p <= q && (p + 21) * (q + 21) % (p * q) === 0) { t += 2 * (p + q); L.push(p + 'x' + q); } console.log('  ', L.join()); out(2, t, 138); }
// 3
{ const h = 12; let lo = 0, hi = 20; for (let i = 0; i < 99; i++) { const z = (lo + hi) / 2; if (h - z > Math.sqrt(25 + z * z)) lo = z; else hi = z; } out(3, 2 * (h - lo), 169 / 12); }
// 4 A=0,B=14,C=(5,12); circle tangent at (t,0)
{ const f = t => { const r = ((t - 5) ** 2 + 144) / 24, hit = (x, y) => { const dx = x - 5, dy = y - 12, k = -2 * (dx * (5 - t) + dy * (12 - r)) / (dx * dx + dy * dy); return [5 + k * dx, 12 + k * dy, k]; }; const Q = hit(0, 0), P = hit(14, 0); return { g: Q[2] * 169 - P[2] * 225, d: Math.hypot(P[0] - Q[0], P[1] - Q[1]), k: [P[2], Q[2]] }; };
  const S = []; for (let i = 0; i < 1400; i++) { let a = i / 100 + .003, b = a + .01; if (f(a).g * f(b).g > 0) continue; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (f(a).g * f(m).g <= 0) b = m; else a = m; } const r = f(a); if (r.k.every(x => x > 0 && x < 1)) S.push(r.d); } out(4, S.length === 1 ? S[0] : NaN, 672 / 65); }
// 5 packing lower bound and hitting set upper bound
{ let n = 40; while (Math.floor(40 / n) ** 3 <= 100) n--; const hit = Math.floor(40 / (n + 1)) ** 3; out(5, hit <= 100 ? n : NaN, 8); }
// 6
{ const h = 4 * Math.sqrt(3), S = []; const g = x => Math.atan((x + 10 - 12) / h) - Math.atan((x - 12) / h) - Math.PI / 3; for (let i = 0; i < 1400; i++) { let a = i / 100, b = a + .01; if (g(a) * g(b) > 0) continue; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (g(a) * g(m) <= 0) b = m; else a = m; } if (a > 14 - a) S.push(a); } out(6, S.length === 1 ? S[0] : NaN, 7 + Math.sqrt(17)); }
// 7
{ let c = 0; const bad = x => x >= 100 && x <= 999; for (let a = 0; a <= 2500; a++) for (let b = 0; a + b <= 2500; b++) { const d = 2500 - a - b; if (!bad(a + b) && !bad(b + d) && !bad(a + d)) c++; } out(7, c, 1642401); }
// 8
{ let c = 0; for (let m = 0; m < 5 ** 8; m++) { const v = []; let x = m; for (let i = 0; i < 8; i++) { v.push(x % 5); x = x / 5 | 0; } let g = 1; for (let ax = 0; ax < 3 && g; ax++) for (let s = 0; s < 2; s++) { let k = 0; for (let i = 0; i < 8; i++) if ((i >> ax & 1) === s) k |= 1 << v[i]; let n = 0; while (k) { n += k & 1; k >>= 1; } g *= n === 4 ? 1 : 0; } c += g; } out(8, c, 600); }
// 9 (rewritten): walk (position in the cycle, remainder) until 0 or everything is seen
{ const cyc = [2, 0, 2, 4]; let c = 0; const N = 2000;
  for (let n = 1; n <= N; n++) { const seen = new Uint8Array(4 * n), q = []; let hit = false; const push = (r, p) => { if (!r) hit = true; if (!seen[4 * r + p]) { seen[4 * r + p] = 1; q.push([r, p]); } };
    for (const p of [0, 2, 3]) push(cyc[p] % n, p); for (let i = 0; i < q.length && !hit; i++) { const [r, p] = q[i], k = (p + 1) % 4; push((r * 10 + cyc[k]) % n, k); } if (hit) c++; }
  out(9, c, 1780); }
// 10 (rewritten): full game by fixpoint; A writes 1..m, B owns a set S, target t mod p
{ const game = (p, m, S, t) => { const W = new Uint8Array(p), ok1 = new Uint8Array(p); for (let ch = 1; ch;) { ch = 0; for (let u = 0; u < p; u++) if (!ok1[u] && S.some(y => { const v = (u + y) % p; return v === t || W[v]; })) ok1[u] = 1;
      for (let x = 0; x < p; x++) { if (W[x]) continue; let g = 1; for (let a = 1; a <= m && g; a++) g = ok1[(x + a) % p]; if (g) W[x] = ch = 1; } } return !!W[0]; };
  const f = (p, m) => (p - 1 - m) ** 2 - (p - 2 - m); // same counting as in the file, general p, m
  const all = (p, m, t) => { let c = 0; const rec = (s, S) => { if (S.length === m + 1) { if (game(p, m, S, t)) c++; return; } for (let i = s; i < p; i++) rec(i + 1, S.concat(i)); }; rec(1, []); return c; };
  for (const [p, m, t] of [[7, 2, 3], [11, 3, 5], [13, 3, 6], [13, 4, 6], [17, 5, 8]]) { const a = all(p, m, t); console.log('  ', p, m, a, f(p, m)); if (a !== f(p, m)) ok = false; }
  // p = 101: a win needs S to contain 10 cyclically consecutive residues; play the game for each such S
  const sets = new Map(); for (let st = 0; st < 101; st++) { const B = [...Array(10).keys()].map(i => (st + i) % 101); if (B.includes(0)) continue; for (let e = 1; e <= 100; e++) if (!B.includes(e)) { const S = B.concat(e).sort((x, y) => x - y); sets.set(S.join(), S); } }
  let c = 0; for (const S of sets.values()) if (game(101, 10, S, 50)) c++; console.log('   sets tried', sets.size); out(10, c, 8011); }
// 11: AB=1 scale, B=(-s,0),C=(s,0), search shape numerically
{ const res = []; const f = (s) => { // circle tangent to AB, AC at B, C
    const h = Math.sqrt(1 - s * s), oy = -s * s / h, R = Math.hypot(s, oy); // choose P on short arc with PAB:PCA=25:1
    const ar = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2; const A = [0, h], B = [-s, 0], C = [s, 0], w = Math.asin(s / R); let lo = -w, hi = w; const P = t => [R * Math.sin(t), oy + R * Math.cos(t)];
    for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (ar(P(m), A, B) > 25 * ar(P(m), A, C)) hi = m; else lo = m; } const p = P(lo); return { g: ar(p, B, C) / ar(p, A, C) - 6, k: Math.sqrt(2 / ar(p, A, C)) }; };
  for (let i = 1; i < 999; i++) { let a = i / 1000, b = a + .001; if (f(a).g * f(b).g > 0) continue; for (let j = 0; j < 60; j++) { const m = (a + b) / 2; if (f(a).g * f(m).g <= 0) b = m; else a = m; } if (Math.abs(f(a).g) < 1e-6) res.push(f(a).k); } out(11, res.length === 1 ? res[0] : NaN, 20 / Math.sqrt(3)); }
// 12: transfer over all 36 corridors (absent / two directions), in/out usage of frontier
{ const E = [], last = new Map(); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const i = r * 4 + c; if (r === 0 || r === 3 || c === 0 || c === 3) E.push([i, -1]); if (c < 3) E.push([i, i + 1]); if (r < 3) E.push([i, i + 4]); }
  if (E.length !== 36) ok = false; E.forEach(([a, b], i) => { last.set(a, i); if (b >= 0) last.set(b, i); });
  let S = new Map([[0, [0, 1]]]); // state: bit 2i = out used, 2i+1 = in used
  E.forEach(([a, b], idx) => { const T = new Map(); const add = (s, n, w) => { for (const [v, l] of last) if (l === idx) s &= ~(3 << 2 * v); s >>>= 0; const o = T.get(s); if (!o || o[0] < n) T.set(s, [n, w]); else if (o[0] === n) o[1] += w; };
    for (const [s, [n, w]] of S) { add(s, n, w); for (const [x, y] of [[a, b], [b, a]]) { let m = 0; if (x >= 0) m |= 1 << 2 * x; if (y >= 0) m |= 2 << 2 * y; if (!(s & m)) add(s | m, n + 1, w); } } S = T; });
  const [n, w] = S.get(0); console.log('  max', n); out(12, w, 3328); }
console.log(ok ? 'ALL OK' : 'CHECK');
