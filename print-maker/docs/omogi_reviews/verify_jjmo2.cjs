'use strict';
// verify_jjmo2: independent computation of all 12 answers
let allOk = true;
const eq = (x, y) => (typeof x === 'bigint' || typeof y === 'bigint') ? BigInt(x) === BigInt(y) : Math.abs(x - y) < 1e-9;
function rep(k, computed, expected) {
  const ok = eq(computed, expected);
  if (!ok) allOk = false;
  console.log(`問${k}: ${computed} / ${expected} ${ok ? 'OK' : 'NG'}`);
}
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const gcdB = (a, b) => (b === 0n ? a : gcdB(b, a % b));

// 問1: 1/(2*5)+1/(5*8)+...+1/(35*38) as an exact fraction -> 3/19
{
  let num = 0n, den = 1n;
  for (let a = 2n; a <= 35n; a += 3n) {
    const b = a + 3n; // (a)(a+3)
    num = num * (a * b) + den; den = den * (a * b);
    const g = gcdB(num, den); num /= g; den /= g;
  }
  console.log(`  (和 = ${num}/${den})`);
  rep(1, Number(num) / Number(den), 3 / 19);
  if (num !== 3n || den !== 19n) allOk = false;
}

// 問2: pairs a<b with gcd 12 and lcm 840
{
  let c = 0;
  for (let a = 1; a <= 840; a++) for (let b = a + 1; b <= 840; b++) if (gcd(a, b) === 12 && a * b / 12 === 840) c++;
  rep(2, c, 4);
}

// 問3: ways to pay 1000 yen with 10,50,100,500 (any numbers of coins)
{
  let c = 0;
  for (let a = 0; a <= 100; a++) for (let b = 0; b <= 20; b++) for (let d = 0; d <= 10; d++) for (let e = 0; e <= 2; e++)
    if (10 * a + 50 * b + 100 * d + 500 * e === 1000) c++;
  rep(3, c, 158);
}

// 問4: triangle ABC area 120, BD:DC=1:2, CE:EA=1:3, P = AD ∩ BE, area CEPD (try two different triangles)
{
  const inter = (p, q, r, s) => {
    const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]);
    const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d;
    return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
  };
  const ar = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
  const vals = [];
  for (const [A, B, C] of [[[0, 0], [30, 0], [0, 8]], [[1, 2], [17, 5], [6, 14]]]) {
    const S = ar(A, B, C);
    const D = [B[0] + (C[0] - B[0]) / 3, B[1] + (C[1] - B[1]) / 3];
    const E = [C[0] + (A[0] - C[0]) / 4, C[1] + (A[1] - C[1]) / 4];
    const P = inter(A, D, B, E);
    vals.push((ar(C, E, P) + ar(C, P, D)) / S * 120);
  }
  if (Math.abs(vals[0] - vals[1]) > 1e-9) throw new Error('shape dependent');
  rep(4, vals[0], 26);
}

// 問5: trailing zeros of 1!*2!*...*20!
{
  let p = 1n, f = 1n;
  for (let k = 1n; k <= 20n; k++) { f *= k; p *= f; }
  let z = 0;
  while (p % 10n === 0n) { p /= 10n; z++; }
  rep(5, z, 34);
}

// 問6: circle inside quarter-disc (radius 6) tangent to both radii and the arc: area
{
  // centre (r,r) (tangent to both axes); internal tangent to arc: sqrt(2) r + r = 6. Solve by bisection.
  let lo = 0, hi = 6;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (Math.hypot(m, m) + m < 6) lo = m; else hi = m; }
  const r = lo;
  rep(6, Math.PI * r * r, (108 - 72 * Math.sqrt(2)) * Math.PI);
}

// 問7: split 8 people into 4 unordered pairs; A,B,C (0,1,2) never in the same pair
{
  let c = 0;
  (function go(rest, pairs) {
    if (rest.length === 0) {
      if (!pairs.some(([x, y]) => x < 3 && y < 3)) c++;
      return;
    }
    const x = rest[0];
    for (let i = 1; i < rest.length; i++) go(rest.filter((_, j) => j !== 0 && j !== i), [...pairs, [x, rest[i]]]);
  })([0, 1, 2, 3, 4, 5, 6, 7], []);
  rep(7, c, 60);
}

// 問8: ages now (child c, father f, mother m): sum 99, 5 yrs ago f=7c, m=6c; years later x with f+m+2x = 4(c+x)
{
  const sols = [];
  for (let c = 6; c <= 99; c++) for (let f = 1; f <= 99; f++) for (let m = 1; m <= 99; m++) {
    if (c + f + m !== 99) continue;
    if (f - 5 !== 7 * (c - 5) || m - 5 !== 6 * (c - 5)) continue;
    sols.push([c, f, m]);
  }
  if (sols.length !== 1) throw new Error('ages not unique');
  const [c, f, m] = sols[0];
  const xs = [];
  for (let x = 0; x <= 1000; x++) if (f + m + 2 * x === 4 * (c + x)) xs.push(x);
  if (xs.length !== 1) throw new Error('x not unique');
  console.log(`  (ages ${c},${f},${m})`);
  rep(8, xs[0], 22);
}

// 問9: positive integer solutions of 3/x + 5/y = 1/2
{
  let c = 0;
  for (let x = 1; x <= 400; x++) for (let y = 1; y <= 400; y++) if (3 * 2 * y + 5 * 2 * x === x * y) c++;
  rep(9, c, 12);
}

// 問10: rectangle AB=12, AD=8, M midpoint of AD, fold B onto M; crease length
{
  const A = [0, 0], B = [12, 0], D = [0, 8], C = [12, 8], M = [0, 4];
  // crease = perpendicular bisector of BM
  const mid = [(B[0] + M[0]) / 2, (B[1] + M[1]) / 2];
  const dir = [-(M[1] - B[1]), M[0] - B[0]]; // perpendicular to BM
  const pts = [];
  for (const [P, Q] of [[A, B], [B, C], [C, D], [D, A]]) {
    // intersect line mid + t*dir with segment PQ
    const e = [Q[0] - P[0], Q[1] - P[1]];
    const den = dir[0] * e[1] - dir[1] * e[0];
    if (Math.abs(den) < 1e-12) continue;
    const t = ((P[0] - mid[0]) * e[1] - (P[1] - mid[1]) * e[0]) / den;
    const s = ((P[0] - mid[0]) * dir[1] - (P[1] - mid[1]) * dir[0]) / den;
    if (s >= -1e-12 && s <= 1 + 1e-12) pts.push([mid[0] + t * dir[0], mid[1] + t * dir[1]]);
  }
  const uniq = pts.filter((p, i) => pts.findIndex((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-9) === i);
  if (uniq.length !== 2) throw new Error('crease should meet boundary twice: ' + uniq.length);
  // check reflection of B across the crease is M
  const n = [dir[1], -dir[0]], nn = n[0] * n[0] + n[1] * n[1];
  const k = ((B[0] - mid[0]) * n[0] + (B[1] - mid[1]) * n[1]) / nn;
  const Bp = [B[0] - 2 * k * n[0], B[1] - 2 * k * n[1]];
  if (Math.hypot(Bp[0] - M[0], Bp[1] - M[1]) > 1e-9) throw new Error('reflection mismatch');
  rep(10, Math.hypot(uniq[0][0] - uniq[1][0], uniq[0][1] - uniq[1][1]), 8 * Math.sqrt(10) / 3);
}

// 問11: all 2^15 results of a 6-team round robin; minimum of the sum of squared win counts
{
  const pairs = [];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) pairs.push([i, j]);
  let best = Infinity;
  for (let mask = 0; mask < 1 << 15; mask++) {
    const w = [0, 0, 0, 0, 0, 0];
    for (let k = 0; k < 15; k++) w[(mask >> k) & 1 ? pairs[k][0] : pairs[k][1]]++;
    best = Math.min(best, w.reduce((s, x) => s + x * x, 0));
  }
  // the explicit tournament of the solution: A>B,C; B>C,D; C>D,E; D>E,A; E>A,B; F>A,B,C; D,E>F
  const beats = { A: 'BC', B: 'CD', C: 'DE', D: 'EAF', E: 'ABF', F: 'ABC' };
  let games = 0, sq = 0;
  for (const t of 'ABCDEF') { sq += beats[t].length ** 2; games += beats[t].length; }
  if (games !== 15 || sq !== 39) throw new Error('explicit tournament mismatch');
  rep(11, best, 39);
}

// 問12: smallest positive n with n%7=3, n%9=4, n%11=5
{
  let first = 0;
  for (let n = 1; n <= 10000; n++) if (n % 7 === 3 && n % 9 === 4 && n % 11 === 5) { first = n; break; }
  rep(12, first, 346);
}

console.log(allOk ? 'ALL OK' : 'SOME NG');
