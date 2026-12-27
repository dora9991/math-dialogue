// jr35 の答えの検算（全探索・数値計算）
let bad = 0;
const ok = (n, got, want) => {
  const g = String(got), w = String(want);
  if (g !== w) bad++;
  console.log((g === w ? 'OK ' : 'NG ') + '問' + n + ' ' + g);
};
const near = (n, xs, want) => ok(n, xs.length > 0 && xs.every(x => Math.abs(x - want) < 1e-6), true);
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const roots = (f, lo, hi, N = 200000) => {
  const r = [];
  let p = f(lo), a = lo;
  for (let i = 1; i <= N; i++) {
    const b = lo + (hi - lo) * i / N, q = f(b);
    if (isFinite(p) && isFinite(q) && p * q <= 0 && p !== 0) {
      let u = a, v = b;
      for (let k = 0; k < 80; k++) { const m = (u + v) / 2; if (f(u) * f(m) <= 0) v = m; else u = m; }
      r.push(u);
    }
    p = q; a = b;
  }
  return r;
};
const perms = (n, cb) => { const a = [], u = Array(n).fill(false); const go = () => { if (a.length === n) return cb(a); for (let i = 0; i < n; i++) if (!u[i]) { u[i] = true; a.push(i); go(); a.pop(); u[i] = false; } }; go(); };

{ let c = 0; for (let k = 0; k < 3 ** 9; k++) { const n = [0, 0, 0], s = [0, 0, 0]; let t = k; for (let i = 1; i <= 9; i++) { n[t % 3]++; s[t % 3] += i; t = Math.floor(t / 3); } if (n.every(x => x === 3) && s.every(x => x % 2)) c++; }
  ok(1, c, 360); }
{ let c = 0; for (let n = 0n; n <= 50n; n++) for (let m = 0n; m < n; m++) if ((2n ** m + 2n ** n) % 99n === 0n) c++; ok(2, c, 42); }
{ let c = 0; perms(10, a => { for (let i = 0; i < 10; i++) { let l = 0, r = 0; for (let j = 0; j < i; j++) if (a[j] > a[i]) l++; for (let j = i + 1; j < 10; j++) if (a[j] > a[i]) r++; if (l > 1 && r > 1) return; } c++; });
  ok(3, c, 98304); }
{ let s = 0; for (let n = 1; n <= 360; n++) s += gcd(n, 360); ok(4, s, 3780); }
{ // A を原点，B=(x,0)，C は 120 度の方向。BC=56 から y を決め，AD=15 となる x を探す
  const Y = x => (-x + Math.sqrt(x * x - 4 * (x * x - 3136))) / 2;
  const AD = x => { const y = Y(x), t = x / (x + y); return Math.hypot(x + t * (-y / 2 - x), t * y * Math.sqrt(3) / 2); };
  near(5, roots(x => AD(x) - 15, 0.01, 55.99).map(x => x + Y(x) + 56), 120); }
{ const ds = n => { let s = 0; while (n) { s += n % 10; n = Math.floor(n / 10); } return s; }; let n = 1; while (ds(n) % 11 || ds(n + 1) % 11) n++; ok(6, n, 2899999); }
{ let c = 0; perms(8, f => { let p = [0, 1, 2, 3, 4, 5, 6, 7]; for (let k = 1; k <= 6; k++) { p = p.map(x => f[x]); const id = p.every((x, i) => x === i); if (id !== (k === 6)) return; } c++; }); ok(7, c, 10640); }
{ let s = 0; for (let k = 1; k <= 4; k++) { let t = 1 / (k * k); for (let j = 1; j <= 4; j++) if (j !== k) t *= (5 - j) / (k - j); s += t; } near(8, [s], -5 / 12); }
{ // 6 つの辺の長さだけから座標を作る
  const A = [0, 0, 0], B = [7, 0, 0], cx = (49 + 64 - 81) / 14, C = [cx, Math.sqrt(64 - cx * cx), 0];
  const dx = (49 + 81 - 64) / 14, dy = (64 + 81 - 49 - 2 * cx * dx) / (2 * C[1]), D = [dx, dy, Math.sqrt(81 - dx * dx - dy * dy)];
  const d = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]);
  near('9(辺)', [d(A, B) - 7, d(C, D) - 7, d(A, C) - 8, d(B, D) - 8, d(A, D) - 9, d(B, C) - 9], 0);
  const V = 7 * C[1] * D[2] / 6, H = (a, b, c) => { const s = (a + b + c) / 2; return Math.sqrt(s * (s - a) * (s - b) * (s - c)); };
  near(9, [3 * V / (H(d(A, B), d(B, C), d(A, C)) + H(d(A, B), d(B, D), d(A, D)) + H(d(A, C), d(C, D), d(A, D)) + H(d(B, C), d(C, D), d(B, D)))], Math.sqrt(55) / 5); }
{ const r = []; // x+y+z は 91 の約数なので z<=91
  for (let x = 0; x <= 91; x++) for (let y = x; y <= 91; y++) for (let z = y; z <= 91; z++) if (x ** 3 + y ** 3 + z ** 3 - 3 * x * y * z === 91) r.push([x, y, z]);
  ok(10, JSON.stringify(r), '[[0,3,4],[3,4,6],[30,30,31]]'); }
{ const w = n => n % 4 === 0 ? 3n : n % 4 === 3 ? 2n : 1n; let d = [1n]; // d[i]：A に i 回
  for (let k = 1; k <= 100; k++) { const e = Array(k + 1).fill(0n); for (let i = 0; i < k; i++) { e[i + 1] += d[i] * w(i + 1); e[i] += d[i] * w(k - i); } d = e; }
  ok(11, d.reduce((a, b) => a + b), 2n ** 73n * 3n ** 24n * (11n * 2n ** 49n - 5n)); }
{ // D を原点，A=(p,0)，C=(14-p) を 30 度の方向，B は直線 AC について D と反対側
  const mk = p => { const q = 14 - p, C = [q * Math.cos(Math.PI / 6), q / 2], A = [p, 0]; const vx = C[0] - A[0], vy = C[1] - A[1], h = Math.sqrt(3) / 2;
    const B = [vx / 2 + h * vy + A[0], vy / 2 - h * vx + A[1]]; return { A, B, C, q }; };
  const r = roots(p => { const { B } = mk(p); return Math.hypot(...B) - 10; }, 0.01, 13.99); const cr = (P, Q, R) => (Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0]);
  near(12, r.map(p => { const { A, B, C } = mk(p), D = [0, 0]; const s = [cr(A, B, C), cr(B, C, D), cr(C, D, A), cr(D, A, B)]; if (!s.every(x => x > 0)) return NaN; return (s[0] + s[2]) / 2; }), 25 * Math.sqrt(3) - 24); }
console.log(bad ? 'NG あり' : 'ALL OK');
process.exit(bad ? 1 : 0);
