// jjr18 類題の独立検算（総当たり・数値計算）
'use strict';
let all = true;
function check(no, got, exp, tol) {
  const ok = Math.abs(got - exp) <= (tol || 1e-9);
  if (!ok) all = false;
  console.log('問' + no + ': ' + got + ' / ' + exp + (ok ? ' OK' : ' NG'));
}
const hyp = Math.hypot;
function incenter(P, Q, R) {
  const p = hyp(Q[0] - R[0], Q[1] - R[1]), q = hyp(P[0] - R[0], P[1] - R[1]), r = hyp(P[0] - Q[0], P[1] - Q[1]);
  return [(p * P[0] + q * Q[0] + r * R[0]) / (p + q + r), (p * P[1] + q * Q[1] + r * R[1]) / (p + q + r)];
}

// 問1 回転で通過する面積：A からの距離 r ごとに角の集合を調べて積分
{
  const V = [[0, 0], [2, 0], [3, Math.sqrt(3)], [1, Math.sqrt(3)]];
  const inside = (x, y) => V.every((p, i) => {
    const q = V[(i + 1) % 4];
    return (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]) >= -1e-12;
  });
  const R = Math.max(...V.map(p => hyp(p[0], p[1])));
  // 30°（対角線 AC の向き）が標本に必ず入るようにとる（r が AC に近いと弧がとても短い）
  const N = 4000, M = 6000, t0 = Math.PI / 6 - 0.9, t1 = Math.PI / 6 + 0.9;
  let area = 0, gaps = 0;
  for (let i = 0; i < N; i++) {
    const r = R * (i + 0.5) / N;
    const hit = t => inside(r * Math.cos(t), r * Math.sin(t));
    let first = -1, last = -1, n = 0;
    for (let j = 0; j <= M; j++) if (hit(t0 + (t1 - t0) * j / M)) { if (first < 0) first = j; last = j; n++; }
    if (first < 0) continue;
    if (n !== last - first + 1) gaps++;
    const edge = (a, b) => { for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (hit(m)) b = m; else a = m; } return b; };
    const d = (t1 - t0) / M;
    const lo = edge(t0 + d * (first - 1), t0 + d * first);
    const hi = edge(t0 + d * (last + 1), t0 + d * last);
    area += r * (hi - lo + Math.PI / 2) * (R / N);
  }
  if (gaps) all = false;
  check(1, area, 3 * Math.PI + 2 * Math.sqrt(3), 1e-4);
}

// 問2 L(n)=L(n+6) となる最小の n
{
  const g = (a, b) => (b ? g(b, a % b) : a);
  const L = [1n, 1n];
  for (let i = 2n; i <= 200n; i++) L.push(L[L.length - 1] / g(L[L.length - 1], i) * i);
  let n = 1; while (L[n] !== L[n + 6]) n++;
  check(2, n, 89);
}

// 問3 7 で割ると 6 余る立方数の 20 番目
{
  const list = [];
  for (let n = 1; list.length < 20; n++) if ((n * n * n) % 7 === 6) list.push(n);
  check(3, list[19], 47);
}

// 問4 5-7-8 の三角形の周と面積を 2 等分する直線：周上の点 P と，周を半分進んだ点 Q を結んで全部調べる
{
  const bx = (25 + 64 - 49) / 10; // AB=5, CA=8
  const T = [[0, 0], [5, 0], [bx, Math.sqrt(64 - bx * bx)]];
  const len = T.map((p, i) => hyp(T[(i + 1) % 3][0] - p[0], T[(i + 1) % 3][1] - p[1]));
  if (Math.abs(len[1] - 7) > 1e-9 || Math.abs(len[2] - 8) > 1e-9) all = false;
  const at = t => {
    t %= 20;
    let i = 0;
    while (t > len[i]) { t -= len[i]; i++; }
    const p = T[i], q = T[(i + 1) % 3];
    return { i, pt: [p[0] + (q[0] - p[0]) * t / len[i], p[1] + (q[1] - p[1]) * t / len[i]] };
  };
  const shoe = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  const half = shoe(T) / 2;
  const f = t => {
    const P = at(t), Q = at(t + 10);
    const poly = [P.pt];
    for (let i = P.i; i !== Q.i; i = (i + 1) % 3) poly.push(T[(i + 1) % 3]);
    poly.push(Q.pt);
    return { d: shoe(poly) - half, l: hyp(P.pt[0] - Q.pt[0], P.pt[1] - Q.pt[1]) };
  };
  // t in [0,10) で直線が 1 回ずつ現れる
  const roots = [], N = 100000, t0 = 1e-7;
  for (let i = 0; i < N; i++) {
    let a = t0 + 10 * i / N, b = t0 + 10 * (i + 1) / N;
    if (f(a).d * f(b).d < 0) {
      for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (f(a).d * f(m).d <= 0) b = m; else a = m; }
      roots.push(a);
    }
  }
  if (roots.length !== 1) all = false;
  check(4, f(roots[0]).l, 2 * Math.sqrt(10), 1e-8);
}

// 問5 内心と重心の高さが一致する AC=x を探す
{
  const f = x => {
    const c = x + 2, b = x, bx = (c * c - b * b + 49) / 14;
    const A = [bx, Math.sqrt(c * c - bx * bx)];
    return { d: incenter(A, [0, 0], [7, 0])[1] - A[1] / 3, area: 7 * A[1] / 2 };
  };
  const roots = [];
  const lo = 2.5001, hi = 200, N = 200000;
  for (let i = 0; i < N; i++) {
    let a = lo + (hi - lo) * i / N, b = lo + (hi - lo) * (i + 1) / N;
    if (f(a).d * f(b).d < 0) {
      for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (f(a).d * f(m).d <= 0) b = m; else a = m; }
      roots.push(a);
    }
  }
  if (roots.length !== 1) all = false;
  check(5, f(roots[0]).area, 21 * Math.sqrt(15) / 4, 1e-7);
}


// 問7 勝ち点が連続する 6 整数になるときの引き分け数の最大
{
  const games = [];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) games.push([i, j]);
  let best = -1;
  const p = [0, 0, 0, 0, 0, 0];
  const rec = (k, d) => {
    if (k === 15) {
      if (d <= best) return;
      const s = p.slice().sort((a, b) => a - b);
      for (let i = 1; i < 6; i++) if (s[i] !== s[i - 1] + 1) return;
      best = d; return;
    }
    const [i, j] = games[k];
    p[i] += 3; rec(k + 1, d); p[i] -= 3;
    p[j] += 3; rec(k + 1, d); p[j] -= 3;
    p[i]++; p[j]++; rec(k + 1, d + 1); p[i]--; p[j]--;
  };
  rec(0, 0);
  check(7, best, 6);
}

// 問8 平方数でなく m^3 | n^2
{
  let sum = 0;
  for (let n = 1; n <= 3000000; n++) {
    let m = Math.floor(Math.sqrt(n));
    if (m * m === n) continue;
    if ((n * n) % (m * m * m) === 0) sum += n;
  }
  check(8, sum, 37);
}

// 問9 3 日間の組分け
{
  const parts = [];
  const rec = (rest, groups) => {
    if (rest.length === 0) { parts.push(groups); return; }
    const [a, ...r] = rest;
    for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++)
      rec(r.filter((_, k) => k !== i && k !== j), groups.concat([[a, r[i], r[j]]]));
  };
  rec([0, 1, 2, 3, 4, 5, 6, 7, 8], []);
  const masks = parts.map(g => {
    const s = new Set();
    for (const t of g) for (const [x, y] of [[t[0], t[1]], [t[0], t[2]], [t[1], t[2]]]) s.add(x * 9 + y);
    return s;
  });
  const n = parts.length;
  const dis = masks.map(a => masks.map(b => ![...a].some(v => b.has(v))));
  let cnt = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (dis[i][j])
    for (let k = 0; k < n; k++) if (dis[i][k] && dis[j][k]) cnt++;
  check(9, cnt / n ** 3, 9 / 9800, 1e-12);
}

// 問10 正六角錐：外接球と内接球の中心が一致する高さ h を数値で求める
{
  const diff = h => {
    const zc = (h * h - 4) / (2 * h);
    const r = h * Math.sqrt(3) / (Math.sqrt(3) + Math.sqrt(3 + h * h));
    return zc - r;
  };
  let a = 0.1, b = 100;
  for (let k = 0; k < 200; k++) { const m = (a + b) / 2; if (diff(a) * diff(m) <= 0) b = m; else a = m; }
  const h = a, P = [0, 0, (h * h - 4) / (2 * h)];
  const V = [...Array(6)].map((_, i) => [2 * Math.cos(i * Math.PI / 3), 2 * Math.sin(i * Math.PI / 3), 0]);
  const O = [0, 0, h];
  const sub = (x, y) => x.map((v, i) => v - y[i]);
  const dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const cross = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const dists = [P[2]];
  for (let i = 0; i < 6; i++) {
    const n = cross(sub(V[i], O), sub(V[(i + 1) % 6], O));
    dists.push(Math.abs(dot(n, sub(P, O))) / Math.sqrt(dot(n, n)));
  }
  const radii = V.concat([O]).map(v => Math.sqrt(dot(sub(v, P), sub(v, P))));
  if (Math.max(...dists) - Math.min(...dists) > 1e-9 || Math.max(...radii) - Math.min(...radii) > 1e-9) all = false;
  const u = sub(V[0], O), w = sub(V[1], O);
  check(10, Math.acos(dot(u, w) / dot(u, u)) * 180 / Math.PI, 30, 1e-7);
}

// 問11 立方体の辺の両端を 1 ずつ増やす操作を 10 回
{
  const edges = [];
  for (let v = 0; v < 8; v++) for (const b of [1, 2, 4]) if (!(v & b)) edges.push(21 ** v + 21 ** (v | b));
  let S = new Set([0]);
  for (let t = 0; t < 10; t++) {
    const T = new Set();
    for (const s of S) for (const e of edges) T.add(s + e);
    S = T;
  }
  check(11, S.size, 61776);
}

// 問12 a|2b+1, b|2c+1, c|2a+1
{
  const div = n => { const r = []; for (let d = 1; d * d <= n; d++) if (n % d === 0) { r.push(d); if (d * d !== n) r.push(n / d); } return r; };
  let cnt = 0, max = 0;
  for (let b = 1; b <= 100000; b++)
    for (const a of div(2 * b + 1))
      for (const c of div(2 * a + 1))
        if ((2 * c + 1) % b === 0) { cnt++; max = Math.max(max, a, b, c); }
  if (max > 100) all = false;
  check(12, cnt, 13);
}

// 問6
{
  const got = (function () {
    let n = 0; const rec = used => { if (used.length === 4) { if (used.every(x => used.includes(x - 1) || used.includes(x + 1))) n++; return; }
      for (let s = 0; s < 10; s++) if (!used.includes(s)) rec([...used, s]); }; rec([]); return n; })();
  check(6, got, 672);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr18.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問6': '$672$ 通り',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(all ? 'ALL OK' : 'FAILED');
