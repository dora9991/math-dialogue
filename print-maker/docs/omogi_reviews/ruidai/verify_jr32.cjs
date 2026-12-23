// Independent checks for x_omogi_jr32 (answers computed by brute force / numerics).
const results = [];
function check(no, got, want) {
  const ok = Math.abs(got - want) < 1e-7;
  results.push(ok);
  console.log(`問${no}: ${got} / ${want} ${ok ? 'OK' : 'NG'}`);
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// 1
{
  let s = 0;
  for (let n = 10; n <= 99; n++) if ((n * (n - 1)) % 90 === 0) s += n;
  check(1, s, 454);
}
// 2: several chords parallel to AB (centre at origin, P = (-3, 0))
{
  const v = [-4.9, -3, -1, 0.5, 2, 4.5].map(h => {
    const a = Math.sqrt(25 - h * h);
    return (a + 3) ** 2 + h * h + (-a + 3) ** 2 + h * h;
  });
  check(2, v.every(x => Math.abs(x - v[0]) < 1e-9) ? v[0] : NaN, 68);
}
// 3
{
  let c = 0;
  for (let n = 100; n <= 999; n++) {
    const d = String(n).split('').map(Number), t = d[0] + d[1] + d[2];
    if (d.some(x => 2 * x === t)) c++;
  }
  check(3, c, 126);
}
// 4: trace the ray inside the triangle for every primitive direction and count reflections
{
  const V = [[0, 0], [1, 0], [0.5, Math.sqrt(3) / 2]];
  const sides = [[V[0], V[1]], [V[1], V[2]], [V[2], V[0]]];
  const trace = (m, n) => {
    let p = [0, 0], d = [m + n / 2, (n * Math.sqrt(3)) / 2];
    const l = Math.hypot(...d);
    d = [d[0] / l, d[1] / l];
    let len = 0, count = 0, last = -1;
    for (let step = 0; step < 200; step++) {
      let best = Infinity, side = -1;
      sides.forEach(([a, b], i) => {
        if (i === last) return;
        const e = [b[0] - a[0], b[1] - a[1]], den = d[0] * e[1] - d[1] * e[0];
        if (Math.abs(den) < 1e-12) return;
        const t = ((a[0] - p[0]) * e[1] - (a[1] - p[1]) * e[0]) / den;
        const u = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / den;
        if (t > 1e-9 && u > -1e-7 && u < 1 + 1e-7 && t < best) { best = t; side = i; }
      });
      p = [p[0] + best * d[0], p[1] + best * d[1]];
      len += best;
      if (V.some(v => Math.hypot(p[0] - v[0], p[1] - v[1]) < 1e-6)) return { count, len };
      count++;
      const [a, b] = sides[side], e = [b[0] - a[0], b[1] - a[1]];
      const k = 2 * (d[0] * e[0] + d[1] * e[1]) / (e[0] ** 2 + e[1] ** 2);
      d = [k * e[0] - d[0], k * e[1] - d[1]];
      last = side;
    }
    return null;
  };
  let min = Infinity;
  for (let m = 1; m <= 30; m++) for (let n = 1; n <= 30; n++) {
    if (gcd(m, n) !== 1) continue;
    const r = trace(m, n);
    if (r && r.count === 25) min = Math.min(min, r.len);
  }
  check(4, min, Math.sqrt(151));
}
// 5: n^n mod 37 by repeated multiplication
{
  let c = 0;
  for (let n = 1; n <= 1332; n++) {
    let p = 1;
    for (let i = 0; i < n; i++) p = (p * n) % 37;
    if (p === 1) c++;
  }
  check(5, c, 168);
}
// 6: all ordered triples of subsets of a 6-element set
{
  let c = 0;
  for (let A = 0; A < 64; A++) for (let B = 0; B < 64; B++) for (let C = 0; C < 64; C++)
    if (A & B && B & C && C & A && !(A & B & C)) c++;
  check(6, c, 20460);
}
// 7: scan t = BD = CE and take the smallest circumradius of ADE
{
  const B = [0, 0], C = [8, 0], x = (49 - 81 + 64) / 16, A = [x, Math.sqrt(49 - x * x)];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  let min = Infinity;
  for (let k = 0; k <= 400000; k++) {
    const t = k / 10000;
    const D = B.map((v, i) => v + ((A[i] - v) * t) / 7);
    const E = C.map((v, i) => v + ((A[i] - v) * t) / 9);
    const S = Math.abs((D[0] - A[0]) * (E[1] - A[1]) - (D[1] - A[1]) * (E[0] - A[0])) / 2;
    if (S < 1e-9) continue;
    min = Math.min(min, (dist(D, E) * dist(A, E) * dist(A, D)) / (4 * S));
  }
  check(7, min, Math.sqrt(105) / 10);
}
// 8
{
  let s = 0, c = 0;
  for (let y = 1; y <= 1000; y++) for (let x = 1; x <= y; x++) if ((x * x + y * y + 4) % (x * y) === 0) { s += y; c++; }
  console.log(`  pairs=${c}`);
  check(8, s, 1943);
}
// 9: all matchings of 12 points on a circle
{
  let c = 0;
  const chords = [];
  (function rec(free) {
    if (!free.length) {
      let x = 0;
      for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
        const [a, b] = chords[i], [p, q] = chords[j];
        if ((a < p && p < b && b < q) || (p < a && a < q && q < b)) x++;
      }
      if (x === 1) c++;
      return;
    }
    for (let i = 1; i < free.length; i++) {
      chords.push([free[0], free[i]]);
      rec(free.filter((_, j) => j !== 0 && j !== i));
      chords.pop();
    }
  })([...Array(12).keys()]);
  check(9, c, 495);
}
// 10: all 2^15 tournaments
{
  const games = [];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) games.push([i, j]);
  let c = 0;
  for (let m = 0; m < 1 << 15; m++) {
    const w = [0, 0, 0, 0, 0, 0];
    games.forEach(([i, j], k) => w[(m >> k) & 1 ? i : j]++);
    if (w.every(v => v === 2 || v === 3)) c++;
  }
  check(10, c, 2640);
}
// 11: count square roots modulo 5^8
{
  const M = 5 ** 8, sq = new Array(M).fill(0);
  for (let x = 0; x < M; x++) sq[(x * x) % M]++;
  let c = 0;
  for (let y = 0; y < M; y++) c += sq[(((y * y) % M) * y) % M];
  check(11, c, 49 * 5 ** 7);
}
// 12: place the four spheres, find the sphere through the six contact points
{
  const r = [1, 2, 3, 6];
  const P = [[0, 0, 0], [3, 0, 0], [0, 4, 0], [-1, -2, 2 * Math.sqrt(11)]];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const T = [];
  let ok = true;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    if (Math.abs(dist(P[i], P[j]) - r[i] - r[j]) > 1e-9) ok = false;
    T.push(P[i].map((v, k) => v + ((P[j][k] - v) * r[i]) / (r[i] + r[j])));
  }
  // linear equations 2 (T_a - T_0).X = |T_a|^2 - |T_0|^2 for three independent contact points
  const n2 = a => a[0] ** 2 + a[1] ** 2 + a[2] ** 2;
  const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  let X = null;
  for (let a = 1; a < 6 && !X; a++) for (let b = a + 1; b < 6 && !X; b++) for (let c = b + 1; c < 6 && !X; c++) {
    const A = [a, b, c].map(i => T[i].map((v, k) => 2 * (v - T[0][k])));
    const D = det(A);
    if (Math.abs(D) < 1e-6) continue;
    const h = [a, b, c].map(i => n2(T[i]) - n2(T[0]));
    X = [0, 1, 2].map(k => det(A.map((row, i) => row.map((v, j) => (j === k ? h[i] : v)))) / D);
  }
  const R = dist(X, T[0]);
  if (!T.every(t => Math.abs(dist(X, t) - R) < 1e-9)) ok = false;
  check(12, ok ? R : NaN, 6 / Math.sqrt(11));
}
console.log(results.length === 12 && results.every(Boolean) ? 'ALL OK' : 'FAILED');
