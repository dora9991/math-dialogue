'use strict';
// verify_jjmo1: independent computation of all 12 answers
let allOk = true;
const eq = (x, y) => (typeof x === 'bigint' || typeof y === 'bigint') ? BigInt(x) === BigInt(y) : Math.abs(x - y) < 1e-9;
function rep(k, computed, expected) {
  const ok = eq(computed, expected);
  if (!ok) allOk = false;
  console.log(`問${k}: ${computed} / ${expected} ${ok ? 'OK' : 'NG'}`);
}

// 問1: 2025^2-2024^2+...+3^2-2^2+1^2
{
  let s = 1n;
  for (let k = 2025n; k >= 3n; k -= 2n) s += k * k - (k - 1n) * (k - 1n);
  rep(1, s, 2051325n);
}

// 問2: positive divisors of 2160 that are multiples of neither 5 nor 9
{
  let c = 0;
  for (let d = 1; d <= 2160; d++) if (2160 % d === 0 && d % 5 !== 0 && d % 9 !== 0) c++;
  rep(2, c, 10);
}

// 問3: arrangements of 7 people, A,B,C pairwise non-adjacent
{
  let c = 0;
  const perm = [], used = Array(7).fill(false);
  (function go() {
    if (perm.length === 7) {
      const pos = [perm.indexOf(0), perm.indexOf(1), perm.indexOf(2)];
      let ok = true;
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (Math.abs(pos[i] - pos[j]) === 1) ok = false;
      if (ok) c++;
      return;
    }
    for (let i = 0; i < 7; i++) if (!used[i]) { used[i] = true; perm.push(i); go(); perm.pop(); used[i] = false; }
  })();
  rep(3, c, 1440);
}

// 問4: regular 9-gon ABCDEFGHI, P = AD ∩ BG, angle APB
{
  const V = (i) => [Math.cos(2 * Math.PI * i / 9), Math.sin(2 * Math.PI * i / 9)];
  const A = V(0), B = V(1), D = V(3), G = V(6);
  const d = (D[0] - A[0]) * (G[1] - B[1]) - (D[1] - A[1]) * (G[0] - B[0]);
  const t = ((B[0] - A[0]) * (G[1] - B[1]) - (B[1] - A[1]) * (G[0] - B[0])) / d;
  const u = ((B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0])) / d;
  if (!(t > 0 && t < 1 && u > 0 && u < 1)) throw new Error('chords do not cross inside');
  const P = [A[0] + t * (D[0] - A[0]), A[1] + t * (D[1] - A[1])];
  const v1 = [A[0] - P[0], A[1] - P[1]], v2 = [B[0] - P[0], B[1] - P[1]];
  const ang = Math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / Math.hypot(...v1) / Math.hypot(...v2)) * 180 / Math.PI;
  rep(4, ang, 80);
}

// 問5: 4-digit numbers (1000..9999) with digit sum 32
{
  let c = 0;
  for (let n = 1000; n <= 9999; n++) if (String(n).split('').reduce((s, x) => s + +x, 0) === 32) c++;
  rep(5, c, 35);
}

// 問6: square side 12, M mid of BC, N on CD with CN=4, P = AM ∩ BN, area PMN
{
  const A = [0, 0], B = [12, 0], C = [12, 12], M = [12, 6], N = [8, 12];
  const d = (M[0] - A[0]) * (N[1] - B[1]) - (M[1] - A[1]) * (N[0] - B[0]);
  const t = ((B[0] - A[0]) * (N[1] - B[1]) - (B[1] - A[1]) * (N[0] - B[0])) / d;
  const u = ((B[0] - A[0]) * (M[1] - A[1]) - (B[1] - A[1]) * (M[0] - A[0])) / d;
  if (!(t > 0 && t < 1 && u > 0 && u < 1)) throw new Error('segments do not cross');
  const P = [A[0] + t * (M[0] - A[0]), A[1] + t * (M[1] - A[1])];
  const area = Math.abs((M[0] - P[0]) * (N[1] - P[1]) - (M[1] - P[1]) * (N[0] - P[0])) / 2;
  rep(6, area, 48 / 7);
}

// 問7: lattice paths (0,0)->(6,4) avoiding (2,2) and (4,1)
{
  let c = 0;
  (function go(x, y) {
    if ((x === 2 && y === 2) || (x === 4 && y === 1)) return;
    if (x === 6 && y === 4) { c++; return; }
    if (x < 6) go(x + 1, y);
    if (y < 4) go(x, y + 1);
  })(0, 0);
  rep(7, c, 70);
}

// 問8: first 100 terms of 1/2, 1/3,2/3, 1/4,2/4,3/4, ...
{
  const terms = [];
  for (let den = 2; terms.length < 100; den++) for (let num = 1; num < den && terms.length < 100; num++) terms.push(num / den);
  rep(8, terms.reduce((s, x) => s + x, 0), 97 / 2);
}

// 問9: n <= 2026 with last two digits of 2^n = 88
{
  let c = 0, r = 1;
  for (let n = 1; n <= 2026; n++) { r = (r * 2) % 100; if (r === 88) c++; }
  rep(9, c, 101);
}

// 問10: cube side 12 (A origin, x along AB, y along AD, z along AE), plane through
// M(6,0,0), N(0,6,0), G(12,12,12); volume of the smaller part
{
  const M = [6, 0, 0], N = [0, 6, 0], G = [12, 12, 12];
  const u = [N[0] - M[0], N[1] - M[1], N[2] - M[2]], v = [G[0] - M[0], G[1] - M[1], G[2] - M[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const dd = n[0] * M[0] + n[1] * M[1] + n[2] * M[2];
  // grid estimate (independent of the closed form)
  const K = 240, L = 12;
  let cnt = 0;
  for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) for (let k = 0; k < K; k++) {
    if (n[0] * (i + .5) * L / K + n[1] * (j + .5) * L / K + n[2] * (k + .5) * L / K <= dd) cnt++;
  }
  const side0 = cnt / K ** 3 * L ** 3;
  const small = Math.min(side0, 1728 - side0);
  // exact: inclusion-exclusion for {a x + b y + c z <= d} in a box (all a,b,c>0 after flipping z)
  const a = Math.abs(n[0]), b = Math.abs(n[1]), c = Math.abs(n[2]);
  // n=(72,72,-108)*k : flip z -> z'=12-z
  const d2 = dd + (n[2] < 0 ? -n[2] * L : 0);
  let s = 0;
  for (let m = 0; m < 8; m++) {
    const sub = ((m & 1) ? a * L : 0) + ((m & 2) ? b * L : 0) + ((m & 4) ? c * L : 0);
    const bits = (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
    s += (bits % 2 ? -1 : 1) * Math.max(0, d2 - sub) ** 3;
  }
  const exact = s / (6 * a * b * c);
  const smallExact = Math.min(exact, 1728 - exact);
  if (Math.abs(small - smallExact) > 5) throw new Error('grid vs exact mismatch ' + small + ' ' + smallExact);
  rep(10, smallExact, 600);
}

// 問11: 5x6 grid, every 2x2 block has exactly two black cells
{
  const R = 5, C = 6, g = [];
  let cnt = 0;
  (function go(p) {
    if (p === R * C) { cnt++; return; }
    for (const col of [0, 1]) {
      g[p] = col;
      const r = Math.floor(p / C), c = p % C;
      if (r > 0 && c > 0 && g[p] + g[p - 1] + g[p - C] + g[p - C - 1] !== 2) continue;
      go(p + 1);
    }
  })(0);
  rep(11, cnt, 94);
}

// 問12: distinct positive integers with sum 30, maximum product (and uniqueness of the maximiser)
{
  let best = 0, bestSets = [];
  (function rec(rem, min, prod, parts) {
    if (rem === 0) {
      if (prod > best) { best = prod; bestSets = [parts.slice()]; } else if (prod === best) bestSets.push(parts.slice());
      return;
    }
    for (let k = min; k <= rem; k++) { parts.push(k); rec(rem - k, k + 1, prod * k, parts); parts.pop(); }
  })(30, 1, 1, []);
  if (bestSets.length !== 1) throw new Error('maximiser not unique');
  rep(12, best, 8064);
}

console.log(allOk ? 'ALL OK' : 'SOME NG');
