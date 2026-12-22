// Independent check of jr36 (after review).  node docs/omogi_reviews/ruidai/review_jr36.cjs
const path = require('path'); let items;
global.GK = { reg: o => { items = o.blocks[0].items; } };
require(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr36.js'));
let bad = 0;
function ok(k, tex, got, want) {
  const pass = items[k - 1].a.startsWith('$' + tex + '$') && (typeof got === 'number' ? Math.abs(got - want) < 1e-6 * Math.max(1, Math.abs(want)) : got === want);
  if (!pass) bad++; console.log(`問${k}: ${got} / ${items[k - 1].a} ${pass ? 'OK' : 'NG'}`);
}
const C = (n, r) => { let c = 1n; for (let i = 1n; i <= BigInt(r); i++) c = c * (BigInt(n) - i + 1n) / i; return c; };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
{ let s = 0; for (let x = 1; x < 30; x++) for (let y = 1; y < 731; y++) for (let z = 1; z < 731; z++) if (x ** (10 * y) + y ** (3 * z) + z ** (2 * x) === 731) s += x + y + z; ok(1, '40', s, 40); }
{ const isq = n => { let r = Math.floor(Math.sqrt(n)); while (r * r > n) r--; while ((r + 1) * (r + 1) <= n) r++; return r; }; let c = 0; for (let n = 1; n < 5000; n++) if (isq(50 * n * n) - 7 * n === 5) c++; ok(2, '14', c, 14); }
{ // 3: scan the angle at A side: place A,D, unknown P angles; solve PA numerically from the power of a point
  const r = []; const g = a => { const d = (-3 + Math.sqrt(9 + 4 * a * (a + 6))) / 2; const c = (a * a + d * d - 36) / (2 * a * d); if (Math.abs(c) >= 1) return null; const s = Math.sqrt(1 - c * c) / 2, small = a * d * s, big = (a + 6) * (d + 3) * s; return [big - 4 * small, big - small]; };
  for (let a = 0.01, h = 0.001; a < 100; a += h) { const p = g(a), q = g(a + h); if (!p || !q || p[0] * q[0] > 0) continue; let lo = a, hi = a + h; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (g(lo)[0] * g(m)[0] <= 0) hi = m; else lo = m; } r.push(g(lo)[1]); }
  ok(3, '\\frac{45\\sqrt{7}}{4}', r.length === 1 ? r[0] : NaN, 45 * Math.sqrt(7) / 4);
}
{ // 4: all triples of subsets
  const sub = [], pop = m => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; }, el = m => [1, 2, 3, 4, 5, 6, 7, 8].filter(i => m >> (i - 1) & 1);
  for (let m = 1; m < 256; m++) sub.push([m, el(m), el(m).reduce((a, b) => a + b)]); sub.sort((a, b) => a[2] - b[2]); let best = 0;
  for (let i = 0; i < 255; i++) for (let j = i; j < 255; j++) { if (pop(sub[i][0] & sub[j][0]) > 1) continue; for (let k = 254; k >= j; k--) {
    const v = sub[i][2] * sub[j][2] * sub[k][2]; if (v <= best) break; if (pop(sub[i][0] & sub[k][0]) > 1 || pop(sub[j][0] & sub[k][0]) > 1) continue;
    const S = new Set(); let n = 0; for (const a of sub[i][1]) for (const b of sub[j][1]) for (const c of sub[k][1]) { n++; S.add([a, b, c].sort().join('')); } if (S.size === n) best = v; } }
  ok(4, '5202', best, 5202);
}
{ let c = 0; for (let x = 1; x <= 30; x++) for (let y = 1; y <= 30; y++) if (gcd(gcd(x * x + y, x + y * y), x * y + 6) > 1) c++; ok(5, '331', c, 331); }
{ // 6: M=(0,0), A=(-5,0); direction of AD free
  const B = (() => { const x = (49 - 64 + 25) / -10; return [x, Math.sqrt(49 - x * x)]; })(), A = [-5, 0], r = []; // |BA|=8,|BM|=7
  // D = A+w, C = -D, C - B = 3w  => -A - w - B = 3w
  const w = [-(A[0] + B[0]) / 4, -(A[1] + B[1]) / 4], D = [A[0] + w[0], A[1] + w[1]], Cc = [-D[0], -D[1]];
  const good = Math.abs(dist(A, B) - 8) < 1e-9 && Math.abs(dist(B, Cc) - 3 * dist(A, D)) < 1e-9; ok(6, '\\sqrt{61}', good ? dist(Cc, D) : NaN, Math.sqrt(61));
}
{ // 7: cyclic transfer count on n=100 split by brute force check for n=8,12 with the same formula, then ring DP
  const ring = n => { // polynomial in number of RW steps around a ring of n
    const tot = Array(n + 1).fill(0n); for (const st of [0, 1]) { let f = [Array(n + 2).fill(0n), Array(n + 2).fill(0n)]; f[st][0] = 1n;
      for (let i = 1; i <= n; i++) { const g = [Array(n + 2).fill(0n), Array(n + 2).fill(0n)]; for (const a of [0, 1]) for (const b of [0, 1]) for (let k = 0; k <= n; k++) if (f[a][k]) g[b][k + (a === 0 && b === 1 ? 1 : 0)] += f[a][k]; f = g; } for (let k = 0; k <= n; k++) tot[k] += f[st][k]; } return tot; };
  const count = (n, m) => { const r = ring(n / 2); let s = 0n; for (let i = 0; i <= m; i++) s += (r[i] || 0n) * (r[m - i] || 0n); return s; };
  let b = 0n; for (let m = 0; m < 4096; m++) { let c = 0; for (let i = 0; i < 12; i++) if (!(m >> ((i + 11) % 12) & 1) && (m >> ((i + 1) % 12) & 1)) c++; if (c === 3) b++; }
  ok(7, '2\\times {}_{100}\\text{C}_{20}+2\\times {}_{50}\\text{C}_{10}', b === count(12, 3) ? count(100, 10) : 0n, 2n * C(100, 20) + 2n * C(50, 10));
}
{ // 8: exhaustive DP over holdings <= 32000 (flag bits: 35 received, 1000 received)
  const M = 32000; let f = new Uint8Array((M + 1)); const bit = (r, s) => s | (r === 35 ? 1 : 0) | (r === 1000 ? 2 : 0); // f[h] = set of flag states
  const add = (g, h, s) => { g[h] |= 1 << s; }; for (let h = 1; h <= M; h++) add(f, h, bit(h, 0));
  for (let d = 2; d <= 10; d++) { const g = new Uint8Array(M + 1); for (let h = 1; h <= M; h++) if (f[h]) for (let r = h; h + r <= M; r += h) for (let s = 0; s < 4; s++) if (f[h] >> s & 1) add(g, h + r, bit(r, s)); f = g; }
  let a = 0; for (let h = 1; h <= M && !a; h++) if (f[h] >> 3 & 1) a = h; ok(8, '32000', a, 32000);
}
{ // 9: scan alpha, solve u,v, check the ratio, circumradius of P,Q,E and distance of F
  const r = []; const cfg = al => { const c = 2 * Math.cos(al), det = 1 - c * c, u = (41 - 50 * c) / det, v = (50 - 41 * c) / det; if (!(u > 0 && v > 0)) return null; const P = [-u, 0], E = [c * v, 0], Q = [-v * Math.cos(al) * -1, 0]; const d = [Math.cos(al), Math.sin(al)]; Q[0] = v * d[0]; Q[1] = v * d[1]; const F = [-c * u * d[0], -c * u * d[1]]; return [dist(E, F) / dist(P, Q) - 1.6, P, Q, E, F]; };
  for (let a = 0.0005, h = 0.0001; a < 1.57; a += h) { const p = cfg(a), q = cfg(a + h); if (!p || !q || p[0] * q[0] > 0) continue; let lo = a, hi = a + h; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (cfg(lo)[0] * cfg(m)[0] <= 0) hi = m; else lo = m; } const [, P, Q, E, F] = cfg(lo); const R = (x, y, z) => dist(x, y) * dist(y, z) * dist(z, x) / (2 * Math.abs((y[0] - x[0]) * (z[1] - x[1]) - (z[0] - x[0]) * (y[1] - x[1]))); if (Math.abs(R(P, Q, E) - R(P, Q, F)) < 1e-6 && Math.abs(dist(P, F) - dist(P, [0, 0])) < 1e-9 && Math.abs(dist(Q, E) - dist(Q, [0, 0])) < 1e-9) r.push(R(P, Q, E)); }
  ok(9, '\\frac{25\\sqrt{5}}{2}', r.length === 1 ? r[0] : NaN, 12.5 * Math.sqrt(5));
}
{ // 10: DP on (d_i, d_{i+1}), all values up to 60
  const M = 60, I = 1e9; let f = Array.from({ length: M + 1 }, () => Array(M + 1).fill(I)); for (let b = 1; b <= M; b++) f[5][b] = 5 + b;
  for (let i = 3; i <= 60; i++) { const g = Array.from({ length: M + 1 }, () => Array(M + 1).fill(I)); for (let a = 1; a <= M; a++) for (let b = 1; b <= M; b++) if (f[a][b] < I) for (let c = 1; c <= M && a * c < b * b; c++) g[b][c] = Math.min(g[b][c], f[a][b] + c); f = g; }
  ok(10, '1046', Math.min(...f.flat()), 1046);
}
{ // 11: W = pairs of lists with equal sums by total length; first-return series F = W/(1+W); answer [x^30] F^2
  const N = 30, c = [[1n]]; for (let m = 1; m < N; m++) { const p = c[m - 1], q = Array(p.length + 10).fill(0n); p.forEach((v, i) => { for (let d = 1; d <= 10; d++) q[i + d] += v; }); c.push(q); }
  const W = Array(N + 1).fill(0n); for (let a = 1; a < N; a++) for (let b = 1; a + b <= N; b++) for (let s = 0; s < Math.min(c[a].length, c[b].length); s++) W[a + b] += c[a][s] * c[b][s];
  const F = Array(N + 1).fill(0n); for (let n = 1; n <= N; n++) { F[n] = W[n]; for (let i = 1; i < n; i++) F[n] -= F[i] * W[n - i]; }
  let s = 0n; for (let i = 1; i < N; i++) s += F[i] * F[N - i]; ok(11, '2700\\times 9^{26}', s, 2700n * 9n ** 26n);
}
{ // 12: small solutions by exponents agree with x^6 = r^(2r-5); then smallest r giving 10 | x
  const fac = n => { const o = {}; for (let p = 2; p * p <= n; p++) while (n % p === 0) { o[p] = (o[p] || 0) + 1; n /= p; } if (n > 1) o[n] = (o[n] || 0) + 1; return o; };
  const root = r => { let x = 1n; const o = fac(r); for (const p in o) { const e = o[p] * (2 * r - 5); if (e % 6) return null; x *= BigInt(p) ** BigInt(e / 6); } return x; };
  const F = [null]; for (let n = 1; n <= 3000; n++) F.push(fac(n)); const sol = []; for (let x = 2; x <= 300; x++) for (let y = 1; y <= 3000; y++) { const a = F[x], b = F[y]; if (2 * y <= 5 * x) continue; const ps = new Set([...Object.keys(a), ...Object.keys(b)]); if ([...ps].every(p => (a[p] || 0) * (x + 2 * y) === (b[p] || 0) * (2 * y - 5 * x))) sol.push(x + ',' + y); }
  const pred = []; for (let r = 3; r <= 1500; r++) { const x = r < 200 ? root(r) : null; if (x && x > 1n && x <= 300n && x * BigInt(r) <= 3000n) pred.push(x + ',' + x * BigInt(r)); }
  let a = null; for (let r = 3; !a; r++) { const x = root(r); if (x && x % 10n === 0n) { a = x; const y = x * BigInt(r); if (r !== 100 || 65n * (x + 2n * y) !== 67n * (2n * y - 5n * x)) a = -1n; } }
  console.log('  small solutions', sol.join(' '), '|', pred.join(' ')); ok(12, '10^{65}', sol.join() === pred.join() && sol.length ? a : -1n, 10n ** 65n);
}
console.log(bad ? 'NG ' + bad : 'ALL OK');
