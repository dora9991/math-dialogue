// Independent brute-force / numeric checks for jr25.
let ok = true;
function check(k, got, exp, tol = 1e-9) {
  const good = Math.abs(got - exp) <= tol;
  if (!good) ok = false;
  console.log(`問${k}: ${got} / ${exp} ${good ? 'OK' : 'NG'}`);
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

{ let s = 0; for (let n = 100; n < 1000; n++) if (n === 19 * [...String(n)].reduce((t, d) => t + +d, 0)) s += n; check(1, s, 2394); }
{ // half side t: the vertex (t,t) lies on the boundary of the lens
  let lo = 0, hi = 2;
  for (let i = 0; i < 100; i++) { const t = (lo + hi) / 2; if (Math.max(Math.hypot(t + 1, t), Math.hypot(t - 1, t)) < 2) lo = t; else hi = t; }
  check(2, 4 * lo * lo, 8 - 2 * Math.sqrt(7)); }
{ let c = 0, n = 0; while (c < 100) { n++; if (Math.floor(n * n / 10) % 2 === 1) c++; } check(3, n, 496); }
{ let s = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) s += gcd(gcd(a, b), c); check(4, s / 216, 89 / 72); }
{ const f = (v) => { let p = 1; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) p *= Math.abs(v[i] - v[j]); return p; };
  let best = 0, arg = null; const N = 60;
  for (let a = 0; a <= N; a++) for (let b = a; b <= N; b++) for (let c = b; c <= N; c++) for (let d = c; d <= N; d++) {
    const p = f([a / N, b / N, c / N, d / N]); if (p > best) { best = p; arg = [a / N, b / N, c / N, d / N]; } }
  for (let h = 0.02; h > 1e-9; h /= 2) { let moved = true; while (moved) { moved = false; for (let i = 0; i < 4; i++) for (const s of [h, -h]) {
    const w = arg.slice(); w[i] = Math.min(1, Math.max(0, w[i] + s)); if (f(w) > best + 1e-16) { best = f(w); arg = w; moved = true; } } } }
  check(5, best, Math.sqrt(5) / 125, 1e-9); }
{ let s = 0; for (let a = 1; a < 247; a++) for (let b = a + 1; b < 247; b++) { const c = 247 - a - b; if (c > b && a * c === b * b) s += b; } check(6, s, 254); }
{ let s = 0, cnt = 0;
  const rec = (rest, mn) => { if (!rest.length) { s += mn; cnt++; return; } const [x, ...r] = rest; for (const y of r) rec(r.filter((z) => z !== y), Math.min(mn, Math.max(x, y))); };
  rec([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 99); check(7, s / cnt, 256 / 63); }
{ // B(-4,0), C(4,0), A(0,h): solve dist(H,I) = r
  const g = (h) => { const l = Math.hypot(4, h), a = 8, per = a + 2 * l; const Iy = a * h / per, r = (8 * h / 2) / (per / 2);
    const Hy = 16 / h; /* BH ⟂ CA : (4,Hy)·(-4,h)=0 */ return Math.abs(Hy - Iy) - r; };
  const roots = []; for (let h = 0.05; h < 200; h += 0.01) if (g(h) * g(h + 0.01) < 0) { let lo = h, hi = h + 0.01; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } roots.push(lo); }
  check(8, roots.length === 1 ? 4 * roots[0] : NaN, 8 * Math.sqrt(5)); }
{ let c = 0;
  const pop = (x) => { let n = 0; while (x) { x &= x - 1; n++; } return n; };
  const rec = (m, k) => { if (k === 10) { c++; return; } for (let i = 0; i < 10; i++) if (!(m >> i & 1)) { const w = m | (1 << i); if (pop(w & ~(w << 1)) <= 2) rec(w, k + 1); } };
  rec(0, 0); check(9, c, 251424); }
{ let best = 0; for (let x = 1; x <= 400; x++) for (let y = 1; y <= 400; y++) if (x * x + y * y === 130 * (x - y)) best = Math.max(best, x + y); check(10, best, 126); }
{ // B(0,0), C(20,0), A(x,y) acute. F, E = feet on AB, AC (circle on BC). Solve EF=4 and BC+EF=BF+CE
  const foot = (P, V, W) => { const dx = W[0] - V[0], dy = W[1] - V[1], t = ((P[0] - V[0]) * dx + (P[1] - V[1]) * dy) / (dx * dx + dy * dy); return [V[0] + t * dx, V[1] + t * dy]; };
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const B = [0, 0], C = [20, 0];
  const F = (A) => { const Z = foot(C, B, A), E = foot(B, C, A), ef = dist(E, Z); return [ef - 4, 20 + ef - dist(B, Z) - dist(C, E)]; };
  const sols = [];
  for (let x0 = 1; x0 < 20; x0 += 1.7) for (let y0 = 3; y0 <= 30; y0 += 2.3) {
    let p = [x0, y0];
    for (let it = 0; it < 60; it++) { const f = F(p), e = 1e-7, fx = F([p[0] + e, p[1]]), fy = F([p[0], p[1] + e]);
      const a = (fx[0] - f[0]) / e, b = (fy[0] - f[0]) / e, c = (fx[1] - f[1]) / e, d = (fy[1] - f[1]) / e, det = a * d - b * c; if (!det) break;
      p = [p[0] - (d * f[0] - b * f[1]) / det, p[1] - (a * f[1] - c * f[0]) / det]; }
    const acute = p[0] > 0 && p[0] < 20 && p[1] > 0 && (p[0] - 10) ** 2 + p[1] ** 2 > 100;
    if (acute && Math.hypot(...F(p)) < 1e-9) { const S = 10 * p[1]; if (!sols.some((s) => Math.abs(s - S) < 1e-5)) sols.push(S); } }
  check(11, sols.length === 1 ? sols[0] : NaN, 125 * Math.sqrt(6) / 3, 1e-6); }
{ const n = 7; let count = 0;
  for (let code = 0; code < n ** (n - 2); code++) {
    const seq = []; let t = code; for (let i = 0; i < n - 2; i++) { seq.push(t % n); t = Math.floor(t / n); }
    const deg = Array(n).fill(1); seq.forEach((v) => deg[v]++);
    const edges = []; for (const v of seq) { const u = deg.indexOf(1); edges.push([u, v]); deg[u]--; deg[v]--; }
    const last = []; deg.forEach((d, i) => { if (d === 1) last.push(i); }); edges.push(last);
    const big = Array(n).fill(false), small = Array(n).fill(false);
    for (const [u, v] of edges) { const lo = Math.min(u, v), hi = Math.max(u, v); big[lo] = true; small[hi] = true; }
    if (big.every((b, i) => !(b && small[i]))) count++; }
  check(12, count, 2104); }
console.log(ok ? 'ALL OK' : 'FAILED');
