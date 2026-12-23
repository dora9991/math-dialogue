/* 問3 は後で差し替えた。この下の該当する判定は数えない（差し替え後の検算は verify_*.cjs） */
const REPLACED=new Set([3]);
{const log=console.log;console.log=(...a)=>{const m=String(a.join(' ')).match(/問\s*(\d+)/);if(m&&REPLACED.has(+m[1])){if(/NG/.test(a.join(' ')))bad--;return;}log(...a)};}
// jjr22 の検算（全列挙・座標）。データファイルの a と比べる
const fs = require('fs'), path = require('path');
let D; new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr22.js'), 'utf8'))({ reg: x => { D = x; } });
const items = D.blocks[0].items; let bad = 0;
const out = (k, v, tex, num) => { const ok = (num === undefined ? String(v) === tex : Math.abs(v - num) < 1e-6) && items[k - 1].a.startsWith('$' + tex + '$'); if (!ok) bad++; console.log(`問${k}: ${v} / ${items[k - 1].a} ${ok ? 'OK' : 'NG'}`); };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const area = p => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - q[1] * r[0]; }, 0)) / 2;
const clip = (p, f) => p.flatMap((A, i) => { const B = p[(i + 1) % p.length], a = f(A), b = f(B), r = a >= 0 ? [A] : []; if (a * b < 0) r.push(A.map((x, j) => x + (B[j] - x) * a / (a - b))); return r; });

{ let n = 1; for (;; n++) { let s = 0; for (let i = 0; i < 18; i++) s += n + i; if (Math.round(Math.cbrt(s)) ** 3 === s) break; } out(1, n, '32'); }
{ // 問2: 折る側を折り返し，残りの側と重なる部分を多角形の切り取りで
  const sq = [[0, 0], [12, 0], [12, 12], [0, 12]], M = [12, 6], f = P => P[0] * M[0] + P[1] * M[1] - 90; // 垂直二等分線
  const ref = P => { const t = 2 * f(P) / 180; return [P[0] - t * M[0], P[1] - t * M[1]]; };
  let g = clip(sq, P => -f(P)).map(ref); for (const h of [P => P[0], P => 12 - P[0], P => P[1], P => 12 - P[1]]) g = clip(g, h);
  out(2, area(g), '\\frac{105}{2}', 52.5);
}
{ let c = 0; for (let i = 0; i < 1296; i++) { let p = 1, x = i; for (let j = 0; j < 4; j++) { p *= x % 6 + 1; x = (x / 6) | 0; } if (p % 12 === 0) c++; } out(3, c, '791'); }
{ let c = 0; for (let n = 1; n <= 1000; n++) if (8400 % n === 0 && 840 % n !== 0) c++; out(4, c, '20'); }
{ // 問5: D を原点，A(6,0) C(0,6) B(6,6)，上面 z=6。辺と平面の交点を角度順に並べて面積
  const P = [6, 3, 6], Q = [3, 6, 6], H = [0, 0, 0], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((x, i) => x - b[i]);
  const n = cr(sub(P, H), sub(Q, H)), V = []; for (let i = 0; i < 8; i++) V.push([i & 1 ? 6 : 0, i & 2 ? 6 : 0, i & 4 ? 6 : 0]);
  const X = new Map(); for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) { const A = V[i], B = V[i | b], a = dot(A, n), c = dot(B, n); if (a * c <= 0 && a !== c) { const t = a / (a - c), Y = A.map((x, j) => x + (B[j] - x) * t); X.set(Y.map(v => v.toFixed(6)).join(), Y); } }
  const pts = [...X.values()], G = [0, 1, 2].map(j => pts.reduce((s, p) => s + p[j], 0) / pts.length), L = Math.hypot(...n), u0 = sub(pts[0], G), u = u0.map(x => x / Math.hypot(...u0)), w = cr(n.map(x => x / L), u);
  const q = pts.map(p => [dot(sub(p, G), u), dot(sub(p, G), w)]).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
  out(5, pts.length === 5 ? area(q) : -1, '\\frac{21\\sqrt{17}}{2}', 21 * Math.sqrt(17) / 2);
}
{ const N = 3628800, d = []; for (let i = 1; i <= N; i++) if (N % i === 0) d.push(i); let c = 0; for (let i = 0; i < d.length; i++) for (let j = 0; j < i; j++) { const g = gcd(d[i], d[j]), s = x => Math.round(Math.sqrt(x)) ** 2 === x; if (s(d[i] / g) && s(d[j] / g)) c++; } out(6, c, '2530'); }
{ let c = 0, k = 1; for (let n = 1; n <= 1e6; n++) { if ((k + 1) ** 3 <= n) k++; if (n % k === 0 && n % (k + 1) === 0) c++; } out(7, c, '297'); }
{ let c = 0; for (let a = 0; a < 20; a++) for (let b = a + 1; b < 20; b++) for (let d = b + 1; d < 20; d++) for (let e = d + 1; e < 20; e++) for (let f = e + 1; f < 20; f++) if (Math.max(b - a, d - b, e - d, f - e, 20 + a - f) < 10) c++; out(8, c, '11304'); }
{ // 問9: ボタンの押し方 2^20 通りすべて
  const S = new Set(), F = (1 << 20) - 1; for (let x = 0; x <= F; x++) { const y = (x ^ x << 1 ^ x >> 1) & F; let z = y, n = 0; while (z && n < 4) { z &= z - 1; n++; } if (n === 3) S.add(y); } out(9, S.size, '566');
}
{ // 問10: 1 辺 s を動かし，PA,PB から決まる P で PC を合わせる（B 原点，A(0,s)，C(s,0)）
  const g = s => { const y = (32 + s * s - 4) / (2 * s), x = Math.sqrt(32 - y * y); return [Math.hypot(x - s, y) - Math.sqrt(68), x, y]; }, r = [];
  for (let s = 4 * Math.SQRT2 - 2 + 1e-6; s < 4 * Math.SQRT2 + 2 - 1e-4; s += 1e-4) if (g(s)[0] * g(s + 1e-4)[0] < 0) { let l = s, h = s + 1e-4; for (let i = 0; i < 60; i++) { const m = (l + h) / 2; g(l)[0] * g(m)[0] <= 0 ? h = m : l = m; } const [, x, y] = g(l); if (x > 0 && x < l && y > 0 && y < l) r.push(l * l); }
  out(10, r.length === 1 ? r[0] : -1, '52', 52);
}
{ const E = []; for (let a = 1; a <= 16; a++) for (const m of [2, 3]) if (a * m <= 16) E.push(1 << (a - 1) | 1 << (a * m - 1)); let c = 0; for (let s = 0; s < 65536; s++) if (E.every(e => (s & e) !== e)) c++; out(11, c, '4680'); }
{ let c = 0; for (let a = 1; a <= 2520; a++) for (let b = 1; b <= 2520; b++) if (a * b % 2520 === 0) c++; out(12, c, '49140'); }
console.log(bad ? 'NG あり' : 'ALL OK'); process.exitCode = bad ? 1 : 0;
