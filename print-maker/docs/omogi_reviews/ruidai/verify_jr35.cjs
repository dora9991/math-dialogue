'use strict';
/* jr35 の類題の答えを，解き方によらない全探索・数値計算で確かめる。
   実行: node docs/omogi_reviews/ruidai/verify_jr35.cjs */
let allOk = true;
function report(k, computed, expected, ok) {
  if (!ok) allOk = false;
  console.log(`問${k}: ${computed} / ${expected} ${ok ? 'OK' : 'NG'}`);
}
function permutations(arr, fn) {
  const a = arr.slice();
  (function rec(i) {
    if (i === a.length) { fn(a); return; }
    for (let j = i; j < a.length; j++) { [a[i], a[j]] = [a[j], a[i]]; rec(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  })(0);
}

/* 問1: 立方体の 8 頂点に 1〜8 */
{
  const edges = [];
  for (let u = 0; u < 8; u++) for (const b of [1, 2, 4]) if (u < (u ^ b)) edges.push([u, u ^ b]);
  let c = 0;
  permutations([1, 2, 3, 4, 5, 6, 7, 8], (p) => { if (edges.every(([u, v]) => p[u] + p[v] <= 11)) c++; });
  report(1, c, 288, c === 288 && edges.length === 12);
}

/* 問2: abc = 12^6，ab は平方数，bc は立方数 */
{
  const N = 12 ** 6;
  const isPow = (x, k) => { const r = Math.round(x ** (1 / k)); return r ** k === x; };
  const divs = [];
  for (let d = 1; d <= N; d++) if (N % d === 0) divs.push(d);
  let c = 0;
  for (const a of divs) for (const b of divs) {
    if (N % (a * b) !== 0) continue;
    const cc = N / (a * b);
    if (isPow(a * b, 2) && isPow(b * cc, 3)) c++;
  }
  report(2, c, 133, c === 133);
}

/* 問3: 10×10 に L 字形ピース L10..L5, L3, L2 */
{
  const N = 10;
  const places = (n) => {
    const out = new Set();
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++)
      for (const [dr, dc] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const cells = [[r, c]];
        for (let k = 1; k < n; k++) { cells.push([r + dr * k, c]); cells.push([r, c + dc * k]); }
        if (cells.some(([a, b]) => a < 0 || a >= N || b < 0 || b >= N)) continue;
        let m = 0n;
        for (const [a, b] of cells) m |= 1n << BigInt(a * N + b);
        out.add(m);
      }
    return [...out];
  };
  const sizes = [10, 9, 8, 7, 6, 5, 3, 2];
  const P = sizes.map(places);
  const memo = new Map();
  const f = (i, occ) => {
    if (i === sizes.length) return 1;
    const key = i + ':' + occ;
    if (memo.has(key)) return memo.get(key);
    let t = 0;
    for (const m of P[i]) if (!(m & occ)) t += f(i + 1, occ | m);
    memo.set(key, t);
    return t;
  };
  const c = f(0, 0n);
  report(3, c, 704512, c === 704512);
}

/* 問4: 1〜2000 で，2,3,4,5,6 で割った余りがこの順に小さくならない */
{
  let c = 0;
  for (let n = 1; n <= 2000; n++) {
    const r = [2, 3, 4, 5, 6].map((m) => n % m);
    if (r[0] <= r[1] && r[1] <= r[2] && r[2] <= r[3] && r[3] <= r[4]) c++;
  }
  report(4, c, 266, c === 266);
}

/* 問5: 内接円半径 6，BC = 17。接線 DE で B,C,E,D が共円，△ADE の内接円半径 3 */
{
  const dist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
  const inradius = (A, B, C) => {
    const a = dist(B, C), b = dist(C, A), c = dist(A, B);
    return Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / (a + b + c);
  };
  const a = 17, r = 6, sols = [];
  /* 内接円の中心を (0,6) に固定し，BC が x 軸。接点の x 座標を 0 とすると B=(-p,0), C=(17-p,0) */
  const build = (p) => {
    const B = [-p, 0], C = [a - p, 0];
    const tb = 2 * Math.atan(r / p), tc = 2 * Math.atan(r / (a - p));
    if (tb + tc >= Math.PI - 1e-9) return null;
    const c = a * Math.sin(tc) / Math.sin(Math.PI - tb - tc);
    const A = [B[0] + c * Math.cos(tb), c * Math.sin(tb)];
    const b = dist(A, C);
    /* B,C,E,D が共円 ⇔ AD·AB = AE·AC。AD = k·AC, AE = k·AB。直線 DE が内接円に接する k を探す */
    const I = [0, r];
    const line = (k) => {
      const D = [A[0] + (B[0] - A[0]) * (k * b / c), A[1] + (B[1] - A[1]) * (k * b / c)];
      const E = [A[0] + (C[0] - A[0]) * (k * c / b), A[1] + (C[1] - A[1]) * (k * c / b)];
      const len = dist(D, E);
      return { D, E, d: Math.abs((E[0] - D[0]) * (I[1] - D[1]) - (E[1] - D[1]) * (I[0] - D[0])) / len };
    };
    /* 中心からの距離が r になる k (A 側の接線)。DE の向きは k によらないので直線の符号付き距離は 1 次式 */
    const signed = (k) => {
      const { D, E } = line(k);
      return ((E[0] - D[0]) * (I[1] - D[1]) - (E[1] - D[1]) * (I[0] - D[0])) / dist(D, E);
    };
    const f0 = signed(0.3), f1 = signed(0.6), slope = (f1 - f0) / 0.3;
    const ks = [r, -r].map((t) => 0.3 + (t - f0) / slope).filter((k) => k > 1e-6 && k * b / c <= 1 + 1e-9 && k * c / b <= 1 + 1e-9);
    const res = [];
    for (const k of ks) {
      const { D, E, d } = line(k);
      if (Math.abs(d - r) < 1e-6) res.push({ A, B, C, D, E, k, AB: c, AC: b, rr: inradius(A, D, E) });
    }
    return res;
  };
  const vals = (p) => { const s = build(p); return s && s.length === 1 ? s[0] : null; };
  const M = 200000;
  let prev = null, prevP = 0;
  for (let i = 1; i < M; i++) {
    const p = a * i / M, v = vals(p);
    if (v && prev && (v.rr - 3) * (prev.rr - 3) < 0) {
      let lo = prevP, hi = p;
      for (let it = 0; it < 80; it++) { const md = (lo + hi) / 2; if ((vals(md).rr - 3) * (vals(lo).rr - 3) <= 0) hi = md; else lo = md; }
      sols.push(vals(lo));
    }
    prev = v; prevP = p;
  }
  const good = sols.filter((s) => s.AB < s.AC);
  const ok = good.length === 1 && Math.abs(good[0].AB - good[0].k * good[0].AC - 12) < 1e-6
    && Math.abs(inradius(good[0].A, good[0].B, good[0].C) - 6) < 1e-6 && sols.length === 2;
  report(5, good.map((s) => (s.AB - dist(s.A, s.D)).toFixed(6)).join(','), 12, ok);
}

/* 問6: 3 通りの書きかえを限りなく続けられる (a,b)，1≦a,b≦50 */
{
  let c = 0;
  for (let a = 1; a <= 50; a++) for (let b = 1; b <= 50; b++) {
    const seen = new Map();
    let cyc = false;
    const dfs = (x, y) => {
      const key = x + ',' + y;
      if (seen.get(key) === 1) { cyc = true; return; }
      if (seen.get(key) === 2) return;
      seen.set(key, 1);
      const next = [[x / 3, y + 2 * x / 3], [(2 * x + y) / 3, (x + 2 * y) / 3], [x + 2 * y / 3, y / 3]];
      for (const [u, v] of next) if (Number.isInteger(u) && Number.isInteger(v) && u > 0 && v > 0) dfs(u, v);
      seen.set(key, 2);
    };
    dfs(a, b);
    if (cyc) c++;
  }
  report(6, c, 1854, c === 1854);
}

/* 問7: 12×12 から右上 6×6 を除いた盤。右・上に進む道の最少本数と，そのときの分け方を DP で数える */
{
  const n = 12;
  const inB = (x, y) => x >= 0 && y >= 0 && x < n && y < n && !(x >= 6 && y >= 6);
  /* 下の行から順に各マスが「次のマス(右か上)」を選ぶ。状態は，下から入ってくる道がある列の集合。 */
  let states = new Map([['0', { paths: 0, ways: 1n }]]);
  let cells = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (!inB(x, y)) continue;
    cells++;
    const ns = new Map();
    const add = (k, p, w) => {
      const o = ns.get(k);
      if (!o || p < o.paths) ns.set(k, { paths: p, ways: w });
      else if (p === o.paths) o.ways += w;
    };
    for (const [key, v] of states) {
      /* ビット 0..11: 列ごとの上向きの接続，ビット 12: 左からの接続 */
      const m = Number(key);
      const fromBelow = (m >> x) & 1, fromLeft = (m >> 12) & 1;
      if (fromBelow && fromLeft) continue;
      const start = fromBelow || fromLeft ? 0 : 1;
      const base = m & ~(1 << x) & ~(1 << 12);
      add(String(base), v.paths + start, v.ways);                              /* 終点 */
      if (inB(x + 1, y)) add(String(base | (1 << 12)), v.paths + start, v.ways); /* 右へ */
      if (inB(x, y + 1)) add(String(base | (1 << x)), v.paths + start, v.ways);  /* 上へ */
    }
    states = ns;
  }
  const end = states.get('0');
  const fact = (k) => (k <= 1 ? 1n : BigInt(k) * fact(k - 1));
  const total = end.ways * fact(end.paths);
  const expected = (fact(12) * fact(6)) ** 2n;
  report(7, `${end.paths} 本, ${total}`, `(12!·6!)^2 = ${expected}`, cells === 108 && end.paths === 12 && total === expected);
}

/* 問8: 整数点 0 と 2000 を含み，どの i<j<k でも x_k − x_j ≦ (x_j − x_i)/2 */
{
  /* 次の点の上限 B = min(x_j + (x_j − x_i)/2) を持って進む。(x, B) から先に置ける最大の点数と最小の右端 */
  const solve = (X) => {
    const memo = new Map();
    const better = (p, q) => q === null || p[0] > q[0] || (p[0] === q[0] && p[1] < q[1]);
    const f = (x, B, seen) => {
      const key = x + ',' + B + ',' + seen;
      if (memo.has(key)) return memo.get(key);
      let best = seen ? [0, x] : null;
      for (let y = x + 1; y <= B; y++) {
        if (!seen && y > X) break;
        const r = f(y, Math.min(B, Math.floor((3 * y - x) / 2)), seen || y === X);
        if (r && better([r[0] + 1, r[1]], best)) best = [r[0] + 1, r[1]];
      }
      memo.set(key, best);
      return best;
    };
    let best = null;
    for (let p = 1; p <= X; p++) {
      const r = f(p, Math.floor(3 * p / 2), p === X);
      if (r && better([r[0] + 2, r[1]], best)) best = [r[0] + 2, r[1]];
    }
    return best;
  };
  /* 小さい X では，3 点の条件を直接調べる素朴な全探索と一致することも確認 */
  const naive = (X) => {
    let best = [0, Infinity];
    const s = [0];
    const rec = () => {
      const last = s[s.length - 1];
      if (s.includes(X) && (s.length > best[0] || (s.length === best[0] && last < best[1]))) best = [s.length, last];
      for (let y = last + 1; y <= 2 * X + 2; y++) {
        let ok = true;
        for (let i = 0; i < s.length && ok; i++) for (let j = i + 1; j < s.length; j++) if (2 * (y - s[j]) > s[j] - s[i]) { ok = false; break; }
        if (!ok) continue;
        if (!s.includes(X) && y > X) break;
        s.push(y); rec(); s.pop();
      }
    };
    rec();
    return best;
  };
  let agree = true;
  for (let X = 2; X <= 60; X++) {
    const u = solve(X), v = naive(X);
    if (u[0] !== v[0] || u[1] !== v[1]) { agree = false; console.log('  mismatch X=' + X, u, v); }
  }
  const r = solve(2000);
  report(8, `N=${r[0]}, 最小の右端=${r[1]}`, 2243, agree && r[0] === 9 && r[1] === 2243);
}

/* 問9: AP=36, PO=14, OQ=25 となる鋭角三角形を数値的にすべて探して EF を求める */
{
  const R = 50, A = [0, 50];
  const calc = (tb, tc) => {
    const B = [R * Math.cos(tb), R * Math.sin(tb)], C = [R * Math.cos(tc), R * Math.sin(tc)];
    const foot = (P, U, V) => {
      const dx = V[0] - U[0], dy = V[1] - U[1];
      const t = ((P[0] - U[0]) * dx + (P[1] - U[1]) * dy) / (dx * dx + dy * dy);
      return [U[0] + t * dx, U[1] + t * dy];
    };
    const D = foot(A, B, C), E = foot(D, A, B), F = foot(D, A, C);
    /* AO は x=0 の直線 */
    const yAt = (U, V) => U[1] + (V[1] - U[1]) * (0 - U[0]) / (V[0] - U[0]);
    const P = yAt(E, F), Q = yAt(B, C);
    const ang = (X, Y, Z) => Math.acos(((Y[0] - X[0]) * (Z[0] - X[0]) + (Y[1] - X[1]) * (Z[1] - X[1])) / Math.hypot(Y[0] - X[0], Y[1] - X[1]) / Math.hypot(Z[0] - X[0], Z[1] - X[1]));
    return {
      f: [(A[1] - P) - 36, -Q - 25],
      EF: Math.hypot(E[0] - F[0], E[1] - F[1]),
      acute: ang(A, B, C) < Math.PI / 2 && ang(B, C, A) < Math.PI / 2 && ang(C, A, B) < Math.PI / 2,
      order: A[1] > P && P > 0 && Q < 0,
      AB: Math.hypot(B[0] - A[0], B[1] - A[1]), AC: Math.hypot(C[0] - A[0], C[1] - A[1]),
    };
  };
  const sols = [];
  const G = 40;
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    let x = Math.PI / 2 + 2 * Math.PI * (i + 0.37) / G, y = Math.PI / 2 + 2 * Math.PI * (j + 0.61) / G;
    for (let it = 0; it < 60; it++) {
      const v = calc(x, y).f, h = 1e-7;
      const vx = calc(x + h, y).f, vy = calc(x, y + h).f;
      const J = [[(vx[0] - v[0]) / h, (vy[0] - v[0]) / h], [(vx[1] - v[1]) / h, (vy[1] - v[1]) / h]];
      const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
      if (!isFinite(det) || Math.abs(det) < 1e-9) break;
      let dx = (-v[0] * J[1][1] + v[1] * J[0][1]) / det, dy = (-J[0][0] * v[1] + J[1][0] * v[0]) / det;
      const s = Math.hypot(dx, dy);
      if (s > 0.2) { dx *= 0.2 / s; dy *= 0.2 / s; }
      x += dx; y += dy;
    }
    const r = calc(x, y);
    if (Math.hypot(r.f[0], r.f[1]) < 1e-8 && r.acute && r.order) sols.push(r);
  }
  const vals = [...new Set(sols.map((s) => s.EF.toFixed(6)))];
  const ok = vals.length === 1 && Math.abs(Number(vals[0]) - 12 * Math.sqrt(21)) < 1e-5;
  report(9, vals.join(','), (12 * Math.sqrt(21)).toFixed(6), ok);
}

/* 問10: f(x·f(y)) ≡ f(x)·f(y) (mod 13) をみたす f の個数。制約伝播つきの全探索 */
{
  const count = (p) => {
    const cons = [];
    for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) cons.push([x, y]);
    const rec = (f) => {
      let changed = true;
      while (changed) {
        changed = false;
        for (const [x, y] of cons) {
          const fy = f[y];
          if (fy < 0) continue;
          const z = (x * fy) % p;
          if (f[x] >= 0) {
            const w = (f[x] * fy) % p;
            if (f[z] < 0) { f[z] = w; changed = true; } else if (f[z] !== w) return 0;
          } else if (f[z] >= 0 && fy !== 0) {
            let inv = 1;
            while ((inv * fy) % p !== 1) inv++;
            f[x] = (f[z] * inv) % p; changed = true;
          }
        }
      }
      const i = f.indexOf(-1);
      if (i < 0) return 1;
      let t = 0;
      for (let v = 0; v < p; v++) { const g = f.slice(); g[i] = v; t += rec(g); }
      return t;
    };
    return rec(new Array(p).fill(-1));
  };
  const brute = (p) => {
    let c = 0;
    const f = new Array(p).fill(0);
    for (let t = 0; t < p ** p; t++) {
      let u = t;
      for (let i = 0; i < p; i++) { f[i] = u % p; u = (u - f[i]) / p; }
      let ok = true;
      for (let x = 0; x < p && ok; x++) for (let y = 0; y < p; y++) if (f[(x * f[y]) % p] !== (f[x] * f[y]) % p) { ok = false; break; }
      if (ok) c++;
    }
    return c;
  };
  const agree = count(5) === brute(5) && count(7) === brute(7);
  const c = count(13);
  report(10, c, 5264, agree && c === 5264);
}

/* 問11: 道をつなぐ操作を 100 回。始点・終点ごとの重要度の和の漸化式 M_n = M_{n-1}A + A M_{n-1} */
{
  const names = ['X', 'Y1', 'Y2', 'Z1', 'Z2', 'Z3', 'W'];
  const layer = [0, 1, 1, 2, 2, 2, 3];
  const V = names.length;
  const adj = names.map((_, i) => names.map((__, j) => (layer[j] === (layer[i] + 1) % 4 ? 1n : 0n)));
  const mul = (P, Q) => P.map((row) => Q[0].map((_, j) => row.reduce((s, v, k) => s + v * Q[k][j], 0n)));
  let M = names.map((_, i) => names.map((__, j) => (i === j && i === 0 ? 1n : 0n)));
  const sum = (P) => P.reduce((s, row) => s + row.reduce((t, v) => t + v, 0n), 0n);
  /* 定義どおりに星(町)と直行便を作り直す小さい回数の模擬と比べる */
  let nodes = names.map((_, i) => ({ w: i === 0 ? 1n : 0n, out: [] }));
  names.forEach((_, i) => names.forEach((__, j) => { if (adj[i][j]) nodes[i].out.push(j); }));
  let agree = true;
  for (let n = 1; n <= 100; n++) {
    const P = mul(M, adj), Q = mul(adj, M);
    M = P.map((row, i) => row.map((v, j) => v + Q[i][j]));
    if (n <= 7) {
      const index = [];
      const next = [];
      nodes.forEach((v, i) => { index[i] = {}; v.out.forEach((j) => { index[i][j] = next.length; next.push({ w: v.w + nodes[j].w, out: [], head: j }); }); });
      next.forEach((s) => { s.out = nodes[s.head].out.map((k) => index[s.head][k]); });
      nodes = next;
      if (nodes.reduce((s, v) => s + v.w, 0n) !== sum(M)) agree = false;
    }
  }
  const expected = 6n ** 25n * 2n ** 50n * (7n * 2n ** 48n + 1n);
  report(11, sum(M), expected, agree && sum(M) === expected);
}

/* 問12: P1P2=70, P2P3=160, P3P4=234, P4P1=120 となる配置をすべて探して面積を求める */
{
  const L = [70, 160, 234, 120];
  const calc = (v) => {
    const [R, tp, tb, td] = v;
    const pt = (t) => [R * Math.cos(t), R * Math.sin(t)];
    const A = pt(0), P = pt(tp), B = pt(tb), C = pt(Math.PI), D = pt(td);
    const refl = (U, W) => {
      const dx = W[0] - U[0], dy = W[1] - U[1];
      const t = ((P[0] - U[0]) * dx + (P[1] - U[1]) * dy) / (dx * dx + dy * dy);
      return [2 * (U[0] + t * dx) - P[0], 2 * (U[1] + t * dy) - P[1]];
    };
    const Q = [refl(A, B), refl(B, C), refl(C, D), refl(D, A)];
    const d = (U, W) => Math.hypot(U[0] - W[0], U[1] - W[1]);
    const poly = [A, B, C, D];
    let s = 0;
    poly.forEach((p, i) => { const q = poly[(i + 1) % 4]; s += p[0] * q[1] - q[0] * p[1]; });
    return { f: [0, 1, 2, 3].map((i) => d(Q[i], Q[(i + 1) % 4]) - L[i]), area: Math.abs(s) / 2 };
  };
  const solveLin = (J, b) => {
    const n = b.length, M = J.map((r, i) => r.concat(b[i]));
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-12) return null;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map((r, i) => r[n] / r[i]);
  };
  /* 乱数は固定の種 */
  let seed = 12345;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const sols = [];
  for (let trial = 0; trial < 6000; trial++) {
    const t1 = rnd() * Math.PI, t2 = rnd() * Math.PI;
    let v = [58 + rnd() * 150, Math.min(t1, t2), Math.max(t1, t2), Math.PI + rnd() * Math.PI];
    for (let it = 0; it < 50; it++) {
      const f = calc(v).f;
      if (Math.hypot(...f) < 1e-9) break;
      const J = [[], [], [], []];
      for (let k = 0; k < 4; k++) {
        const w = v.slice(), h = k === 0 ? 1e-5 : 1e-7;
        w[k] += h;
        const g = calc(w).f;
        for (let i = 0; i < 4; i++) J[i][k] = (g[i] - f[i]) / h;
      }
      const d = solveLin(J, f.map((x) => -x));
      if (!d) break;
      const s = Math.min(1, 0.3 / Math.max(Math.abs(d[1]), Math.abs(d[2]), Math.abs(d[3]), Math.abs(d[0]) / 30));
      v = v.map((x, i) => x + s * d[i]);
    }
    const [R, tp, tb, td] = v;
    const r = calc(v);
    if (Math.hypot(...r.f) < 1e-7 && R > 0 && 0 < tp && tp < tb && tb < Math.PI && Math.PI < td && td < 2 * Math.PI) sols.push({ R, area: r.area });
  }
  const vals = [...new Set(sols.map((s) => s.R.toFixed(4) + ':' + s.area.toFixed(4)))];
  const ok = vals.length === 1 && Math.abs(sols[0].area - 5850) < 1e-4;
  report(12, `${vals.join(' ')} (解 ${sols.length} 回)`, 5850, ok);
}

console.log(allOk ? 'ALL OK' : 'SOMETHING IS WRONG');
process.exit(allOk ? 0 : 1);
