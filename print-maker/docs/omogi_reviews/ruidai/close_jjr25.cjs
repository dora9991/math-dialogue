/* 問2・3・6・8・9・10 は後で差し替えた。この下の該当する判定は数えない（差し替え後の検算は verify_*.cjs） */
const REPLACED=new Set([2, 3, 6, 8, 9, 10]);
{const log=console.log;console.log=(...a)=>{const m=String(a.join(' ')).match(/問\s*(\d+)/);if(m&&REPLACED.has(+m[1])){if(/NG/.test(a.join(' ')))bad--;return;}log(...a)};}
// jjr25 全 12 問の検算。データファイルの a と比べる
const fs = require('fs'), path = require('path');
let D; new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr25.js'), 'utf8'))({ reg: x => { D = x; } });
const items = D.blocks[0].items; let bad = 0;
const out = (k, v, tex) => { const ok = String(v) === tex && items[k - 1].a.startsWith('$' + tex + '$'); if (!ok) bad++; console.log(`問${k}: ${v} / ${items[k - 1].a} ${ok ? 'OK' : 'NG'}`); };
const num = (k, v, w, tex) => out(k, Math.abs(v - w) < 1e-6 ? tex : v, tex); // 数値 v が式 tex の値 w に等しいか
const bis = (f, l, h) => { for (let i = 0; i < 100; i++) { const m = (l + h) / 2; f(l) * f(m) <= 0 ? h = m : l = m; } return l; };
const sq = Math.sqrt;

{ let n = 6; for (;; n += 6) if (Math.round(sq(n / 2)) ** 2 === n / 2 && Math.round(Math.cbrt(n / 3)) ** 3 === n / 3) break; out(1, n, '648'); }
{ // 問2: 中心角の和が 360° になる半径を求める
  const L = [3, 2 * sq(2)], th = R => L.map(l => 2 * Math.asin(l / 2 / R)), R = bis(r => 4 * (th(r)[0] + th(r)[1]) - 2 * Math.PI, 1.6, 50);
  num(2, th(R).reduce((s, t) => s + 4 * R * R * Math.sin(t) / 2, 0), 41, '41');
}
{ let c = 0, p = 1; for (let n = 1; n <= 1000; n++) { p = p * 2 % 7; if (p === n * n % 7) c++; } out(3, c, '287'); }
{ // 問4: 展開図の線分上を細かく調べる
  const t = 2 * Math.PI * 3 / 12, A = [12, 0], B = [6 * Math.cos(t), 6 * Math.sin(t)]; let m = 99; for (let i = 0; i <= 1e6; i++) { const s = i / 1e6; m = Math.min(m, Math.hypot(A[0] + s * (B[0] - A[0]), A[1] + s * (B[1] - A[1]))); } num(4, m, 12 / sq(5), '\\frac{12\\sqrt{5}}{5}');
}
{ const pc = m => { let c = 0; for (; m; m &= m - 1) c++; return c; }; let c = 0; for (let a = 0; a < 128; a++) for (let b = 0; b < 128; b++) if ((a | b) === 127 && pc(a & b) === 2 && pc(a) > pc(b)) c++; out(5, c, '336'); }
{ let s = 0; for (let n = 1; n <= 1e6; n++) if (Math.round(sq(n * (n + 45))) ** 2 === n * (n + 45)) s += n; out(6, s, '769'); } // (n+22)^2 < n(n+45) < (n+22.5)^2 が n>484 で成り立つので十分
{ // 問7: 列ごとに「最後を選ぶ・選ばない」の DP
  let s = 0; for (let m = 1; m <= 100; m++) if (m % 3) { let y = 0, n = 0; for (let x = m; x <= 100; x *= 3) [y, n] = [n + x, Math.max(y, n)]; s += Math.max(y, n); } out(7, s, '4550');
}
{ // 問8: 角 A を動かして垂直になる所
  const f = t => { const B = [22, 0], C = [19 * Math.cos(t), 19 * Math.sin(t)]; return (C[0] / 2 - B[0]) * (B[0] / 2 - C[0]) + C[1] / 2 * -C[1]; }; let r = []; for (let t = 0.001; t < 3.14; t += 0.001) if (f(t) * f(t + 0.001) < 0) r.push(bis(f, t, t + 0.001));
  num(8, r.length === 1 ? 11 * 19 * Math.sin(r[0]) : NaN, 12 * sq(105), '12\\sqrt{105}');
}
{ // 問9: 1 人ずつ並べる
  let c = 0; const rec = (i, last, used) => { if (i === 9) { c++; return; } for (let x = 0; x < 9; x++) if (!(used >> x & 1) && (i === 0 || (i % 2 ? x > last : x < last))) rec(i + 1, x, used | 1 << x); }; rec(0, 0, 0); out(9, c, '7936');
}
{ // 問10: 座標で頂点を作り，体積と表面積から
  const A = [0, 0, 0], B = [5, 0, 0], cx = (25 + 36 - 49) / 10, C = [cx, sq(36 - cx * cx), 0], dx = (25 + 49 - 36) / 10, dy = (49 + 36 - 25 - 2 * dx * cx) / 2 / C[1], E = [dx, dy, sq(49 - dx * dx - dy * dy)];
  const d = (P, Q) => Math.hypot(...P.map((x, i) => x - Q[i])), he = (a, b, c) => { const s = (a + b + c) / 2; return sq(s * (s - a) * (s - b) * (s - c)); }, V = 5 * C[1] * E[2] / 6;
  const ok = [[A, B, 5], [C, E, 5], [A, C, 6], [B, E, 6], [A, E, 7], [B, C, 7]].every(([P, Q, l]) => Math.abs(d(P, Q) - l) < 1e-9), S = he(5, 6, 7) * 4; num(10, ok ? 3 * V / S : NaN, sq(570) / 24, '\\frac{\\sqrt{570}}{24}');
}
{ let c = 0; for (let x = 1; x <= 36; x++) for (let y = x; x * y <= 36; y++) for (let z = y; z <= 2000; z++) if (x * y * z === 12 * (x + y + z)) c++; out(11, c, '17'); }
{ // 問12: 7^7 通り全部
  let c = 0; const f = Array(7); for (let m = 0; m < 7 ** 7; m++) { let t = m; for (let i = 0; i < 7; i++) { f[i] = t % 7; t = (t - f[i]) / 7; } const p = f[f[0]]; let ok = true; for (let i = 1; i < 7 && ok; i++) ok = f[f[i]] === p; if (ok) c++; } out(12, c, '7399');
}
console.log(bad ? 'NG あり' : 'ALL OK'); process.exitCode = bad ? 1 : 0;
