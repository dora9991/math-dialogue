// Independent checks for x_omogi_jr33 (answers computed by brute force / numerics).
const results = [];
function check(no, got, want) {
  const ok = Math.abs(got - want) < 1e-7;
  results.push(ok);
  console.log(`問${no}: ${got} / ${want} ${ok ? 'OK' : 'NG'}`);
}

// 1: base 7 "abc" = base 11 "cab"
{
  let s = 0;
  for (let n = 1; n < 2000; n++) {
    const u = n.toString(7), v = n.toString(11);
    if (u.length === 3 && v.length === 3 && v === u[2] + u[0] + u[1]) s += n;
  }
  check(1, s, 465);
}
// 2: distinct arrangements of AABBCCDD
{
  let all = 0, good = 0;
  const cnt = [2, 2, 2, 2], w = [];
  (function rec() {
    if (w.length === 8) {
      all++;
      if ([0, 1, 2, 3].every(c => (w.lastIndexOf(c) - w.indexOf(c) - 1) % 2 === 0)) good++;
      return;
    }
    for (let c = 0; c < 4; c++) if (cnt[c]) { cnt[c]--; w.push(c); rec(); w.pop(); cnt[c]++; }
  })();
  check(2, good / all, 8 / 35);
}
// 3: find the three lines numerically (unit normal n, n.p = k, signed distances to centres)
{
  const c1 = [0, 0], r1 = 9, c2 = [13, 0], r2 = 4;
  const f = t => (Math.cos(t) * c1[0] + r1) - (Math.cos(t) * c2[0] + r2);
  let lo = 0, hi = Math.PI / 2;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; }
  const lines = [lo, -lo].map(t => [Math.cos(t), Math.sin(t), r1]);
  lines.push([1, 0, 9]);
  const meet = (p, q) => {
    const d = p[0] * q[1] - p[1] * q[0];
    return [(p[2] * q[1] - p[1] * q[2]) / d, (p[0] * q[2] - p[2] * q[0]) / d];
  };
  const [A, B, C] = [meet(lines[0], lines[1]), meet(lines[1], lines[2]), meet(lines[0], lines[2])];
  check(3, Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / 2, 432 / 5);
}
// 4: extreme points by random pairwise spreading, plus half-integer grid
{
  let best = 0, seed = 12345;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let t = 0; t < 20000; t++) {
    const x = new Array(12).fill(0.25);
    for (let s = 0; s < 400; s++) {
      const i = Math.floor(rnd() * 12), j = Math.floor(rnd() * 12);
      if (i === j) continue;
      const hi = x[i] >= x[j] ? i : j, lo = hi === i ? j : i;
      const d = Math.min(3 - x[hi], x[lo] + 2);
      x[hi] += d; x[lo] -= d;
    }
    best = Math.max(best, x.reduce((a, v) => a + v * v, 0));
  }
  const vals = [];
  for (let v = -2; v <= 3; v += 0.5) vals.push(v);
  (function rec(start, left, sum, sq) {
    if (!left) { if (sum === 3) best = Math.max(best, sq); return; }
    for (let i = start; i < vals.length; i++) rec(i, left - 1, sum + vals[i], sq + vals[i] ** 2);
  })(0, 12, 0, 0);
  check(4, Math.round(best * 1e9) / 1e9, 69);
}
// 5
{
  let s = 0, p = 1;
  for (let n = 1; n <= 1000; n++) { p = (p * 3) % 100; if ((p + n) % 100 === 0) s += n; }
  check(5, s, 4870);
}
// 6: volume of the intersection of 12 half-spaces (cube and cube rotated 60 degrees about (1,1,1))
{
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const k = [1, 1, 1].map(v => v / Math.sqrt(3)), c = Math.cos(Math.PI / 3), s = Math.sin(Math.PI / 3);
  const rot = v => { const x = cross(k, v), d = dot(k, v); return v.map((vi, i) => vi * c + x[i] * s + k[i] * d * (1 - c)); };
  const normals = [];
  for (let i = 0; i < 3; i++) for (const g of [1, -1]) {
    const n = [0, 0, 0]; n[i] = g; normals.push(n, rot(n));
  }
  const verts = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let l = j + 1; l < 12; l++) {
    const [a, b, d] = [normals[i], normals[j], normals[l]];
    const det = dot(a, cross(b, d));
    if (Math.abs(det) < 1e-9) continue;
    const p = [0, 1, 2].map(t => (cross(b, d)[t] + cross(d, a)[t] + cross(a, b)[t]) * 0.5 / det);
    if (normals.every(n => dot(n, p) <= 0.5 + 1e-9) && !verts.some(q => Math.hypot(...sub(p, q)) < 1e-7)) verts.push(p);
  }
  let vol = 0;
  for (const n of normals) {
    const face = verts.filter(p => Math.abs(dot(n, p) - 0.5) < 1e-9);
    if (face.length < 3) continue;
    const g = [0, 1, 2].map(t => face.reduce((a, p) => a + p[t], 0) / face.length);
    const u = sub(face[0], g), w = cross(n, u);
    face.sort((p, q) => Math.atan2(dot(sub(p, g), w), dot(sub(p, g), u)) - Math.atan2(dot(sub(q, g), w), dot(sub(q, g), u)));
    let area = 0;
    for (let i = 0; i < face.length; i++) area += dot(n, cross(sub(face[i], g), sub(face[(i + 1) % face.length], g))) / 2;
    vol += Math.abs(area) * 0.5 / 3;
  }
  check(6, vol, 3 / 4);
}
// 7
{
  let c = 0;
  for (let x = 1; x <= 49; x++) for (let y = 1; y <= 49; y++) if ((x * x + x * y + y * y) % 49 === 0) c++;
  check(7, c, 133);
}
// 8: all triangulations of the 12-gon
{
  const memo = {};
  const tri = (i, j) => { // triangulations of polygon i..j (chord ij)
    if (j - i < 2) return [[]];
    const key = i + ',' + j;
    if (memo[key]) return memo[key];
    const out = [];
    for (let m = i + 1; m < j; m++) for (const L of tri(i, m)) for (const R of tri(m, j)) out.push([[i, m, j], ...L, ...R]);
    return (memo[key] = out);
  };
  const side = (a, b) => Math.abs(a - b) === 1 || Math.abs(a - b) === 11;
  const cnt = tri(0, 11).filter(T => T.filter(([a, b, c]) => !side(a, b) && !side(b, c) && !side(a, c)).length === 2).length;
  check(8, cnt, 6720);
}
// 9: all nominations of 7 people
{
  let c = 0;
  const f = new Array(7);
  for (let code = 0; code < 6 ** 7; code++) {
    let t = code;
    for (let i = 0; i < 7; i++) { const d = t % 6; t = (t - d) / 6; f[i] = d >= i ? d + 1 : d; }
    if (f.some((v, i) => f[v] === i)) continue;
    let seen = 1, grew = true;
    while (grew) {
      grew = false;
      for (let i = 0; i < 7; i++) if (((seen >> i) & 1) !== ((seen >> f[i]) & 1)) { seen |= (1 << i) | (1 << f[i]); grew = true; }
    }
    if (seen === 127) c++;
  }
  check(9, c, 136590);
}
// 10: coordinates
{
  const B = [0, 0], C = [14, 0], A = [5, 12];
  const H = [5, (5 * 9) / 12]; // on x = 5 and perpendicular to CA through B
  console.assert(Math.abs((H[0] - B[0]) * (C[0] - A[0]) + (H[1] - B[1]) * (C[1] - A[1])) < 1e-9);
  const circum = (P, Q, R) => {
    const a1 = 2 * (Q[0] - P[0]), b1 = 2 * (Q[1] - P[1]), c1 = Q[0] ** 2 + Q[1] ** 2 - P[0] ** 2 - P[1] ** 2;
    const a2 = 2 * (R[0] - P[0]), b2 = 2 * (R[1] - P[1]), c2 = R[0] ** 2 + R[1] ** 2 - P[0] ** 2 - P[1] ** 2;
    const d = a1 * b2 - a2 * b1;
    return [(c1 * b2 - c2 * b1) / d, (a1 * c2 - a2 * c1) / d];
  };
  const O = circum(A, B, C), N = [(A[0] + H[0]) / 2, (A[1] + H[1]) / 2];
  const u = [N[0] - O[0], N[1] - O[1]]; // P = reflection of A in the line of centres
  const t = ((A[0] - O[0]) * u[0] + (A[1] - O[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2);
  const P = [2 * (O[0] + t * u[0]) - A[0], 2 * (O[1] + t * u[1]) - A[1]];
  check(10, Math.hypot(P[0] - B[0], P[1] - B[1]) / Math.hypot(P[0] - C[0], P[1] - C[1]), 25 / 39);
}
// 11: Pascal's triangle modulo 8
{
  let row = [1], c = 0;
  for (let n = 0; n <= 1023; n++) {
    for (const v of row) if (v === 4) c++;
    const next = [1];
    for (let i = 1; i < row.length; i++) next.push((row[i - 1] + row[i]) % 8);
    next.push(1);
    row = next;
  }
  check(11, c, 72900);
}
// 12: stationary points (zeros, p copies of u, q copies of v) cover all extrema; then random check
{
  let M = -Infinity, m = Infinity;
  for (let p = 1; p <= 7; p++) for (let q = 1; p + q <= 7; q++) {
    // p u + q v = 11, p u^2 + q v^2 = 31
    const A = p * p + p * q, B = -22 * p, C = 121 - 31 * q, D = B * B - 4 * A * C;
    if (D < 0) continue;
    for (const g of [1, -1]) {
      const u = (-B + g * Math.sqrt(D)) / (2 * A), v = (11 - p * u) / q;
      if (u < -1e-9 || v < -1e-9) continue;
      const s = p * u ** 3 + q * v ** 3;
      M = Math.max(M, s); m = Math.min(m, s);
    }
  }
  // random feasible points must stay inside [m, M]
  let seed = 7, inside = true;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let t = 0; t < 400000; t++) {
    const z = Array.from({ length: 7 }, () => rnd() - 0.5);
    const mean = z.reduce((a, v) => a + v, 0) / 7;
    const d = z.map(v => v - mean);
    const k = Math.sqrt((31 - 121 / 7) / d.reduce((a, v) => a + v * v, 0));
    const x = d.map(v => 11 / 7 + k * v);
    if (x.some(v => v < 0)) continue;
    const s = x.reduce((a, v) => a + v ** 3, 0);
    if (s > M + 1e-7 || s < m - 1e-7) inside = false;
  }
  console.log(`  max=${M} min=${m} random inside=${inside}`);
  check(12, inside ? M - m : NaN, 42);
}
console.log(results.length === 12 && results.every(Boolean) ? 'ALL OK' : 'FAILED');
