// Independent brute-force / numeric check of every answer in x_omogi_jjr24.js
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
const add = (p, q, t) => [p[0] + t * q[0], p[1] + t * q[1]];
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
const meet = (p, q, r, s) => { // line pq with line rs
  const d = sub(q, p), e = sub(s, r), t = cross(sub(r, p), e) / cross(d, e);
  return add(p, d, t);
};
const area = (a, b, c) => Math.abs(cross(sub(b, a), sub(c, a))) / 2;
const angle = (a, o, b) => Math.acos(dot(sub(a, o), sub(b, o)) / dist(a, o) / dist(b, o));
const uniq = (list, v) => { if (!list.some(w => Math.abs(w - v) < 1e-5)) list.push(v); };

// 1: unknown height h and BF = t
{
  const vals = [];
  for (const ax of [1, 4, 8]) {
    const fig = ([h, t]) => {
      const A = [ax, h], B = [0, 0], C = [9, 0], D = add(A, sub(B, A), 2 / 3), E = add(A, sub(C, A), 2 / 3);
      const F = [t, 0], G = [t + 6, 0];
      return { A, D, E, F, G, P: meet(A, F, D, E), Q: meet(A, G, D, E) };
    };
    const s = newton(z => { const g = fig(z); return [area(g.D, g.F, g.P) - 3, area(g.E, g.G, g.Q) - 5]; }, [10, 1.5]);
    if (s && s[1] > 0 && s[1] < 3) { const g = fig(s); uniq(vals, area(g.A, g.P, g.Q)); }
  }
  report(1, vals.join(','), 32, vals.length === 1 && Math.abs(vals[0] - 32) < 1e-7);
}
// 2
{
  let best = 0;
  (function rec(p, rest) {
    if (!rest.length) {
      let P = 1;
      for (let i = 0; i < 5; i++) P *= p[i] + p[(i + 1) % 5];
      const s = Math.round(Math.sqrt(P));
      if (s * s === P && P > best) best = P;
      return;
    }
    rest.forEach(v => rec(p.concat(v), rest.filter(w => w !== v)));
  })([], [1, 2, 3, 4, 5]);
  report(2, best, 7056);
}
// 3: DP over the actual 4 counts; also explicit enumeration for short rows
{
  const step = (c, k) => {
    const t = k % 3 === 0 ? Math.min(...c) : Math.max(...c);
    return [0, 1, 2, 3].filter(i => c[i] === t);
  };
  const dp = N => {
    let m = new Map([['0,0,0,0', 1n]]);
    for (let k = 0; k < N; k++) {
      const nm = new Map();
      for (const [key, w] of m) {
        const c = key.split(',').map(Number);
        for (const i of (k === 0 ? [0, 1, 2, 3] : step(c, k))) {
          const d = c.slice(); d[i]++;
          const k2 = d.join(',');
          nm.set(k2, (nm.get(k2) || 0n) + w);
        }
      }
      m = nm;
    }
    let s = 0n;
    for (const v of m.values()) s += v;
    return s;
  };
  let small = true;
  for (let N = 1; N <= 13; N++) {
    let count = 0;
    (function rec(c, k) {
      if (k === N) { count++; return; }
      for (const i of (k === 0 ? [0, 1, 2, 3] : step(c, k))) { c[i]++; rec(c, k + 1); c[i]--; }
    })([0, 0, 0, 0], 0);
    if (BigInt(count) !== dp(N)) small = false;
  }
  const v = dp(150);
  report(3, String(v), '2^18*3^17', small && v === 2n ** 18n * 3n ** 17n);
}
// 4
{
  const ds = n => { let s = 0; while (n) { s += n % 10; n = Math.floor(n / 10); } return s; };
  let count = 0, run = 0;
  for (let n = 100000; n <= 999999 + 11; n++) {
    run = ds(n) % 7 ? run + 1 : 0;
    if (run >= 12) count++; // the window starting at n-11
  }
  report(4, count, 114);
}
// 5: DFS column by column
{
  const left = [2, 2, 2, 2, 2, 2, 2];
  let count = 0;
  (function rec(col, prev, sq) {
    if (col === 7) { count++; return; }
    for (let a = 0; a < 7; a++) {
      if (!left[a]) continue;
      left[a]--;
      for (let b = 0; b < 7; b++) {
        if (!left[b]) continue;
        const s = a + b - 6;
        if (col >= 2 && prev + s !== sq) continue;
        left[b]--;
        rec(col + 1, s, col === 1 ? prev + s : sq);
        left[b]++;
      }
      left[a]++;
    }
  })(0, 0, 0);
  report(5, count, 42624);
}
// 6: unknown AC = b and AP = p, for several BC
{
  const vals = [];
  let found = 0;
  for (const a of [10, 14, 20, 25]) {
    const fig = ([b, p]) => {
      const c = 10, B = [0, 0], C = [a, 0];
      const x = (a * a + c * c - b * b) / (2 * a), A = [x, Math.sqrt(c * c - x * x)];
      const M = [a / 2, 0], N = [a / 4, 0], P = add(A, sub(B, A), p / c), Q = add(A, sub(C, A), 4 / b);
      return { A, B, C, M, N, P, Q };
    };
    const f = z => {
      const g = fig(z);
      const u = sub(g.P, g.N), v = sub(g.Q, g.M);
      return [cross(u, v) / Math.hypot(...u) / Math.hypot(...v), angle(g.B, g.P, g.N) - angle(g.M, g.Q, g.C)];
    };
    let here = false;
    for (let b = 4.5; b < a + 10; b += 1.5) for (const p of [1, 3, 5, 7, 9]) {
      if (b <= Math.abs(a - 10) || b >= a + 10) continue;
      const s = newton(f, [b, p]);
      if (s && s[0] > 4 && s[1] > 0 && s[1] < 10) { uniq(vals, s[0]); here = true; }
    }
    if (here) found++;
  }
  report(6, vals.join(','), 18, found === 4 && vals.length === 1 && Math.abs(vals[0] - 18) < 1e-6);
}
// 7: direct search on the whole 33-point board
{
  const P = [];
  for (let x = -4; x <= 4; x++) for (let y = -2; y <= 2; y++) if (Math.abs(x) + Math.abs(y) <= 4) P.push([x, y]);
  const lo = [], hi = [];
  for (const [a, b] of P) {
    let l = 0, h = 0;
    P.forEach(([c, d], j) => {
      if (Math.abs(a - c) === Math.abs(b - d)) { if (j < 30) l |= 1 << j; else h |= 1 << (j - 30); }
    });
    lo.push(l); hi.push(h);
  }
  const n = P.length, FL = (1 << 30) - 1, FH = (1 << (n - 30)) - 1;
  let min = 0, count = 0;
  for (let k = 1; k <= 8 && !count; k++) {
    (function rec(i, rest, l, h) {
      if (rest === 0) { if (l === FL && h === FH) count++; return; }
      for (let j = i; j <= n - rest; j++) rec(j + 1, rest - 1, l | lo[j], h | hi[j]);
    })(0, k, 0, 0);
    min = k;
  }
  report(7, count, 576, n === 33 && min === 7 && count === 576);
}
// 8: P fixed (BP = 9); solve for CQ = q and AR = r
{
  const B = [0, 0], C = [14, 0], A = [5, 12], P = [9, 0];
  const incenter = (x, y, z) => {
    const a = dist(y, z), b = dist(z, x), c = dist(x, y), s = a + b + c;
    return [(a * x[0] + b * y[0] + c * z[0]) / s, (a * x[1] + b * y[1] + c * z[1]) / s];
  };
  const circ = (a, b, c) => {
    const d = 2 * cross(sub(b, a), sub(c, a)), u = sub(b, a), v = sub(c, a);
    const O = [a[0] + (v[1] * dot(u, u) - u[1] * dot(v, v)) / d, a[1] + (u[0] * dot(v, v) - v[0] * dot(u, u)) / d];
    return { O, r: dist(O, a) };
  };
  const pts = ([q, r]) => ({ Q: add(C, sub(A, C), q / 15), R: add(A, sub(B, A), r / 13) });
  const off = z => {
    const { Q, R } = pts(z), k = circ(P, Q, R);
    return [incenter(A, R, Q), incenter(B, P, R), incenter(C, Q, P)].map(I => dist(I, k.O) - k.r);
  };
  const vals = [];
  let third = true;
  for (let q = 1; q < 15; q += 1.3) for (let r = 1; r < 13; r += 1.3) {
    const s = newton(z => off(z).slice(0, 2), [q, r]);
    if (s && s[0] > 1e-3 && s[0] < 15 - 1e-3 && s[1] > 1e-3 && s[1] < 13 - 1e-3 && Math.abs(off(s)[2]) < 1e-7) {
      const { Q, R } = pts(s);
      uniq(vals, area(P, Q, R));
    } else if (s && s[0] > 0.5 && s[0] < 14.5 && s[1] > 0.5 && s[1] < 12.5) third = false;
  }
  report(8, vals.join(','), 420 / 13, third && vals.length === 1 && Math.abs(vals[0] - 420 / 13) < 1e-6);
}
// 9: build the line one person at a time, counting pairs out of order
{
  const count = n => {
    let res = 0;
    const seq = [], deg = [], used = [];
    (function rec(i, maxv) {
      if (i === n) { if (deg.every(d => d === 0 || d === 2)) res++; return; }
      // a height more than 2 away from its place cannot have at most 2 inversions
      for (let v = Math.max(1, i - 1); v <= Math.min(n, i + 3); v++) {
        if (used[v]) continue;
        const hit = [];
        for (let j = 0; j < i; j++) if (seq[j] > v) hit.push(j);
        if (hit.length > 2 || hit.some(j => deg[j] >= 2)) continue;
        hit.forEach(j => deg[j]++);
        seq.push(v); deg.push(hit.length); used[v] = true;
        rec(i + 1, Math.max(maxv, v));
        used[v] = false; seq.pop(); deg.pop();
        hit.forEach(j => deg[j]--);
      }
    })(0, 0);
    return res;
  };
  // unpruned check over all permutations for small n
  const all = n => {
    let res = 0;
    (function rec(p, rest) {
      if (!rest.length) {
        if (p.every((x, i) => { const d = p.filter((y, j) => (i - j) * (x - y) < 0).length; return d === 0 || d === 2; })) res++;
        return;
      }
      rest.forEach(v => rec(p.concat(v), rest.filter(w => w !== v)));
    })([], Array.from({ length: n }, (_, i) => i + 1));
    return res;
  };
  let same = true;
  for (let n = 1; n <= 8; n++) if (all(n) !== count(n)) same = false;
  const v = count(15);
  report(9, v, 714, same && v === 714);
}
// 10
{
  const G = (a, b) => (b ? G(b, a % b) : a);
  const op = ([x, y]) => { const g = G(x, y), l = x / g * y; return [l + 3n * g, l - g]; };
  const BITS = 420n, MOD = 1n << BITS;
  // exponent of 2 gained by the gcd in 99 operations, simulated with a, b modulo 2^420
  const gained = (a, b) => {
    let x = BigInt(a), y = BigInt(b), e = 0;
    for (let i = 0; i < 99; i++) {
      const p = (x * y) % MOD;
      const t = (p - 1n + MOD) % 4n, d = t === 0n ? 4n : t === 2n ? 2n : 1n;
      e += d === 4n ? 2 : d === 2n ? 1 : 0;
      x = ((p + 3n) % MOD) / d; y = ((p - 1n + MOD) % MOD) / d;
    }
    return e;
  };
  // the model reproduces the true gcd (exact numbers, first 9 operations) for small pairs
  let model = true;
  for (let x = 1; x <= 14; x++) for (let y = x + 1; y <= 14; y++) {
    let p = [BigInt(x), BigInt(y)];
    const g = G(x, y), r = (x / g) * (y / g) % 4;
    for (let i = 0; i < 9; i++) p = op(p);
    const want = BigInt(g) << BigInt(r === 3 ? 9 : r === 1 ? 10 : 8);
    if (G(p[0], p[1]) !== want) model = false;
  }
  const byClass = [new Set(), new Set(), new Set(), new Set()];
  let tried = 0;
  for (let a = 1; a <= 60; a++) for (let b = 1; b <= 60; b++) {
    if (a === b || G(a, b) !== 1) continue;
    byClass[(a * b) % 4].add(gained(a, b));
    tried++;
  }
  const single = byClass.every(s => s.size === 1) && tried > 1000;
  const exps = byClass.map(s => [...s][0]);
  const low = Math.min(...exps);
  const seen = new Uint8Array(10000);
  for (let x = 1; x <= 2000; x++) for (let y = x + 1; y <= 2000; y++) {
    const g = G(x, y), r = ((x / g) * (y / g)) % 4;
    seen[g << (exps[r] - low)] = 1;
  }
  const v = seen.reduce((s, u) => s + u, 0);
  report(10, v, 1233, model && single && v === 1233);
}
// 11: all 12-tuples with partial sums spread at most 4, wrap-around checked directly
{
  const a = [];
  let count = 0;
  (function rec(i, s, lo, hi) {
    if (i === 12) {
      if (s !== 0) return;
      for (let st = 0; st < 12; st++) {
        let t = 0;
        for (let l = 0; l < 12; l++) { t += a[(st + l) % 12]; if (t < -4 || t > 4) return; }
      }
      count++;
      return;
    }
    for (let v = -4; v <= 4; v++) {
      if (v === 0) continue;
      const u = s + v, l = Math.min(lo, u), h = Math.max(hi, u);
      if (h - l > 4) continue;
      a.push(v); rec(i + 1, u, l, h); a.pop();
    }
  })(0, 0, 0, 0);
  report(11, count, 16245776);
}
// 12: points on a circle of radius R: D at the bottom, A and C symmetric about it (angle ABD = CBD), B elsewhere
{
  const fig = ([R, al, be]) => {
    const at = t => [R * Math.cos(t), R * Math.sin(t)];
    const D = at(-Math.PI / 2), A = at(-Math.PI / 2 - al), C = at(-Math.PI / 2 + al), B = at(be);
    const E = meet(B, add(B, sub(D, A), 1), A, C);
    return { A, B, C, D, E };
  };
  const f = z => {
    const g = fig(z);
    const t = dot(sub(g.E, g.A), sub(g.C, g.A)) / dot(sub(g.C, g.A), sub(g.C, g.A));
    return [dist(g.A, g.B) - 3, dist(g.B, g.E) - 5, t - 1 / 7];
  };
  const vals = [];
  let bisect = true;
  for (let R = 6; R <= 24; R += 3) for (let al = 0.3; al < 3; al += 0.3) for (let be = -0.5; be < 3.7; be += 0.35) {
    const s = newton(f, [R, al, be]);
    if (!s || s[0] <= 0 || s[1] <= 0 || s[1] >= Math.PI) continue;
    const g = fig(s);
    const side = p => cross(sub(g.C, g.A), sub(p, g.A));
    if (side(g.B) * side(g.D) >= 0) continue; // ABCD convex: B and D on opposite sides of AC
    if (Math.abs(angle(g.A, g.B, g.D) - angle(g.C, g.B, g.D)) > 1e-7) bisect = false;
    uniq(vals, dist(g.D, g.E));
  }
  report(12, vals.join(','), 3 * Math.sqrt(17), bisect && vals.length === 1 && Math.abs(vals[0] - 3 * Math.sqrt(17)) < 1e-6);
}
console.log(bad ? 'FAILED ' + bad : 'ALL OK');
