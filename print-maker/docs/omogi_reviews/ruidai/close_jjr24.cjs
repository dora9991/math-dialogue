/* 問7・10 は後で差し替えた。この下の該当する判定は数えない（差し替え後の検算は verify_*.cjs） */
const REPLACED=new Set([7, 10]);
{const log=console.log;console.log=(...a)=>{const m=String(a.join(' ')).match(/問\s*(\d+)/);if(m&&REPLACED.has(+m[1])){if(/NG/.test(a.join(' ')))bad--;return;}log(...a)};}
// jjr24 全 12 問の検算。データファイルの a と比べる
const fs = require('fs'), path = require('path');
let D; new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr24.js'), 'utf8'))({ reg: x => { D = x; } });
const items = D.blocks[0].items; let bad = 0;
const out = (k, v, tex) => { const ok = String(v) === tex && items[k - 1].a.startsWith('$' + tex + '$'); if (!ok) bad++; console.log(`問${k}: ${v} / ${items[k - 1].a} ${ok ? 'OK' : 'NG'}`); };
const num = (k, v, w, tex) => out(k, Math.abs(v - w) < 1e-6 ? tex : v, tex); // 数値 v が式 tex の値 w に等しいか
const bis = (f, l, h) => { for (let i = 0; i < 100; i++) { const m = (l + h) / 2; f(l) * f(m) <= 0 ? h = m : l = m; } return l; };
const roots = (f, a, b, s) => { const r = []; for (let x = a; x < b; x += s) if (f(x) * f(x + s) < 0) r.push(bis(f, x, x + s)); return r; };
const area = p => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - q[1] * r[0]; }, 0)) / 2;

{ // 問1: A=(0,0) D=(0,12) T=(5,12)。A に近い側を x で細かく積分
  let s = 0; const N = 200000; for (let i = 0; i < N; i++) { const x = (i + 0.5) * 12 / N; const y = (169 / 2 - 5 * x) / 12; s += Math.max(0, Math.min(12, y)) * 12 / N; }
  num(1, Math.min(s, 144 - s), 54.5, '\\frac{109}{2}');
}
{ let q = 1; for (;; q++) { let hit = false; for (let p = 1; p < q; p++) if (17 * q < 24 * p && 31 * p < 22 * q) hit = true; if (hit) break; } out(2, q, '55'); }
{ let c = 0; for (let m = 0; m < 4096; m++) { let e = 0, t = 0; for (let i = 0; i < 12; i++) { e += m >> i & 1; if (i && (m >> i & 1) !== (m >> (i - 1) & 1)) t++; } if (e === 7 && t === 4) c++; } out(3, c, '96'); }
{ const r = []; for (let a = 10; a < 100; a++) for (let b = 10; b < 100; b++) if ((100 * a + b) % (a * b) === 0) r.push(`(${a},${b})`); out(4, '(a,b)=' + r.join(','), '(a,b)=(13,52),(17,34)'); }
{ let c = 0; const rec = h => { if (h === 10) { c++; return; } for (const b of [1, 1, 2, 2, 2]) if (h + b <= 10) rec(h + b); }; rec(0); out(5, c, '44287'); } // 塔を 1 つずつ作る
{ // 問6: 4 辺をたどり，残り 2 辺は閉じる条件から
  const u = i => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)], P = [[0, 0]]; [5, 3, 7, 2].forEach((l, i) => { const [x, y] = P[i], [c, s] = u(i); P.push([x + l * c, y + l * s]); });
  const [x, y] = P[4], [a, b] = u(4), [c, d] = u(5), e = (-x * d + y * c) / (a * d - b * c), f = (-y * a + x * b) / (a * d - b * c); P.push([x + e * a, y + e * b]);
  num(6, e > 0 && f > 0 ? area(P) : NaN, 115 * Math.sqrt(3) / 4, '\\frac{115\\sqrt{3}}{4}');
}
{ // 問7: 全部の結び方
  let c = 0; const rec = (left, ch) => { if (!left.length) { let x = 0; for (const [a, b] of ch) for (const [p, q] of ch) if (a < p && p < b && b < q) x++; if (x === 1) c++; return; } const [a, ...r] = left; r.forEach((b, i) => rec([...r.slice(0, i), ...r.slice(i + 1)], [...ch, [a, b]])); };
  rec([...Array(12).keys()], []); out(7, c, '495');
}
{ // 問8: B=(0,0) C=(63,0) A=(p,q)。AH=16 から q，BH=25 から p
  const Q = p => 8 + Math.sqrt(64 + p * (63 - p)), r = roots(p => Math.hypot(p, Q(p) - 16) - 25, 0.001, 62.99, 0.01).map(p => Math.hypot(p, Q(p))); num(8, r.length === 1 ? r[0] : NaN, 39, '39');
}
{ // 問9: 4 つの向きのうち最小のものだけ数える
  const rot = m => { let r = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (m >> (4 * i + j) & 1) r |= 1 << (4 * j + 3 - i); return r; };
  let c = 0; for (let m = 0; m < 65536; m++) { const a = rot(m), b = rot(a), d = rot(b); if (m <= a && m <= b && m <= d) c++; } out(9, c, '16456');
}
{ let c = 0; for (let b = 1; b <= 100; b++) for (let a = 1; a < b; a++) if (a * b % (a + b) === 0) c++; out(10, c, '60'); }
{ // 問11: 生徒を 1 人ずつ加え，だれかが入ったクラブの集合ごとに数える
  const opt = [...Array(16).keys()].filter(s => { let n = 0; for (let i = 0; i < 4; i++) n += s >> i & 1; return n === 1 || n === 2; });
  let st = Array(16).fill(0); st[0] = 1; for (let i = 0; i < 8; i++) { const nx = Array(16).fill(0); st.forEach((c, s) => { for (const o of opt) nx[s | o] += c; }); st = nx; } out(11, st[15], '93320898');
}
{ // 問12: C=(0,0) D=(d,0)。A は BD について C と反対側
  const w = Math.sqrt(3) / 2, B = [6 * w, 3], A = d => { const x = d - B[0], y = -B[1]; const c = [[B[0] + x / 2 - w * y, B[1] + w * x + y / 2], [B[0] + x / 2 + w * y, B[1] - w * x + y / 2]]; const side = P => x * (P[1] - B[1]) - y * (P[0] - B[0]); return c.find(P => side(P) * side([0, 0]) < 0); };
  const r = roots(d => Math.hypot(...A(d)) - 10, 0.01, 100, 0.01), d = r[0], P = [[0, 0], [d, 0], A(d), B];
  const cv = P.every((p, i) => { const q = P[(i + 1) % 4], s = P[(i + 2) % 4]; return (q[0] - p[0]) * (s[1] - q[1]) - (q[1] - p[1]) * (s[0] - q[0]) > 0; }); num(12, r.length === 1 && cv ? area(P) : NaN, 25 * Math.sqrt(3) - 24, '25\\sqrt{3}-24');
}
console.log(bad ? 'NG あり' : 'ALL OK'); process.exitCode = bad ? 1 : 0;
