'use strict';
// verify_jmo2: brute-force / numeric checks, independent of the written solutions
let allok = true;
function rep(k, computed, expected, tol) {
  const ok = tol ? Math.abs(computed - expected) < tol : String(computed) === String(expected);
  if (!ok) allok = false;
  console.log(`問${k}: ${computed} / ${expected} ${ok ? 'OK' : 'NG'}`);
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// 1: real roots of |x^2-4x|=3 by scanning + bisection
{
  const h = (x) => Math.abs(x * x - 4 * x) - 3;
  const roots = [];
  const st = 0.001;
  for (let x = -50; x < 50; x += st) {
    const a = h(x), b = h(x + st);
    if (a === 0) roots.push(x);
    else if (a * b < 0) {
      let lo = x, hi = x + st;
      for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (h(lo) * h(m) <= 0) hi = m; else lo = m; }
      roots.push((lo + hi) / 2);
    }
  }
  // also check no double (tangent) root: minima of |h| near 0 without sign change
  rep(1, roots.length === 4 ? roots.reduce((s, r) => s + r, 0) : -999, 8, 1e-6);
}
// 2: digit sums
{
  let c = 0;
  for (let n = 1; n <= 2026; n++) { let s = 0, m = n; while (m) { s += m % 10; m = Math.floor(m / 10); } if (s === 10) c++; }
  rep(2, c, 121);
}
// 3: colourings of hexagon, proper, 3 colours all used, up to rotation
{
  const seen = new Set();
  for (let m = 0; m < 729; m++) {
    const c = []; let t = m; for (let i = 0; i < 6; i++) { c.push(t % 3); t = Math.floor(t / 3); }
    let ok = true; for (let i = 0; i < 6; i++) if (c[i] === c[(i + 1) % 6]) ok = false;
    if (!ok || new Set(c).size < 3) continue;
    let best = null;
    for (let r = 0; r < 6; r++) { const s = c.map((_, i) => c[(i + r) % 6]).join(''); if (best === null || s < best) best = s; }
    seen.add(best);
  }
  rep(3, seen.size, 11);
}
// 4: regular 12-gon diagonals parallel to a side
{
  const P = []; for (let i = 0; i < 12; i++) P.push([Math.cos(2 * Math.PI * i / 12), Math.sin(2 * Math.PI * i / 12)]);
  const vec = (i, j) => [P[j][0] - P[i][0], P[j][1] - P[i][1]];
  const sides = []; for (let i = 0; i < 12; i++) sides.push(vec(i, (i + 1) % 12));
  let c = 0;
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
    const d = (j - i); if (d === 1 || d === 11) continue; // side
    const v = vec(i, j);
    if (sides.some((s) => Math.abs(s[0] * v[1] - s[1] * v[0]) < 1e-9)) c++;
  }
  rep(4, c, 24);
}
// 5: triples with gcd 1 and lcm 360 (each must divide 360)
{
  const D = []; for (let d = 1; d <= 360; d++) if (360 % d === 0) D.push(d);
  let c = 0;
  for (const a of D) for (const b of D) for (const d of D) {
    const g = gcd(gcd(a, b), d);
    const l1 = a * b / gcd(a, b), l = l1 * d / gcd(l1, d);
    if (g === 1 && l === 360) c++;
  }
  rep(5, c, 1296);
}
// 6: exact sum with BigInt fractions; f(k/100)=k^2/(k^2+(100-k)^2) after multiplying by 100^2 -- computed directly from the formula
{
  const G = (a, b) => (b ? G(b, a % b) : a);
  let N = 0n, Dn = 1n;
  for (let k = 1n; k <= 99n; k++) {
    // x = k/100: x^2 = k^2/10^4 ; 2x^2-2x+1 = (2k^2 - 200k + 10^4)/10^4
    const num = k * k, den = 2n * k * k - 200n * k + 10000n;
    N = N * den + num * Dn; Dn = Dn * den;
    const g = G(N, Dn); N /= g; Dn /= g;
  }
  rep(6, `${N}/${Dn}`, '99/2');
}
// 7: tilings of 2x10 by dominoes and 2x2 squares
{
  const W = 10;
  const g = Array.from({ length: 2 }, () => Array(W).fill(false));
  function go() {
    let r = -1, c = -1;
    outer: for (let j = 0; j < W; j++) for (let i = 0; i < 2; i++) if (!g[i][j]) { r = i; c = j; break outer; }
    if (r < 0) return 1;
    let t = 0;
    const free = (i, j) => i >= 0 && i < 2 && j >= 0 && j < W && !g[i][j];
    const set = (cells, v) => cells.forEach(([i, j]) => { g[i][j] = v; });
    const tries = [
      [[r, c], [r + 1, c]], // vertical domino
      [[r, c], [r, c + 1]], // horizontal domino
      [[r, c], [r + 1, c], [r, c + 1], [r + 1, c + 1]], // square
    ];
    for (const cells of tries) if (cells.every(([i, j]) => free(i, j))) { set(cells, true); t += go(); set(cells, false); }
    return t;
  }
  rep(7, go(), 683);
}
// 8: coordinates, C=(0,0), A=(12,0), B=(0,16)
{
  const A = [12, 0], B = [0, 16];
  const dist = (p) => Math.abs((B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0])) / 20; // distance to line AB
  // P: U on AC, V on BC with UV // AB : U=A+l(C-A), V=B+l(C-B); side = |UV| must equal distance from U to AB
  let lo = 0, hi = 1;
  const gP = (l) => { const U = [A[0] * (1 - l), 0], V = [0, B[1] * (1 - l)]; return dist(U) - Math.hypot(U[0] - V[0], U[1] - V[1]); };
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (gP(lo) * gP(m) <= 0) hi = m; else lo = m; }
  const l = (lo + hi) / 2; const U = [A[0] * (1 - l), 0], V = [0, B[1] * (1 - l)];
  const sP = Math.hypot(U[0] - V[0], U[1] - V[1]);
  // check the other two vertices lie on AB: foot of U and V on AB
  const ux = (B[0] - A[0]) / 20, uy = (B[1] - A[1]) / 20; // unit along AB
  const nx = -uy, ny = ux; // normal
  // choose normal pointing toward AB from U
  const sign = ((A[0] - U[0]) * nx + (A[1] - U[1]) * ny) > 0 ? 1 : -1;
  const U2 = [U[0] + sign * nx * sP, U[1] + sign * ny * sP], V2 = [V[0] + sign * nx * sP, V[1] + sign * ny * sP];
  const onAB = (p) => dist(p) < 1e-9;
  // inside the triangle segment AB?
  const t = (p) => ((p[0] - A[0]) * (B[0] - A[0]) + (p[1] - A[1]) * (B[1] - A[1])) / 400;
  const okP = onAB(U2) && onAB(V2) && t(U2) >= 0 && t(U2) <= 1 && t(V2) >= 0 && t(V2) <= 1;
  // Q: square with vertex C, side s, opposite vertex (s,s) on AB
  let a = 0, b = 12;
  const gQ = (s) => dist([s, s]) * ((s / 12 + s / 16 - 1) >= 0 ? 1 : -1) * 0 + (s / 12 + s / 16 - 1);
  // solve with a geometric test instead: (s,s) on line AB <=> dist==0
  const gQ2 = (s) => { const p = [s, s]; const side = (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]); return side; };
  for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (gQ2(a) * gQ2(m) <= 0) b = m; else a = m; }
  const sQ = (a + b) / 2;
  const ratio = (sP * sP) / (sQ * sQ);
  rep(8, okP ? ratio : -1, 1225 / 1369, 1e-9);
}
// 9: primes p<100 with n^2+2 divisible by p for some integer n
{
  let c = 0;
  for (let p = 2; p < 100; p++) {
    let pr = p > 1; for (let d = 2; d * d <= p; d++) if (p % d === 0) pr = false;
    if (!pr) continue;
    let ok = false; for (let n = 0; n < p; n++) if ((n * n + 2) % p === 0) ok = true;
    if (ok) c++;
  }
  rep(9, c, 13);
}
// 10: all tournaments of 8 players with given score vector; count cyclic triples
{
  const target = [1, 2, 3, 3, 4, 4, 5, 6];
  const n = 8;
  const games = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) games.push([i, j]);
  const w = Array(n).fill(0);
  const beats = Array.from({ length: n }, () => Array(n).fill(false));
  const vals = new Set(); let count = 0;
  const remaining = Array(n).fill(n - 1);
  function dfs(k) {
    if (k === games.length) {
      for (let i = 0; i < n; i++) if (w[i] !== target[i]) return;
      let cyc = 0;
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) {
        if ((beats[a][b] && beats[b][c] && beats[c][a]) || (beats[a][c] && beats[c][b] && beats[b][a])) cyc++;
      }
      vals.add(cyc); count++; return;
    }
    const [i, j] = games[k];
    remaining[i]--; remaining[j]--;
    // i wins
    w[i]++; beats[i][j] = true;
    if (w[i] <= target[i] && w[j] + remaining[j] >= target[j] && w[i] + remaining[i] >= target[i]) dfs(k + 1);
    w[i]--; beats[i][j] = false;
    w[j]++; beats[j][i] = true;
    if (w[j] <= target[j] && w[i] + remaining[i] >= target[i] && w[j] + remaining[j] >= target[j]) dfs(k + 1);
    w[j]--; beats[j][i] = false;
    remaining[i]++; remaining[j]++;
  }
  dfs(0);
  rep(10, count > 0 && vals.size === 1 ? [...vals][0] : -1, 12);
}
// 11: expand (x^2+x+1)^8
{
  let p = [1];
  for (let t = 0; t < 8; t++) { const q = Array(p.length + 2).fill(0); p.forEach((c, i) => { q[i] += c; q[i + 1] += c; q[i + 2] += c; }); p = q; }
  let s = 0; p.forEach((c, i) => { if (i % 4 === 0) s += c; });
  rep(11, s, 1641);
}
// 12: coordinates
{
  const A = [0, 0], B = [15, 0];
  const cx = (13 * 13 - 14 * 14 + 15 * 15) / 30, cy = Math.sqrt(169 - cx * cx);
  const C = [cx, cy];
  const a = Math.hypot(B[0] - C[0], B[1] - C[1]), b = Math.hypot(A[0] - C[0], A[1] - C[1]), c = 15;
  const I = [(a * A[0] + b * B[0] + c * C[0]) / (a + b + c), (a * A[1] + b * B[1] + c * C[1]) / (a + b + c)];
  // circumcenter: solve 2(B-A).O = |B|^2-|A|^2, 2(C-A).O = |C|^2-|A|^2
  const m11 = 2 * (B[0] - A[0]), m12 = 2 * (B[1] - A[1]), r1 = B[0] ** 2 + B[1] ** 2 - A[0] ** 2 - A[1] ** 2;
  const m21 = 2 * (C[0] - A[0]), m22 = 2 * (C[1] - A[1]), r2 = C[0] ** 2 + C[1] ** 2 - A[0] ** 2 - A[1] ** 2;
  const det = m11 * m22 - m12 * m21;
  const O = [(r1 * m22 - r2 * m12) / det, (m11 * r2 - m21 * r1) / det];
  // check O equidistant
  const dO = [Math.hypot(O[0] - A[0], O[1] - A[1]), Math.hypot(O[0] - B[0], O[1] - B[1]), Math.hypot(O[0] - C[0], O[1] - C[1])];
  const eq = Math.abs(dO[0] - dO[1]) < 1e-9 && Math.abs(dO[0] - dO[2]) < 1e-9;
  // line OI meets y=0 at D
  const t = O[1] / (O[1] - I[1]);
  const D = [O[0] + t * (I[0] - O[0]), 0];
  const ok = eq && D[0] > 0 && D[0] < 15;
  rep(12, ok ? D[0] : -1, 65 / 7, 1e-9);
}
console.log(allok ? 'ALL OK' : 'SOME NG');
