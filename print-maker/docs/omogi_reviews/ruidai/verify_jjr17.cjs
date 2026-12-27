// jjr17 類題の独立検算（総当たり・数値計算）
'use strict';
let all = true;
function check(no, got, exp, tol) {
  const ok = Math.abs(got - exp) <= (tol || 1e-9);
  if (!ok) all = false;
  console.log('問' + no + ': ' + got + ' / ' + exp + (ok ? ' OK' : ' NG'));
}
const hyp = Math.hypot;
// 凸多角形を半平面 a x + b y <= c で切る
function clip(poly, a, b, c) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const f = a * p[0] + b * p[1] - c, g = a * q[0] + b * q[1] - c;
    if (f <= 0) out.push(p);
    if (f * g < 0) out.push([p[0] + (q[0] - p[0]) * f / (f - g), p[1] + (q[1] - p[1]) * f / (f - g)]);
  }
  return out;
}
const areaOf = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
// 三角形の各辺の内向き半平面 [a,b,c]（a x + b y <= c）
function sides(T) {
  return T.map((p, i) => {
    const q = T[(i + 1) % 3], r = T[(i + 2) % 3];
    let a = q[1] - p[1], b = p[0] - q[0], c = a * p[0] + b * p[1];
    if (a * r[0] + b * r[1] > c) { a = -a; b = -b; c = -c; }
    return [a, b, c];
  });
}

// 問1
{
  let s = 0;
  for (let n = 1; n <= 100000; n++) if (300 % n === 420 % n && 300 % n !== 0) s += n;
  check(1, s, 192);
}

// 問2 連続する正の奇数の和が 2024
{
  let s = 0;
  const ks = new Set();
  for (let a = 1; a <= 2024; a += 2) {
    let t = 0;
    for (let k = 1; t < 2024; k++) { t += a + 2 * (k - 1); if (t === 2024 && k >= 2) ks.add(k); }
  }
  for (const k of ks) s += k;
  check(2, s, 72);
}

// 問3 円柱（半径 6）の中の球 4 と球 3：上の球の位置（方位角）を全部調べて最低の高さ
{
  const c4 = [-2, 0, 4];
  let best = Infinity;
  for (let i = 0; i < 360000; i++) {
    const th = 2 * Math.PI * i / 360000, x = 3 * Math.cos(th), y = 3 * Math.sin(th);
    const d2 = (x - c4[0]) ** 2 + y * y;
    const up = 4 + Math.sqrt(49 - d2), down = 4 - Math.sqrt(49 - d2);
    if (down - 3 >= -1e-9) all = false; // 下側に入る位置はないはず
    if (up + 3 < best) best = up + 3;
  }
  check(3, best, 7 + 2 * Math.sqrt(6), 1e-8);
}

// 問4 n 以下の最大の平方数と最大の立方数が一致する n の和
{
  let s = 0, sq = 0, cu = 0;
  for (let n = 1; n <= 1000; n++) {
    if (Number.isInteger(Math.sqrt(n))) sq = n;
    if (Math.round(Math.cbrt(n)) ** 3 === n) cu = n;
    if (sq === cu) s += n;
  }
  check(4, s, 42810);
}

// 問5 13-14-15 の三角形と内心での点対称像の共通部分
{
  const B = [0, 0], C = [14, 0];
  const bx = (13 * 13 - 15 * 15 + 14 * 14) / 28;
  const A = [bx, Math.sqrt(169 - bx * bx)];
  if (Math.abs(hyp(A[0] - 14, A[1]) - 15) > 1e-9) all = false;
  const a = 14, b = 15, c = 13;
  const I = [0, 1].map(k => (a * A[k] + b * B[k] + c * C[k]) / (a + b + c));
  const T = [A, B, C];
  const U = T.map(p => [2 * I[0] - p[0], 2 * I[1] - p[1]]);
  let P = T;
  for (const h of sides(U)) P = clip(P, ...h);
  check(5, areaOf(P), 1168 / 21, 1e-8);
}

// 問6 隣り合う差の和を全順列でたす
{
  let total = 0, cnt = 0;
  const rec = (p, used) => {
    if (p.length === 6) { cnt++; for (let i = 1; i < 6; i++) total += Math.abs(p[i] - p[i - 1]); return; }
    for (let v = 1; v <= 6; v++) if (!(used & (1 << v))) rec(p.concat(v), used | (1 << v));
  };
  rec([], 0);
  if (cnt !== 720) all = false;
  check(6, total, 8400);
}

// 問7 1/x+1/y=1/z となる x<y<=100
{
  let cnt = 0;
  for (let x = 1; x <= 100; x++) for (let y = x + 1; y <= 100; y++) if ((x * y) % (x + y) === 0) cnt++;
  check(7, cnt, 60);
}

// 問8 直方体 1×2×3 の頂点の三角形の面積の 2 乗の和
{
  const V = [];
  for (const x of [0, 1]) for (const y of [0, 2]) for (const z of [0, 3]) V.push([x, y, z]);
  let s = 0, cnt = 0;
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) for (let k = j + 1; k < 8; k++) {
    const u = V[j].map((v, t) => v - V[i][t]), w = V[k].map((v, t) => v - V[i][t]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    s += (n[0] ** 2 + n[1] ** 2 + n[2] ** 2) / 4; cnt++;
  }
  if (cnt !== 56) all = false;
  check(8, s, 392);
}

// 問9 3 辺への距離が三角形の 3 辺になる点の部分の面積（6-8-10）
{
  const T = [[0, 0], [8, 0], [0, 6]];
  const H = sides(T).map(([a, b, c]) => { const n = hyp(a, b); return [a / n, b / n, c / n]; }); // 距離 = c - a x - b y
  let P = T;
  for (let i = 0; i < 3; i++) {
    const [j, k] = [0, 1, 2].filter(t => t !== i);
    // d_i <= d_j + d_k
    const a = -H[i][0] + H[j][0] + H[k][0], b = -H[i][1] + H[j][1] + H[k][1], c = -H[i][2] + H[j][2] + H[k][2];
    P = clip(P, a, b, c);
  }
  // 格子点の標本でも確かめる
  let hit = 0, N = 2000;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = 8 * (i + 0.5) / N, y = 6 * (j + 0.5) / N;
    if (x / 8 + y / 6 >= 1) continue;
    const d = H.map(([a, b, c]) => c - a * x - b * y);
    if (2 * Math.max(...d) < d[0] + d[1] + d[2]) hit++;
  }
  if (Math.abs(hit * 48 / N / N - 40 / 7) > 0.02) all = false;
  check(9, areaOf(P), 40 / 7, 1e-9);
}


// 問11 中心がどの辺の中点よりも近い点の体積（立方体 [-3,3]^3）
{
  const M = [];
  for (const s of [-3, 3]) for (const t of [-3, 3]) M.push([s, t, 0], [s, 0, t], [0, s, t]);
  if (M.length !== 12) all = false;
  // N は，標本点が境界の直線 |x|+|y|=3 に乗らない値にする
  const N = 1499, h = 6 / N;
  let vol = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = -3 + h * (i + 0.5), y = -3 + h * (j + 0.5);
    let lo = -3, hi = 3;
    for (const [a, b, c] of M) {
      // |P|^2 <= |P-M|^2  <=>  P・M <= |M|^2/2
      const rest = (a * a + b * b + c * c) / 2 - a * x - b * y;
      if (c > 0) hi = Math.min(hi, rest / c);
      else if (c < 0) lo = Math.max(lo, rest / c);
      else if (rest < 0) { lo = 1; hi = 0; }
    }
    if (hi > lo) vol += (hi - lo) * h * h;
  }
  check(11, vol, 54, 1e-3);
}

// 問12 5 人の席の交換を 4 回
{
  const sw = [];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) sw.push([i, j]);
  let cnt = 0;
  for (let m = 0; m < 10000; m++) {
    const p = [0, 1, 2, 3, 4];
    let x = m;
    for (let t = 0; t < 4; t++) { const [i, j] = sw[x % 10]; x = Math.floor(x / 10); [p[i], p[j]] = [p[j], p[i]]; }
    if (p.every((v, i) => v === i)) cnt++;
  }
  check(12, cnt / 10000, 17 / 500, 1e-12);
}

// 問10
{
  const got = (function () {
    let n = 0; for (let m = 0; m < 1024; m++) { const A = [], B = []; for (let i = 1; i <= 10; i++) ((m >> (i - 1)) & 1 ? A : B).push(i);
      if (A.length === 5 && A.filter((v, k) => v > B[k]).length === 2) n++; } return n; })();
  check(10, got, 42);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr17.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問10': '$42$ 通り',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(all ? 'ALL OK' : 'FAILED');
