'use strict';
// verify_jjmo4: independent brute-force / numeric checks
let allOk = true;
function rep(k, computed, expected, tol) {
  const ok = tol ? Math.abs(computed - expected) < tol : computed === expected;
  if (!ok) allOk = false;
  console.log(`問${k}: ${computed} / ${expected} ${ok ? 'OK' : 'NG'}`);
}

// 問1: n in 1..50 NOT of the form a^2-b^2, a>b>=1
{
  const rep1 = new Set();
  for (let a = 2; a <= 60; a++) for (let b = 1; b < a; b++) rep1.add(a * a - b * b);
  let c = 0; for (let n = 1; n <= 50; n++) if (!rep1.has(n)) c++;
  rep(1, c, 15);
}
// 問2
{
  let c = 0; for (let n = 1; n <= 1000; n++) if (n % 4 && n % 6 && n % 10) c++;
  rep(2, c, 634);
}
// 問3: simulate; solve for x in [0,300] with fine grid, check unique root of A conc = 7.5%
{
  const conc = (x) => {
    let sA = 300 * 0.06, mA = 300, sB = 200 * 0.12, mB = 200;
    sA -= x * 0.06; mA -= x; sB += x * 0.06; mB += x;           // A -> B
    const cB = sB / mB; sB -= x * cB; mB -= x; sA += x * cB; mA += x; // B -> A
    return sA / mA;
  };
  const roots = [];
  for (let x = 0; x <= 300; x += 0.001) {
    const f0 = conc(x) - 0.075, f1 = conc(x + 0.001) - 0.075;
    if (f0 === 0 || f0 * f1 < 0) roots.push(x);
  }
  if (roots.length !== 1) allOk = false;
  rep(3, Math.round(roots[0]), 120);
}
// 問4: regular hexagon, ratio via coordinates scaled to area 240
{
  const P = [0, 1, 2, 3, 4, 5].map((i) => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)]); // A..F
  const area = (pts) => { let s = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; s += x1 * y2 - x2 * y1; } return Math.abs(s) / 2; };
  const A = P[0], C = P[2], D = P[3], E = P[4], F = P[5];
  const M = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2], N = [(E[0] + F[0]) / 2, (E[1] + F[1]) / 2];
  rep(4, 240 * area([A, M, N]) / area(P), 90, 1e-9);
}
// 問5: 4-digit numbers from distinct cards 0..6, divisible by 3
{
  let c = 0;
  for (let n = 1000; n <= 9999; n++) {
    const d = String(n).split('').map(Number);
    if (new Set(d).size === 4 && d.every((x) => x <= 6) && n % 3 === 0) c++;
  }
  rep(5, c, 264);
}
// 問6: stairs
{
  let c = 0;
  (function rec(pos, last) { if (pos === 12) { c++; return; } for (let s = 1; s <= 3; s++) if (s !== last && pos + s <= 12) rec(pos + s, s); })(0, 0);
  rep(6, c, 58);
}
// 問7: lattice points strictly inside triangle O(0,0) A(12,8) B(5,13)
{
  const O = [0, 0], A = [12, 8], B = [5, 13];
  const cr = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  let c = 0;
  for (let x = -5; x <= 20; x++) for (let y = -5; y <= 20; y++) {
    const p = [x, y], d1 = cr(O, A, p), d2 = cr(A, B, p), d3 = cr(B, O, p);
    if ((d1 > 0 && d2 > 0 && d3 > 0) || (d1 < 0 && d2 < 0 && d3 < 0)) c++;
  }
  rep(7, c, 56);
}
// 問8: sum of N with sigma(N)=120 (sigma(N) >= N+1, so N <= 119)
{
  let s = 0; const sols = [];
  for (let n = 1; n <= 200; n++) { let t = 0; for (let d = 1; d <= n; d++) if (n % d === 0) t += d; if (t === 120) { s += n; sols.push(n); } }
  console.log('  N =', sols.join(','));
  rep(8, s, 292);
}
// 問9: shortest path on box surface 3x5x12 from A=(0,0,0) to M=(3,5,6): Dijkstra on boundary nodes of faces
{
  const dims = [3, 5, 12], U = 20; // grid unit 1/U
  const D = dims.map((d) => d * U);
  const key = (p) => p.join(',');
  const nodes = new Map(); const list = [];
  const add = (p) => { const k = key(p); if (!nodes.has(k)) { nodes.set(k, list.length); list.push(p); } };
  // all lattice points on the 12 edges (points with at least two coordinates at extreme values)
  for (let x = 0; x <= D[0]; x++) for (let y = 0; y <= D[1]; y++) for (let z = 0; z <= D[2]; z++) {
    const ext = [x === 0 || x === D[0], y === 0 || y === D[1], z === 0 || z === D[2]].filter(Boolean).length;
    if (ext >= 2) add([x, y, z]);
  }
  // faces: coordinate index i fixed at 0 or D[i]
  const onFace = (p, i, v) => p[i] === v;
  const faces = [];
  for (let i = 0; i < 3; i++) for (const v of [0, D[i]]) faces.push([i, v]);
  const faceNodes = faces.map(([i, v]) => list.map((p, idx) => (onFace(p, i, v) ? idx : -1)).filter((x) => x >= 0));
  const nodeFaces = list.map(() => []);
  faceNodes.forEach((fn, fi) => fn.forEach((idx) => nodeFaces[idx].push(fi)));
  const dist = new Array(list.length).fill(Infinity), done = new Array(list.length).fill(false);
  const s = nodes.get(key([0, 0, 0])), t = nodes.get(key([D[0], D[1], 6 * U]));
  dist[s] = 0;
  for (;;) {
    let u = -1, best = Infinity;
    for (let i = 0; i < list.length; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
    if (u < 0 || u === t) break;
    done[u] = true;
    for (const fi of nodeFaces[u]) for (const v of faceNodes[fi]) {
      const d = Math.hypot(list[u][0] - list[v][0], list[u][1] - list[v][1], list[u][2] - list[v][2]) / U;
      if (dist[u] + d < dist[v]) dist[v] = dist[u] + d;
    }
  }
  rep(9, dist[t], 10, 1e-6);
}
// 問10: map colouring brute force, 8 regions, 4 colours
{
  // 0 = centre, 1..6 = ring, 7 = outer
  const adj = [];
  for (let i = 1; i <= 6; i++) { adj.push([0, i]); adj.push([7, i]); adj.push([i, i % 6 + 1]); }
  let c = 0;
  for (let m = 0; m < 4 ** 8; m++) {
    const col = []; let x = m; for (let i = 0; i < 8; i++) { col.push(x % 4); x = Math.floor(x / 4); }
    if (adj.every(([a, b]) => col[a] !== col[b])) c++;
  }
  rep(10, c, 288);
}
// 問11: random operation orders with exact rational arithmetic (BigInt), always 19/2
{
  const gcd = (a, b) => { while (b) { [a, b] = [b, a % b]; } return a; };
  const norm = ([n, d]) => { const g = gcd(n, d); return [n / g, d / g]; };
  const add = (x, y) => norm([x[0] * y[1] + y[0] * x[1], x[1] * y[1]]);
  const mul = (x, y) => norm([x[0] * y[0], x[1] * y[1]]);
  let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const finals = new Set();
  for (let trial = 0; trial < 300; trial++) {
    let a = []; for (let k = 2; k <= 20; k++) a.push([1n, BigInt(k)]);
    while (a.length > 1) {
      const i = Math.floor(rnd() * a.length); const x = a.splice(i, 1)[0];
      const j = Math.floor(rnd() * a.length); const y = a.splice(j, 1)[0];
      a.push(add(add(x, y), mul(x, y)));
    }
    finals.add(a[0][0] + '/' + a[0][1]);
  }
  console.log('  finals:', [...finals].join(' '));
  if (finals.size !== 1) allOk = false;
  rep(11, [...finals][0] === '19/2' ? 9.5 : -1, 9.5);
}
// 問12: no-slip rolling simulation; P path length
{
  const R = 4, r = 2, n = 2000000, dphi = 2 * Math.PI / n;
  let phi = 0, theta = 0; // theta = absolute rotation angle of circle C
  let P = [R, 0], len = 0;
  for (let i = 0; i < n; i++) {
    const phiMid = phi + dphi / 2;
    // contact point velocity zero: (R-r) phi' * t + omega * r * t = 0 (t = tangent unit) => omega = -(R-r) phi' / r
    const omega = -(R - r) / r; // per unit phi
    theta += omega * dphi; phi += dphi;
    const Q = [(R - r) * Math.cos(phi), (R - r) * Math.sin(phi)];
    // P is fixed in body: initial offset from centre is (r, 0) at theta=0
    const Pn = [Q[0] + r * Math.cos(theta), Q[1] + r * Math.sin(theta)];
    len += Math.hypot(Pn[0] - P[0], Pn[1] - P[1]); P = Pn;
  }
  // also check that P stays on the x-axis (diameter)
  rep(12, len, 16, 1e-6);
  console.log('  end point', P.map((v) => v.toFixed(6)).join(','));
}
console.log(allOk ? 'ALL OK' : 'SOME NG');
