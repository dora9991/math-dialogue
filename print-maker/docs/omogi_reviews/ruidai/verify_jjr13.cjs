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

// 1
{ let x=0; for(let n=100;n<1000;n++){ const d=String(n).split('').map(Number); if(d[0]*d[1]*d[2]===12) x++; } if(x!==15){ console.log('NG 問1',x); process.exit(1); } console.log('OK 問1'); }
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
// 4: n = p * (100 - p) <= 2500, or n = 99 (prime case)
{
  let sum = 0;
  for (let n = 2; n <= 20000; n++) {
    let small = 2;
    while (n % small) small++;
    if (small + n / small === 100) sum += n;
  }
  report(4, sum, 10321, '$10321$');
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
  const used = Array(10).fill(false);
  const rec = i => {
    if (i === 10) { c++; return; }
    for (const d of [-1, 0, 1]) {
      const j = (i + d + 10) % 10;
      if (!used[j]) { used[j] = true; rec(i + 1); used[j] = false; }
    }
  };
  rec(0);
  report(6, c, 125, '$125$ 通り');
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
// 8: all edge sets of K7 with every degree 2
{
  const E = [];
  for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) E.push([i, j]);
  let c = 0;
  for (let m = 0; m < (1 << 21); m++) {
    const d = [0, 0, 0, 0, 0, 0, 0];
    for (let k = 0; k < 21; k++) if (m >> k & 1) { d[E[k][0]]++; d[E[k][1]]++; }
    if (d.every(v => v === 2)) c++;
  }
  report(8, c, 465, '$465$ 通り');
}
// 9: B = 40 degrees, search the angle A for which A, E, I, D are concyclic
{
  const build = a => {
    const B = [0, 0], C = [1, 0];
    const c = Math.sin((140 - a) * D2R) / Math.sin(a * D2R);
    const A = [c * Math.cos(40 * D2R), c * Math.sin(40 * D2R)];
    const la = dist(B, C), lb = dist(C, A), lc = dist(A, B);
    const I = [0, 1].map(k => (la * A[k] + lb * B[k] + lc * C[k]) / (la + lb + lc));
    const D = [0, 1].map(k => (la * A[k] + lc * C[k]) / (la + lc)); // on CA
    const E = [0, 1].map(k => (la * A[k] + lb * B[k]) / (la + lb)); // on AB
    return { A, B, C, D, E, I };
  };
  const g = a => { const o = build(a); return angle(o.E, o.A, o.D) + angle(o.E, o.I, o.D) - 180; };
  const roots = [];
  let prev = g(1);
  for (let a = 1.01; a < 139; a += 0.01) {
    const v = g(a);
    if (v * prev < 0) {
      let lo = a - 0.01, hi = a;
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; }
      roots.push(lo);
    }
    prev = v;
  }
  const o = build(roots[0]);
  report(9, angle(o.A, o.D, o.E), 70, '$70^\\circ$', roots.length === 1);
}
// 10: all results of 10 games
{
  const E = [];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) E.push([i, j]);
  const S = new Set();
  for (let m = 0; m < 1024; m++) {
    const w = [0, 0, 0, 0, 0];
    E.forEach(([i, j], k) => w[(m >> k & 1) ? i : j]++);
    S.add(w.join());
  }
  report(10, S.size, 291, '$291$ 通り');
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
// 12: check the 17 triples in the explanation, and that 18 triples are impossible
{
  const list = items[11].e.match(/(?<![0-9])[0-9]{2}[0-9X](?![0-9])/g).map(s => [...s].map(c => c === 'X' ? 10 : +c));
  const used = new Set();
  let valid = list.length === 17;
  for (const t of list) for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
    const a = Math.min(t[i], t[j]), b = Math.max(t[i], t[j]), key = a + '-' + b;
    if (a === b || used.has(key)) valid = false;
    used.add(key);
  }
  // per-person bound gives at most 18; 18 triples would leave exactly one pair unused,
  // and then every person would need an even number of used pairs
  const bound = Math.floor(11 * Math.floor(10 / 2) / 3);
  let possible18 = false;
  for (let a = 0; a < 11; a++) for (let b = a + 1; b < 11; b++) {
    const deg = Array(11).fill(10);
    deg[a]--; deg[b]--;
    if (deg.every(d => d % 2 === 0)) possible18 = true;
  }
  report(12, possible18 ? bound : bound - 1, 17, '$17$ 個', valid && bound === 18);
}
console.log(bad ? `${bad} NG` : 'ALL OK');
