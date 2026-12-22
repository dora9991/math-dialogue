// JMO 第36回 予選の類題（omogi jr36）の独立検算。
'use strict';
let allOk = true;
function report(k, got, want, ok = String(got) === String(want)) {
  if (!ok) allOk = false;
  console.log(`問${k}: ${got} / ${want} ${ok ? 'OK' : 'NG'}`);
}
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const factor = (n) => {
  const f = {};
  for (let d = 2; d * d <= n; d++) while (n % d === 0) { f[d] = (f[d] || 0) + 1; n /= d; }
  if (n > 1) f[n] = (f[n] || 0) + 1;
  return f;
};
const choose = (n, r) => { let v = 1n; for (let i = 1; i <= r; i++) v = v * BigInt(n - r + i) / BigInt(i); return v; };

// 連立方程式を多点出発の Newton 法で解く
function solveAll(F, box, trials = 4000) {
  let seed = 12345;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const out = [];
  for (let t = 0; t < trials; t++) {
    let x = box.map(([lo, hi]) => lo + (hi - lo) * rnd());
    let ok = false;
    for (let it = 0; it < 60; it++) {
      const f = F(x);
      if (!f || f.some((v) => !isFinite(v))) break;
      if (Math.max(...f.map(Math.abs)) < 1e-9) { ok = true; break; }
      const n = x.length;
      const J = f.map((v) => [...Array(n).fill(0), -v]);
      let bad = false;
      for (let j = 0; j < n; j++) {
        const y = x.slice(); y[j] += 1e-7;
        const g = F(y);
        if (!g) { bad = true; break; }
        for (let i = 0; i < n; i++) J[i][j] = (g[i] - f[i]) / 1e-7;
      }
      if (bad) break;
      for (let c = 0; c < n; c++) {
        let p = c;
        for (let r = c + 1; r < n; r++) if (Math.abs(J[r][c]) > Math.abs(J[p][c])) p = r;
        [J[c], J[p]] = [J[p], J[c]];
        if (Math.abs(J[c][c]) < 1e-12) { bad = true; break; }
        for (let r = 0; r < n; r++) if (r !== c) {
          const m = J[r][c] / J[c][c];
          for (let k = c; k <= n; k++) J[r][k] -= m * J[c][k];
        }
      }
      if (bad) break;
      x = x.map((v, i) => v + J[i][n] / J[i][i]);
    }
    if (ok) out.push(x);
  }
  return out;
}

// 問1
{
  let sum = 0; const sols = [];
  for (let a = 1; a ** 13 < 4226; a++) for (let c = 1; c ** 4 < 4226; c++) {
    const r = 4226 - a ** 13 - c ** 4;
    const b = Math.round(Math.sqrt(Math.max(r, 0)));
    if (b >= 1 && b * b === r) { sols.push([a, b, c].join(',')); sum += a + b + c; }
  }
  report(1, `${sum} [${sols.join(' ')}]`, 134, sum === 134);
}

// 問2（整数演算で床関数を確定させる）
{
  const floorRoot = (n, k, N, approx) => {
    const target = BigInt(N) * BigInt(n) ** BigInt(k);
    let r = BigInt(Math.floor(approx * n));
    while (r ** BigInt(k) > target) r--;
    while ((r + 1n) ** BigInt(k) <= target) r++;
    return r;
  };
  let count = 0;
  for (let n = 1; n <= 100000; n++) {
    const u = floorRoot(n, 2, 145, Math.sqrt(145));
    const v = floorRoot(n, 3, 1729, Math.cbrt(1729));
    if (u % BigInt(n) !== 0n && v % BigInt(n) === 0n) count++;
  }
  report(2, count, 408);
}

// 問3：BE を x 軸に置き（B=(-3,0), P=(0,0), Q=(2,0), E=(3,0)），A と円の中心 (0,k) を解く
{
  const F = ([u, k]) => {
    const d = 9 + k * k - u * u;
    if (d <= 0) return null;
    const v = k + Math.sqrt(d);
    if (v < 1e-3) return null;
    const A = [u, v];
    const second = (X) => { // 直線 AX と円の第 2 交点
      const dir = [X[0] - A[0], X[1] - A[1]];
      const L = dir[0] ** 2 + dir[1] ** 2;
      const t = -2 * (A[0] * dir[0] + (A[1] - k) * dir[1]) / L;
      return [A[0] + t * dir[0], A[1] + t * dir[1]];
    };
    const C = second([0, 0]), D = second([2, 0]);
    const tri = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2;
    return [C[1] - D[1], tri([-3, 0], C, [0, 0]) / tri(A, [0, 0], [2, 0]) - 0.75];
  };
  const sols = solveAll(F, [[-6, 8], [-5, 5]]);
  const R = sols.map(([, k]) => Math.sqrt(9 + k * k));
  const want = 3 * Math.sqrt(5) / 2;
  report(3, `${R[0]}（解 ${sols.length} 本）`, want, R.length > 0 && R.every((r) => near(r, want)));
}

// 問4：各長さ 1..8 が 3 方向のどれに現れるかを全通り
{
  let best = 0;
  for (let code = 0; code < 8 ** 8; code++) {
    let s0 = 0, s1 = 0, s2 = 0, c = code;
    for (let v = 1; v <= 8; v++) {
      const m = c & 7; c >>= 3;
      if (m & 1) s0 += v;
      if (m & 2) s1 += v;
      if (m & 4) s2 += v;
    }
    if (s0 * s1 * s2 <= best) continue;
    const sets = [0, 1, 2].map((d) => [1, 2, 3, 4, 5, 6, 7, 8].filter((v) => (code >> (3 * (v - 1) + d)) & 1));
    const seen = new Set();
    let ok = true;
    outer: for (const x of sets[0]) for (const y of sets[1]) for (const z of sets[2]) {
      const key = [x, y, z].sort((a, b) => a - b).join(',');
      if (seen.has(key)) { ok = false; break outer; }
      seen.add(key);
    }
    if (ok) best = s0 * s1 * s2;
  }
  report(4, best, 5202);
}

// 問5
{
  let count = 0;
  for (let x = 1; x <= 15; x++) for (let y = 1; y <= 15; y++) for (let z = 1; z <= 15; z++) for (let w = 1; w <= 15; w++) {
    if (gcd(gcd(x * y + 4, y * z + 1), gcd(z * w + 4, w * x + 1)) >= 2) count++;
  }
  report(5, count, 1566);
}

// 問6：A=(0,0), B=(c,0), C=(cx,h), D=(dx,h)
{
  const F = ([c, cx, h, dx]) => {
    const E = [cx - 2, h];           // C から D の向きに 2
    const M = [E[0] / 2, E[1] / 2];
    const G = [2 * M[0] - c, 2 * M[1]]; // 直線 BM と y=h の交点
    return [
      Math.hypot(cx - c, h) - 8,
      Math.hypot(M[0] - c, M[1]) - 7,
      Math.hypot(M[0] - cx, M[1] - h) - 9,
      (dx - G[0]) - 5,
    ];
  };
  const sols = solveAll(F, [[1, 30], [-10, 40], [1, 15], [-10, 30]])
    .filter(([c, cx, h, dx]) => c > 0 && h > 0 && cx - dx > 2);
  const areas = sols.map(([c, cx, h, dx]) => (c + cx - dx) / 2 * h);
  const want = 36 * Math.sqrt(5);
  report(6, `${areas[0]}（解 ${sols.length} 本）`, want, areas.length > 0 && areas.every((a) => near(a, want)));
}

// 問7：円周上の転送行列（100 枚）
{
  const n = 100;
  const total = new Array(n + 1).fill(0n);
  for (let c0 = 0; c0 < 2; c0++) for (let c1 = 0; c1 < 2; c1++) {
    let st = new Map([[`${c0},${c1}`, [1n]]]);
    for (let i = 2; i < n; i++) {
      const nx = new Map();
      for (const [key, poly] of st) {
        const [a, b] = key.split(',').map(Number);
        for (let c = 0; c < 2; c++) {
          const inc = a === 0 && c === 1 ? 1 : 0; // 皿 i-1 が空
          const k2 = `${b},${c}`;
          if (!nx.has(k2)) nx.set(k2, []);
          const t = nx.get(k2);
          poly.forEach((v, m) => { t[m + inc] = (t[m + inc] || 0n) + (v || 0n); });
        }
      }
      st = nx;
    }
    for (const [key, poly] of st) {
      const [a, b] = key.split(',').map(Number); // c_98, c_99
      const inc = (a === 0 && c0 === 1 ? 1 : 0) + (b === 0 && c1 === 1 ? 1 : 0);
      poly.forEach((v, m) => { if (v) total[m + inc] += v; });
    }
  }
  const want = 2n * choose(100, 20) + 2n * choose(50, 10);
  const allSum = total.reduce((s, v) => s + v, 0n);
  report(7, total[10], want, total[10] === want && allSum === 2n ** 100n);
}

// 問8：問題文の条件そのままで項を順に作る
{
  let best = 40000, bestSeq = null;
  const seq = [];
  const dfs = (S, sum, f28, f2025) => {
    const n = seq.length, last = seq[n - 1];
    if (f28 && f2025 && n >= 14) {
      if (sum < best) { best = sum; bestSeq = seq.slice(0, 14); }
      return;
    }
    if ((!f28 && last > 28) || (!f2025 && last > 2025)) return;
    let lim = !f28 ? 28 : !f2025 ? 2025 : Infinity;
    if (n < 14) lim = Math.min(lim, Math.floor((best - sum) / (14 - n)));
    for (let k = 1; k * S <= lim; k++) {
      const a = k * S, S2 = a - S;
      if (S2 <= 0 || seq.includes(a)) continue; // S2=0 だと数列が続かない
      if (a < last) throw new Error('単調性がくずれた');
      seq.push(a);
      dfs(S2, n < 14 ? sum + a : sum, f28 || a === 28, f2025 || a === 2025);
      seq.pop();
    }
  };
  for (let a1 = 1; a1 <= 28; a1++) { seq.push(a1); dfs(a1, a1, a1 === 28, false); seq.pop(); }
  report(8, `${best} [${bestSeq && bestSeq.join(' ')}]`, 35752, best === 35752);
}

// 問9：B=(-33,0), C=(33,0), A=(0,44)。D の位置と直線 DE の向きを解く
{
  const A = [0, 44], B = [-33, 0], C = [33, 0];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const dist = (p, q) => Math.hypot(...sub(p, q));
  const build = ([d, beta]) => {
    const D = [d, 0], u = [Math.cos(beta), Math.sin(beta)];
    // D + t u = C + s (A - C)
    const w = sub(A, C), det = -u[0] * w[1] + u[1] * w[0];
    if (Math.abs(det) < 1e-9) return null;
    const r = sub(C, D);
    const t = (-r[0] * w[1] + r[1] * w[0]) / det;
    const s = (u[0] * r[1] - u[1] * r[0]) / det;
    const E = [D[0] + t * u[0], D[1] + t * u[1]];
    if (Math.abs(u[0]) < 1e-9) return null;
    const px = (B[0] + D[0]) / 2;
    const P = [px, (px - d) / u[0] * u[1]];
    const v = sub(A, B), bp = sub(B, P);
    const l = -2 * (bp[0] * v[0] + bp[1] * v[1]) / (v[0] ** 2 + v[1] ** 2);
    const F = [B[0] + l * v[0], B[1] + l * v[1]];
    // 三角形 CDE の外心
    const bx = sub(D, C), cx = sub(E, C);
    const G = 2 * (bx[0] * cx[1] - bx[1] * cx[0]);
    if (Math.abs(G) < 1e-9) return null;
    const b2 = bx[0] ** 2 + bx[1] ** 2, c2 = cx[0] ** 2 + cx[1] ** 2;
    const Q = [C[0] + (cx[1] * b2 - bx[1] * c2) / G, C[1] + (bx[0] * c2 - cx[0] * b2) / G];
    return { D, E, F, P, Q, s, l, t };
  };
  const sols = solveAll((x) => { const g = build(x); return g && [dist(g.E, g.P) - 41, dist(g.F, g.Q) - 50]; },
    [[-32, 32], [0.01, 3.1]], 6000)
    .filter(([d, beta]) => {
      const g = build([d, beta]);
      return d > -33 && d < 33 && g.s > 1e-6 && g.s < 1 - 1e-6 && g.l > 1e-6 && g.l < 1 - 1e-6;
    });
  const areas = sols.map((x) => {
    const g = build(x), a = sub(g.E, g.D), b = sub(g.F, g.D);
    if (!near(dist(g.P, g.F), dist(g.P, g.D), 1e-6)) return NaN;
    return Math.abs(a[0] * b[1] - a[1] * b[0]) / 2;
  });
  report(9, `${areas[0]}（解 ${sols.length} 本）`, 192, areas.length > 0 && areas.every((a) => near(a, 192)));
}

// 問10：小さい多角形は全探索して公式と照合し，200 角形は具体的に構成
{
  const turn = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]));
  const convex = (P) => {
    const N = P.length;
    let s = 0, ang = 0;
    for (let i = 0; i < N; i++) {
      const p = P[i], q = P[(i + 1) % N], r = P[(i + 2) % N];
      const t = turn(p, q, r);
      if (t === 0 || (s && t !== s)) return false;
      s = t;
      const a = [q[0] - p[0], q[1] - p[1]], b = [r[0] - q[0], r[1] - q[1]];
      ang += Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]);
    }
    return near(Math.abs(ang), 2 * Math.PI);
  };
  const exists = (N, n) => {
    const x = [], P = [];
    const rec = (s) => {
      const i = x.length;
      if (i === N) {
        const Q = x.map((v, j) => [v, n - x[(j + N - 1) % N]]);
        return convex(Q);
      }
      for (let v = 0; v <= n; v++) {
        x.push(v);
        let s2 = s, ok = true;
        if (i >= 1) {
          P.push([v, n - x[i - 1]]);
          if (P.length >= 3) {
            const t = turn(P[P.length - 3], P[P.length - 2], P[P.length - 1]);
            if (t === 0 || (s && t !== s)) ok = false; else s2 = t;
          }
        }
        const found = ok && rec(s2);
        x.pop();
        if (i >= 1) P.pop();
        if (found) return true;
      }
      return false;
    };
    return rec(0);
  };
  const M = (L) => Math.floor((L + 1) ** 2 / 4);
  const small = [6, 8, 10].map((N) => { let n = 1; while (!exists(N, n)) n++; return [N, n, M((N - 2) / 2)]; });
  const run = [];
  for (let i = 1; i <= 99; i++) run.push(Math.min(i, 100 - i));
  const d = [0, ...run, 0, ...run.map((v) => -v)];
  const x = []; let cur = 0;
  for (const v of d) { cur += v; x.push(cur); }
  const n = Math.max(...x);
  const P = x.map((v, i) => [v, n - x[(i + 199) % 200]]);
  const built = P.length === 200 && Math.min(...x) === 0 && convex(P)
    && P.every((p, i) => p[0] + P[(i + 1) % 200][1] === n);
  report(10, `${n}（小さい場合 ${small.map((s) => s.join(':')).join(' ')}，構成 ${built}）`, 2500,
    n === 2500 && built && small.every(([, a, b]) => a === b) && M(99) === 2500);
}

// 問11：定義どおりの全探索で式を確かめ，30 個の場合は差の DP
{
  const formula = (n, m) => BigInt((n - 4) * (n - 3) / 2) * BigInt(m) ** 3n * BigInt(m - 1) ** BigInt(n - 5)
    + BigInt(n - 3) * BigInt(m) ** 2n * BigInt(m - 1) ** BigInt(n - 4);
  const brute = (n, m) => {
    let count = 0;
    const a = new Array(n);
    const rec = (k) => {
      if (k === n) {
        const pre = [0];
        for (const v of a) pre.push(pre[pre.length - 1] + v);
        const S = pre[n];
        let c = 0;
        for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) if (pre[i] === S - pre[j - 1]) c++;
        if (c === 2) count++;
        return;
      }
      for (let v = 1; v <= m; v++) { a[k] = v; rec(k + 1); }
    };
    rec(0);
    return BigInt(count);
  };
  const tests = [[5, 3], [6, 3], [7, 4], [8, 4], [10, 3], [12, 3], [9, 5]];
  const small = tests.every(([n, m]) => brute(n, m) === formula(n, m));
  let st = new Map([['0,0', 1n]]);
  for (let k = 0; k < 30; k++) {
    const nx = new Map();
    for (const [key, w] of st) {
      const [D, c] = key.split(',').map(Number);
      for (let a = 1; a <= 10; a++) {
        const D2 = D <= 0 ? D + a : D - a;
        const c2 = Math.min(3, c + (D2 === 0 ? 1 : 0));
        const k2 = `${D2},${c2}`;
        nx.set(k2, (nx.get(k2) || 0n) + w);
      }
    }
    st = nx;
  }
  let got = 0n;
  for (const [key, w] of st) if (key.endsWith(',2')) got += w;
  const want = 375300n * 9n ** 25n;
  report(11, `${got}（小さい場合の全探索 ${small}）`, want, small && got === want && formula(30, 10) === want);
}

// 問12：x:y=p:q と素因数ごとの指数を全探索（z<=2^14·15^16 なら指数<=80, p+q は 400 以下で足りる）
{
  let best = Infinity, arg = null;
  for (let p = 1; p <= 400; p++) for (let q = 1; p + q <= 400; q++) {
    if (gcd(p, q) !== 1) continue;
    const fp = factor(p), fq = factor(q);
    const primes = [...Object.keys(fp), ...Object.keys(fq)].map(Number);
    if (!primes.length) continue; // x=y なら条件は両立しない
    let base = 0, extra = Infinity, any = false, ok = true;
    const pick = {};
    for (const l of primes) {
      const d = (fp[l] || 0) - (fq[l] || 0);
      let first = null, viol = null;
      for (let c = 1; c <= 80; c++) {
        const num = c * (2 * p + 5 * q) + p * d;
        if (num % (p + q)) continue;
        const a = num / (p + q), b = a - d;
        if (a < (fp[l] || 0) || b < (fq[l] || 0) || b < 4 * c) continue;
        const s = { a, b, c, v: a < 4 * c };
        if (!first) first = s;
        if (s.v) { viol = s; break; }
      }
      if (!first) { ok = false; break; }
      pick[l] = first;
      base += first.c * Math.log2(l);
      if (first.v) any = true;
      else if (viol) {
        const e = (viol.c - first.c) * Math.log2(l);
        if (e < extra) { extra = e; pick.alt = [l, viol]; }
      }
    }
    if (!ok) continue;
    const tot = any ? base : base + extra;
    if (tot < best - 1e-9) {
      best = tot;
      if (!any && pick.alt) pick[pick.alt[0]] = pick.alt[1];
      delete pick.alt;
      arg = { p, q, pick };
    }
  }
  const { p, q, pick } = arg;
  let t = 1n, z = 1n;
  for (const [l, s] of Object.entries(pick)) {
    t *= BigInt(l) ** BigInt(s.a - (factor(p)[l] || 0));
    z *= BigInt(l) ** BigInt(s.c);
  }
  const x = BigInt(p) * t, y = BigInt(q) * t;
  const v = (N, l) => { let k = 0n; while (N % l === 0n) { N /= l; k++; } return [k, N]; };
  let eq = true;
  for (const l of Object.keys(pick).map(BigInt)) {
    if (y * v(x, l)[0] + x * v(y, l)[0] !== v(z, l)[0] * (2n * x + 5n * y)) eq = false;
  }
  for (let N of [x, y, z]) { for (const l of Object.keys(pick).map(BigInt)) N = v(N, l)[1]; if (N !== 1n) eq = false; }
  const want = 2n ** 14n * 15n ** 16n;
  report(12, `${z === want ? '2^14·15^16' : z}（x:y=${p}:${q}）`, '2^14·15^16',
    z === want && eq && y % z ** 4n === 0n && x % z ** 4n !== 0n);
}

console.log(allOk ? 'ALL OK' : 'NG あり');
process.exit(allOk ? 0 : 1);
