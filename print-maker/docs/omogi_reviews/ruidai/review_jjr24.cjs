// jjr24 の独立した検算（差し替え後の問題）。データファイルの a と比べる
const fs = require('fs'), path = require('path');
let D; new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr24.js'), 'utf8'))({ reg: x => { D = x; } });
const items = D.blocks[0].items; let bad = 0;
const out = (k, v, ok, tex) => { const a = items[k - 1].a, good = ok && a.startsWith('$' + tex + '$'); if (!good) bad++; console.log(`問${k}: ${v} / ${a} ${good ? 'OK' : 'NG'}`); };
const near = (x, y) => Math.abs(x - y) < 1e-6;
const bis = (f, l, h) => { for (let i = 0; i < 80; i++) { const m = (l + h) / 2; f(l) * f(m) <= 0 ? h = m : l = m; } return l; };
const roots = (f, a, b, s) => { const r = []; for (let x = a; x < b; x += s) if (f(x) * f(x + s) < 0) r.push(bis(f, x, x + s)); return r; };
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const area = p => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - q[1] * r[0]; }, 0)) / 2;
const mix = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];

{ // 問1: 上底の位置 u を変え，P の位置と高さを合わせる
  const res = [-3, 0, 1, 5].map(u => { const g = (p, h) => { const A = [u, h], K = [u + 4, h], B = [0, 0], C = [10, 0], P = [p, 0]; const E = mix(A, B, 1 / 3), F = mix(K, C, 1 / 3), X = mix(A, P, 1 / 3), Y = mix(K, P, 1 / 3); return [area([E, B, P, X]), area([Y, P, C, F]), area([A, X, Y, K])]; };
    const p = bis(t => { const [a, b] = g(t, 1); return 17 * a - 11 * b; }, 0, 10); return g(p, 11 / g(p, 1)[0])[2]; });
  out(1, res, res.every(x => near(x, 7)), '7');
}
{ // 問2
  let M = 0; for (const q of perms([2, 3, 4, 5])) { const p = [1, ...q], v = p.reduce((s, x, i) => s * (x + p[(i + 1) % 5]), 1); if (Number.isInteger(Math.sqrt(v))) M = Math.max(M, v); } out(2, M, M === 7056, '7056');
}
{ // 問3
  let st = new Map([['0,0,0,0,0', 1n]]);
  for (let k = 1; k <= 60; k++) { const nx = new Map(); for (const [s, c] of st) { const a = s.split(',').map(Number), t = k % 3 ? Math.min(...a) : Math.max(...a); a.forEach((x, i) => { if (x === t) { const b = [...a]; b[i] += k % 3 ? 1 : -1; const q = b.join(','); nx.set(q, (nx.get(q) || 0n) + c); } }); } st = nx; }
  let v = 0n; for (const c of st.values()) v += c; out(3, v, v === 120n ** 12n, '120^{12}');
}
{ // 問4
  const N = 1000020, s = new Uint8Array(N); for (let i = 1; i < N; i++) s[i] = s[(i / 10) | 0] + i % 10;
  let c = 0; for (let n = 100000; n < 1000000; n++) { let ok = 1; for (let j = 0; j < 12 && ok; j++) if (s[n + j] % 7 === 0) ok = 0; c += ok; } out(4, c, c === 114, '114');
}
{ // 問5
  let c = 0; const rec = (col, u, s1, s2) => { if (col === 6) { c++; return; } for (let a = 1; a <= 12; a++) if (!(u >> a & 1)) for (let b = 1; b <= 12; b++) if (b !== a && !(u >> b & 1)) { const s = a + b; if (col < 2 || s === (col % 2 ? s2 : s1)) rec(col + 1, u | 1 << a | 1 << b, col ? s1 : s, col === 1 ? s : s2); } };
  rec(0, 0, 0, 0); out(5, c, c === 64512, '64512');
}
{ // 問6: 角 A をいくつか変えて座標で
  const r = [-0.7, 0, 0.4, 0.9].flatMap(c => { const s = Math.sqrt(1 - c * c); return roots(L => { const B = [19, 0], C = [L * c, L * s], Q = [4, 0], P = [4 * c, 4 * s], R = mix(B, C, 5 / 3); return (P[0] - Q[0]) * (R[1] - Q[1]) - (P[1] - Q[1]) * (R[0] - Q[0]); }, 4.0003, 300, 0.01); });
  out(6, r, r.length === 4 && r.every(x => near(x, 10)), '10');
}
{ // 問7
  const G = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (Math.abs(i - j) <= 2) G.push([i, j]);
  let best = 99, cnt = 0, kind = {}; for (let s = 0; s < 1 << G.length; s++) { let n = 0, a = 0, b = 0; for (let i = 0; i < G.length; i++) if (s >> i & 1) { n++; a |= 1 << G[i][0]; b |= 1 << G[i][1]; }
    if (n > best || !G.every(([x, y]) => a >> x & 1 || b >> y & 1)) continue; if (n < best) { best = n; cnt = 0; kind = {}; } cnt++; const k = `空き${(31 ^ a).toString(2)}/${(31 ^ b).toString(2)}`; kind[k] = (kind[k] || 0) + 1; }
  console.log('  内訳', JSON.stringify(kind)); out(7, `${G.length} 試合 最小 ${best}, ${cnt}`, G.length === 19 && cnt === 72, '72');
}
{ // 問8: 円の方程式から R, Q
  const B = [0, 0], C = [14, 0], A = [5, 12], P = [9, 0], I = [6, 4];
  // V,P,I を通る円と直線 VW のもう一方の交点（V を原点に）
  const other = (V, W) => { const p = [P[0] - V[0], P[1] - V[1]], i = [I[0] - V[0], I[1] - V[1]], d = p[0] * i[1] - p[1] * i[0], P2 = p[0] ** 2 + p[1] ** 2, I2 = i[0] ** 2 + i[1] ** 2, a = (P2 * i[1] - I2 * p[1]) / d, b = (p[0] * I2 - i[0] * P2) / d, w = [W[0] - V[0], W[1] - V[1]], t = (a * w[0] + b * w[1]) / (w[0] ** 2 + w[1] ** 2); return [mix(V, W, t), t]; };
  const [R, t] = other(B, A), [Q, u] = other(C, A), v = area([P, Q, R]); out(8, v, t > 0 && t < 1 && u > 0 && u < 1 && near(v, 420 / 13), '\\frac{420}{13}');
}
{ // 問9: 左から順に，直前 2 人の残り回数を状態に
  let st = new Map([['0,0', 1]]); // (前の前, 前) が あと何回必要か
  for (let i = 0; i < 20; i++) { const nx = new Map(); for (const [s, c] of st) { const [p, q] = s.split(',').map(Number); for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) { if (p - x !== 0 || q - y < 0) continue; const k = `${q - y},${2 - x - y}`; nx.set(k, (nx.get(k) || 0) + c); } } st = nx; }
  const v = st.get('0,0'); out(9, v, v === 406, '406');
}
{ // 問10: 直接（BigInt）を小さい範囲で，全範囲は 99 回を既約比で追う
  const g = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  const direct = (N, T) => { const S = new Set(); for (let x = 1; x <= N; x++) for (let y = x + 1; y <= N; y++) { let a = BigInt(x), b = BigInt(y); for (let i = 0; i < T; i++) [a, b] = [b - a, 2n * a + b]; S.add(g(a, b)); } return S; };
  const fast = (N, T) => { const S = new Set(); for (let x = 1; x <= N; x++) for (let y = x + 1; y <= N; y++) { const h = g(x, y); let a = x / h, b = y / h, e = 0; for (let i = 0; i < T; i++) { [a, b] = [b - a, 2 * a + b]; const d = g(a, b); a /= d; b /= d; if (d === 3) e++; else if (d !== 1) throw d; } S.add(h * 1e4 + e); } return S; };
  const val = S => new Set([...S].map(k => BigInt(Math.floor(k / 1e4)) * 3n ** BigInt(k % 1e4))).size;
  const ok = val(fast(80, 99)) === direct(80, 99).size, v = val(fast(2000, 99)); out(10, v, ok && v === 1167, '1167');
}
{ // 問11
  let st = new Map([['0,0,0', 1]]);
  for (let i = 0; i < 12; i++) { const nx = new Map(); for (const [s, c] of st) { const [v, a, b] = s.split(',').map(Number); for (let w = -4; w <= 4; w++) { const p = Math.min(a, w), q = Math.max(b, w); if (w !== v && q - p <= 4) { const k = `${w},${p},${q}`; nx.set(k, (nx.get(k) || 0) + c); } } } st = nx; }
  let t = 0; for (const [s, c] of st) if (s.startsWith('0,')) t += c; out(11, t, t === 16245776, '16245776');
}
{ // 問12: 円周上に A,B,D,C を置き，AC=b と角を未知に解く
  const f = (b, al) => { const c = Math.cos(al), s = Math.sin(al), K = [10, 0], B = [7 * c, 7 * s], C = [b * c, -b * s]; // AD を x 軸，AB,AC は対称な向き（DB=DC より AD は角の二等分線）
    const m = [B, C, K].map(X => [X[0], X[1], X[0] ** 2 + X[1] ** 2]), det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]); return [det, Math.hypot(C[0] - 10, C[1]), Math.hypot(B[0] - 10, B[1])]; };
  // C を通り AB に平行な直線と x 軸: b cos + b cos = 6
  const F = al => f(3 / Math.cos(al), al)[0] / Math.sin(al), r = roots(F, 0.01, 1.56, 0.001).map(al => f(3 / Math.cos(al), al));
  out(12, JSON.stringify(r), r.length === 1 && near(r[0][1], Math.sqrt(65)) && near(r[0][2], Math.sqrt(65)), '\\sqrt{65}');
}
console.log(bad ? 'NG あり' : 'ALL OK');
