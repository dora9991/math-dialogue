// jr22 の答えの独立検算
const path = require('path');
let data = null;
global.GK = { reg: (o) => { data = o; } };
require(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr22.js'));
const items = data.blocks[0].items;
let allOk = true;
function report(k, computed, expected, str, ok) {
  const good = ok && items[k - 1].a === str;
  if (!good) allOk = false;
  console.log(`問${k}: ${computed} / ${expected} ${good ? 'OK' : 'NG'}`);
}
const near = (x, y, e) => Math.abs(x - y) < (e || 1e-9);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// 問1: 座標で垂線の足と内心を作る
{
  const C = [0, 0], A = [15, 0], B = [0, 20];
  const t = ((C[0] - A[0]) * (B[0] - A[0]) + (C[1] - A[1]) * (B[1] - A[1])) / dist(A, B) ** 2;
  const H = [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])];
  const inc = (P, Q, R) => {
    const p = dist(Q, R), q = dist(R, P), r = dist(P, Q);
    return [0, 1].map((k) => (p * P[k] + q * Q[k] + r * R[k]) / (p + q + r));
  };
  const d = dist(inc(C, A, H), inc(C, B, H)), e = 5 * Math.SQRT2;
  report(1, d, e, '$5\\sqrt{2}$', near(d, e));
}
// 問2: AB=c, AC=1.5c (二等分線の比), BC=10 の三角形で AD=c を二分法で解く
{
  const f = (c) => {
    const b = 1.5 * c, x = (c * c + 100 - b * b) / 20, y = Math.sqrt(c * c - x * x);
    return Math.hypot(x - 4, y) - c;
  };
  const rs = [];
  for (let i = 0; i < 1599; i++) {
    let lo = 4.001 + i * 0.01, hi = lo + 0.01;
    if (!(f(lo) * f(hi) < 0)) continue;
    const s = f(lo);
    for (let j = 0; j < 70; j++) { const m = (lo + hi) / 2; if (f(m) * s > 0) lo = m; else hi = m; }
    rs.push(lo);
  }
  const e = 4 * Math.sqrt(3);
  report(2, rs.join(), e, '$4\\sqrt{3}$', rs.length === 1 && near(rs[0], e));
}
// 問3
{
  let best = 0;
  for (let n = 1; n <= 3000; n++) {
    let c = 0;
    for (let x = 0; 7 * x <= n; x++) if ((n - 7 * x) % 11 === 0) c++;
    if (c === 3) best = n;
  }
  report(3, best, 290, '$290$', best === 290);
}
// 問4
{
  let n = 1;
  for (; ; n++) { const r = n % 5; if (r > 0 && n % 7 === 2 * r && n % 11 === 3 * r) break; }
  report(4, n, 328, '$328$', n === 328);
}
// 問5: 個数が 40 となる n（大きい n では必ず 40 を超えるので 5000 まで）
{
  const res = [];
  for (let n = 1; n <= 5000; n++) {
    let c = 0;
    for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) c++;
    if (c === 40) res.push(n);
  }
  report(5, res.join(), '9 個', '$9$ 個', res.length === 9 && res[8] === 150);
}
// 問6: 7! 通りを全部調べる
{
  let cnt = 0;
  (function rec(a, used) {
    const n = a.length;
    if (n >= 3 && (a[n - 3] - a[n - 2]) * (a[n - 2] - a[n - 1]) > 0) return;
    if (n === 7) { cnt++; return; }
    for (let v = 1; v <= 7; v++) if (!((used >> v) & 1)) rec(a.concat(v), used | (1 << v));
  })([], 0);
  report(6, cnt, 544, '$544$ 通り', cnt === 544);
}
// 問7: AM 上の点を二分法で
{
  const B = [0, 0], C = [8, 0];
  const ax = (49 + 64 - 81) / 16; const A = [ax, Math.sqrt(49 - ax * ax)];
  const M = [4, 0];
  const angle = (P, Q, R) => {
    const u = [P[0] - Q[0], P[1] - Q[1]], v = [R[0] - Q[0], R[1] - Q[1]];
    return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v));
  };
  const at = (t) => [A[0] + t * (M[0] - A[0]), A[1] + t * (M[1] - A[1])];
  const f = (t) => angle(B, at(t), C) + angle(B, A, C) - Math.PI;
  let mono = true;
  for (let i = 1; i < 999; i++) if (f(i / 1000) > f((i + 1) / 1000)) mono = false;
  let lo = 1e-9, hi = 1 - 1e-9;
  for (let j = 0; j < 80; j++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; }
  const AP = Math.hypot(at(lo)[0] - A[0], at(lo)[1] - A[1]);
  report(7, AP, 33 / 7, '$\\frac{33}{7}$', mono && near(AP, 33 / 7));
}
// 問8: 5^5 通りを全部調べる
{
  let cnt = 0;
  for (let code = 0; code < 3125; code++) {
    const f = []; let x = code;
    for (let i = 0; i < 5; i++) { f.push(x % 5); x = Math.floor(x / 5); }
    if (f.every((v) => f[f[v]] === f[v])) cnt++;
  }
  report(8, cnt, 756, '$756$ 通り', cnt === 756);
}
// 問9: a^2<580, b^2<544, 2bc<580
{
  const cs = new Set(); const tr = [];
  for (let a = 1; a <= 24; a++) for (let b = 1; b <= 23; b++) for (let c = 1; c <= 300; c++)
    if (a * a + 2 * b * c === 580 && b * b + 2 * c * a === 544) { cs.add(c); tr.push([a, b, c].join(' ')); }
  const s = [...cs].sort((x, y) => x - y).join(',');
  report(9, s, '8,12,20', '$8,\\ 12,\\ 20$', s === '8,12,20' && tr.length === 3);
}
// 問10
{
  const set = new Set();
  for (let x = 0; x < 1000; x++) set.add((x * x) % 1000);
  report(10, set.size, 159, '$159$ 個', set.size === 159);
}
// 問11: n=1..10 を全列挙して式と比べる
{
  let ok = true; const vals = [];
  for (let n = 1; n <= 10; n++) {
    let c = 0;
    (function rec(p, m, h) {
      if (h < 0 || h > 4) return;
      if (p === n && m === n) { c++; return; }
      if (p < n) rec(p + 1, m, h + 1);
      if (m < n) rec(p, m + 1, h - 1);
    })(0, 0, 0);
    vals.push(c);
    if (c !== (3 ** (n - 1) + 1) / 2) ok = false;
  }
  report(11, vals.join(), '(3^(n-1)+1)/2', '$\\frac{3^{n-1}+1}{2}$ 通り', ok);
}
// 問12: 上から（直接最小化）と下から（和が 0 の 3 ベクトルによる下界）で挟む
{
  const V = [[0, 0], [1, 0], [0.5, Math.sqrt(3) / 2]], W = [3, 4, 5];
  const f = (p) => W.reduce((s, w, i) => s + w * dist(p, V[i]), 0);
  let p = [0.5, 0.3], h = 0.3;
  while (h > 1e-10) {
    let moved = false;
    for (let i = 0; i < 16; i++) {
      const q = [p[0] + h * Math.cos((i * Math.PI) / 8), p[1] + h * Math.sin((i * Math.PI) / 8)];
      if (f(q) < f(p) - 1e-13) { p = q; moved = true; }
    }
    if (!moved) h /= 2;
  }
  // |v_i|=W_i, v_1+v_2+v_3=0 なら f(P) >= Σ v_i·(V_i - P) = Σ v_i·V_i
  let low = 0;
  for (let i = 0; i < 360000; i++) {
    const t = (i * Math.PI) / 180000;
    for (const s of [1, -1]) {
      const a = [3 * Math.cos(t), 3 * Math.sin(t)], b = [4 * Math.cos(t + (s * Math.PI) / 2), 4 * Math.sin(t + (s * Math.PI) / 2)];
      const c = [-a[0] - b[0], -a[1] - b[1]];
      low = Math.max(low, [a, b, c].reduce((u, v, k) => u + v[0] * V[k][0] + v[1] * V[k][1], 0));
    }
  }
  const e = Math.sqrt(25 + 12 * Math.sqrt(3));
  report(12, f(p), e, '$\\sqrt{25+12\\sqrt{3}}$', near(f(p), e, 1e-7) && near(low, e, 1e-7));
}
console.log(allOk && items.length === 12 ? 'ALL OK' : 'NG');
