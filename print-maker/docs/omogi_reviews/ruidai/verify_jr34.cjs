'use strict';
/* jr34 の類題の答えを，解き方によらない全探索・数値計算で確かめる。
   実行: node docs/omogi_reviews/ruidai/verify_jr34.cjs */
let allOk = true;
function report(k, computed, expected, ok) {
  if (!ok) allOk = false;
  console.log(`問${k}: ${computed} / ${expected} ${ok ? 'OK' : 'NG'}`);
}
const fact = (() => {
  const m = [1n];
  return (n) => { while (m.length <= n) m.push(m[m.length - 1] * BigInt(m.length)); return m[n]; };
})();
const isqrt = (v) => {
  if (v < 2n) return v;
  let x = BigInt(Math.floor(Math.sqrt(Number(v))) || 1);
  if (!isFinite(Number(v))) x = 1n << BigInt(Math.ceil(v.toString(2).length / 2));
  for (;;) { const y = (x + v / x) >> 1n; if (y === x || y === x + 1n) break; x = y; }
  while (x * x > v) x--;
  while ((x + 1n) * (x + 1n) <= v) x++;
  return x;
};
const gcdB = (a, b) => (b ? gcdB(b, a % b) : a);

/* 問1: √(((n+2)!+(n+1)!+n!)/((n+1)!+n!+(n−1)!)) が有理数となる n */
{
  let c = 0;
  for (let n = 1; n <= 2000; n++) {
    const p = fact(n + 2) + fact(n + 1) + fact(n), q = fact(n + 1) + fact(n) + fact(n - 1);
    const g = gcdB(p, q), a = p / g, b = q / g;
    if (isqrt(a) ** 2n === a && isqrt(b) ** 2n === b) c++;
  }
  report(1, c, 44, c === 44);
}

/* 問2: 各位が 1,2,4,8 の 4 桁の n で 3n もそうであるものの総和 */
{
  const good = (x) => /^[1248]+$/.test(String(x));
  let s = 0, c = 0;
  for (let n = 1000; n <= 9999; n++) if (good(n) && good(3 * n)) { s += n; c++; }
  report(2, `${s} (${c} 個)`, 30422, s === 30422);
}

/* 問3: 直角台形 AB=9, BC=10, CD=4。A,D を通り辺 BC に接する円の接点 */
{
  const A = [0, 9], D = [10, 4];
  /* 中心は AD の垂直二等分線と直線 X=x の交点。辺 BC (y=0) に接するので 中心の y 座標=半径 */
  const gap = (x) => {
    const mx = (A[0] + D[0]) / 2, my = (A[1] + D[1]) / 2, ux = D[0] - A[0], uy = D[1] - A[1];
    const cy = my - (x - mx) * ux / uy;
    return Math.hypot(x - A[0], cy - A[1]) - cy;
  };
  const sols = [];
  const N = 100000;
  for (let i = 0; i < N; i++) {
    let lo = 10 * i / N, hi = 10 * (i + 1) / N;
    if (gap(lo) * gap(hi) <= 0) {
      for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (gap(lo) * gap(m) <= 0) hi = m; else lo = m; }
      sols.push(lo);
    }
  }
  const want = 18 - 6 * Math.sqrt(5);
  const ok = sols.length === 1 && Math.abs(sols[0] - want) < 1e-7;
  report(3, sols.map((x) => x.toFixed(6)).join(','), want.toFixed(6), ok);
}

/* 問4: 2025 人の段階的な多数決で A が必ず勝つ支持者数の最小値 */
{
  /* minWin(N): 組の分け方と配置をうまく選んだとき，勝つのに必要な最小の支持者数 (どちら側でも同じ) */
  const memo = new Map([[1, 1]]);
  const minWin = (N) => {
    if (memo.has(N)) return memo.get(N);
    let best = Infinity;
    for (let d = 3; d <= N; d++) if (N % d === 0) best = Math.min(best, minWin(N / d) * ((d + 1) / 2));
    memo.set(N, best);
    return best;
  };
  /* 小さい人数では，支持の全パターンを実際に集計して確認 (9 人，15 人) */
  const check = (N) => {
    const structs = [];
    const rec = (n, acc) => { if (n === 1) { structs.push(acc); return; } for (let d = 3; d <= n; d++) if (n % d === 0) rec(n / d, acc.concat(d)); };
    rec(N, []);
    let minB = Infinity;
    for (let mask = 0; mask < (1 << N); mask++) {
      let cnt = 0;
      for (let i = 0; i < N; i++) cnt += (mask >> i) & 1;
      if (cnt >= minB) continue;
      for (const s of structs) {
        let v = [];
        for (let i = 0; i < N; i++) v.push((mask >> i) & 1);
        for (const d of s) { const w = []; for (let i = 0; i < v.length; i += d) { let t = 0; for (let j = 0; j < d; j++) t += v[i + j]; w.push(2 * t > d ? 1 : 0); } v = w; }
        if (v[0] === 1) { minB = cnt; break; }
      }
    }
    return minB === minWin(N);
  };
  const agree = check(9) && check(15);
  const n = 2025 - minWin(2025) + 1;
  report(4, n, 1882, agree && n === 1882);
}

/* 問5: [n/1]…[n/6]・⌈n/11⌉⌈n/13⌉ = C(n,6)・n²/143 となる最小の n≧10 */
{
  let ans = 0;
  for (let n = 10; n <= 100000 && !ans; n++) {
    const N = BigInt(n);
    let L = 1n;
    for (let k = 1n; k <= 6n; k++) L *= N / k;
    L *= (N + 10n) / 11n;
    L *= (N + 12n) / 13n;
    let C = 1n;
    for (let k = 1n; k <= 6n; k++) C = C * (N - k + 1n) / k;
    if (L * 143n === C * N * N) ans = n;
  }
  report(5, ans, 1859, ans === 1859);
}

/* 問6: AB=12, AD=8, BE=4 となる配置の円 S の半径 */
{
  /* A=(0,0), B=(12,0), D=(8,0)。E は B を中心とする半径 4 の円上 (上側。下側は対称)。
     S の中心 (12,r) は |E−中心|=r，A,D を通る円の中心 (4,y) は |E−中心|=|A−中心| で決まる。
     2 円が E で接する (内接でも外接でも) ⇔ E と 2 つの中心が一直線上 */
  const at = (phi) => {
    const E = [12 - 4 * Math.cos(phi), 4 * Math.sin(phi)];
    const r = ((E[0] - 12) ** 2 + E[1] ** 2) / (2 * E[1]);
    const y = ((E[0] - 4) ** 2 + E[1] ** 2 - 16) / (2 * E[1]);
    return { r, cross: (12 - E[0]) * (y - E[1]) - (r - E[1]) * (4 - E[0]) };
  };
  const sols = [];
  const N = 200000;
  for (let i = 1; i < N - 1; i++) {
    let lo = Math.PI * i / N, hi = Math.PI * (i + 1) / N;
    if (at(lo).cross * at(hi).cross < 0 || at(lo).cross === 0) {
      for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (at(lo).cross * at(m).cross <= 0) hi = m; else lo = m; }
      sols.push(at(lo).r);
    }
  }
  const want = 6 * Math.sqrt(5) / 5;
  const ok = sols.length === 1 && Math.abs(sols[0] - want) < 1e-7;
  report(6, sols.map((x) => x.toFixed(6)).join(','), want.toFixed(6), ok);
}

/* 問7: 100 未満の素数 p≧3 と 1≦a<p^4。ap^4+p^3+p^2 が 1+2+…+t の形になる組の数 */
{
  const isPrime = (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return n > 1; };
  let c = 0;
  for (let p = 3; p < 100; p += 2) {
    if (!isPrime(p)) continue;
    /* t(t+1)/2 ≡ p^3+p^2 (mod p^4) をみたす余り t0 を全部調べる (理論は使わない)。t0(t0+1)<2^53 */
    const m = p ** 4, rhs = (2 * (p ** 3 + p ** 2)) % m;
    const P4 = BigInt(m), add = BigInt(p) ** 3n + BigInt(p) ** 2n;
    for (let t0 = 0; t0 < m; t0++) {
      if ((t0 * (t0 + 1)) % m !== rhs) continue;
      for (let t = BigInt(t0); ; t += P4) {
        const a = (t * (t + 1n) / 2n - add) / P4;
        if (a >= P4) break;
        if (t > 0n && a >= 1n && (t * (t + 1n) / 2n - add) % P4 === 0n) c++;
      }
    }
  }
  report(7, c, 70, c === 70);
}

/* 問8: f(mn)^2 = f(m^{|f(n)|}) + f(n^3)。f(1..2000) の個数 2^1947+1 */
{
  /* (1) m=a^i, n=a^j とすると b_e=f(a^e) は b_{i+j}^2 = b_{i|b_j|} + b_{3j}。この解を全探索する (値は −20〜20) */
  const M = 36, K = 13, V = [];
  for (let v = -20; v <= 20; v++) V.push(v);
  const g = new Array(M + 1).fill(null);
  const consistent = () => {
    for (let j = 0; 3 * j <= M; j++) {
      if (g[j] === null || g[3 * j] === null) continue;
      for (let i = 0; i + j <= M; i++) {
        const u = i * Math.abs(g[j]);
        if (g[i + j] === null || u > M || g[u] === null) continue;
        if (g[i + j] ** 2 !== g[u] + g[3 * j]) return false;
      }
    }
    return true;
  };
  const extend = (idx) => {
    if (idx > M) return true;
    for (const v of V) {
      g[idx] = v;
      const found = consistent() && extend(idx + 1);
      g[idx] = null;
      if (found) return true;
    }
    return false;
  };
  let count = 0, allTwo = true;
  const head = (idx) => {
    if (idx === K) {
      if (extend(K)) { count++; if (g[0] === 2 && g.slice(0, K).some((v) => Math.abs(v) !== 2)) allTwo = false; }
      return;
    }
    for (const v of V) { g[idx] = v; if (consistent()) head(idx + 1); g[idx] = null; }
  };
  head(0);
  let cop = 0;
  for (let e = 1; e < K; e++) if (e % 2 && e % 3) cop++;
  /* (2) 平方数と立方数で 2，ほかは自由に ±2 とした f が式をみたすことを直接確認 */
  const isPow = (x, k) => { const r = Math.round(Math.pow(x, 1 / k)); return r ** k === x; };
  let seed = 5, built = true;
  for (let trial = 0; trial < 5; trial++) {
    const memo = new Map();
    const f = (x) => {
      if (!memo.has(x)) { seed = (seed * 48271) % 2147483647; memo.set(x, isPow(x, 2) || isPow(x, 3) ? 2 : (seed % 2 ? 2 : -2)); }
      return memo.get(x);
    };
    for (let m = 1; m <= 200; m++) for (let n = 1; n <= 200; n++) if (f(m * n) ** 2 !== f(m ** Math.abs(f(n))) + f(n ** 3)) built = false;
  }
  let free = 0;
  for (let x = 1; x <= 2000; x++) if (!isPow(x, 2) && !isPow(x, 3)) free++;
  const ok = count === 1 + 2 ** cop && allTwo && built && free === 1947;
  report(8, `指数の式の解 ${count} 個 (予想 ${1 + 2 ** cop})，自由に決まる値 ${free} 個`, '2^1947+1', ok);
}

/* 問9: 円に内接する四角形。AB=28, CD=7, BE=10, EC=15 のとき EF */
{
  /* P を原点，半直線 PB を x 軸。PB=u, PC=w, ∠P=θ を未知数にして，条件をすべて数値で解く */
  const build = (u, w, th) => {
    const B = [u, 0], A = [u + 28, 0];
    const d = [Math.cos(th), Math.sin(th)];
    const C = [w * d[0], w * d[1]], D = [(w + 7) * d[0], (w + 7) * d[1]];
    const bis = [Math.cos(th / 2), Math.sin(th / 2)];
    const hit = (U, V) => {
      const ex = V[0] - U[0], ey = V[1] - U[1];
      const den = bis[0] * ey - bis[1] * ex;
      const t = (U[0] * ey - U[1] * ex) / den;
      return [t * bis[0], t * bis[1]];
    };
    const E = hit(B, C), F = hit(A, D);
    const dist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
    /* 共円: 3 点 A,B,C を通る円の上に D がある */
    const [ax, ay] = A, [bx, by] = B, [cx, cy] = C;
    const k = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    const ox = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / k;
    const oy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / k;
    const O = [ox, oy];
    return { f: [dist(B, E) - 10, dist(E, C) - 15, (dist(O, D) - dist(O, A)) / 10], EF: dist(E, F) };
  };
  const sols = [];
  let seed = 7;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  for (let trial = 0; trial < 3000; trial++) {
    let v = [1 + rnd() * 60, 1 + rnd() * 60, 0.1 + rnd() * 2.9];
    for (let it = 0; it < 60; it++) {
      const r = build(...v).f;
      if (Math.hypot(...r) < 1e-10) break;
      const J = [[], [], []];
      for (let k = 0; k < 3; k++) { const w = v.slice(); w[k] += 1e-7; const g = build(...w).f; for (let i = 0; i < 3; i++) J[i][k] = (g[i] - r[i]) / 1e-7; }
      const M = J.map((row, i) => row.concat(-r[i]));
      for (let c = 0; c < 3; c++) {
        let p = c;
        for (let q = c + 1; q < 3; q++) if (Math.abs(M[q][c]) > Math.abs(M[p][c])) p = q;
        [M[c], M[p]] = [M[p], M[c]];
        for (let q = 0; q < 3; q++) if (q !== c) { const fct = M[q][c] / M[c][c]; for (let k = c; k < 4; k++) M[q][k] -= fct * M[c][k]; }
      }
      const step = M.map((row, i) => row[3] / row[i]);
      if (step.some((x) => !isFinite(x))) break;
      const s = Math.min(1, 3 / Math.max(Math.abs(step[0]), Math.abs(step[1]), 10 * Math.abs(step[2])));
      v = v.map((x, i) => x + s * step[i]);
    }
    const r = build(...v);
    /* θ が 0 や π のつぶれた図形は除く */
    if (Math.hypot(...r.f) < 1e-7 && v[0] > 0 && v[1] > 0 && v[2] > 0.05 && v[2] < Math.PI - 0.05) sols.push({ v, EF: r.EF });
  }
  const vals = [...new Set(sols.map((s) => s.EF.toFixed(6)))];
  const ok = vals.length === 1 && Math.abs(Number(vals[0]) - 12) < 1e-5;
  report(9, `${vals.join(',')} (解 ${sols.length} 回)`, 12, ok);
}

/* 問10: 4 色のタイル。小さい盤で全探索して公式 4・3^(a+b)・C・C (異色の組 m·a+n·b) を確認し，
   100×101 で同色の組 9959 (異色 19999−9959=10040) の (a,b) が 1 組であることを確認 */
{
  const C = (n, k) => fact(n) / fact(k) / fact(n - k);
  const goodBlock = (w) => {
    const cnt = [0, 0, 0, 0];
    for (const x of w) cnt[x]++;
    return cnt.every((c) => c % 2 === 0) || cnt.every((c) => c === 1);
  };
  let agree = true;
  for (const [m, n] of [[2, 3], [3, 3], [3, 4]]) {
    const hist = new Map();
    const g = new Array(m * n).fill(0);
    const rec = (i) => {
      if (i === m * n) {
        let d = 0;
        for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) {
          if (c + 1 < n && g[r * n + c] !== g[r * n + c + 1]) d++;
          if (r + 1 < m && g[r * n + c] !== g[(r + 1) * n + c]) d++;
        }
        hist.set(d, (hist.get(d) || 0) + 1);
        return;
      }
      const r = Math.floor(i / n), c = i % n;
      for (let x = 0; x < 4; x++) {
        g[i] = x;
        if (r && c && !goodBlock([g[i], g[i - 1], g[i - n], g[i - n - 1]])) continue;
        rec(i + 1);
      }
    };
    rec(0);
    for (let K = 0; K <= 2 * m * n; K++) {
      let t = 0n;
      for (let a = 0; a <= n - 1; a++) for (let b = 0; b <= m - 1; b++) if (m * a + n * b === K) t += 4n * 3n ** BigInt(a + b) * C(n - 1, a) * C(m - 1, b);
      if (BigInt(hist.get(K) || 0) !== t) agree = false;
    }
  }
  const sols = [];
  const diff = 100 * 100 + 99 * 101 - 9959;
  for (let a = 0; a <= 100; a++) for (let b = 0; b <= 99; b++) if (100 * a + 101 * b === diff) sols.push([a, b]);
  const [a, b] = sols[0];
  const val = 4n * 3n ** BigInt(a + b) * C(100, a) * C(99, b);
  const expected = 4n * 3n ** 100n * C(100, 60) * C(99, 40);
  report(10, `(a,b)=${JSON.stringify(sols)}`, '4·3^100·C(100,60)·C(99,40)', agree && sols.length === 1 && val === expected);
}

/* 問11: 点 (n,0) 中心・半径 r_n の円がどの 2 つも共有点をもつ。r_50=120 のとき Σr の最小値 */
{
  /* 条件: |r_a−r_b| ≦ |a−b| ≦ r_a+r_b。
     前半は隣どうし |r_{n+1}−r_n|≦1 と同じ。後半は a<b について b−r_b ≦ a+r_a。
     よって状態 (r_n, R=min_{a≦n}(a+r_a)) の動的計画法で，理論を使わずに最小値が出る */
  const N = 200, K = 50, V = 120, MAX = 400;
  let cur = new Map();
  const key = (r, R) => r * 1000 + R;
  for (let r = 1; r <= MAX; r++) cur.set(key(r, 1 + r), r);
  for (let n = 2; n <= N; n++) {
    const nx = new Map();
    for (const [k, sum] of cur) {
      const r = Math.floor(k / 1000), R = k % 1000;
      for (const q of [r - 1, r, r + 1]) {
        if (q < 1 || q > MAX || (n === K && q !== V) || n - q > R) continue;
        const kk = key(q, Math.min(R, n + q)), v = sum + q;
        if (!nx.has(kk) || nx.get(kk) > v) nx.set(kk, v);
      }
    }
    cur = nx;
  }
  const best = Math.min(...cur.values());
  /* 構成 (中心 c=150 を含むように半径をとる) が全部の組で条件をみたすこと */
  const r = [0];
  for (let n = 1; n <= N; n++) r.push(Math.max(Math.abs(n - 150), V - Math.abs(n - K), 1));
  let feasible = r[K] === V;
  for (let a = 1; a <= N; a++) for (let b = a + 1; b <= N; b++) if (!(Math.abs(r[a] - r[b]) <= b - a && b - a <= r[a] + r[b])) feasible = false;
  const sum = r.reduce((x, y) => x + y, 0);
  report(11, `動的計画法 ${best}，構成 ${sum}`, 14650, feasible && best === 14650 && sum === 14650);
}

/* 問12: 5×6×7 の箱。a = (3 座標とも異なる箱の b の和) mod 12 として現れる a の個数 */
{
  const pts = [];
  for (let x = 0; x < 5; x++) for (let y = 0; y < 6; y++) for (let z = 0; z < 7; z++) pts.push([x, y, z]);
  const A = pts.map((p) => pts.map((q) => (p[0] !== q[0] && p[1] !== q[1] && p[2] !== q[2] ? 1 : 0)));
  /* Z/p^e 上で掃き出して像の大きさの指数を求める */
  const imageExp = (p, e) => {
    const q = p ** e;
    const M = A.map((r) => r.slice());
    const n = M.length;
    const val = (x) => { if (x === 0) return e; let v = 0; while (x % p === 0) { x /= p; v++; } return v; };
    const inv = (u) => { for (let i = 1; i < q; i++) if ((u * i) % q === 1) return i; throw new Error('no inverse'); };
    let total = 0;
    for (let k = 0; k < n; k++) {
      let bv = e, br = -1, bc = -1;
      for (let i = k; i < n && bv > 0; i++) for (let j = k; j < n; j++) {
        if (M[i][j] === 0) continue;
        const v = val(M[i][j]);
        if (v < bv) { bv = v; br = i; bc = j; if (v === 0) break; }
      }
      if (br < 0) break;
      [M[k], M[br]] = [M[br], M[k]];
      for (const row of M) [row[k], row[bc]] = [row[bc], row[k]];
      const pv = p ** bv, uinv = inv(M[k][k] / pv);
      for (let j = k; j < n; j++) M[k][j] = (M[k][j] * uinv) % q;
      for (let i = k + 1; i < n; i++) {
        if (!M[i][k]) continue;
        const fct = M[i][k] / pv;
        for (let j = k; j < n; j++) M[i][j] = ((M[i][j] - fct * M[k][j]) % q + q) % q;
      }
      /* 行の残りは軸の倍数なので，列の掃き出しは大きさに影響しない */
      total += e - bv;
    }
    return total;
  };
  const two = imageExp(2, 2), three = imageExp(3, 1);
  report(12, `2^${two}·3^${three}`, '2^312·3^180', two === 312 && three === 180);
}

console.log(allOk ? 'ALL OK' : 'SOMETHING IS WRONG');
process.exit(allOk ? 0 : 1);
