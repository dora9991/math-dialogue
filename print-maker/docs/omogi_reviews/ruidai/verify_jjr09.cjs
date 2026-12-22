// jjr09: independent brute-force / numeric check of every answer
const fs = require('fs'), path = require('path');
let item = [];
global.GK = { reg: (o) => { item = o.blocks[0].items; } };
eval(fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr09.js'), 'utf8'));
let bad = 0;
function check(k, got, exp, text) {
  const ok = JSON.stringify(got) === JSON.stringify(exp) && item[k - 1].a === text;
  if (!ok) bad++;
  console.log('問' + k + ': ' + JSON.stringify(got) + ' / ' + item[k - 1].a + (ok ? ' OK' : ' NG'));
}
const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const cross = (u, v) => u[0] * v[1] - u[1] * v[0];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const polar = (r, deg) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)];
const tri = (a, b, c) => Math.abs(cross(sub(b, a), sub(c, a))) / 2;
const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };

// 1
{
  let m = 0;
  for (let n = 100; n <= 999; n++) {
    const [a, b, c] = String(n).split('').map(Number);
    if (a !== b && b !== c && a !== c && isPrime(a + b) && isPrime(b + c) && isPrime(a + c)) m = n;
  }
  check(1, m, 520, '$520$');
}
// 2: convex ABCD with interior angles B = C = 120
{
  const A = [0, 0], B = [5, 0];
  const C = [B[0] + 3 * Math.cos(Math.PI / 3), 3 * Math.sin(Math.PI / 3)];
  const D = [C[0] + 2 * Math.cos(2 * Math.PI / 3), C[1] + 2 * Math.sin(2 * Math.PI / 3)];
  const P = [A, B, C, D];
  const convex = P.every((p, i) => cross(sub(P[(i + 1) % 4], p), sub(P[(i + 2) % 4], P[(i + 1) % 4])) > 0);
  const ang = (a, b, c) => Math.acos(dot(sub(a, b), sub(c, b)) / len(a, b) / len(c, b)) * 180 / Math.PI;
  check(2, [convex, near(ang(A, B, C), 120), near(ang(B, C, D), 120), near(len(D, A), 7)], [true, true, true, true], '$7$');
}
// 3
{
  let n = 1;
  while (!(n % 5 === 3 && n % 7 === 4 && n % 9 === 5 && n % 11 === 0)) n++;
  check(3, n, 473, '$473$');
}
// 4: find position of E so that the two trapezoids are similar, for several leg shapes
{
  const out = [];
  for (const [ax, h] of [[1, 3], [3, 4], [-2, 5], [6, 2]]) {
    const B = [0, 0], C = [9, 0], A = [ax, h], D = [ax + 4, h];
    const at = (p, q, t) => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
    const sides = (a, b, c, d) => [len(a, b), len(b, c), len(c, d), len(d, a)];
    let lo = 0, hi = 1; // t = AE/AB; compare base ratios
    for (let i = 0; i < 80; i++) {
      const t = (lo + hi) / 2, ef = 4 + 5 * t;
      if (4 / ef > ef / 9) lo = t; else hi = t;
    }
    const E = at(A, B, lo), F = at(D, C, lo);
    const s1 = sides(A, E, F, D), s2 = sides(E, B, C, F); // A<->E, E<->B, F<->C, D<->F
    const k = s2[0] / s1[0];
    const sim = s1.every((v, i) => near(s2[i], k * v));
    const area = (P) => Math.abs(P.reduce((s, p, i) => s + cross(p, P[(i + 1) % P.length]), 0)) / 2;
    out.push(sim && Math.abs(area([A, B, C, D]) * 20 / area([A, E, F, D]) - 65) < 1e-8);
  }
  check(4, out, [true, true, true, true], '$65$');
}
// 5: exhaustive search over all reachable bag states for each starting number
// (35r+21b+12w never increases, so r<=N, b<=35N/21, w<=35N/12)
{
  const R = 200, B = 340, W = 590;
  const seen = new Uint8Array(R * B * W), st = new Int32Array(R * B * W);
  const reach = (N) => {
    let top = 0, head = 0, found = false;
    const push = (r, b, w) => { const i = (r * B + b) * W + w; if (!seen[i]) { seen[i] = 1; st[top++] = i; } };
    push(N, 0, 0);
    while (head < top) {
      const i = st[head++], w = i % W, t = (i - w) / W, b = t % B, r = (t - b) / B;
      if (r === 100 && b === 100 && w === 100) found = true;
      if (r >= 3) push(r - 3, b + 5, w);
      if (b >= 4) push(r, b - 4, w + 7);
      if (w >= 5) push(r + 1, b, w - 5);
    }
    for (let j = 0; j < top; j++) seen[st[j]] = 0;
    return found;
  };
  let N = 1;
  while (N < R - 1 && !reach(N)) N++;
  check(5, N, 195, '$195$');
}
// 6
{
  const r = [];
  for (let a = 1; a <= 200; a++) for (let b = a; b <= 200; b++) for (let c = b; c <= 200; c++) {
    const v = [a * b + c, b * c + a, c * a + b];
    for (let i = 0; i < 3; i++) {
      const p = v[(i + 1) % 3], q = v[(i + 2) % 3];
      if (p === q && Math.abs(v[i] - p) === 5) { r.push([a, b, c]); break; }
    }
  }
  check(6, r, [[1, 2, 6], [2, 2, 7], [5, 6, 6], [6, 6, 7]], '$(1,2,6),\\ (2,2,7),\\ (5,6,6),\\ (6,6,7)$');
}
// 7: integer test of "some square k^2 with m <= k^2 <= 1.01m"
{
  let lastFail = 0;
  let k = 1;
  for (let m = 1; m <= 2000000; m++) {
    while (k * k < m) k++;
    if (100 * k * k > 101 * m) lastFail = m;
  }
  // beyond the range: gap condition k^2-200k+1 >= 0 holds for every k >= 200
  check(7, lastFail + 1, 39604, '$39604$');
}
// 8
{
  const A = [0, 0], B = [6, 0], C = polar(10, 60);
  const D = polar(6 * Math.cos(Math.PI / 6), -30), E = polar(10 * Math.cos(Math.PI / 6), 90);
  const M = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
  const rightD = Math.abs(dot(sub(A, D), sub(B, D))) < 1e-9, rightE = Math.abs(dot(sub(A, E), sub(C, E))) < 1e-9;
  const outD = cross(sub(B, A), sub(D, A)) * cross(sub(B, A), sub(C, A)) < 0;
  const outE = cross(sub(C, A), sub(E, A)) * cross(sub(C, A), sub(B, A)) < 0;
  check(8, [rightD, rightE, outD, outE, near(tri(M, D, E), 49 * Math.sqrt(3) / 4)], [true, true, true, true, true], '$\\frac{49\\sqrt{3}}{4}$');
}
// 9: unbounded knapsack
{
  const best = Array(2027).fill(Infinity); best[0] = 0;
  for (let n = 1; n <= 2026; n++) for (let o = 1; o ** 4 <= n; o += 2) best[n] = Math.min(best[n], best[n - o ** 4] + 1);
  check(9, best[2026], 26, '$26$');
}
// 10
{
  let c = 0;
  for (let x = 1; x <= 200; x++) for (let y = 1; y <= 200; y++) if ((x * x + x) % 200 === (y * y + y) % 200) c++;
  check(10, c, 1040, '$1040$ 組');
}
// 11
{
  let c = 0;
  for (let s = 0; s < 1 << 20; s++) {
    let ok = true, n = 0;
    for (let i = 0; i < 20 && ok; i++) {
      const a = s >> i & 1;
      n += a;
      if (a === (s >> ((i + 10) % 20) & 1)) ok = false;
      if (a && (s >> ((i + 1) % 20) & 1) && (s >> ((i + 2) % 20) & 1)) ok = false;
    }
    if (ok && n === 10) c++;
  }
  check(11, c, 124, '$124$ 通り');
}
// 12: solve for A with BD=3, DC=9 and OH parallel to BC
{
  const B = [0, 0], C = [12, 0];
  const centers = (h) => {
    const A = [3, h];
    const H = [3, 3 * 9 / h]; // on x=3 with BH . AC = 0
    const Oy = (dot(A, A) - 2 * A[0] * 6) / (2 * h); // |OA| = |OB|, Ox = 6
    return { A, H, O: [6, Oy] };
  };
  const roots = [];
  let prev = null;
  for (let h = 0.5; h < 100; h += 0.001) {
    const { H, O } = centers(h), f = H[1] - O[1];
    if (prev !== null && f * prev.f < 0) {
      let lo = prev.h, hi = h;
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2, c = centers(m); if ((c.H[1] - c.O[1]) * prev.f > 0) lo = m; else hi = m; }
      roots.push(lo);
    }
    prev = { h, f };
  }
  if (Math.abs(centers(9).H[1] - centers(9).O[1]) < 1e-12 && !roots.some((x) => near(x, 9))) roots.push(9);
  const acute = roots.filter((h) => { const A = [3, h]; return dot(sub(B, A), sub(C, A)) > 0; });
  const { A, H, O } = centers(acute[0]);
  const good = near(dot(sub(H, B), sub(C, A)) + 1, 1) && near(dot(sub(H, C), sub(B, A)) + 1, 1) && near(len(O, A), len(O, C));
  check(12, [acute.length, good, near(tri(A, B, C), 54)], [1, true, true], '$54$');
}
console.log(bad ? bad + ' NG' : 'ALL OK');
