// jjr23 の検算（全列挙・座標）。データファイルの a と比べる
const fs = require('fs'), path = require('path');
let D; new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr23.js'), 'utf8'))({ reg: x => { D = x; } });
const items = D.blocks[0].items; let bad = 0;
const out = (k, v, tex, num) => { const ok = (num === undefined ? String(v) === tex : Math.abs(v - num) < 1e-5) && items[k - 1].a.startsWith('$' + tex + '$'); if (!ok) bad++; console.log(`問${k}: ${v} / ${items[k - 1].a} ${ok ? 'OK' : 'NG'}`); };

{ let c = 0; for (let x = 1; x <= 300; x++) for (let y = 1; y <= 300; y++) if (12 * (y - x) === x * y) c++; out(1, c, '7'); }
{ let c = 0; const rec = (r, last) => { if (!r.some(x => x)) { c++; return; } r.forEach((x, i) => { if (x && i !== last) { const s = [...r]; s[i]--; rec(s, i); } }); }; rec([3, 2, 2], -1); out(2, c, '38'); }
{ // 問3: 幅は 7+10t。上側の面積が半分になる t
  let l = 0, h = 1; for (let i = 0; i < 60; i++) { const t = (l + h) / 2; (7 + 7 + 10 * t) * t / 2 < (7 + 17) / 4 ? l = t : h = t; } out(3, 15 * l, '9', 9);
}
{ let c = 0; const rec = u => { if (u === 1023) { c++; return; } let i = 0; while (u >> i & 1) i++; for (let j = i + 1; j < 10; j++) if (!(u >> j & 1) && i >> 1 !== j >> 1) rec(u | 1 << i | 1 << j); }; rec(0); out(4, c, '544'); }
{ let p = 1n, q = 1n, n = 1n; while (p * 5000n >= q) { q = q + n * p; n++; } out(5, n, '101'); } // a_n=p/q → p/(q+np)
{ let s = 0; for (let n = 1; n <= 200000; n++) { const v = n * n + 84 * n, r = Math.round(Math.sqrt(v)); if (r * r === v) s += n; } out(6, s, '552'); } // n>=883 では (n+41)^2<v<(n+42)^2 で解なし
{ // 問7: 中線の長さから辺を連立で求め（4m^2=2b^2+2c^2-a^2 を a^2,b^2,c^2 について解く），座標で中線と面積を確かめる
  const m = [13, 14, 15].map(x => x * x), [a2, b2, c2] = [0, 1, 2].map(i => 4 / 9 * (2 * m[(i + 1) % 3] + 2 * m[(i + 2) % 3] - m[i]));
  const a = Math.sqrt(a2), x = (a2 + c2 - b2) / (2 * a), y = Math.sqrt(c2 - x * x), T = [[x, y], [0, 0], [a, 0]];
  const med = T.map((P, i) => { const Q = T[(i + 1) % 3], R = T[(i + 2) % 3]; return Math.hypot(P[0] - (Q[0] + R[0]) / 2, P[1] - (Q[1] + R[1]) / 2); });
  out(7, med.every((v, i) => Math.abs(v - 13 - i) < 1e-9) ? a * y / 2 : -1, '112', 112);
}
{ // 問8: 余りの集合（0 以外）2^12 通りで最大，余り 0 は 1 個だけ加えられる
  const cnt = Array(13).fill(0); for (let i = 1; i <= 100; i++) cnt[i % 13]++; let best = 0;
  for (let s = 0; s < 4096; s++) { const r = []; for (let i = 0; i < 12; i++) if (s >> i & 1) r.push(i + 1); if (r.every(x => r.every(y => (x * x + y * y) % 13))) best = Math.max(best, r.reduce((t, x) => t + cnt[x], 0) + 1); } out(8, best, '48');
}
{ // 問9: 中心の高さ z から側面 4x+3z=24（x=6-3z/4）までの距離で
  const d = z => (24 - 3 * z) / 5; let l = 0, h = 8; for (let i = 0; i < 60; i++) { const z = (l + h) / 2; z < d(z) ? l = z : h = z; } const r = l;
  l = 2 * r; h = 8; for (let i = 0; i < 60; i++) { const z = (l + h) / 2; z - r - r < d(z) ? l = z : h = z; } out(9, d(l), '\\frac{3}{4}', 0.75);
}
{ let c = 0; const rec = (i, last, m) => { if (i === 9) { if (m === 4) c++; return; } for (let g = 0; g <= Math.min(m, 3); g++) if (g !== last) rec(i + 1, g, Math.max(m, g + 1)); }; rec(0, -1, 0); out(10, c, '966'); }
{ // 問11: 凸関数なので細かくしながら探す
  const f = (x, y) => Math.hypot(x, 3) + Math.hypot(y - x, 4) + Math.hypot(16 - y, 5); let x = 0, y = 0, s = 8; while (s > 1e-7) { let b = [x, y]; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (f(x + i * s, y + j * s) < f(...b)) b = [x + i * s, y + j * s]; if (b[0] === x && b[1] === y) s /= 2; else [x, y] = b; } out(11, f(x, y), '20', 20);
}
{ // 問12: 28 本の候補から 7 本を選ぶ全探索（輪ができたら打ち切り）
  const E = []; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) E.push([i, j]); let c = 0; const deg = Array(8).fill(0);
  const rec = (k, n, comp) => { if (n === 7) { if (deg.filter(x => x === 1).length === 3) c++; return; } if (28 - k < 7 - n) return; rec(k + 1, n, comp); const [a, b] = E[k]; if (comp[a] !== comp[b]) { deg[a]++; deg[b]++; const u = comp[a], v = comp[b]; rec(k + 1, n + 1, comp.map(x => x === v ? u : x)); deg[a]--; deg[b]--; } };
  rec(0, 0, [0, 1, 2, 3, 4, 5, 6, 7]); out(12, c, '100800');
}
console.log(bad ? 'NG あり' : 'ALL OK'); process.exitCode = bad ? 1 : 0;
