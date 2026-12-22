// jjr25 の独立した検算（差し替え後の問題）。データファイルの a と比べる
const fs = require('fs'), path = require('path');
let D; new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr25.js'), 'utf8'))({ reg: x => { D = x; } });
const items = D.blocks[0].items; let bad = 0;
const out = (k, v, ok, tex) => { const a = items[k - 1].a, good = ok && a.startsWith('$' + tex + '$'); if (!good) bad++; console.log(`問${k}: ${v} / ${a} ${good ? 'OK' : 'NG'}`); };
const near = (x, y) => Math.abs(x - y) < 1e-6;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const bis = (f, l, h) => { for (let i = 0; i < 80; i++) { const m = (l + h) / 2; f(l) * f(m) <= 0 ? h = m : l = m; } return l; };
const roots = (f, a, b, s) => { const r = []; for (let x = a; x < b; x += s) if (f(x) * f(x + s) < 0) r.push(bis(f, x, x + s)); return r; };

{ // 問1: 1,2,2,3 個の袋が同じ重さ S
  const ok = S => { const rec = (used, sizes) => { if (!sizes.length) return true;
      const pick = (min, left, sum, u) => { if (!left) return sum === 0 && rec(u, sizes.slice(1)); for (let x = min; x <= sum; x++) if (!(u >> x & 1) && pick(x + 1, left - 1, sum - x, u | 1 << x)) return true; return false; };
      return pick(1, sizes[0], S, used); }; return rec(0, [1, 2, 2, 3]); };
  let S = 1; while (!ok(S)) S++; out(1, S, S === 10, '10');
}
{ // 問2
  const M = [4, -3], t = 4 / (M[1] - 4 / 3 * M[0]), v = Math.hypot(M[0] * (1 - t), M[1] * (1 - t));
  out(2, v, near(v, 37 / 5), '\\frac{37}{5}');
}
{ // 問3
  const s = n => [...String(n)].reduce((a, c) => a + +c, 0); let n = 827; while (s(3 * n) !== 3 * s(n)) n += 827; out(3, n, n === 13232, '13232');
}
{ // 問4: BO は PQ=2 から数値で，AO=x を走査
  const g = (x, y) => { const A = [-x, 0], B = [0, -y], C = [x, 0], E = [0, y]; const P = [A[0] + (B[0] - A[0]) / 3, A[1] + (B[1] - A[1]) / 3], Q = [A[0] + 2 * x / 6, 0];
    const h = Math.abs((E[0] - C[0]) * (P[1] - C[1]) - (E[1] - C[1]) * (P[0] - C[0])) / Math.hypot(x, y); return [Math.hypot(P[0] - Q[0], P[1] - Q[1]), h]; };
  const y = bis(t => g(3, t)[0] - 2, 0.1, 50), r = roots(x => g(x, y)[1] - 9.6, 0.01, 1000, 0.05).map(x => 2 * x);
  out(4, r, r.length === 1 && near(r[0], 16), '16');
}
{ // 問5
  let c = 0; for (let m = 0; m < 1 << 14; m++) { const p = [0]; for (let i = 0; i < 14; i++) p.push(p[i] + (m >> i & 1 ? 1 : -1)); if (p[14]) continue; let s = 0; for (let i = 0; i < 7; i++) s += Math.abs(p[i] - p[i + 7]); if (s === 7) c++; }
  out(5, c, c === 786, '786');
}
{ // 問6
  let n = 0, e = 0; while (e < 100) { n++; let v = n * n + 1; while (v % 5 === 0) { v /= 5; e++; } } out(6, n, n === 197, '197');
}
{ // 問7: 上限は数値，実現は 1 分ごとの貪欲（残りの多い順に 6 台）
  const f = T => { let s = 0; for (let k = 1; k <= 15; k++) s += Math.min(k * k, T); return s - 6 * T; };
  let T = 0; for (let t = 0; t < 400; t += 0.5) if (f(t) >= 0) T = t;
  const a = Array.from({ length: 15 }, (_, i) => (i + 1) ** 2); let g = 0;
  for (;;) { a.sort((x, y) => y - x); if (a[5] <= 0) break; for (let i = 0; i < 6; i++) a[i]--; g++; }
  out(7, `上限 ${T} 貪欲 ${g}`, T === 203 && g === 203, '203');
}
{ // 問8
  const th = 0.35, cr = (u, v) => u[0] * v[1] - u[1] * v[0], sb = (u, v) => [u[0] - v[0], u[1] - v[1]], n = v => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l]; };
  const g = d => { const c = -7 + Math.sqrt(49 + d * (d + 7)), X = r => [r * Math.cos(th), r * Math.sin(th)], A = X(d + 7), E = X(d), B = [c + 14, 0], C = [c, 0];
    const s = cr(sb(B, A), sb(E, B)) / cr(sb(C, A), sb(E, B)), Q = [A[0] + s * (C[0] - A[0]), A[1] + s * (C[1] - A[1])], a = n(sb(A, Q)), e = n(sb(E, Q)), w = [a[0] + e[0], a[1] + e[1]], t = cr(sb(A, Q), sb(E, A)) / cr(w, sb(E, A));
    return [Math.hypot(Q[0] + t * w[0] - A[0], Q[1] + t * w[1] - A[1]) - 4, Q[0] - Q[1] * w[0] / w[1]]; };
  const r = roots(d => g(d)[0], 0.01, 500, 0.01).map(d => g(d)[1]); out(8, r, r.length === 1 && near(r[0], 36), '36');
}
{ // 問9: 25 試合の結果を A のチームごとに DP（B の勝ち数の偶奇を状態に）
  let st = Array(32).fill(0); st[0] = 1;
  for (let i = 0; i < 5; i++) { const nx = Array(32).fill(0); for (let m = 0; m < 32; m++) { let w = 0; for (let j = 0; j < 5; j++) w += m >> j & 1; if (w % 2 === 0) for (let s = 0; s < 32; s++) nx[s ^ (31 ^ m)] += st[s]; } st = nx; }
  out(9, st[31], st[31] === 2 ** 16, '2^{16}');
}
{ // 問10: BC=b, AB=a, 角 B を未知に。DE=9, EG=6 から a,b の関係，CH=1 で決める
  const f = b => { // b を決めると BE=2s, AB=5s（EG:DE=2:3）の s は DE=9 で決まる
    const G = s => { const h = Math.sqrt(b * b - s * s), B = [0, 0], A = [5 * s, 0], C = [s, h], E = [2 * s, 0], K = [6 * s, h]; return { B, A, C, E, K, DE: Math.hypot(K[0] - E[0], K[1] - E[1]) }; };
    const s = bis(x => G(x).DE - 9, 1e-9, b - 1e-9), q = G(s); if (!near(q.DE, 9)) return [NaN];
    // 円 A,D,E と直線 BC: x²+y²+px+qy+r=0
    const P = -(q.A[0] + q.E[0]), R = q.A[0] * q.E[0], Q = -(q.K[0] ** 2 + q.K[1] ** 2 + P * q.K[0] + R) / q.K[1];
    const u = [q.C[0] / b, q.C[1] / b], sum = -(P * u[0] + Q * u[1]), prod = R, d = Math.sqrt(sum * sum - 4 * prod), t = [(sum - d) / 2, (sum + d) / 2].map(x => b - x); // C からの距離（符号つき）
    const H = Math.abs(t[0]) > Math.abs(t[1]) ? t[0] : t[1]; const l = s * 6, tt = q.E[1] - q.K[1], k = q.K; const x = k[0], y = k[1];
    const den = (q.E[0] - x) * u[1] - (q.E[1] - y) * u[0], v = (x * (y - q.E[1]) - y * (x - q.E[0])) / den; // G = v*u
    const Gp = [v * u[0], v * u[1]]; return [H - 1, 5 * s, Math.hypot(Gp[0] - q.E[0], Gp[1] - q.E[1])]; };
  const r = roots(b => f(b)[0], 0.5, 8.999, 0.001).filter(b => near(f(b)[0], 0)).map(b => f(b)); out(10, JSON.stringify(r), r.length === 1 && near(r[0][1], 5 * Math.sqrt(3)) && near(r[0][2], 6), '5\\sqrt{3}');
}
{ // 問11
  const a = m => m + Math.floor(Math.sqrt(m)); let c = 0;
  for (let n = 1; n <= 1e6; n++) { const v = [a(n), a(n + 1), a(n + 2), a(n + 3)], q = d => v.filter(x => x % d === 0).length; if (q(3) === 2 && q(4) === 2 && q(5) === 0) c++; }
  out(11, c, c === 101, '101');
}
{ // 問12: 小さい n で全探索と式を比べる
  const F = n => { let s = 0; for (let m = 1; m < n; m++) s += Math.min(m, n - m) / gcd(m, n); return s; }; let ok = true;
  for (let n = 3; n <= 16; n++) { let c = 0;
    for (let S = 0; S < 1 << n; S++) { if (!(S & 1) || S & 2) continue; let g = true;
      for (let L = 1; L < n && g; L++) { let lo = 99, hi = 0; for (let i = 0; i < n; i++) { let t = 0; for (let j = 0; j < L; j++) t += S >> (i + j) % n & 1; lo = Math.min(lo, t); hi = Math.max(hi, t); } g = hi - lo <= 1; }
      if (g) c++; }
    if (c !== F(n)) ok = false; }
  out(12, F(60), ok && F(60) === 405, '405');
}
console.log(bad ? 'NG あり' : 'ALL OK');
