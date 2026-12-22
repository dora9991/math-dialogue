// Independent brute-force / numeric check of the answers in x_omogi_jjr13.js
const fs = require('fs');
const path = require('path');
let SET;
new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr13.js'), 'utf8'))({ reg: o => { SET = o; } });
const items = SET.blocks[0].items;
let bad = 0;
function report(k, got, expected, inFile, extra) {
  const ok = Math.abs(got - expected) < 1e-7 && items[k - 1].a === inFile && (extra === undefined || extra);
  if (!ok) bad++;
  console.log(`問${k}: ${got} / ${items[k - 1].a} ${ok ? 'OK' : 'NG'}`);
}
const D2R = Math.PI / 180;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const angle = (a, o, b) => {
  const u = [a[0] - o[0], a[1] - o[1]], v = [b[0] - o[0], b[1] - o[1]];
  return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) / D2R;
};
const shoelace = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;
const isConvex = p => {
  const s = p.map((_, i) => {
    const a = p[i], b = p[(i + 1) % p.length], c = p[(i + 2) % p.length];
    return Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]));
  });
  return s.every(v => v === s[0]);
};
function* perms(a) {
  if (a.length <= 1) { yield a; return; }
  for (let i = 0; i < a.length; i++) for (const p of perms(a.slice(0, i).concat(a.slice(i + 1)))) yield [a[i], ...p];
}

// 1: circle through A(0,0), B(12,0) tangent to y = 9 (found numerically)
{
  let lo = -20, hi = 9;
  for (let i = 0; i < 200; i++) { const c = (lo + hi) / 2; if (Math.hypot(6, c) > 9 - c) hi = c; else lo = c; }
  const c = lo, r = 9 - c;
  const h = 2 * c;
  const E = [0, h], F = [12, h], T = [6, 9];
  report(1, shoelace([[0, 0], [12, 0], F, T, E]), 84, '$84$', Math.abs(dist(E, [6, c]) - r) < 1e-9 && h > 0 && h < 9);
}
// 2: days 0..5 = Mon..Sat
{
  let c = 0;
  for (const p of perms([0, 1, 2, 3, 4, 5])) { // p[person] = day
    const [a, b, cc, d, e] = p;
    if ([0, 1].includes(a) && [0, 1, 2].includes(b) && [1, 2, 3, 4].includes(cc) && Math.abs(d - e) !== 1) c++;
  }
  report(2, c, 42, '$42$ 通り');
}
// 3
{
  const sols = [];
  for (let n = 1; n <= 10000000; n++) {
    let m = n, s = 0;
    while (m) { s += m % 10; m = Math.floor(m / 10); }
    if (6 * s * s === n) sols.push(n);
  }
  report(3, sols[0], 1944, '$1944$', sols.length === 1);
}
// 4: all splits of 1..12 into A, B, C
{
  const sols = [];
  for (let code = 0; code < 3 ** 12; code++) {
    const g = [[], [], []];
    let c = code;
    for (let i = 1; i <= 12; i++) { g[c % 3].push(i); c = Math.floor(c / 3); }
    if (g.some(x => x.length !== 4)) continue;
    const [A, B, C] = g;
    const sum = x => x.reduce((p, q) => p + q, 0);
    const free = (x, m) => x.every((a, i) => x.slice(i + 1).every(b => (a + b) % m));
    if (sum(A) === 24 && sum(B) === 26 && free(A, 5) && free(B, 3)) sols.push(C.reduce((p, q) => p * q, 1));
  }
  report(4, sols[0], 1296, '$1296$', sols.length === 1);
}
// 5: build the pentagon numerically (choose PF = h so that the angles around P add to 360 degrees)
{
  const EJ = 6.5, JA = 4.5;
  const heights = h => [h, Math.sqrt(h * h - 7), Math.sqrt(h * h + 4), Math.sqrt(h * h + 11), Math.sqrt(h * h + 4.75)];
  const sides = [[5, 3], [4, 6], [5, 4], [3, 6], [EJ, JA]];
  const total = h => heights(h).reduce((s, d, i) => s + Math.atan(sides[i][0] / d) + Math.atan(sides[i][1] / d), 0);
  let lo = Math.sqrt(7) + 1e-9, hi = 100;
  const exists = total(lo) > 2 * Math.PI;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (total(m) > 2 * Math.PI) lo = m; else hi = m; }
  const d = heights(lo);
  // vertices: A, B, C, D, E by walking around P
  let th = 0;
  const V = [], feet = [];
  V.push([Math.hypot(d[0], sides[0][0]), 0]);
  for (let i = 0; i < 5; i++) {
    const a1 = Math.atan(sides[i][0] / d[i]), a2 = Math.atan(sides[i][1] / d[i]);
    feet.push([d[i] * Math.cos(th + a1), d[i] * Math.sin(th + a1)]);
    th += a1 + a2;
    const r = Math.hypot(d[i], sides[i][1]);
    V.push([r * Math.cos(th), r * Math.sin(th)]);
  }
  const closed = dist(V[0], V[5]) < 1e-8;
  V.pop();
  const lens = [8, 10, 9, 9, 11];
  const good = exists && closed && isConvex(V) && V.every((v, i) => Math.abs(dist(v, V[(i + 1) % 5]) - lens[i]) < 1e-8 &&
    Math.abs(angle(v, feet[i], [0, 0]) - 90) < 1e-7 && Math.abs(dist(v, feet[i]) - sides[i][0]) < 1e-8);
  report(5, dist(V[4], feet[4]), 13 / 2, '$\\frac{13}{2}$', good);
}
// 6
{
  let c = 0;
  const rec = (t, last) => {
    if (t === 12) { if (last !== 'R') c++; return; }
    if (t > 12) return;
    rec(t + 1, 'S');
    rec(t + 2, 'L');
    if (last && last !== 'R') rec(t + 1, 'R');
  };
  rec(0, '');
  report(6, c, 4023, '$4023$ 通り');
}
// 7: all real roots by sign changes
{
  const f = x => (x - 2) * (x - 3) * (x - 8) * (x - 12) - 4 * x * x;
  const roots = [];
  for (let x = -100; x < 100; x += 0.001) {
    if (f(x) * f(x + 0.001) < 0 || f(x) === 0) {
      let lo = x, hi = x + 0.001;
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
      roots.push(lo);
    }
  }
  const ex = (15 + Math.sqrt(129)) / 2;
  report(7, Math.max(...roots), ex, '$\\frac{15+\\sqrt{129}}{2}$', Math.abs(f(ex)) < 1e-8);
}
// 8: people 0=P 1=Q 2=R 3=S
{
  let c = 0;
  for (let code = 0; code < 3 ** 8; code++) {
    const r = [];
    let x = code;
    for (let i = 0; i < 8; i++) { r.push(x % 3); x = Math.floor(x / 3); }
    const n = [0, 1, 2].map(k => r.filter(v => v === k).length);
    if (n.every(v => v >= 2 && v <= 4) && r[0] !== r[1] && r[2] === r[3]) c++;
  }
  report(8, c, 564, '$564$ 通り');
}
// 9
{
  const B = [0, 0], D = [10, 0];
  const AB = 10 * Math.sin(24 * D2R) / Math.sin(72 * D2R);
  const A = [AB * Math.cos(48 * D2R), AB * Math.sin(48 * D2R)];
  const C = [10 - AB * Math.cos(12 * D2R), -AB * Math.sin(12 * D2R)];
  const good = isConvex([A, B, C, D]) && Math.abs(angle(A, D, B) - 24) < 1e-9 && Math.abs(dist(A, B) - dist(C, D)) < 1e-9 &&
    Math.abs(angle(B, D, C) - 12) < 1e-9;
  report(9, angle(B, A, C), 78, '$78^\\circ$', good);
}
// 10: BFS over all colourings (0 white, 1 red, 2 blue)
{
  const N = 12, pw = [...Array(N + 1)].map((_, i) => 3 ** i);
  const seen = new Uint8Array(pw[N]);
  seen[0] = 1;
  const q = [0];
  for (let h = 0; h < q.length; h++) {
    const s = q[h];
    const cells = [...Array(N)].map((_, i) => Math.floor(s / pw[i]) % 3);
    for (const [len, col] of [[3, 1], [2, 2]]) for (let i = 0; i + len <= N; i++) {
      let t = s;
      for (let j = i; j < i + len; j++) t += (col - cells[j]) * pw[j];
      if (!seen[t]) { seen[t] = 1; q.push(t); }
    }
  }
  const full = q.filter(s => { for (let i = 0; i < N; i++) if (Math.floor(s / pw[i]) % 3 === 0) return false; return true; }).length;
  report(10, full, 4047, '$4047$ 通り');
}
// 11: search all (x, y, z) with the given corner areas and concurrency
{
  // x = AF/AB, y = BD/BC, z = CE/CA.  z = 1 - 0.5/x, y = 0.1/(1-x), then solve z(1-y) = 0.2
  const sols = [];
  for (let i = 1; i < 1000000; i++) {
    const x = i / 1000000;
    const z = 1 - 0.5 / x, y = 0.1 / (1 - x);
    if (z <= 0 || y <= 0 || y >= 1) continue;
    const g = z * (1 - y) - 0.2;
    if (g > -1e-9) sols.push([x, y, z]);
  }
  const [x, y, z] = [0.75, 0.4, 1 / 3];
  const A = [1, 7], B = [0, 0], C = [8, 1];
  const lerp = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
  const F = lerp(A, B, x), D = lerp(B, C, y), E = lerp(C, A, z);
  const k = 10 / shoelace([A, B, C]);
  const areas = [shoelace([A, E, F]) * k, shoelace([B, F, D]) * k, shoelace([C, D, E]) * k];
  const meet = (P, Q, R, S) => {
    const d = (Q[0] - P[0]) * (S[1] - R[1]) - (Q[1] - P[1]) * (S[0] - R[0]);
    const t = ((R[0] - P[0]) * (S[1] - R[1]) - (R[1] - P[1]) * (S[0] - R[0])) / d;
    return lerp(P, Q, t);
  };
  const conc = dist(meet(A, D, B, E), meet(A, D, C, F)) < 1e-9;
  const uniq = sols.length >= 1 && sols.every(s => Math.abs(s[0] - 0.75) < 1e-3);
  report(11, dist(B, D) / dist(D, C), 2 / 3, '$\\frac{2}{3}$',
    conc && uniq && [5, 1, 2].every((v, i) => Math.abs(areas[i] - v) < 1e-9) && Math.abs(x * y * z - (1 - x) * (1 - y) * (1 - z)) < 1e-12);
}
// 12: set of reachable positions after k jumps
{
  const M = 12000;
  let cur = new Uint8Array(2 * M + 1);
  cur[M] = 1;
  let first = 0;
  for (let k = 1; k <= 105 && !first; k++) {
    const len = 2 * k - 1, nx = new Uint8Array(2 * M + 1);
    for (let i = 0; i <= 2 * M; i++) if (cur[i]) {
      if (i + len <= 2 * M) nx[i + len] = 1;
      if (i - len >= 0) nx[i - len] = 1;
    }
    cur = nx;
    if (cur[M + 9797]) first = k;
  }
  // M is larger than 105^2, so no reachable position was cut off
  report(12, first, 101, '$101$', M > 105 * 105);
}
console.log(bad ? `${bad} NG` : 'ALL OK');
