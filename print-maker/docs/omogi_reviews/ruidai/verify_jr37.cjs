// Independent checks for the jr37 analogue set. run: node docs/omogi_reviews/ruidai/verify_jr37.cjs
'use strict';
let allOk = true;
function report(k, got, want, ok) {
  if (!ok) allOk = false;
  console.log(`問${k}: ${got} / ${want} ${ok ? 'OK' : 'NG'}`);
}
const near = (a, b, eps = 1e-8) => Math.abs(a - b) < eps;

// 1: every way of putting the five known values on five edges of K4
{
  const known = [2, 3, 5, 7, 11].map(v => v + 1);
  const edges = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  const found = new Set();
  const perm = (arr) => arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perm(arr.filter((_, j) => j !== i)).map(p => [x, ...p]));
  for (let miss = 0; miss < 6; miss++) {
    for (const p of perm(known)) {
      const w = {}; let j = 0;
      edges.forEach((e, i) => { if (i !== miss) w[e.join('')] = p[j++]; });
      // a triangle with all three edges known gives the values
      const tri = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]]
        .find(([a, b, c]) => w['' + a + b] && w['' + a + c] && w['' + b + c]);
      const [a, b, c] = tri;
      const u = [];
      u[a] = Math.sqrt(w['' + a + b] * w['' + a + c] / w['' + b + c]);
      u[b] = w['' + a + b] / u[a]; u[c] = w['' + a + c] / u[a];
      const d = [0, 1, 2, 3].find(i => !tri.includes(i));
      for (const t of tri) { const key = [t, d].sort().join(''); if (w[key]) { u[d] = w[key] / u[t]; break; } }
      let ok = true;
      for (const [x, y] of edges) if (w['' + x + y] && !near(u[x] * u[y], w['' + x + y])) ok = false;
      for (let x = 0; x < 4; x++) for (let y = x + 1; y < 4; y++) if (near(u[x], u[y])) ok = false;
      if (ok) { const [x, y] = edges[miss]; found.add(Math.round((u[x] * u[y] - 1) * 1e6) / 1e6); }
    }
  }
  const sum = [...found].reduce((s, v) => s + v, 0);
  report(1, `${sum} (消した値 ${[...found].join(',')})`, 16, near(sum, 16, 1e-5));
}

// 2: coordinates for several trapezoid shapes
{
  const res = [];
  const area = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2;
  for (const x0 of [-1, 0, 0.4, 1, 2.7]) {
    const at = (u, h) => {
      const B = [0, 0], C = [3, 0], A = [x0, h], D = [x0 + 2, h];
      const P = [A[0] + (B[0] - A[0]) * 2 / 3, A[1] + (B[1] - A[1]) * 2 / 3];
      const Q = [P[0] + u * (D[0] - P[0]), P[1] + u * (D[1] - P[1])];
      return { qpb: area(Q, P, B), qcd: area(Q, C, D), qbc: area(Q, B, C) };
    };
    let lo = 1e-9, hi = 1 - 1e-9;
    for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; const v = at(m, 1); if (v.qpb / v.qcd < 6 / 16) lo = m; else hi = m; }
    const h = 6 / at(lo, 1).qpb;
    const v = at(lo, h);
    res.push(v.qbc);
    if (!near(v.qcd, 16)) res.push(NaN);
  }
  report(2, res[0].toFixed(6), 33, res.every(v => near(v, 33)));
}

// 3: brute force small lengths with real products, then parity-state count for 2027
{
  const M = [2, 3, 5, 30];
  const isSq = (x) => { const r = Math.round(Math.sqrt(x)); return r * r === x; };
  const brute = (n) => {
    let c = 0;
    (function rec(i, v) { if (i === n) { c++; return; } for (const m of M) if (!isSq(v * m)) rec(i + 1, v * m); })(0, 1);
    return BigInt(c);
  };
  const masks = [1, 2, 4, 7];
  const dp = (n) => {
    let st = new Array(8).fill(0n); st[0] = 1n;
    for (let i = 0; i < n; i++) {
      const nx = new Array(8).fill(0n);
      for (let s = 0; s < 8; s++) if (st[s]) for (const m of masks) if ((s ^ m) !== 0) nx[s ^ m] += st[s];
      st = nx;
    }
    return st.reduce((a, b) => a + b, 0n);
  };
  let ok = true;
  for (let n = 1; n <= 9; n++) if (brute(n) !== dp(n)) ok = false;
  const got = dp(2027), want = 4n * 12n ** 1013n;
  report(3, got === want ? '4*12^1013' : 'mismatch', '4*12^1013', ok && got === want);
}

// 4: all operation trees on the actual numbers 3^0..3^10
{
  const n = 11, vals = Array.from({ length: n }, (_, i) => 3 ** i);
  const pc = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
  const memo = new Map();
  const f = (S) => {
    if (pc(S) === 1) return [vals[Math.log2(S)]];
    if (memo.has(S)) return memo.get(S);
    const res = new Set();
    for (let A = (S - 1) & S; A; A = (A - 1) & S) {
      if (pc(A) % 2 === 0) continue;
      const R = S ^ A, low = R & -R;
      for (let B = R; B; B = (B - 1) & R) {
        if (!(B & low) || B === R || pc(B) % 2 === 0 || pc(R ^ B) % 2 === 0) continue;
        for (const a of f(A)) for (const b of f(B)) for (const c of f(R ^ B)) res.add(a - b - c);
      }
    }
    const out = [...res];
    memo.set(S, out);
    return out;
  };
  const got = f((1 << n) - 1).length;
  report(4, got, 1023, got === 1023);
}

// 5: brute force
{
  const d = (m) => { let c = 0; for (let i = 1; i * i <= m; i++) if (m % i === 0) c += (i * i === m ? 1 : 2); return c; };
  let sum = 0; const list = [];
  for (let n = 1; n <= 10000; n++) if (d(8 * n) - d(5 * n) - d(2 * n) + d(n) === 5) { sum += n; list.push(n); }
  report(5, `${sum} [${list.join(',')}]`, 14627, sum === 14627);
}

// 6: exact integer square roots
{
  const isq = (x) => { let lo = 0n, hi = x + 1n; while (hi - lo > 1n) { const m = (lo + hi) / 2n; if (m * m <= x) lo = m; else hi = m; } return lo; };
  let s = 0n, prev = 0n;
  for (let n = 1n; n <= 60n; n++) { const a = isq(11n * n * n); s += (a - prev) * (a * a + prev * prev); prev = a; }
  report(6, String(s), 5175690, s === 5175690n);
}

// 7: coordinates, angle A = 60 degrees, find angle B with DO1 parallel to AC
{
  const circum = (a, b, c) => {
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
    const q = (p) => p[0] * p[0] + p[1] * p[1];
    return [(q(a) * (b[1] - c[1]) + q(b) * (c[1] - a[1]) + q(c) * (a[1] - b[1])) / d,
      (q(a) * (c[0] - b[0]) + q(b) * (a[0] - c[0]) + q(c) * (b[0] - a[0])) / d];
  };
  const area = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2;
  const at = (Bdeg) => {
    const B = Bdeg * Math.PI / 180, C = 2 * Math.PI / 3 - B;
    const c = Math.sin(C) / Math.sin(B + C);
    const A = [c * Math.cos(B), c * Math.sin(B)], Bp = [0, 0], Cp = [1, 0], D = [0.4, 0];
    const O1 = circum(A, Bp, D), O2 = circum(A, D, Cp);
    const u = [O1[0] - D[0], O1[1] - D[1]], v = [Cp[0] - A[0], Cp[1] - A[1]];
    return { cross: (u[0] * v[1] - u[1] * v[0]) / Math.hypot(...u) / Math.hypot(...v), ratio: area(A, O1, O2) / area(A, Bp, Cp) };
  };
  const roots = [];
  for (let b = 30.001; b < 89.99; b += 0.01) {
    const f0 = at(b).cross, f1 = at(b + 0.01).cross;
    if (f0 * f1 < 0 && Math.abs(f0) < 0.5) {
      let lo = b, hi = b + 0.01;
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (at(m).cross * f0 > 0) lo = m; else hi = m; }
      roots.push(lo);
    }
  }
  const r = at(roots[0]).ratio;
  report(7, `${r.toFixed(9)} (解の個数 ${roots.length})`, '7/25', roots.length === 1 && near(r, 7 / 25));
}

// 8: all vertices of the polytope (one equality, box bounds: at most one coordinate strictly inside)
{
  let best = -Infinity;
  const N = 13;
  for (let free = 0; free < N; free++) {
    for (let mask = 0; mask < (1 << (N - 1)); mask++) {
      const d = []; let j = 0, s = 0;
      for (let i = 0; i < N; i++) { if (i === free) { d.push(0); continue; } d.push((mask >> j++) & 1 ? 2 : -1); s += d[i]; }
      d[free] = -s;
      if (d[free] < -1 || d[free] > 2) continue;
      // x1 = 0, first differences D0 + d1 + ... + di, periodic
      let acc = 0; const Ds = d.map(v => (acc += v));
      const sumD = Ds.reduce((a, b) => a + b, 0);
      const x = [0];
      for (let i = 0; i < N; i++) x.push(x[i] + (13 * Ds[i] - sumD)); // scaled by 13
      if (x[N] !== 0) throw new Error('not periodic');
      // check the second differences
      for (let i = 0; i < N; i++) {
        const prev = x[(i + N - 1) % N], next = x[(i + 1) % N];
        if (next - 2 * x[i] + prev !== 13 * d[i]) throw new Error('bad second difference');
      }
      if (x[5] > best) best = x[5];
    }
  }
  report(8, `${best}/13`, '176/13', best === 176);
}

// 9: every n up to the answer
{
  const exps = (n) => { const e = new Set(); for (let p = 2; p * p <= n; p++) { let k = 0; while (n % p === 0) { n /= p; k++; } if (k) e.add(k); } if (n > 1) e.add(1); return [...e]; };
  const cache = new Map();
  const can = (E) => {
    const key = E.join(',');
    if (!cache.has(key)) {
      let ok = E.length === 0;
      for (let s = 1; s <= 20 && !ok; s++) for (let t = 1; t <= 20 && !ok; t++) {
        const set = new Set([0, s, t, s + t, 2 * t, s + 2 * t]);
        ok = E.every(v => set.has(v));
      }
      cache.set(key, ok);
    }
    return cache.get(key);
  };
  let first = 0;
  for (let n = 2; n <= 40000; n++) if (!can(exps(n).sort((a, b) => a - b))) { first = n; break; }
  report(9, first, 34560, first === 34560);
}

// 10: all pairs, digits taken from 88-bit integers
{
  const N = (1n << 88n) - 1n;
  const ua = N / 255n, ub = N / 2047n;
  const pc = (x) => { const s = x.toString(2); let c = 0; for (let i = 0; i < s.length; i++) if (s[i] === '1') c++; return c; };
  const B = []; for (let n = 1n; n <= 2046n; n++) B.push([n * ub, pc(n * ub)]);
  let count = 0;
  for (let m = 1n; m <= 254n; m++) {
    const A = m * ua, pa = pc(A);
    for (const [Bv, pb] of B) {
      let s = A + Bv;
      if (s >= N) s -= N; // fractional part
      if (88 * pc(s) === 88 * (pa + pb) - pa * pb) count++;
    }
  }
  report(10, count, 9108, count === 9108);
}

// 11: solve the two conditions numerically for (BC, AB) with CA = 4√3
{
  const b = 4 * Math.sqrt(3);
  const ang = (p, q, r) => { const u = [p[0] - q[0], p[1] - q[1]], v = [r[0] - q[0], r[1] - q[1]]; return Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]); };
  const geo = (a, c) => {
    if (!(a + c > b && a + b > c && b + c > a)) return null;
    const x = (c * c + a * a - b * b) / (2 * a), y = Math.sqrt(Math.max(c * c - x * x, 0));
    const A = [x, y], B = [0, 0], C = [a, 0], D = [0.4 * a, 0];
    // E = A + s(D - A) lies on the line through B with direction (x, -y)
    const dx = D[0] - A[0], dy = D[1] - A[1];
    const det = dx * y + dy * x;
    if (Math.abs(det) < 1e-12) return null;
    const s = (-A[0] * y - A[1] * x) / det;
    const E = [A[0] + s * dx, A[1] + s * dy];
    if (!(s > 1) || E[0] * x + E[1] * (-y) <= 0) return null;
    const P = [2 * D[0] - E[0], 2 * D[1] - E[1]]; // DP = DE (equal areas on BC)
    const tP = ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / (dx * dx + dy * dy);
    if (!(tP > 0 && tP < 1)) return null;
    return { f: [Math.hypot(E[0] - C[0], E[1] - C[1]) - 4, ang(A, C, P) - ang(B, C, E)], A, B, C, D, E, P };
  };
  const sols = [];
  for (let a0 = 0.5; a0 < 25; a0 += 0.5) for (let c0 = 0.5; c0 < 25; c0 += 0.5) {
    let a = a0, c = c0, ok = false;
    for (let it = 0; it < 40; it++) {
      const g = geo(a, c); if (!g) break;
      const [f1, f2] = g.f;
      if (Math.hypot(f1, f2) < 1e-11) { ok = true; break; }
      const h = 1e-6, ga = geo(a + h, c), gc = geo(a, c + h); if (!ga || !gc) break;
      const j11 = (ga.f[0] - f1) / h, j12 = (gc.f[0] - f1) / h, j21 = (ga.f[1] - f2) / h, j22 = (gc.f[1] - f2) / h;
      const dt = j11 * j22 - j12 * j21; if (Math.abs(dt) < 1e-14) break;
      let da = (f1 * j22 - f2 * j12) / dt, dc = (j11 * f2 - j21 * f1) / dt;
      const step = Math.min(1, 1 / Math.max(Math.abs(da), Math.abs(dc), 1e-9));
      a -= da * step; c -= dc * step;
    }
    if (ok && !sols.some(s => near(s[0], a, 1e-5) && near(s[1], c, 1e-5))) sols.push([a, c]);
  }
  const ok = sols.length === 1 && near(sols[0][1], 2 * Math.sqrt(15), 1e-7);
  report(11, `${sols.map(s => 'AB=' + s[1].toFixed(9)).join(' ')} (解の個数 ${sols.length})`, '2√15', ok);
}

// 12: (a) exhaustive DP on small ring-and-spoke towns agrees with the general formula;
//     (b) an explicit assignment for 51 rings x 100 spokes, checked with Dijkstra
{
  const solve = (adj, d, A, B, K, order) => {
    const V = adj.length, pos = new Array(V); order.forEach((v, i) => (pos[v] = i));
    const last = adj.map((a, v) => Math.max(pos[v], ...a.map(u => pos[u])));
    let frontier = [], states = new Map([['', 0]]);
    for (let i = 0; i < V; i++) {
      const v = order[i], lo = v === B ? K : 0, hi = v === A ? 0 : K;
      const nbIdx = adj[v].filter(u => pos[u] < i).map(u => [frontier.indexOf(u), u]);
      const nf = frontier.concat([v]);
      const keep = nf.map((u, j) => [u, j]).filter(([u]) => last[u] > i);
      const drop = nf.map((u, j) => [u, j]).filter(([u]) => last[u] <= i);
      const next = new Map();
      for (const [key, val] of states) {
        const fr = key === '' ? [] : key.split(',').map(Number);
        for (let o = lo; o <= hi; o++) {
          const phi = d[v] + o, c = fr.slice(); let flags = 0, add = 0, ok = true;
          for (const [j, u] of nbIdx) {
            const p = d[u] + (c[j] >> 2);
            if (p === phi) { ok = false; break; }
            add += Math.abs(p - phi);
            if (p < phi) { flags |= 1; c[j] |= 2; } else { flags |= 2; c[j] |= 1; }
          }
          if (!ok) continue;
          c.push((o << 2) | flags);
          for (const [u, j] of drop) {
            if (u !== A && !(c[j] & 1)) { ok = false; break; }
            if (u !== B && !(c[j] & 2)) { ok = false; break; }
          }
          if (!ok) continue;
          const k2 = keep.map(([, j]) => c[j]).join(','), v2 = val + add, old = next.get(k2);
          if (old === undefined || old < v2) next.set(k2, v2);
        }
      }
      states = next; frontier = keep.map(([u]) => u);
    }
    return states.has('') ? states.get('') : -1;
  };
  const town = (R, S) => {
    const id = (r, t) => t * R + r, adj = [], d = [];
    for (let t = 0; t < S; t++) for (let r = 0; r < R; r++) {
      adj[id(r, t)] = [id(r, (t + 1) % S), id(r, (t + S - 1) % S)];
      if (r > 0) adj[id(r, t)].push(id(r - 1, t));
      if (r < R - 1) adj[id(r, t)].push(id(r + 1, t));
      d[id(r, t)] = r + Math.min(t, S - t);
    }
    return { id, adj, d, A: id(0, 0), B: id(R - 1, S / 2) };
  };
  const formula = (R, S, K) => {
    const E = S * (2 * R - 1), V = S * R;
    return E + K * (E - V + 2) - 4 * Math.ceil((S / 2 - 1) * (R - 2) / 2);
  };
  let small = true;
  for (const [R, S, K] of [[3, 4, 3], [3, 4, 20], [3, 6, 3], [3, 6, 8], [3, 8, 3], [3, 10, 3], [4, 4, 3], [4, 6, 2], [4, 6, 3], [5, 4, 2], [5, 6, 2], [4, 8, 2]]) {
    const g = town(R, S);
    const got = solve(g.adj, g.d, g.A, g.B, K, g.adj.map((_, i) => i));
    if (got !== formula(R, S, K)) { small = false; console.log('  small mismatch', R, S, K, got, formula(R, S, K)); }
  }
  const R = 51, S = 100, K = 20, W = S / 2, H = R - 1, L = 120;
  const g = town(R, S);
  const late = (x, y) => (x === W) || (y === H && x !== 0) || (x === W - 1 && y % 2 === 0) ||
    (x % 2 === 1 && x <= W - 3 && y >= 1 && y <= H - 1);
  const phi = [];
  for (let t = 0; t < S; t++) for (let r = 0; r < R; r++) phi[g.id(r, t)] = g.d[g.id(r, t)] + (late(Math.min(t, S - t), r) ? K : 0);
  const w = (u, v) => Math.abs(phi[u] - phi[v]);
  const dijkstra = (src) => {
    const dist = g.adj.map(() => Infinity), done = []; dist[src] = 0;
    const buckets = [[src]];
    for (let k = 0; k < buckets.length; k++) for (const v of (buckets[k] || [])) {
      if (done[v]) continue; done[v] = true;
      for (const u of g.adj[v]) if (k + w(u, v) < dist[u]) { dist[u] = k + w(u, v); (buckets[dist[u]] = buckets[dist[u]] || []).push(u); }
    }
    return dist;
  };
  const da = dijkstra(g.A), db = dijkstra(g.B);
  let sum = 0, valid = true, edges = 0;
  g.adj.forEach((a, u) => a.forEach(v => {
    if (v < u) return;
    edges++; sum += w(u, v);
    if (w(u, v) < 1) valid = false;
    // shortest route through the segment (the path is strictly monotone in phi, so it is simple)
    if (Math.min(da[u] + w(u, v) + db[v], da[v] + w(u, v) + db[u]) !== L) valid = false;
  }));
  report(12, `${sum} (区間 ${edges}, 構成 ${valid ? '有効' : '無効'}, 小さい町の全探索 ${small ? '一致' : '不一致'})`, 105336,
    valid && small && sum === 105336 && formula(R, S, K) === 105336);
}

console.log(allOk ? 'ALL OK' : 'SOME FAILED');
process.exit(allOk ? 0 : 1);
