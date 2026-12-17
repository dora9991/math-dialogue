'use strict';
// verify_jjmo5: 各問を総当たり・座標・数値で独立に計算する
const res = [];
const near = (a, b) => Math.abs(a - b) < 1e-9;
function rep(k, computed, expected, ok) {
  const good = ok === undefined ? computed === expected : ok;
  res.push(good);
  console.log(`問${k}: ${computed} / ${expected} ${good ? 'OK' : 'NG'}`);
}

// 問1: x^2-4x+1=0 の両方の根で x^4+1/x^4
{
  const roots = [2 + Math.sqrt(3), 2 - Math.sqrt(3)];
  const vals = roots.map((x) => x ** 4 + 1 / x ** 4);
  rep(1, vals.map((v) => v.toFixed(6)).join(','), '194', near(vals[0], 194) && near(vals[1], 194) || (Math.abs(vals[0] - 194) < 1e-6 && Math.abs(vals[1] - 194) < 1e-6));
  // x^2-4x+1=0 を確かめる
  if (roots.some((x) => Math.abs(x * x - 4 * x + 1) > 1e-9)) throw new Error('root');
}

// 問2: 1..300 で約数の個数が奇数のものの総和
{
  let s = 0;
  for (let n = 1; n <= 300; n++) {
    let c = 0;
    for (let d = 1; d <= n; d++) if (n % d === 0) c++;
    if (c % 2 === 1) s += n;
  }
  rep(2, s, 1785);
}

// 問3: 1..10 から 3 枚，どの 2 枚も連続せず，和が偶数
{
  let c = 0;
  for (let a = 1; a <= 10; a++) for (let b = a + 1; b <= 10; b++) for (let d = b + 1; d <= 10; d++) {
    if (b - a === 1 || d - b === 1 || d - a === 1) continue;
    if ((a + b + d) % 2 === 0) c++;
  }
  rep(3, c, 28);
}

// 問4: 折れ線 O P1 ... P5 を座標で作る（各線分 1，P1,P3,P5 は OX 上，P2,P4 は OY 上）
{
  const th = 12 * Math.PI / 180;
  const dirs = [[1, 0], [Math.cos(th), Math.sin(th)]]; // OX, OY
  const O = [0, 0];
  const pts = [O, [1, 0]];
  // P_{k+1} を，P_k から距離 1 の，指定の半直線上の点のうち P_{k-1} でも O でもない方として求める
  for (let k = 1; k <= 4; k++) {
    const d = dirs[k % 2]; // k=1 -> P2 on OY, k=2 -> P3 on OX ...
    const P = pts[k];
    // t*d with |t d - P|=1: t^2 - 2 t (d.P) + |P|^2 - 1 = 0
    const dp = d[0] * P[0] + d[1] * P[1], pp = P[0] ** 2 + P[1] ** 2;
    const disc = dp * dp - (pp - 1);
    const ts = [dp + Math.sqrt(disc), dp - Math.sqrt(disc)];
    const cands = ts.filter((t) => t > 1e-9).map((t) => [t * d[0], t * d[1]]).filter((Q) => Math.hypot(Q[0] - pts[k - 1][0], Q[1] - pts[k - 1][1]) > 1e-9);
    if (cands.length !== 1) throw new Error('not unique at ' + k + ' ' + cands.length);
    pts.push(cands[0]);
  }
  const [, P1, P2, P3, P4, P5] = pts;
  const ang = (V, A, B) => {
    const u = [A[0] - V[0], A[1] - V[1]], w = [B[0] - V[0], B[1] - V[1]];
    return Math.acos((u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))) * 180 / Math.PI;
  };
  const x = ang(P4, P3, P5);
  rep(4, x.toFixed(9), 84, near(x, 84));
}

// 問5: 4 時台，12 の方向から測った角度の和が 360° になる時刻（1/1000 分刻みで探索）
{
  const hits = [];
  for (let i = 0; i < 60000; i++) {
    const x = i / 1000; // 分
    const m = 6 * x, h = 120 + 0.5 * x;
    if (Math.abs(m - h) < 1e-12) continue; // 重なる
    const sum = (m + h) % 360;
    if (Math.abs(sum) < 1e-9 || Math.abs(sum - 360) < 1e-9) hits.push(x);
  }
  // 粗い探索で符号変化を見る（解の個数 = 1 を確認）
  let cnt = 0, prev = null;
  for (let i = 0; i <= 600000; i++) {
    const x = i / 10000;
    const f = ((6 * x + 120 + 0.5 * x) % 360) - 0; // 0..360
    const g = 6 * x + 120 + 0.5 * x - 360; // 0 になる所
    if (prev !== null && prev * g < 0) cnt++;
    prev = g;
  }
  // 解 g=0: 6.5x = 240
  let lo = 0, hi = 60;
  for (let it = 0; it < 200; it++) { const mid = (lo + hi) / 2; if (6.5 * mid + 120 - 360 < 0) lo = mid; else hi = mid; }
  rep(5, `${lo.toFixed(9)} (交差${cnt}回)`, 480 / 13, near(lo, 480 / 13) && cnt === 1);
}

// 問6: 4 円の共通部分の面積を数値積分（適応シンプソン）
{
  const s = 6;
  const top = (x) => Math.min(Math.sqrt(Math.max(0, s * s - x * x)), Math.sqrt(Math.max(0, s * s - (s - x) ** 2)));
  const bot = (x) => Math.max(s - Math.sqrt(Math.max(0, s * s - x * x)), s - Math.sqrt(Math.max(0, s * s - (s - x) ** 2)));
  const f = (x) => Math.max(0, top(x) - bot(x));
  const simpson = (a, b, fa, fm, fb) => (b - a) / 6 * (fa + 4 * fm + fb);
  function adapt(a, b, fa, fm, fb, whole, eps, depth) {
    const m = (a + b) / 2, lm = (a + m) / 2, rm = (m + b) / 2;
    const flm = f(lm), frm = f(rm);
    const left = simpson(a, m, fa, flm, fm), right = simpson(m, b, fm, frm, fb);
    if (depth <= 0 || Math.abs(left + right - whole) < 15 * eps) return left + right + (left + right - whole) / 15;
    return adapt(a, m, fa, flm, fm, left, eps / 2, depth - 1) + adapt(m, b, fm, frm, fb, right, eps / 2, depth - 1);
  }
  const m = s / 2;
  const half = (a, b) => adapt(a, b, f(a), f((a + b) / 2), f(b), simpson(a, b, f(a), f((a + b) / 2), f(b)), 1e-13, 50);
  const area = half(0, m) + half(m, s);
  const exact = 36 + 12 * Math.PI - 36 * Math.sqrt(3);
  rep(6, area.toFixed(8), exact.toFixed(8), Math.abs(area - exact) < 1e-7);
}

// 問7: 長さ 12，1 がちょうど 6 個，1 のかたまり（連続部分）がちょうど 3 組
{
  let c = 0;
  for (let m = 0; m < 4096; m++) {
    const b = []; for (let i = 0; i < 12; i++) b.push((m >> i) & 1);
    if (b.reduce((p, q) => p + q, 0) !== 6) continue;
    let runs = 0;
    for (let i = 0; i < 12; i++) if (b[i] === 1 && (i === 0 || b[i - 1] === 0)) runs++;
    if (runs === 3) c++;
  }
  rep(7, c, 350);
}

// 問8: a1=2,a2=5,a_{n+2}=a_{n+1}+a_n, a_2026 mod 9（BigInt で実際に 2026 項まで作る）
{
  let a = 2n, b = 5n;
  for (let n = 3; n <= 2026; n++) { const c = a + b; a = b; b = c; }
  rep(8, Number(b % 9n), 5);
}

// 問9: 立方体 ABCD-EFGH（一辺 6）で A から平面 BDG までの距離
{
  const A = [0, 0, 0], B = [6, 0, 0], D = [0, 6, 0], G = [6, 6, 6];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const n = cross(sub(D, B), sub(G, B));
  const dist = Math.abs(n[0] * (A[0] - B[0]) + n[1] * (A[1] - B[1]) + n[2] * (A[2] - B[2])) / Math.hypot(...n);
  rep(9, dist.toFixed(9), (2 * Math.sqrt(3)).toFixed(9), near(dist, 2 * Math.sqrt(3)));
}

// 問10: 4 桁で各位の積がちょうど 360
{
  let c = 0;
  for (let n = 1000; n <= 9999; n++) {
    const p = String(n).split('').reduce((q, d) => q * Number(d), 1);
    if (p === 360) c++;
  }
  rep(10, c, 96);
}

// 問11: 8 点，三角形を作らない辺集合の最大本数（全探索：辺を順に入れる/入れない）
{
  const V = 8, edges = [];
  for (let i = 0; i < V; i++) for (let j = i + 1; j < V; j++) edges.push([i, j]);
  const adj = new Array(V).fill(0);
  let best = 0;
  function dfs(k, cnt) {
    if (cnt + (edges.length - k) <= best) return;
    if (k === edges.length) { if (cnt > best) best = cnt; return; }
    const [i, j] = edges[k];
    if ((adj[i] & adj[j]) === 0) { adj[i] |= 1 << j; adj[j] |= 1 << i; dfs(k + 1, cnt + 1); adj[i] &= ~(1 << j); adj[j] &= ~(1 << i); }
    dfs(k + 1, cnt);
  }
  dfs(0, 0);
  rep(11, best, 16);
}

// 問12: 取る個数 2,5,6 の石取り，1..100 で後手必勝の N の個数（ミニマックス）
{
  const w = [false];
  for (let n = 1; n <= 100; n++) w[n] = [2, 5, 6].some((k) => n >= k && !w[n - k]);
  let c = 0;
  for (let n = 1; n <= 100; n++) if (!w[n]) c++;
  rep(12, c, 37);
}

console.log(res.every(Boolean) && res.length === 12 ? 'ALL OK' : 'SOME NG');
