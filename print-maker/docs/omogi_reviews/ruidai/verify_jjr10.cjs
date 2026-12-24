// jjr10: independent brute-force / numeric check of every answer
const fs = require('fs'), path = require('path');
let item = [];
global.GK = { reg: (o) => { item = o.blocks[0].items; } };
eval(fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr10.js'), 'utf8'));
let bad = 0;
function check(k, got, exp, text) {
  const ok = JSON.stringify(got) === JSON.stringify(exp) && item[k - 1].a === text;
  if (!ok) bad++;
  console.log('問' + k + ': ' + JSON.stringify(got) + ' / ' + item[k - 1].a + (ok ? ' OK' : ' NG'));
}
const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const cross = (u, v) => u[0] * v[1] - u[1] * v[0];
const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const meet = (p, q, r, s) => {
  const d = sub(q, p), e = sub(s, r), t = cross(sub(r, p), e) / cross(d, e);
  return [p[0] + t * d[0], p[1] + t * d[1]];
};
const tri = (a, b, c) => Math.abs(cross(sub(b, a), sub(c, a))) / 2;
const nd = (n) => { let c = 0; for (let d = 1; d <= n; d++) if (n % d === 0) c++; return c; };
const ds = (n) => String(n).split('').reduce((s, c) => s + +c, 0);

// 1
{
  const r = [];
  for (let n = 1; n <= 100000; n++) if (Math.floor(n / 5) * (n % 9) === 24) r.push(n);
  check(1, r, [17, 24, 31], '$17,\\ 24,\\ 31$');
}
// 2
{
  let c = 0;
  for (let n = 1; n <= 2000; n++) {
    let ok = true;
    for (let d = 17; d <= n; d += 2) if (n % d === 0) { ok = false; break; }
    if (ok) c++;
  }
  check(2, c, 71, '$71$ 個');
}
// 3: regular hexagon of side s; find s and P from the three areas (Newton), check uniqueness/inside
{
  const V = (s) => [0, 1, 2, 3, 4, 5].map((i) => [s * Math.cos(Math.PI * i / 3), s * Math.sin(Math.PI * i / 3)]);
  const f = ([s, x, y]) => {
    const v = V(s);
    return [4, 5, 9].map((a, i) => cross(sub(v[i + 1], v[i]), sub([x, y], v[i])) / 2 - a);
  };
  const sols = new Set();
  for (const s0 of [1, 2, 4, 6, 10]) for (const x0 of [-1, 0, 1]) for (const y0 of [-1, 0, 1]) {
    let z = [s0, x0, y0];
    for (let it = 0; it < 60; it++) {
      const F = f(z), J = [0, 1, 2].map((j) => { const w = z.slice(); w[j] += 1e-6; return f(w).map((v, i) => (v - F[i]) / 1e-6); });
      const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - b[0] * (a[1] * c[2] - a[2] * c[1]) + c[0] * (a[1] * b[2] - a[2] * b[1]);
      const D = det(J[0], J[1], J[2]);
      if (Math.abs(D) < 1e-12) break;
      z = [z[0] - det(F, J[1], J[2]) / D, z[1] - det(J[0], F, J[2]) / D, z[2] - det(J[0], J[1], F) / D];
    }
    if (z[0] > 0 && f(z).every((v) => Math.abs(v) < 1e-8)) {
      const v = V(z[0]);
      if (v.every((p, i) => cross(sub(v[(i + 1) % 6], p), sub([z[1], z[2]], p)) > 0))
        sols.add((3 * Math.sqrt(3) / 2 * z[0] * z[0]).toFixed(6));
    }
  }
  check(3, [...sols], ['48.000000'], '$48$');
}
// 4: several shapes of triangle
{
  const out = [];
  for (const th of [0.4, 1.0, 1.7, 2.6]) {
    const A = [0, 0], B = [14, 0], C = [8 * Math.cos(th), 8 * Math.sin(th)];
    const D = [11, 0], E = [5 * Math.cos(th), 5 * Math.sin(th)];
    const M = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2], N = [(D[0] + E[0]) / 2, (D[1] + E[1]) / 2];
    const F = meet(M, N, A, B);
    out.push(F[0] > 0 && F[0] < 14 && near(len(B, F), 11));
  }
  check(4, out, [true, true, true, true], '$11$');
}
// 5
{
  let c = 0;
  for (let x = -30; x <= 30; x++) for (let y = -30; y <= 30; y++) if (x * x + x * y - 2 * y * y - x + 4 * y - 2 === 0) c++;
  check(5, c, 90, '$90$ 組');
}
// 6: region = half-disc part between y=3 and y=3√3 (numeric integration)
{
  const P = [1, 2, 3, 4, 5].map((i) => { const t = Math.PI - i * Math.PI / 6; return [6 * Math.cos(t), 6 * Math.sin(t)]; });
  const [C, D, , F, G] = P;
  const parallel = near(C[1], G[1]) && near(D[1], F[1]);
  const n = 2000000; let area = 0; const h = (D[1] - C[1]) / n;
  for (let i = 0; i < n; i++) { const y = C[1] + (i + 0.5) * h; area += 2 * Math.sqrt(36 - y * y) * h; }
  check(6, [parallel, Math.abs(area - 6 * Math.PI) < 1e-7], [true, true], '$6\\pi$');
}
// 7: Hamiltonian cycles
{
  const adj = Array.from({ length: 12 }, () => []);
  const e = (a, b) => { adj[a].push(b); adj[b].push(a); };
  for (let i = 0; i < 3; i++) for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) e(4 * i + a, 4 * i + b);
  for (let i = 0; i < 3; i++) for (let t = 0; t < 2; t++) e(4 * i + t, 4 * ((i + 1) % 3) + 2 + t);
  let c = 0; const used = Array(12).fill(false); used[0] = true;
  (function go(v, n) {
    if (n === 12) { if (adj[v].includes(0)) c++; return; }
    for (const w of adj[v]) if (!used[w]) { used[w] = true; go(w, n + 1); used[w] = false; }
  })(0, 1);
  check(7, c / 2, 104, '$104$ 通り');
}
// 8
{ let x=0; for(let n=1;n<=10000;n++){ const s=String(n).split('').reduce((t,c)=>t+Number(c),0); if(n%7===s%7) x++; } if (x !== 1439) { console.log('NG 問8', x); process.exit(1); } console.log('OK 問8', x); }
// 9
{
  let c = 0;
  for (let n = 1; n <= 5000; n++) if (n <= 4 * nd(n)) c++;
  check(9, c, 19, '$19$ 個');
}
// 10
{ let x=0; for(let n=1;n<=2000;n++){ if((n*n*n+n*n+n+1)%325===0) x++; } if (x !== 55) { console.log('NG 問10', x); process.exit(1); } console.log('OK 問10', x); }
// 11 (all solutions have entries <= 26; search far beyond)
{
  let c = 0;
  for (let x = 1; x <= 300; x++) for (let y = 1; y <= 300; y++) {
    const k = x * y - x - y, r = x * y + 20; // z*(xy-x-y) = xy+20
    if (k > 0 && r % k === 0) c++;
  }
  check(11, c, 27, '$27$ 組');
}
// 12: find inradius from angle sum, then build the quadrilateral and verify everything
{
  const d = [15, 13, 20];
  const last = (r) => 2 * Math.PI - 2 * d.reduce((s, x) => s + Math.asin(r / x), 0); // angle D
  // cyclic: A + C = 180 degrees
  const g = (r) => Math.asin(r / 15) + Math.asin(r / 20) - Math.PI / 2;
  let lo = 0, hi = 13;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (g(m) > 0) hi = m; else lo = m; }
  const r = lo, hD = last(r) / 2; // half of angle D
  const DI = r / Math.sin(hD), dist = [15, 13, 20, DI];
  const half = dist.map((x) => Math.asin(r / x));
  const t = half.map((h) => r / Math.tan(h));
  // place vertices around I = origin
  let phi = 0; const P = [];
  for (let i = 0; i < 4; i++) {
    P.push([dist[i] * Math.cos(phi), dist[i] * Math.sin(phi)]);
    phi += (Math.PI / 2 - half[i]) + (Math.PI / 2 - half[(i + 1) % 4]);
  }
  const per = [0, 1, 2, 3].reduce((s, i) => s + len(P[i], P[(i + 1) % 4]), 0);
  const inr = [0, 1, 2, 3].every((i) => near(tri([0, 0], P[i], P[(i + 1) % 4]) * 2 / len(P[i], P[(i + 1) % 4]), r));
  const [A, B, C, D] = P; // concyclic check
  const u = sub(B, A), v = sub(C, A), q = 2 * cross(u, v);
  const u2 = u[0] * u[0] + u[1] * u[1], v2 = v[0] * v[0] + v[1] * v[1];
  const O = [A[0] + (v[1] * u2 - u[1] * v2) / q, A[1] + (u[0] * v2 - v[0] * u2) / q];
  const cyc = near(len(O, D), len(O, A));
  check(12, [near(r, 12), inr, cyc, Math.abs(per - 588 / 5) < 1e-8, near(per, 2 * t.reduce((a, b) => a + b))],
    [true, true, true, true, true], '$\\frac{588}{5}$');
}
console.log(bad ? bad + ' NG' : 'ALL OK');
