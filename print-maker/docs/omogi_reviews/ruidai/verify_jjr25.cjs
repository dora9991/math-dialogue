// Independent brute-force / numeric check of every answer in x_omogi_jjr25.js
'use strict';
let bad = 0;
function report(k, got, want, ok) {
  if (ok === undefined) ok = Math.abs(got - want) < 1e-7;
  if (!ok) bad++;
  console.log('問' + k + ': ' + got + ' / ' + want + (ok ? ' OK' : ' NG'));
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// Newton iteration for f: R^n -> R^n with numeric Jacobian
function newton(f, x0) {
  let x = x0.slice();
  const n = x.length;
  for (let it = 0; it < 80; it++) {
    const y = f(x);
    if (y.some(v => !Number.isFinite(v))) return null;
    if (Math.max(...y.map(Math.abs)) < 1e-12) return x;
    const J = y.map(() => new Array(n).fill(0));
    for (let j = 0; j < n; j++) {
      const h = 1e-7, xp = x.slice(), xm = x.slice();
      xp[j] += h; xm[j] -= h;
      const a = f(xp), b = f(xm);
      for (let i = 0; i < n; i++) J[i][j] = (a[i] - b[i]) / (2 * h);
    }
    const M = J.map((r, i) => r.concat(-y[i]));
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-14) return null;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) {
        if (r === c) continue;
        const q = M[r][c] / M[c][c];
        for (let k = c; k <= n; k++) M[r][k] -= q * M[c][k];
      }
    }
    x = x.map((v, i) => v + M[i][n] / M[i][i]);
  }
  return Math.max(...f(x).map(Math.abs)) < 1e-9 ? x : null;
}
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
const meet = (p, q, r, s) => { // line pq with line rs
  const d = sub(q, p), e = sub(s, r), t = cross(sub(r, p), e) / cross(d, e);
  return [p[0] + t * d[0], p[1] + t * d[1]];
};
function circle(a, b, c) {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  const s = p => p[0] * p[0] + p[1] * p[1];
  const O = [(s(a) * (b[1] - c[1]) + s(b) * (c[1] - a[1]) + s(c) * (a[1] - b[1])) / d,
    (s(a) * (c[0] - b[0]) + s(b) * (a[0] - c[0]) + s(c) * (b[0] - a[0])) / d];
  return { O, r: dist(O, a) };
}
// second intersection of the circle with line through p (on circle) and q
function second(c, p, q) {
  const d = sub(q, p), t = -2 * dot(sub(p, c.O), d) / dot(d, d);
  return [p[0] + t * d[0], p[1] + t * d[1]];
}

// 1: all sets of 9 distinct positive integers with total <= 50
{
  const can = set => {
    if (!set.length) return true;
    const x = set[set.length - 1]; // largest must be a "sum" card
    const rest = set.slice(0, -1);
    for (let i = 0; i < rest.length; i++) for (let j = i + 1; j < rest.length; j++) {
      if (rest[i] + rest[j] === x && can(rest.filter((_, k) => k !== i && k !== j))) return true;
    }
    return false;
  };
  let best = Infinity;
  (function rec(set, from, sum) {
    if (set.length === 9) { if (sum < best && can(set)) best = sum; return; }
    for (let v = from; sum + v <= 50; v++) rec(set.concat(v), v + 1, sum + v);
  })([], 1, 0);
  report(1, best, 46);
}
// 2
{
  const A = [-3, 0], B = [0, 6], D = [0, -4], E = [0, 0];
  const C = second(circle(A, B, D), A, E);
  const M = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2], F = meet(M, E, A, D);
  report(2, dist(M, F), 37 / 5);
}
// 3
{
  let n = 719;
  while (!/^[0369]+$/.test(String(n))) n += 719;
  report(3, n, 36669);
}
// 4: unknown half base w and height h
{
  const f = ([w, h]) => {
    const A = [0, h], B = [-w, 0], C = [w, 0], D = [(A[0] + B[0]) / 2, h / 2], E = [-w / 2, 0];
    const d = sub(C, A), t = dot(sub(E, A), d) / dot(d, d), F = [A[0] + t * d[0], A[1] + t * d[1]];
    return [dist(D, E) - 4, dist(D, F) - Math.sqrt(19)];
  };
  const sols = [];
  for (let w = 0.3; w < 20; w += 0.7) for (let h = 1; h < 20; h += 1.3) {
    const s = newton(f, [w, h]);
    if (s && s[0] > 0 && s[1] > 0 && !sols.some(u => Math.abs(u - 2 * s[0]) < 1e-6)) sols.push(2 * s[0]);
  }
  report(4, sols.length === 1 ? sols[0] : NaN, 16 * Math.sqrt(15) / 15);
}
// 5: all +-1 step sequences around the circle
{
  let count = 0;
  for (let m = 0; m < 1 << 10; m++) {
    const a = [0];
    for (let i = 0; i < 10; i++) a.push(a[i] + ((m >> i) & 1 ? 1 : -1));
    if (a[10] !== 0) continue;
    let s = 0;
    for (let i = 0; i < 5; i++) s += Math.abs(a[i + 5] - a[i]);
    if (s === 5) count++;
  }
  report(5, count, 102);
}
// 6
{
  let e = 0;
  for (let n = 2; n <= 1000; n++) {
    let v = BigInt(n) * BigInt(n) + BigInt(n) + 1n;
    while (v % 7n === 0n) { v /= 7n; e++; }
  }
  report(6, e, 332);
}
// 7: greedy simulation in half grams (lower bound of removal) and the bound sum(others)/(12-k)
{
  const r = [];
  for (let k = 1; k <= 20; k++) r.push(2 * k * k);
  let steps = 0;
  for (;;) {
    r.sort((a, b) => b - a);
    if (r[11] === 0) break;
    for (let i = 0; i < 12; i++) r[i]--;
    steps++;
  }
  const left = r.reduce((a, b) => a + b, 0) / 2;
  const sq = [];
  for (let k = 20; k >= 1; k--) sq.push(k * k);
  let T = Infinity;
  for (let k = 0; k < 12; k++) T = Math.min(T, sq.slice(k).reduce((a, b) => a + b, 0) / (12 - k));
  const lower = sq.reduce((a, b) => a + b, 0) - 12 * T;
  report(7, left, 920, left === 920 && lower === 920 && steps === 325);
}
// 8: unknown RD = x, RC = y on two rays with angle th from R
{
  const vals = [];
  for (const th of [0.15, 0.35, 0.6]) {
    const pts = ([x, y]) => {
      const u = [1, 0], v = [Math.cos(th), Math.sin(th)];
      const at = (w, t) => [w[0] * t, w[1] * t];
      return { A: at(u, x + 7), D: at(u, x), B: at(v, y + 14), C: at(v, y), R: [0, 0] };
    };
    const MN = P => {
      const Q = meet(P.A, P.C, P.B, P.D);
      const unit = p => { const d = sub(p, Q), l = Math.hypot(...d); return [d[0] / l, d[1] / l]; };
      const ua = unit(P.A), ud = unit(P.D), Z = [Q[0] + ua[0] + ud[0], Q[1] + ua[1] + ud[1]];
      return { M: meet(Q, Z, P.A, P.D), N: meet(Q, Z, P.B, P.C) };
    };
    const f = z => {
      const P = pts(z), c = circle(P.A, P.B, P.C), { M } = MN(P);
      return [(dist(c.O, P.D) - c.r), dist(P.A, M) - 4];
    };
    for (let x = 4; x <= 60; x += 7) for (let y = 4; y <= 60; y += 7) {
      const s = newton(f, [x, y]);
      if (s && s[0] > 0 && s[1] > 0) {
        const P = pts(s), { N } = MN(P);
        const onBC = Math.abs(dist(P.B, N) + dist(N, P.C) - 14) < 1e-6;
        const rn = dist(P.R, N);
        if (onBC && !vals.some(w => Math.abs(w - rn) < 1e-5)) vals.push(rn);
      }
    }
  }
  report(8, vals.length === 1 ? vals[0] : vals.join(','), 36, vals.length === 1 && Math.abs(vals[0] - 36) < 1e-6);
}
// 9: truncated icosahedron from the icosahedron, then GF(2) elimination
{
  const g = (1 + Math.sqrt(5)) / 2, V = [];
  for (const a of [-1, 1]) for (const b of [-g, g]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
  const near = (i, j) => Math.abs(Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) - 2) < 1e-9;
  const tri = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) {
    if (near(i, j) && near(j, k) && near(i, k)) tri.push([i, j, k]);
  }
  const edges = new Map();
  const edge = (p, q) => { // vertex p = "i>j": the cut point on edge ij next to i
    const key = [p, q].sort().join('|');
    if (!edges.has(key)) edges.set(key, edges.size);
    return edges.get(key);
  };
  const faces = [];
  for (const t of tri) {
    const [a, b, c] = t;
    const cyc = [a + '>' + b, b + '>' + a, b + '>' + c, c + '>' + b, c + '>' + a, a + '>' + c];
    faces.push({ want: 0, e: cyc.map((p, i) => edge(p, cyc[(i + 1) % 6])) });
  }
  for (let i = 0; i < 12; i++) {
    const nb = [...Array(12).keys()].filter(j => near(i, j));
    const es = [];
    for (const j of nb) for (const k of nb) if (j < k && near(j, k)) es.push(edge(i + '>' + j, i + '>' + k));
    faces.push({ want: 1, e: es });
  }
  const rows = faces.map(f => f.e.reduce((m, e) => m ^ (1n << BigInt(e)), 0n) | (BigInt(f.want) << 100n));
  let rank = 0;
  for (let c = 0; c < edges.size; c++) {
    const bit = 1n << BigInt(c), p = rows.findIndex((r, i) => i >= rank && (r & bit));
    if (p < 0) continue;
    [rows[rank], rows[p]] = [rows[p], rows[rank]];
    for (let i = 0; i < rows.length; i++) if (i !== rank && (rows[i] & bit)) rows[i] ^= rows[rank];
    rank++;
  }
  const solvable = rows.slice(rank).every(r => r === 0n);
  const shape = edges.size === 90 && faces.filter(f => f.e.length === 5).length === 12 && faces.filter(f => f.e.length === 6).length === 20;
  report(9, '2^' + (edges.size - rank), '2^59', shape && solvable && edges.size - rank === 59);
}
// 10: for several AB = l find CD = c with CF : FD = 4 : 1
{
  const found = [];
  let ok = true;
  for (const l of [5.8, 6.5, 7.2, 8.2]) {
    const calc = c => {
      // A: |AB| = l, D = A + (4,0), |DC| = c, C = (9,0)  =>  |A - (5,0)| = c
      const x = (l * l - c * c + 25) / 10, y = Math.sqrt(l * l - x * x);
      const A = [x, y], D = [x + 4, y], B = [0, 0], C = [9, 0];
      const E = second({ O: C, r: 9 }, B, A);
      const F = second(circle(A, D, E), D, C);
      return { E, F, A, B, C, D, g: dist(C, F) - 4 * dist(F, D) };
    };
    const roots = [];
    const lo = Math.abs(l - 5) + 1e-3, hi = l + 5 - 1e-3;
    let prev = null, pc = lo;
    for (let c = lo; c <= hi; c += (hi - lo) / 4000) {
      const s = calc(c), t = s.E[1] / s.A[1], u = dist(s.C, s.F) / c;
      const valid = t > 1e-6 && t < 1 - 1e-6 && u > 0 && u < 1;
      if (valid && prev !== null && prev * s.g < 0) {
        let a = pc, b = c;
        for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (calc(a).g * calc(m).g <= 0) b = m; else a = m; }
        roots.push(a);
      }
      prev = valid ? s.g : null; pc = c;
    }
    if (roots.length !== 1) ok = false; else found.push(roots[0]);
  }
  report(10, found.join(','), 7.5, ok && found.every(v => Math.abs(v - 7.5) < 1e-7));
}
// 11
{
  const fullF = m => { const r = Math.floor(Math.sqrt(m)); for (let d = 2; d <= m; d++) if (m % d === 0 && r % d !== 0) return d; return 0; };
  const consecutive = a => { const s = a.slice().sort((x, y) => x - y); return s[1] === s[0] + 1 && s[2] === s[1] + 1 && s[3] === s[2] + 1; };
  const small = 200000;
  const f = [0, 0];
  for (let m = 2; m <= small + 3; m++) f.push(fullF(m));
  let exact = 0;
  for (let n = 2; n <= small; n++) if (consecutive([f[n], f[n + 1], f[n + 2], f[n + 3]])) exact++;
  // full range: only the values 2..5 can occur (checked against the exact count below)
  const N = 1e9;
  let r = 1, next = 4, a = 0, b = 0, c = 0, count = 0, countSmall = 0;
  for (let m = 2; m <= N + 3; m++) {
    if (m === next) { r++; next = (r + 1) * (r + 1); }
    let d = 0;
    if (m % 2 === 0 && r % 2 !== 0) d = 2;
    else if (m % 3 === 0 && r % 3 !== 0) d = 3;
    else if (m % 4 === 0 && r % 4 !== 0) d = 4;
    else if (m % 5 === 0 && r % 5 !== 0) d = 5;
    if (a && b && c && d && ((1 << a) | (1 << b) | (1 << c) | (1 << d)) === 60) {
      count++;
      if (m - 3 <= small) countSmall++;
    }
    a = b; b = c; c = d;
  }
  report(11, count, 1582, count === 1582 && exact === countSmall);
}
// 12
{
  const rot = (s, k, N) => ((s << k) | (s >>> (N - k))) & ((1 << N) - 1);
  // minimal number of moves by matching (people keep their cyclic order)
  const T = (occ, k, N) => {
    const m = occ.length, set = new Set(occ.map(p => (p + k) % N));
    const tgt = [...set].sort((x, y) => x - y);
    let best = Infinity;
    for (let sh = 0; sh < m; sh++) {
      // person i -> target i+sh, moving d_i clockwise; extra laps must keep the order
      const d = occ.map((p, i) => (tgt[(i + sh) % m] - p + N) % N);
      let tot = 0, ok = true;
      const pos = occ.map((p, i) => p + d[i]);
      // lift so that final positions are strictly increasing within one turn
      for (let i = 1; i < m; i++) while (pos[i] <= pos[i - 1]) pos[i] += N;
      while (pos[m - 1] >= pos[0] + N) { ok = false; break; }
      if (!ok) continue;
      let low = Infinity;
      for (let i = 0; i < m; i++) low = Math.min(low, pos[i] - occ[i]);
      const lift = -Math.floor(low / N) * N;
      for (let i = 0; i < m; i++) tot += pos[i] - occ[i] + lift;
      best = Math.min(best, tot);
    }
    return best;
  };
  const list = (s, N) => [...Array(N).keys()].filter(i => (s >> i) & 1);
  // (a) the matching formula agrees with BFS over real moves (N <= 9)
  let agree = true;
  for (let N = 3; N <= 9; N++) for (let s = 1; s < (1 << N) - 1; s++) {
    const d = new Map([[s, 0]]), q = [s];
    for (let h = 0; h < q.length; h++) {
      const u = q[h];
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        if ((u >> i) & 1 && !((u >> j) & 1)) {
          const v = u ^ (1 << i) ^ (1 << j);
          if (!d.has(v)) { d.set(v, d.get(u) + 1); q.push(v); }
        }
      }
    }
    for (let k = 1; k < N; k++) if (d.get(rot(s, k, N)) !== T(list(s, N), k, N)) agree = false;
  }
  // (b) all subsets for N <= 16 against sum m/gcd(m,N)
  let formula = true;
  for (let N = 3; N <= 16; N++) {
    let count = 0;
    for (let s = 1; s < (1 << N) - 1; s += 2) {
      const occ = list(s, N);
      let ok = true;
      for (let k = 1; k < N && ok; k++) if (T(occ, k, N) > N - 1) ok = false;
      if (ok) count++;
    }
    let want = 0;
    for (let m = 1; m < N; m++) want += m / gcd(m, N);
    if (count !== want) formula = false;
  }
  // (c) N = 100: enumerate every evenly spread word and test T(k) <= 99 directly
  const N = 100;
  let total = 0;
  for (let m = 1; m < N; m++) {
    const pre = [0], w = [];
    (function rec(i) {
      if (i === N) {
        if (w[0] !== 1) return;
        const occ = w.map((v, j) => (v ? j : -1)).filter(j => j >= 0);
        for (let k = 1; k < N; k++) if (T(occ, k, N) > N - 1) return;
        total++;
        return;
      }
      for (const v of [0, 1]) {
        const p = pre[i] + v;
        let ok = p <= m && m - p <= N - i - 1;
        for (let L = 1; ok && L <= i + 1; L++) {
          const c = p - pre[i + 1 - L], lo = Math.floor(m * L / N), hi = Math.ceil(m * L / N);
          if (c < lo || c > hi) ok = false;
        }
        if (!ok) continue;
        w.push(v); pre.push(p); rec(i + 1); w.pop(); pre.pop();
      }
    })(0);
  }
  report(12, total, 2865, agree && formula && total === 2865);
}
console.log(bad ? 'FAILED ' + bad : 'ALL OK');
