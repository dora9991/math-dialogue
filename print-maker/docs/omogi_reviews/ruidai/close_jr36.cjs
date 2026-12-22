// Brute-force / numeric check of jr36.  node docs/omogi_reviews/ruidai/close_jr36.cjs
const path = require('path'); let items;
global.GK = { reg: o => { items = o.blocks[0].items; } };
require(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr36.js'));
let bad = 0;
function ok(k, tex, got, want) {
  const pass = items[k - 1].a.startsWith('$' + tex + '$') && Math.abs(got - want) < 1e-6 * Math.max(1, Math.abs(want));
  if (!pass) bad++; console.log(`問${k}: ${got} / ${items[k - 1].a} ${pass ? 'OK' : 'NG'}`);
}
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
{ let s = 0; for (let a = 10; a < 100; a++) for (let b = 10; b < 100; b++) if ((100 * a + b) % (a * b) === 0) s += 100 * a + b; ok(1, '3086', s, 3086); }
{ // long division
  let s = 0; for (let n = 2; n <= 20000; n++) { let r = 1, k = 0; while (r && k < 6) { r = r * 10 % n; k++; } if (!r && k === 4) s += n; } ok(2, '21871', s, 21871); }
{ // 3: PA = a, PD = d from the power of a point; solve area ratio 1:4
  const g = a => { const d = (-3 + Math.sqrt(9 + 4 * a * (a + 6))) / 2, c = (a * a + d * d - 36) / (2 * a * d); if (Math.abs(c) >= 1) return null; const s = Math.sqrt(1 - c * c) / 2, sm = a * d * s, big = (a + 6) * (d + 3) * s; return [big - 4 * sm, big - sm]; };
  const r = []; for (let a = 0.01, h = 0.001; a < 100; a += h) { const p = g(a), q = g(a + h); if (!p || !q || p[0] * q[0] > 0) continue; let lo = a, hi = a + h; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (g(lo)[0] * g(m)[0] <= 0) hi = m; else lo = m; } r.push(g(lo)[1]); }
  ok(3, '\\frac{45\\sqrt{7}}{4}', r.length === 1 ? r[0] : NaN, 45 * Math.sqrt(7) / 4); }
{ // 4: all 3^15 results
  const P = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) P.push([i, j]); let best = 99; const p = Array(6).fill(0);
  (function go(k) { if (k === 15) { const m = Math.max(...p); if (m < best && new Set(p).size === 6) best = m; return; } const [i, j] = P[k]; for (const [a, b] of [[3, 0], [1, 1], [0, 3]]) { p[i] += a; p[j] += b; go(k + 1); p[i] -= a; p[j] -= b; } })(0); ok(4, '9', best, 9); }
{ let c = 0; for (let a = 1; a <= 1000; a++) for (let b = a + 1; b <= 3000; b++) { const g = gcd(a, b); if (a * b / g + g === a + b + 30) c++; } ok(5, '8', c, 8); }
{ // 6: coordinates
  const B = [0, 0], C = [10, 0], x = (64 + 100 - 144) / 20, A = [x, Math.sqrt(64 - x * x)], D = [4, 0];
  const R = (dist(A, D) ** 2) / (2 * A[1]), O = [4, R]; // centre above D
  const second = V => { const u = [(V[0] - A[0]) / dist(A, V), (V[1] - A[1]) / dist(A, V)], t = 2 * ((O[0] - A[0]) * u[0] + (O[1] - A[1]) * u[1]); return [A[0] + t * u[0], A[1] + t * u[1]]; };
  ok(6, '\\frac{15}{2}', dist(second(B), second(C)), 7.5); }
{ // 7
  const used = Array(11).fill(false); const go = k => { if (k > 10) return 1; let c = 0; for (let p = 1; p <= Math.min(10, k + 2); p++) if (!used[p] && !(k === 1 && p === 1) && !(k === 10 && p === 10)) { used[p] = true; c += go(k + 1); used[p] = false; } return c; }; ok(7, '5832', go(1), 5832); }
{ let v = 0, c = 0; for (let n = 1; n <= 600; n++) { let m = n; while (m % 2 === 0) { v++; m /= 2; } if (n >= 3 && v === n - 3) c++; } ok(8, '104', c, 104); }
{ // 9: BC fixed on circle radius 7, move A
  const pt = t => [7 * Math.cos(t), 7 * Math.sin(t)], B = pt(-5 * Math.PI / 6), C = pt(-Math.PI / 6), g = t => { const A = pt(t); return Math.hypot(A[0] + B[0] + C[0], A[1] + B[1] + C[1]) - 3; };
  let lo = Math.PI / 6 + 1e-9, hi = Math.PI / 2, S = NaN; if (g(lo) > 0 && g(hi) < 0) { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; } const A = pt(lo); S = dist(B, C) * (A[1] - B[1]) / 2; }
  ok(9, '\\frac{69\\sqrt{3}}{2}', S, 69 * Math.sqrt(3) / 2); }
{ // 10: brute force for n = 5..9 agrees with 4n-6; construction for n = 30
  const val = a => { const n = a.length; let s = 0; for (let i = 0; i < n; i++) { const t = [a[i], a[(i + 1) % n], a[(i + 2) % n]]; s += Math.max(...t) - Math.min(...t); } return s; };
  let good = true; for (let n = 5; n <= 9; n++) { let best = 1e9; const a = [1], u = Array(n + 1).fill(false); (function go() { if (a.length === n) { best = Math.min(best, val(a)); return; } for (let i = 2; i <= n; i++) if (!u[i]) { u[i] = true; a.push(i); go(); a.pop(); u[i] = false; } })(); if (best !== 4 * n - 6) good = false; }
  const c = []; for (let i = 1; i < 30; i += 2) c.push(i); for (let i = 30; i > 0; i -= 2) c.push(i); ok(10, '114', good && c.length === 30 ? val(c) : NaN, 114); }
{ // 11: all 7^8 maps
  const n = 8, f = Array(n).fill(0); let c = 0;
  const test = () => { let key = -1; for (let s = 0; s < n; s++) { let x = s; for (let i = 0; i < n; i++) x = f[x]; if (f[f[x]] !== x) return false; const k = Math.min(x, f[x]) * 8 + Math.max(x, f[x]); if (key < 0) key = k; else if (key !== k) return false; } return true; };
  (function go(i) { if (i === n) { if (test()) c++; return; } for (let j = 0; j < n; j++) if (j !== i) { f[i] = j; go(i + 1); } })(0); ok(11, '7\\times 8^6', c, 7 * 8 ** 6); }
{ let c = 0; for (let a = 1; a <= 10000; a++) for (let b = a; b <= 10000; b++) if ((a * a + b * b + 3) % (a * b) === 0) c++; ok(12, '13', c, 13); }
console.log(bad ? 'NG ' + bad : 'ALL OK');
