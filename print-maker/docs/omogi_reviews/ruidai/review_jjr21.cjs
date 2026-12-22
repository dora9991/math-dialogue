// independent review of jjr21 (blind)
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
let ok = true;
const out = (k, got, exp) => {
  const o = typeof got === 'number' && typeof exp === 'number' ? Math.abs(got - exp) < 1e-6 * Math.max(1, Math.abs(exp)) && (!Number.isInteger(exp) || Math.abs(got - exp) < 1e-6) : got === exp;
  if (!o) ok = false;
  console.log(`問${k}: ${got} / ${exp} ${o ? 'OK' : 'NG'}`);
};
// 1 (rewritten): rectangles with integer sides counted directly
{ const kinds = n => { let c = 0; for (let a = 1; a * a <= n; a++) if (n % a === 0) c++; return c; };
  let n = 1; while (!(kinds(n) === 4 && String(n).split('').reduce((s, x) => s + +x, 0) === 10)) n++; out(1, n, 64); }
// 2: P=(p,p), Q=(q,0): R = Q + rot(Q-P), S = P + rot(Q-P) (both orientations)
{ const areas = new Set();
  for (const s of [1, -1]) for (let i = 0; i <= 1000; i++) for (let j = 0; j <= 1600; j++) {
    const p = i / 200, q = j / 200, dx = q - p, dy = -p, rx = -s * dy, ry = s * dx;
    const R = [q + rx, ry], S = [p + rx, p + ry];
    if (Math.abs(S[1] - 5) < 1e-9 && S[0] >= 5 - 1e-9 && S[0] <= 13 + 1e-9 && Math.abs(R[0] - R[1] - 8) < 1e-9 && R[1] > -1e-9 && R[1] < 5 + 1e-9) areas.add((dx * dx + dy * dy).toFixed(6));
  } out(2, [...areas].map(Number).join(), '17'); }
// 3
{ let c = 0; for (let m = 0; m < 3 ** 7; m++) { const a = []; let x = m; for (let i = 0; i < 7; i++) { a.push(x % 3); x = x / 3 | 0; }
  const s = new Set(); for (let i = 0; i < 7; i++) if (a[i] === a[(i + 1) % 7]) s.add(a[i]); if (s.size === 3) c++; } out(3, c, 84); }
// 4 (0 is the leftmost point; range 60)
{ const N = 60, pr = i => { if (i < 2) return 0; for (let j = 2; j * j <= i; j++) if (i % j === 0) return 0; return 1; }, P = [...Array(N + 1).keys()].map(pr);
  let best = 0; for (let a = 1; a <= N; a++) for (let b = a + 1; b <= N; b++) for (let c = b + 1; c <= N; c++) { const t = P[a] + P[b] + P[c] + P[b - a] + P[c - a] + P[c - b]; if (t + 4 <= best) continue;
    for (let d = c + 1; d <= N; d++) best = Math.max(best, t + P[d] + P[d - a] + P[d - b] + P[d - c]); } out(4, best, 8); }
// 5 coordinates: PQ on the x-axis, A above its midpoint
{ const D = 16, E = 25, Q = 37, ax = Q / 2, ay = Math.sqrt(400 - ax * ax), cy = (ax * ax * -1 + ay * ay) / (2 * ay), r2 = (ay - cy) ** 2;
  const sec = X => { const dx = X - ax, dy = -ay, t = -2 * (dy * (ay - cy)) / (dx * dx + dy * dy); return [ax + t * dx, ay + t * dy, t]; };
  const B = sec(D), C = sec(E); out(5, Math.hypot(B[0] - C[0], B[1] - C[1]), 45); if (B[2] < 1 || C[2] < 1) ok = false; void r2; }
// 6 brute for small M, then exact sum for 2001
{ const M = 2001, f = x => x * (M - x); let c = 0;
  const brute = K => { let t = 0; const g = x => x * (K - x); for (let a = 1; a <= 2 * K; a++) for (let b = a + 1; b <= 2 * K; b++) for (let d = b + 1; d <= 2 * K; d++) if (g(a) < g(d) && g(d) < g(b)) t++; return t; };
  const count = K => { let t = 0; for (let d = 1; d <= 2 * K; d++) { const g = x => x * (K - x); let less = 0; const v = g(d); for (let b = 1; b < d; b++) { const w = g(b); if (w < v) less++; else if (w > v) t += less; } } return t; };
  for (const K of [7, 11, 21]) if (brute(K) !== count(K)) ok = false;
  c = count(M); void f; out(6, c, 332334000); }
// 7 knapsack over team types
{ let best = 0; const types = []; for (let a = 3; a >= 0; a--) for (let b = a; b >= 0; b--) for (let c = b; c >= 0; c--) if (a + b + c >= 5) { const v = [0, 0, 0, 0]; v[a]++; v[b]++; v[c]++; types.push(v); }
  const rec = (i, r, n) => { best = Math.max(best, n); if (i === types.length) return; const s = r[3] + r[2] + r[1] + r[0]; if (n + s / 3 <= best) return;
    for (let k = 0; ; k++) { const q = r.map((x, j) => x - k * types[i][j]); if (q.some(x => x < 0)) break; rec(i + 1, q, n + k); } };
  // weak bound -> restrict to minimal types is not assumed; full search with DP on groups
  const minimal = [[1, 0, 1, 1], [0, 2, 0, 1], [0, 1, 2, 0]]; void minimal; rec(0, [29, 39, 29, 20], 0); out(7, best, 31); }
// 8 E=0, angle t; EA=x, ED=y, AD=2, EB=3x, cyclic: C on ray ED with y*EC=3x^2, BC=4
{ let best = 0; for (let i = 1; i < 200000; i++) { const x = i / 20000; // solve for y: BC^2=16
    // triangles EAD~ECB with ratio AD/CB=1/2: checked by direct computation below
    for (const y of [1.5 * x]) { const co = (x * x + y * y - 4) / (2 * x * y); if (Math.abs(co) >= 1) continue; const EC = 3 * x * x / y, BC2 = 9 * x * x + EC * EC - 6 * x * EC * co; if (Math.abs(BC2 - 16) > 1e-6 || EC <= y) { ok = false; }
      best = Math.max(best, 0.5 * Math.sqrt(1 - co * co) * (3 * x * EC - x * y)); } } out(8, Math.round(best * 1e5) / 1e5, 7.2); }
// 9 (rewritten): row by row DP over all orientations of the 6x6 street grid
{ const N = 6; let S = new Map([[0, 1n]]); // state: bit c = 1 if the vertical road above column c points up (into the row above)
  const pc = x => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; }; void pc;
  for (let r = 0; r < N; r++) { const T = new Map(); for (const [up, w] of S) for (let h = 0; h < 1 << (N - 1); h++) for (let dn = 0; dn < (r < N - 1 ? 1 << N : 1); dn++) { let good = true;
        for (let c = 0; c < N && good; c++) { let o = 0; if (r > 0) o += up >> c & 1; if (r < N - 1) o += 1 - (dn >> c & 1); if (c < N - 1) o += h >> c & 1; if (c > 0) o += 1 - (h >> (c - 1) & 1); good = o % 2 === 1; }
        if (good) T.set(dn, (T.get(dn) || 0n) + w); } S = T; }
  out(9, S.get(0), 2n ** 25n); }
// 10 (rewritten): W[x] = player facing x stones wins
{ let c = 0; const N = 2000, L = [];
  for (let n = 3; n <= N; n++) { const W = new Uint8Array(n + 1), D = new Uint8Array(n + 1); for (let i = 1; i <= n; i++) D[i] = n % i === 0 ? 1 : 0;
    for (let x = 2; x <= n; x++) for (let y = 1; y < x; y++) if ((x - y) % 3 && !D[y] && !W[y]) { W[x] = 1; break; }
    if (!W[n]) { c++; if (n % 6 !== 5) L.push(n); } } console.log('  other n:', L.join()); out(10, c, 335); }
// 11 realizable degree data: for each (m,w), largest X; checked by small exhaustive search of degree sequences
{ const EG = d => { d = d.slice().sort((a, b) => b - a); const n = d.length; if (d.reduce((a, b) => a + b, 0) % 2) return false; let L = 0; for (let k = 1; k <= n; k++) { L += d[k - 1]; let r = k * (k - 1); for (let i = k; i < n; i++) r += Math.min(d[i], k); if (L > r) return false; } return true; };
  const GR = (a, b) => { a = a.slice().sort((x, y) => y - x); if (a.reduce((x, y) => x + y, 0) !== b.reduce((x, y) => x + y, 0)) return false; let L = 0; for (let k = 1; k <= a.length; k++) { L += a[k - 1]; let r = 0; for (const t of b) r += Math.min(t, k); if (L > r) return false; } return true; };
  const seqs = (n, lo, hi, f, cur = []) => { if (cur.length === n) { f(cur.slice()); return; } for (let v = Math.min(hi, cur.length ? cur[cur.length - 1] : hi); v >= lo; v--) { cur.push(v); seqs(n, lo, hi, f, cur); cur.pop(); } };
  const full = T => { let best = 0; for (let m = 1; m < T; m++) { const w = T - m, A = [], B = []; seqs(m, 0, Math.min(m - 1, w - 1), s => { if (EG(s)) A.push(s); }); seqs(w, 0, Math.min(w - 1, m >> 1), s => { if (EG(s)) B.push(s); });
      const by = new Map(); for (const g of B) { const k = 2 * g.reduce((a, b) => a + b, 0); if (!by.has(k)) by.set(k, []); by.get(k).push(g); }
      for (const s of A) { const E2 = s.reduce((a, b) => a + b, 0), X = E2 + m, tot = E2 / 2 + X / 4 + X; if (tot <= best) continue; for (const g of by.get(X) || []) if (GR(s.map(v => v + 1), g.map(v => 2 * v))) { best = tot; break; } } } return best; };
  // bound version: X <= min of capacity on both sides, 4|X, X=m mod 2
  const quick = T => { let best = 0; for (let m = 1; m < T; m++) { const w = T - m; let X = Math.min(m * Math.min(m, w), 2 * w * Math.min(w - 1, m >> 1)); if (m % 2) continue; X -= X % 4; best = Math.max(best, 7 * X / 4 - m / 2); } return best; };
  const t = []; for (const T of [5, 6, 7, 8, 9, 10, 11, 13]) t.push(`${T}:${full(T)}/${quick(T)}`); console.log('  small', t.join(' '));
  out(11, quick(2025), 1793509);
  const g = Array(1010).fill(507).concat(506), b = Array(1012).fill(1010).concat(1009, 1009);
  if (!EG(g) || !EG(b) || !GR(b.map(v => v + 1), g.map(v => 2 * v))) ok = false; else console.log('  witness realizable'); }
// 12
{ const vals = new Set(); const X = (p, q, r, s) => { const d = (p[0] - q[0]) * (r[1] - s[1]) - (p[1] - q[1]) * (r[0] - s[0]), a = p[0] * q[1] - p[1] * q[0], b = r[0] * s[1] - r[1] * s[0]; return [(a * (r[0] - s[0]) - (p[0] - q[0]) * b) / d, (a * (r[1] - s[1]) - (p[1] - q[1]) * b) / d]; };
  for (let R = 7.01; R < 60; R += 0.07) { const m = Math.sqrt(R * R - 49), n = Math.sqrt(R * R - 25), co = (m * m + n * n - 36) / (2 * m * n); if (Math.abs(co) >= 1) continue; const th = Math.acos(co), al = Math.acos(m / R), be = Math.acos(n / R), p = t => [R * Math.cos(t), R * Math.sin(t)];
    const A = p(al), C = p(-al), B = p(th + be), D = p(th - be); if (!(th - be < al && th - be > -al && th + be > al)) continue;
    const E = X(A, B, C, D), F = X(A, D, B, C); vals.add(Math.hypot(E[0] - F[0], E[1] - F[1]).toFixed(5)); } out(12, [...vals].join(), '17.50000'); }
console.log(ok ? 'ALL OK' : 'CHECK');
