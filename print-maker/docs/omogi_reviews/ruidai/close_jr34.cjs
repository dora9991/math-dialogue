// jr34 の答えの検算（全探索・数値計算）
let bad = 0;
const ok = (n, got, want) => {
  const g = String(got), w = String(want);
  if (g !== w) bad++;
  console.log((g === w ? 'OK ' : 'NG ') + '問' + n + ' ' + g);
};
const near = (n, xs, want) => ok(n, xs.length > 0 && xs.every(x => Math.abs(x - want) < 1e-6), true);
const gcd = (a, b) => b ? gcd(b, a % b) : a;
// f の符号変化をすべて二分法で求める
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

{ const r = []; for (let a = 1; a < 1001 - a; a++) { const b = 1001 - a, g = gcd(a, b); if (a * b / g === 30 * g) r.push([a, b]); }
  ok(1, JSON.stringify(r), '[[231,770],[455,546]]'); }
{ let n = 1; for (;; n++) { let c = 0; for (let m = 1; m < n; m++) { let s = 0, k = m; while (s < n) s += k++; if (s === n && k - m >= 2) c++; } if (c === 11) break; }
  ok(2, n, 315); }
{ // A=(0,0), B=(7,0), C=11(cos t, sin t)
  const pt = t => [11 * Math.cos(t), 11 * Math.sin(t)];
  const f = t => { const [x, y] = pt(t); return (x / 2 - 7) * (3.5 - x) + (y / 2) * (0 - y); };
  const r = roots(f, 0.001, Math.PI - 0.001); ok('3(解の数)', r.length, 1);
  near(3, r.map(t => 3.5 * pt(t)[1]), 3 * Math.sqrt(145) / 2); }
{ const memo = {}; const go = (r, b, w, l) => { if (r + b + w === 0) return 1; const k = [r, b, w, l].join(); if (k in memo) return memo[k];
    let s = 0; if (r && l !== 'b') s += go(r - 1, b, w, 'r'); if (b && l !== 'r') s += go(r, b - 1, w, 'b'); if (w) s += go(r, b, w - 1, 'w'); return memo[k] = s; };
  ok(4, go(4, 4, 4, ''), 780); }
{ const S = new Set(); // 解は |s-1|<=1440 の範囲
  for (let s = -1500; s <= 1500; s++) for (let t = s; t <= 1500; t++) if (s * t - s - t === 1439) S.add([-(s + t), s * t].join());
  ok(5, S.size, 36); }
{ // 1 辺 s，BE=e，DF は角の条件から決まる。EF=17 となる e を求め面積 60 を課す
  const DF = (s, e) => s * Math.tan(Math.PI / 4 - Math.atan(e / s));
  const res = [];
  const g = s => { const h = e => Math.hypot(s - e, s - DF(s, e)) - 17; return roots(h, 0, s, 2000).map(e => [e, (s - e) * (s - DF(s, e)) / 2 - 60]); };
  for (const br of [0, 1]) { const r = roots(s => { const q = g(s); return q.length > br ? q[br][1] : NaN; }, 17.001, 20.5, 300);
    for (const s of r) { const e = g(s)[br][0], d = DF(s, e); res.push(s * s - s * e / 2 - s * d / 2 - (s - e) * (s - d) / 2); } }
  near(6, res, 170); }
{ let c = 0; for (let n = 2; n <= 3000; n++) { const T = n * (n - 1) / 2; for (const p of [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167]) if (T % (p ** 3) === 0) { c++; break; } }
  ok(7, c, 289); }
{ const go = (n, w) => { if (n === 0) return 1; if (w > n) return 0; let s = 0; for (let c = 0; c < 8 && c * w <= n; c++) s += go(n - c * w, 2 * w); return s; };
  ok(8, go(100, 1), 676); }
{ // C の角 t で三角形を作る（AB=10）
  const mk = t => { const a = 10 * Math.sin(Math.PI - 3 * t) / Math.sin(t); return [a, Math.hypot(10 * Math.cos(2 * t) - a / 2, 10 * Math.sin(2 * t))]; };
  const r = roots(t => mk(t)[1] - Math.sqrt(89), 0.01, Math.PI / 3 - 1e-6); near(9, r.map(t => mk(t)[0]), 22); }
{ let dp = { 0: 1 }; // 整数ごとの入り方 8 通り。ちょうど 1 つの集合だけに入るものを除く
  for (let i = 0; i < 10; i++) { const nx = {}; for (const k in dp) for (let m = 0; m < 8; m++) { const c = (m & 1) + (m >> 1 & 1) + (m >> 2); if (c !== 1) nx[+k + c] = (nx[+k + c] || 0) + dp[k]; } dp = nx; }
  ok(10, dp[20], 1104039);
  let brute = 0; // 要素 4 個・合計 8 の場合を定義どおりに数えて方法を確かめる
  const bc = m => m.toString(2).replace(/0/g, '').length;
  for (let A = 0; A < 16; A++) for (let B = 0; B < 16; B++) for (let C = 0; C < 16; C++) if (!(A & ~(B | C)) && !(B & ~(A | C)) && !(C & ~(A | B)) && bc(A) + bc(B) + bc(C) === 8) brute++;
  let d2 = { 0: 1 }; for (let i = 0; i < 4; i++) { const nx = {}; for (const k in d2) for (const [c, w] of [[0, 1], [2, 3], [3, 1]]) nx[+k + c] = (nx[+k + c] || 0) + d2[k] * w; d2 = nx; }
  ok('10(小)', d2[8], brute); }
{ // 直前 2 つの値と残りの和を状態とする DP。100 個すべて
  const S = 31, W = S + 1; let dp = new Float64Array(W ** 3).fill(-1); dp[S] = 0; // [a][b][残り]
  for (let i = 0; i < 100; i++) { const nx = new Float64Array(W ** 3).fill(-1);
    for (let a = 0; a < W; a++) for (let b = 0; a + b < W; b++) for (let r = 0; a + b + r < W; r++) { const v = dp[(a * W + b) * W + r]; if (v < 0) continue;
      for (let c = 0; c <= r; c++) { const k = (b * W + c) * W + r - c; if (v + a * b * c > nx[k]) nx[k] = v + a * b * c; } } dp = nx; }
  let m = 0; for (const v of dp) if (v > m) m = v; ok(11, m, 1100); }
{ let d = Array(7).fill(0n); d[0] = 1n; for (let i = 1; i <= 70; i++) { const q = i * i % 7; d = d.map((v, r) => v + d[(r - q + 7) % 7]); }
  ok(12, d[0], (2n ** 70n + 6n * 2n ** 10n) / 7n); }
console.log(bad ? 'NG あり' : 'ALL OK');
process.exit(bad ? 1 : 0);
