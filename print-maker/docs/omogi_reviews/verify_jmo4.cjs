'use strict';
// verify_jmo4: independent brute-force / numeric checks of the 12 answers of omogi jmo4
let allOk = true;
function rep(k, computed, expected, tol) {
  const ok = tol ? Math.abs(computed - expected) < tol : String(computed) === String(expected);
  if (!ok) allOk = false;
  console.log(`問${k}: ${computed} / ${expected} ${ok ? 'OK' : 'MISMATCH'}`);
}

// 問1: exact BigInt
{
  const a = 2025n;
  const n1 = a ** 3n + 1n, d1 = a * a - a + 1n, n2 = a ** 3n - 1n, d2 = a * a + a + 1n;
  if (n1 % d1 !== 0n || n2 % d2 !== 0n) throw new Error('not divisible');
  rep(1, (n1 / d1 + n2 / d2).toString(), '4050');
}

// 問2: all primes p<=2,000,000 with p,p+2,p+6,p+8,p+12,p+14 prime
{
  const N = 2000100, s = new Uint8Array(N + 1);
  for (let i = 2; i * i <= N; i++) if (!s[i * 1]) for (let j = i * i; j <= N; j += i) s[j] = 1;
  const pr = (n) => n >= 2 && !s[n];
  const found = [];
  for (let p = 2; p <= 2000000; p++) if ([0, 2, 6, 8, 12, 14].every((d) => pr(p + d))) found.push(p);
  console.log('   問2 candidates:', found.join(','));
  rep(2, found.length === 1 ? [0, 2, 6, 8, 12, 14].reduce((t, d) => t + found[0] + d, 0) : -1, 72);
}

// 問3: DFS over all walks of length 7 on the cube graph, first arrival at opposite vertex at step 7
{
  let cnt = 0;
  (function dfs(v, step) {
    if (step === 7) { if (v === 7) cnt++; return; }
    for (let b = 0; b < 3; b++) { const w = v ^ (1 << b); if (w === 7 && step + 1 < 7) continue; dfs(w, step + 1); }
  })(0, 0);
  rep(3, cnt, 294);
}

// 問4: coordinates. B=(0,0), C=(19,0); A on circle |AB|=13; D=A+(±5,0) with |CD|=15; area of PAB (P = AC∩BD)
{
  const sols = [];
  for (let i = 0; i <= 3600000; i++) {
    const th = (i / 3600000) * Math.PI; // upper half-plane
    const A = [13 * Math.cos(th), 13 * Math.sin(th)];
    for (const sg of [1, -1]) {
      const D = [A[0] + sg * 5, A[1]];
      if (Math.abs(Math.hypot(D[0] - 19, D[1]) - 15) < 1e-5) sols.push({ A, D, sg });
    }
  }
  // cluster
  const uniq = [];
  sols.forEach((s) => { if (!uniq.some((u) => Math.abs(u.A[0] - s.A[0]) < 1e-2 && u.sg === s.sg)) uniq.push(s); });
  console.log('   問4 configurations (A.x, direction):', uniq.map((u) => `${u.A[0].toFixed(3)},${u.sg}`).join(' | '));
  const convex = uniq.filter((u) => u.sg === 1); // A->D same direction as B->C (ABCD convex quadrilateral)
  const { A, D } = convex[0];
  const B = [0, 0], C = [19, 0];
  // intersection of AC and BD
  const d1 = [C[0] - A[0], C[1] - A[1]], d2 = [D[0] - B[0], D[1] - B[1]];
  const det = d1[0] * -d2[1] - d1[1] * -d2[0];
  const t = ((B[0] - A[0]) * -d2[1] - (B[1] - A[1]) * -d2[0]) / det;
  const P = [A[0] + t * d1[0], A[1] + t * d1[1]];
  const area = Math.abs((A[0] - B[0]) * (P[1] - B[1]) - (A[1] - B[1]) * (P[0] - B[0])) / 2;
  rep(4, area, 95 / 4, 1e-4);
}

// 問5: direct sum
{
  const g = (a, b) => (b ? g(b, a % b) : a);
  let s = 0;
  for (let k = 1; k <= 36; k++) s += (k * 36) / g(k, 36);
  rep(5, s, 12096);
}

// 問6: 5-digit palindromes divisible by 7
{
  let c = 0;
  for (let n = 10000; n <= 99999; n++) { const t = String(n); if (t === [...t].reverse().join('') && n % 7 === 0) c++; }
  rep(6, c, 131);
}

// 問7: x^3-2x^2-5x+1 : roots by bisection, product of (r^2+1)
{
  const f = (x) => x * x * x - 2 * x * x - 5 * x + 1;
  const bis = (lo, hi) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; };
  const rts = [bis(-3, -1), bis(0, 1), bis(3, 4)];
  console.log('   問7 roots:', rts.map((r) => r.toFixed(6)).join(' '));
  rep(7, rts.reduce((p, r) => p * (r * r + 1), 1), 45, 1e-9);
}

// 問8: coordinates, side 8
{
  const A = [4, 4 * Math.sqrt(3)], B = [0, 0], C = [8, 0];
  const D = [3, 0];
  const E = [C[0] + 3 * (A[0] - C[0]) / 8, C[1] + 3 * (A[1] - C[1]) / 8];
  // AD: A + s(D-A);  BE: B + t(E-B)
  const u = [D[0] - A[0], D[1] - A[1]], v = [E[0], E[1]];
  const det = u[0] * -v[1] - u[1] * -v[0];
  const s = ((B[0] - A[0]) * -v[1] - (B[1] - A[1]) * -v[0]) / det;
  const P = [A[0] + s * u[0], A[1] + s * u[1]];
  rep(8, Math.hypot(P[0] - A[0], P[1] - A[1]), 40 / 7, 1e-9);
}

// 問9: brute force over a<b<c<d<=250, sum of reciprocals integer (exact via integers)
{
  let c = 0; const sols = [];
  const N = 250;
  for (let a = 1; a <= N; a++) for (let b = a + 1; b <= N; b++) for (let cc = b + 1; cc <= N; cc++) {
    const bc = b * cc, abc = a * bc;
    for (let d = cc + 1; d <= N; d++) {
      const num = bc * d + a * cc * d + a * b * d + abc; // numerator over abcd
      const den = abc * d;
      if (num % den === 0) { c++; sols.push([a, b, cc, d].join('.')); }
    }
  }
  console.log('   問9 solutions:', sols.join(' '));
  rep(9, c, 7);
}

// 問10: 7x7 minus one cell, tile by 1x3 (exact cover search)
{
  function tileable(R, C, blocked) {
    const g = Array(R * C).fill(0); g[blocked] = 1;
    function go() {
      const i = g.indexOf(0); if (i < 0) return true;
      const r = Math.floor(i / C), c = i % C;
      if (c + 2 < C && !g[i + 1] && !g[i + 2]) { g[i] = g[i + 1] = g[i + 2] = 1; const ok = go(); g[i] = g[i + 1] = g[i + 2] = 0; if (ok) return true; }
      if (r + 2 < R && !g[i + C] && !g[i + 2 * C]) { g[i] = g[i + C] = g[i + 2 * C] = 1; const ok = go(); g[i] = g[i + C] = g[i + 2 * C] = 0; if (ok) return true; }
      return false;
    }
    return go();
  }
  const list = [];
  for (let i = 0; i < 49; i++) if (tileable(7, 7, i)) list.push(`(${Math.floor(i / 7) + 1},${(i % 7) + 1})`);
  console.log('   問10 cells:', list.join(' '));
  rep(10, list.length, 9);
}

// 問11: [x]+[2x]+[3x]=99 ; all breakpoints are multiples of 1/6, so test x=m/6 exactly, and also random points
{
  const F = (m) => Math.floor(m / 6) + Math.floor(m / 3) + Math.floor(m / 2); // x = m/6
  let best = null;
  for (let m = 0; m <= 2000; m++) if (F(m) === 99) { best = m; break; }
  // sanity: dense float scan agrees
  let minx = null;
  for (let i = 0; i <= 3000000; i++) { const x = i / 100000; if (Math.floor(x + 1e-12) + Math.floor(2 * x + 1e-12) + Math.floor(3 * x + 1e-12) === 99) { minx = x; break; } }
  console.log('   問11 dense scan min x =', minx, ' exact m/6 =', best + '/6');
  rep(11, best / 6, 50 / 3, 1e-12);
}

// 問12: tetrahedron with AB=CD=√13, AC=BD=2√10, AD=BC=3√5 ; inradius by 3V/S from coordinates built from the lengths only
{
  const AB = Math.sqrt(13), AC = Math.sqrt(40), AD = Math.sqrt(45), BC = Math.sqrt(45), BD = Math.sqrt(40), CD = Math.sqrt(13);
  const A = [0, 0, 0], B = [AB, 0, 0];
  const cx = (AC * AC - BC * BC + AB * AB) / (2 * AB), cy = Math.sqrt(AC * AC - cx * cx);
  const C = [cx, cy, 0];
  const dx = (AD * AD - BD * BD + AB * AB) / (2 * AB);
  const dy = (AD * AD - dx * dx - 2 * 0 - (CD * CD - AD * AD - 0) * 0 + 0) ; // placeholder replaced below
  const dyy = (AD * AD - CD * CD + C[0] * C[0] + C[1] * C[1] - 2 * dx * C[0]) / (2 * C[1]);
  const dz = Math.sqrt(AD * AD - dx * dx - dyy * dyy);
  const D = [dx, dyy, dz];
  const dist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]);
  const chk = Math.max(Math.abs(dist(B, D) - BD), Math.abs(dist(C, D) - CD), Math.abs(dist(A, D) - AD), Math.abs(dist(B, C) - BC));
  const sub = (P, Q) => [P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]];
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const V = Math.abs(dot(sub(B, A), cross(sub(C, A), sub(D, A)))) / 6;
  const area = (P, Q, R) => Math.hypot(...cross(sub(Q, P), sub(R, P))) / 2;
  const S = area(A, B, C) + area(A, B, D) + area(A, C, D) + area(B, C, D);
  // independent: incenter as weighted centroid, then check equal distances to the four planes
  const faces = [[A, B, C, D], [A, B, D, C], [A, C, D, B], [B, C, D, A]];
  const w = faces.map((f) => area(f[0], f[1], f[2]));
  const I = [0, 1, 2].map((k) => (w[0] * D[k] + w[1] * C[k] + w[2] * B[k] + w[3] * A[k]) / S);
  const dp = faces.map((f) => { const n = cross(sub(f[1], f[0]), sub(f[2], f[0])); const L = Math.hypot(...n); return Math.abs(dot(sub(I, f[0]), n)) / L; });
  console.log('   問12 length check err', chk.toExponential(2), ' V =', V.toFixed(9), ' plane distances', dp.map((x) => x.toFixed(9)).join(' '));
  rep(12, 3 * V / S, 3 * Math.sqrt(14) / 14, 1e-9);
}

console.log(allOk ? 'ALL OK' : 'SOME MISMATCH');
