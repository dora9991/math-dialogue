// independent checks for omogi jjr06
let allOk = true;
function report(k, got, ans, extra = true) {
  const ok = extra && Math.abs(got - ans) < 1e-6;
  allOk = allOk && ok;
  console.log(`問${k}: ${got} / ${ans} ${ok ? 'OK' : 'NG'}`);
}
const rnd = (() => { let s = 4321; return () => (s = (s * 48271) % 2147483647) / 2147483647; })();

{ // 1: every step-3 quadruple
  const sols = [];
  for (let n = 1; n <= 1000; n++) if (n * (n + 3) * (n + 6) * (n + 9) === 203320) sols.push(n + 9);
  report(1, sols[0], 26, sols.length === 1);
}
{ // 2: product of divisors, compared by exponents (only the primes 2 and 3 can occur)
  const sols = [];
  for (let a = 0; a <= 210; a++) for (let b = 0; b <= 140; b++) {
    const t = (a + 1) * (b + 1);
    if (a * t === 210 && b * t === 140) sols.push(2 ** a * 3 ** b);
  }
  let pr = 1n;
  for (let d = 1; d <= sols[0]; d++) if (sols[0] % d === 0) pr *= BigInt(d);
  report(2, sols[0], 5184, sols.length === 1 && pr === 2n ** 105n * 3n ** 70n);
}
{ // 3: feet of the altitudes of random acute triangles
  const ang = (P, V, R) => {
    const a = [P[0] - V[0], P[1] - V[1]], b = [R[0] - V[0], R[1] - V[1]];
    return Math.acos((a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b)) * 180 / Math.PI;
  };
  const foot = (P, U, V) => {
    const d = [V[0] - U[0], V[1] - U[1]];
    const t = ((P[0] - U[0]) * d[0] + (P[1] - U[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
    return [U[0] + t * d[0], U[1] + t * d[1]];
  };
  const orthic = (al, be) => { // angles EDF, DEF for angle A = al, B = be
    const r = x => x * Math.PI / 180, c = Math.sin(r(180 - al - be)), b = Math.sin(r(be));
    const A = [0, 0], B = [c, 0], C = [b * Math.cos(r(al)), b * Math.sin(r(al))];
    const D = foot(A, B, C), E = foot(B, C, A), F = foot(C, A, B);
    return [ang(E, D, F), ang(D, E, F)];
  };
  const sols = [];
  for (let al = 1; al < 90; al++) for (let be = 1; be < 90; be++) {
    if (180 - al - be >= 90 || 180 - al - be <= 0) continue;
    const [x, y] = orthic(al, be);
    if (Math.abs(x - 36) < 1e-6 && Math.abs(y - 52) < 1e-6) sols.push(180 - al - be);
  }
  report(3, sols[0], 44, sols.length === 1);
}
{ // 4: all orders of 5 (first, second) volume pairs
  let count = 0;
  const st = [0, 0, 0, 0, 0];
  const go = (len, open) => {
    if (len === 10) { count++; return; }
    for (let i = 0; i < 5; i++) {
      if (st[i] === 0 && open < 2) { st[i] = 1; go(len + 1, open + 1); st[i] = 0; }
      else if (st[i] === 1) { st[i] = 2; go(len + 1, open - 1); st[i] = 1; }
    }
  };
  go(0, 0);
  report(4, count, 9720);
}
{ // 5: B=(0,0), A=(8,0), C=(0,6); solve DA from "one circle touches all four sides", then shoelace
  const A = [8, 0], B = [0, 0], C = [0, 6];
  const quad = da => { // D with CD = 24, DA = da, on the far side of AC
    const d = 10, along = (24 * 24 - da * da + d * d) / (2 * d), h = Math.sqrt(24 * 24 - along * along);
    const u = [(A[0] - C[0]) / d, (A[1] - C[1]) / d];
    return [C[0] + along * u[0] - h * u[1], C[1] + along * u[1] + h * u[0]];
  };
  const dist = (P, U, V) => Math.abs((V[0] - U[0]) * (P[1] - U[1]) - (V[1] - U[1]) * (P[0] - U[0])) / Math.hypot(V[0] - U[0], V[1] - U[1]);
  // circle touching BA, BC and CD: centre (r, r); the gap to side DA must vanish
  const gap = da => {
    const D = quad(da);
    let lo = 0.01, hi = 8;
    for (let i = 0; i < 100; i++) { const r = (lo + hi) / 2; if (dist([r, r], C, D) > r) lo = r; else hi = r; }
    return dist([lo, lo], D, A) - lo;
  };
  let lo = 20, hi = 30; // beyond about 30 the quadrilateral stops being convex
  const sign = Math.sign(gap(lo));
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (Math.sign(gap(m)) === sign) lo = m; else hi = m; }
  const V = [A, B, C, quad(lo)];
  let area = 0;
  for (let i = 0; i < 4; i++) area += V[i][0] * V[(i + 1) % 4][1] - V[(i + 1) % 4][0] * V[i][1];
  report(5, Math.abs(area) / 2, 144, Math.abs(lo - 26) < 1e-6 && Math.sign(gap(20)) !== Math.sign(gap(30)));
}
{ // 6: all 10! rows
  const used = new Array(11).fill(false);
  let best = 0, count = 0;
  const go = (len, last, sum) => {
    if (len === 10) { if (sum > best) { best = sum; count = 0; } if (sum === best) count++; return; }
    for (let v = 1; v <= 10; v++) if (!used[v]) { used[v] = true; go(len + 1, v, sum + (len ? Math.abs(v - last) : 0)); used[v] = false; }
  };
  go(0, 0, 0);
  report(6, count, 1152, best === 49);
}
{ // 7
  const g = (a, b) => b ? g(b, a % b) : a;
  let c = 0;
  for (let n = 1; n <= 2310; n++) if (g(n * n - 1, 2310) === 1) c++;
  report(7, c, 135);
}
{ // 8: n = d6 * d7 = 33 * d6 < 33 * 33, so this range is exhaustive
  const sols = [];
  for (let n = 1; n <= 2000; n++) {
    const d = [];
    for (let k = 1; k <= n; k++) if (n % k === 0) d.push(k);
    if (d.length === 12 && d[4] === 11 && d[6] === 33) sols.push(n);
  }
  report(8, sols.length, 3, sols.join() === '495,693,726');
}
{ // 9: longest play over all start orders for n<=9, then the n=21 worst start
  const longest = n => {
    const memo = new Map();
    const f = p => {
      if (memo.has(p)) return memo.get(p);
      let best = 0;
      for (let i = 0; i + 2 < n; i++) if (p[i] > p[i + 2]) best = Math.max(best, 1 + f(p.slice(0, i) + p[i + 2] + p[i + 1] + p[i] + p.slice(i + 3)));
      memo.set(p, best); return best;
    };
    let m = 0;
    const gen = (p, rest) => { if (!rest.length) m = Math.max(m, f(p)); else for (let i = 0; i < rest.length; i++) gen(p + rest[i], rest.slice(0, i) + rest.slice(i + 1)); };
    gen('', '123456789'.slice(0, n));
    return m;
  };
  const C2 = k => k * (k - 1) / 2;
  let pattern = true;
  for (let n = 3; n <= 9; n++) if (longest(n) !== C2(Math.ceil(n / 2)) + C2(Math.floor(n / 2))) pattern = false;
  const p = Array.from({ length: 21 }, (_, i) => 21 - i);
  let ops = 0;
  for (;;) {
    const c = [];
    for (let i = 0; i + 2 < 21; i++) if (p[i] > p[i + 2]) c.push(i);
    if (!c.length) break;
    const i = c[Math.floor(rnd() * c.length)];
    [p[i], p[i + 2]] = [p[i + 2], p[i]]; ops++;
  }
  report(9, ops, 100, pattern);
}
{ // 10: quadrilaterals built explicitly; cell areas by the shoelace formula
  const cells = (A, B, C, D) => {
    const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const P = (i, j) => lerp(lerp(A, B, i / 5), lerp(D, C, i / 5), j / 5);
    const out = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const V = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
      let s = 0;
      for (let k = 0; k < 4; k++) s += V[k][0] * V[(k + 1) % 4][1] - V[(k + 1) % 4][0] * V[k][1];
      out.push(s / 2);
    }
    return out;
  };
  let best = 0, linear = true;
  for (let p = -20; p <= 20; p++) for (let q = -20; q <= 20; q++) {
    // corner doubled triangle areas J00, J10, J01 needed for these cells
    const J = (u, v) => 25 * (20 + p * (5 * u - 2.5) + q * (5 * v - 2.5));
    const j00 = J(0, 0), j10 = J(1, 0), j01 = J(0, 1), j11 = J(1, 1);
    if (Math.min(j00, j10, j01, j11) <= 0) continue; // not convex
    const cs = cells([0, 0], [1, 0], [j01 / j00, j10], [0, j00]);
    const ints = cs.every(v => Math.abs(v - Math.round(v)) < 1e-6 && v > 0);
    if (!ints || Math.abs(cs.reduce((a, b) => a + b, 0) - 500) > 1e-6) linear = false;
    best = Math.max(best, ...cs.map(Math.round));
  }
  // random convex quadrilaterals: cell areas always form an affine table
  for (let t = 0; t < 2000; t++) {
    const th = [0, 1, 2, 3].map(k => k * Math.PI / 2 + 1.4 * rnd());
    const V = th.map(a => { const r = 0.2 + rnd() * 3; return [r * Math.cos(a), r * Math.sin(a)]; });
    let convex = true;
    for (let k = 0; k < 4; k++) {
      const a = V[k], b = V[(k + 1) % 4], c = V[(k + 2) % 4];
      if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) <= 0) convex = false;
    }
    if (!convex) continue;
    const cs = cells(...V), tot = cs.reduce((a, b) => a + b, 0);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const lin = cs[0] + i * (cs[5] - cs[0]) + j * (cs[1] - cs[0]);
      if (Math.abs(lin - cs[5 * i + j]) > 1e-9) linear = false;
    }
    if (Math.max(...cs) * 500 / tot >= 36) linear = false;
  }
  report(10, best, 34, linear);
}
{ // 11: bitmask DP over the smallest uncovered number
  const shapes = [[0, 2, 5], [0, 3, 5]];
  const n = 96, memo = new Map();
  const go = (p, mask) => {
    if (p === n) return mask === 0 ? 1 : 0;
    const key = p * 64 + mask;
    if (memo.has(key)) return memo.get(key);
    let r = 0;
    if (mask & 1) r = go(p + 1, mask >> 1);
    else for (const sh of shapes) {
      if (p + 5 >= n) break;
      let t = 0, ok = true;
      for (const d of sh) { if (mask >> d & 1) ok = false; t |= 1 << d; }
      if (ok) r += go(p + 1, (mask | t) >> 1);
    }
    memo.set(key, r); return r;
  };
  const c = [1, 0, 0, 1];
  for (let k = 4; k <= 16; k++) c[k] = c[k - 1] + c[k - 3];
  report(11, go(0, 0), 88, c[16] === 88);
}
{ // explanation step of 6: |a-b| <= |a-5.5|+|b-5.5|, total distance 25
  let ok = true, total = 0;
  for (let a = 1; a <= 10; a++) {
    total += Math.abs(a - 5.5);
    for (let b = 1; b <= 10; b++) {
      const bound = Math.abs(a - 5.5) + Math.abs(b - 5.5);
      if (a !== b && (Math.abs(a - b) > bound || (Math.abs(a - b) === bound) !== ((a - 5.5) * (b - 5.5) < 0))) ok = false;
    }
  }
  report('6の解説', total, 25, ok);
}
console.log(allOk ? 'ALL OK' : 'FAILED');
