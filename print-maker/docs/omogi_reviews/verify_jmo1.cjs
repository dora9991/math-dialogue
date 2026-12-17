'use strict';
// verify_jmo1: 各問を総当たり・座標・数値で独立に計算する
const res = [];
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
function rep(k, computed, expected, ok) {
  const good = ok === undefined ? computed === expected : ok;
  res.push(good);
  console.log(`問${k}: ${computed} / ${expected} ${good ? 'OK' : 'NG'}`);
}

// 問1: 正の約数がちょうど 30 個で 10 の倍数である最小の正整数（小さい方から探索）
{
  let found = 0;
  for (let n = 10; ; n += 10) {
    let c = 0;
    for (let d = 1; d * d <= n; d++) if (n % d === 0) c += d * d === n ? 1 : 2;
    if (c === 30) { found = n; break; }
  }
  rep(1, found, 720);
}

// 問2: a+b+c=1, a^2+b^2+c^2=9, a^3+b^3+c^3=16 から a^5+b^5+c^5
{
  // e1=1, e2=(1-9)/2=-4, p3=e1^3-3e1e2+3e3 -> e3
  const e1 = 1, e2 = (1 - 9) / 2, e3 = (16 - (1 - 3 * e1 * e2)) / 3;
  // 3 実数根を t^3 - e1 t^2 + e2 t - e3 = 0 から二分法で求め，条件を直接確かめる
  const f = (t) => t * t * t - e1 * t * t + e2 * t - e3;
  const roots = [];
  for (let x = -10; x < 10; x += 0.001) {
    if (f(x) * f(x + 0.001) < 0) {
      let lo = x, hi = x + 0.001;
      for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
      roots.push((lo + hi) / 2);
    }
  }
  const pw = (k) => roots.reduce((s, r) => s + r ** k, 0);
  const okc = roots.length === 3 && near(pw(1), 1, 1e-8) && near(pw(2), 9, 1e-8) && near(pw(3), 16, 1e-8);
  rep(2, pw(5).toFixed(6), '126.000000', okc && near(pw(5), 126, 1e-6));
}

// 問3: (0,0)->(7,7) の格子路，各ステップ右か上，常に y<=x，点 (4,2) を通らない
{
  const N = 7;
  const dp = [];
  for (let x = 0; x <= N; x++) { dp.push(new Array(N + 1).fill(0)); }
  dp[0][0] = 1;
  for (let x = 0; x <= N; x++) for (let y = 0; y <= N; y++) {
    if (x === 0 && y === 0) continue;
    if (y > x || (x === 4 && y === 2)) { dp[x][y] = 0; continue; }
    dp[x][y] = (x > 0 ? dp[x - 1][y] : 0) + (y > 0 ? dp[x][y - 1] : 0);
  }
  // 別の方法：全ての経路を列挙
  let cnt = 0;
  function walk(x, y) {
    if (y > x || (x === 4 && y === 2)) return;
    if (x === N && y === N) { cnt++; return; }
    if (x < N) walk(x + 1, y);
    if (y < N) walk(x, y + 1);
  }
  walk(0, 0);
  rep(3, `${dp[N][N]}/${cnt}`, '177/177', dp[N][N] === cnt && cnt === 177);
}

// 問4: 面積 120 の三角形で BD:DC=2:3, CE:EA=1:2, AD と BE の交点 P，四角形 PDCE の面積
{
  const B = [0, 0], C = [5, 0], A = [1.3, 48];
  const D = [B[0] + (C[0] - B[0]) * 2 / 5, 0];
  const E = [C[0] + (A[0] - C[0]) / 3, C[1] + (A[1] - C[1]) / 3];
  // 交点 P：A+s(D-A) = B+t(E-B)
  const a1 = D[0] - A[0], b1 = -(E[0] - B[0]), c1 = B[0] - A[0];
  const a2 = D[1] - A[1], b2 = -(E[1] - B[1]), c2 = B[1] - A[1];
  const det = a1 * b2 - a2 * b1;
  const s = (c1 * b2 - c2 * b1) / det;
  const P = [A[0] + s * (D[0] - A[0]), A[1] + s * (D[1] - A[1])];
  const poly = [P, D, C, E];
  let ar = 0;
  for (let i = 0; i < 4; i++) { const p = poly[i], q = poly[(i + 1) % 4]; ar += p[0] * q[1] - q[0] * p[1]; }
  ar = Math.abs(ar) / 2;
  const tri = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2;
  rep(4, ar.toFixed(9) + ` (△=${tri})`, 32, near(ar, 32) && near(tri, 120));
}

// 問5: 1..2026 のうち n^2+n+1 が 91 の倍数となる n の個数
{
  let c = 0;
  for (let n = 1; n <= 2026; n++) if ((n * n + n + 1) % 91 === 0) c++;
  rep(5, c, 90);
}

// 問6: 1/(1*2*3)+...+1/(98*99*100) を BigInt 分数で正確に
{
  const gcd = (a, b) => (b === 0n ? a : gcd(b, a % b));
  let num = 0n, den = 1n;
  for (let k = 1n; k <= 98n; k++) {
    const d = k * (k + 1n) * (k + 2n);
    num = num * d + den; den = den * d;
    const g = gcd(num, den); num /= g; den /= g;
  }
  rep(6, `${num}/${den}`, '4949/19800');
}

// 問7: 1,1,1,2,2,2,3,3,3 を一列に並べ，同じ数字が隣り合わない並べ方（重複を除いて列挙）
{
  const seen = new Set();
  const cnt = { 1: 3, 2: 3, 3: 3 };
  let total = 0;
  function gen(prev, left) {
    if (left === 0) { total++; return; }
    for (const d of [1, 2, 3]) {
      if (d === prev || cnt[d] === 0) continue;
      cnt[d]--; gen(d, left - 1); cnt[d]++;
    }
  }
  gen(0, 9);
  // 別解：包除（ブロック数 j ごとの重み 1,-2,1）で同じ値になることも確かめる
  const w = { 1: 1, 2: -2, 3: 1 }, fact = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880];
  let ie = 0;
  for (let a = 1; a <= 3; a++) for (let b = 1; b <= 3; b++) for (let c = 1; c <= 3; c++) ie += w[a] * w[b] * w[c] * fact[a + b + c] / (fact[a] * fact[b] * fact[c]);
  rep(7, `${total}/${ie}`, '174/174', total === 174 && ie === 174);
}

// 問8: 半径 4,9 の円と直線 l に接する，すき間の円の半径（座標で解く）
{
  // l: y=0，円 C1 中心 (0,4) r=4，円 C2 中心 (d,9) r=9，外接なので中心間距離 13 → d=12
  const d = Math.sqrt(13 * 13 - 5 * 5);
  // 小円 中心 (x, r)，|center-C1|=4+r，|center-C2|=9+r，0<x<d
  const g = (r) => {
    // C1 との接触から x1 = sqrt((4+r)^2-(4-r)^2)=sqrt(16r)，C2 から x2 = d - sqrt(36 r)
    const x1 = Math.sqrt(16 * r), x2 = d - Math.sqrt(36 * r);
    return x1 - x2;
  };
  let lo = 0, hi = 4;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (g(m) < 0) lo = m; else hi = m; }
  const r = (lo + hi) / 2;
  // 実際に中心を作って距離を確認
  const cx = Math.sqrt(16 * r), cy = r;
  const d1 = Math.hypot(cx - 0, cy - 4), d2 = Math.hypot(cx - d, cy - 9);
  rep(8, r.toFixed(9), (36 / 25).toFixed(9), near(r, 36 / 25) && near(d1, 4 + r) && near(d2, 9 + r) && cx > 0 && cx < d);
}

// 問9: 1/x+1/y+1/z=1/2 の正の整数解（順序つき）
{
  let c = 0;
  for (let x = 1; x <= 2000; x++) for (let y = 1; y <= 2000; y++) {
    // 1/z = 1/2 - 1/x - 1/y = (xy - 2y - 2x)/(2xy)
    const nu = x * y - 2 * x - 2 * y;
    if (nu <= 0) continue;
    if ((2 * x * y) % nu === 0) c++;
  }
  rep(9, c, 46);
}

// 問10: 1..100 から，どの 2 つの数も一方が他方の 2 倍でも 3 倍でもないように選ぶ最大個数
{
  const N = 100;
  const nb = Array.from({ length: N + 1 }, () => []);
  for (let x = 1; x <= N; x++) for (const k of [2, 3]) if (x * k <= N) { nb[x].push(x * k); nb[x * k].push(x); }
  // 連結成分ごとに厳密な最大独立集合（分枝）を求める
  const comp = new Array(N + 1).fill(-1);
  const comps = [];
  for (let s = 1; s <= N; s++) if (comp[s] < 0) {
    const st = [s]; comp[s] = comps.length; const list = [];
    while (st.length) { const u = st.pop(); list.push(u); for (const v of nb[u]) if (comp[v] < 0) { comp[v] = comps.length; st.push(v); } }
    comps.push(list);
  }
  function mis(vs) {
    const alive = new Set(vs);
    function rec(set) {
      if (set.size === 0) return 0;
      let best = null, bd = -1;
      for (const u of set) { let dg = 0; for (const v of nb[u]) if (set.has(v)) dg++; if (dg > bd) { bd = dg; best = u; } }
      if (bd === 0) return set.size;
      const s1 = new Set(set); s1.delete(best);
      const s2 = new Set(set); s2.delete(best); for (const v of nb[best]) s2.delete(v);
      return Math.max(rec(s1), 1 + rec(s2));
    }
    return rec(alive);
  }
  let tot = 0;
  const parts = [];
  for (const c of comps) { const m = mis(c); tot += m; if (c.length > 1) parts.push(`${Math.min(...c)}:${c.length}->${m}`); }
  console.log('  成分（最小元:大きさ->最大独立集合）', parts.join(' '), '単独', comps.filter((c) => c.length === 1).length);
  rep(10, tot, 61);
}

// 問11: x^2 y^3 = 11664 のときの 3x+2y の最小値（x で細かく探索し，黄金分割で精密化）
{
  const h = (x) => 3 * x + 2 * Math.cbrt(11664 / (x * x));
  let bx = 0, bv = Infinity;
  for (let x = 0.01; x < 200; x += 0.001) { const v = h(x); if (v < bv) { bv = v; bx = x; } }
  let lo = bx - 0.01, hi = bx + 0.01;
  for (let i = 0; i < 200; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (h(m1) < h(m2)) hi = m2; else lo = m1; }
  const v = h((lo + hi) / 2);
  rep(11, v.toFixed(6), '30.000000', near(v, 30, 1e-6));
}

// 問12: 円に内接する四角形 ABCD，BC=CD，∠AED=44°，∠AFB=28° から ∠ACD
{
  // 単位円上の弧 AB=p, BC=q, CD=q, DA=r (p+2q+r=360)
  const rad = Math.PI / 180;
  const pts = (p, q) => {
    const r = 360 - p - 2 * q;
    const a = 0, b = p, c = p + q, d = p + 2 * q;
    return { r, P: [a, b, c, d].map((t) => [Math.cos(t * rad), Math.sin(t * rad)]) };
  };
  const inter = (P1, P2, P3, P4) => {
    const d1 = [P2[0] - P1[0], P2[1] - P1[1]], d2 = [P4[0] - P3[0], P4[1] - P3[1]];
    const det = d1[0] * (-d2[1]) - d1[1] * (-d2[0]);
    if (Math.abs(det) < 1e-12) return null;
    const rx = P3[0] - P1[0], ry = P3[1] - P1[1];
    const t = (rx * (-d2[1]) - ry * (-d2[0])) / det;
    return [P1[0] + t * d1[0], P1[1] + t * d1[1]];
  };
  const ang = (V, X, Y) => {
    const u = [X[0] - V[0], X[1] - V[1]], w = [Y[0] - V[0], Y[1] - V[1]];
    return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))))) / rad;
  };
  const resid = (p, q) => {
    const { r, P } = pts(p, q);
    if (r <= 0.0001 || p <= 0.0001 || q <= 0.0001) return null;
    const [A, B, C, D] = P;
    const E = inter(A, B, D, C), F = inter(A, D, B, C);
    if (!E || !F) return null;
    // E は AB と DC の延長の交点（B,C 側），F は AD と BC の延長の交点（D,C 側）
    const e = ang(E, A, D), f = ang(F, A, B);
    // 位置の条件：B は A と E の間，C は D と E の間，D は A と F の間，C は B と F の間
    const between = (X, Y, Z) => { const dxy = Math.hypot(X[0] - Y[0], X[1] - Y[1]), dyz = Math.hypot(Y[0] - Z[0], Y[1] - Z[1]), dxz = Math.hypot(X[0] - Z[0], X[1] - Z[1]); return near(dxy + dyz, dxz, 1e-9); };
    if (!(between(A, B, E) && between(D, C, E) && between(A, D, F) && between(B, C, F))) return null;
    return { e, f, acd: ang(C, A, D), p, q, r };
  };
  // 粗い全探索で (e,f) が目標に近い点を拾い，ニュートン法で精密化して解の集合を見る
  const sols = [];
  for (let p = 1; p < 358; p += 1) for (let q = 1; 2 * q + p < 359; q += 1) {
    const s = resid(p, q);
    if (s && Math.abs(s.e - 44) < 6 && Math.abs(s.f - 28) < 6) {
      let pp = p, qq = q;
      for (let it = 0; it < 60; it++) {
        const s0 = resid(pp, qq); if (!s0) break;
        const h = 1e-6;
        const sp = resid(pp + h, qq), sq = resid(pp, qq + h);
        if (!sp || !sq) break;
        const j11 = (sp.e - s0.e) / h, j12 = (sq.e - s0.e) / h, j21 = (sp.f - s0.f) / h, j22 = (sq.f - s0.f) / h;
        const dt = j11 * j22 - j12 * j21; if (Math.abs(dt) < 1e-12) break;
        const r1 = 44 - s0.e, r2 = 28 - s0.f;
        pp += (r1 * j22 - r2 * j12) / dt; qq += (j11 * r2 - j21 * r1) / dt;
      }
      const sf = resid(pp, qq);
      if (sf && near(sf.e, 44, 1e-6) && near(sf.f, 28, 1e-6) && !sols.some((z) => near(z.acd, sf.acd, 1e-4) && near(z.p, sf.p, 1e-3))) sols.push(sf);
    }
  }
  const acds = sols.map((z) => z.acd.toFixed(6));
  rep(12, `解${sols.length}個 ∠ACD=${acds.join(',')}`, 71, sols.length === 1 && near(sols[0].acd, 71, 1e-5));
}

console.log(res.every(Boolean) && res.length === 12 ? 'ALL OK' : 'SOME NG');
