// jjr24 問5・問11 の検算。データファイルの a と比べる
const fs = require('fs'), path = require('path');
let D; new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr24.js'), 'utf8'))({ reg: x => { D = x; } });
const items = D.blocks[0].items; let bad = 0;
const out = (k, v, tex) => { const ok = String(v) === tex && items[k - 1].a.startsWith('$' + tex + '$'); if (!ok) bad++; console.log(`問${k}: ${v} / ${items[k - 1].a} ${ok ? 'OK' : 'NG'}`); };

{ let c = 0; const rec = h => { if (h === 10) { c++; return; } for (const b of [1, 1, 2, 2, 2]) if (h + b <= 10) rec(h + b); }; rec(0); out(5, c, '44287'); } // 塔を 1 つずつ作る
{ // 問11: 生徒を 1 人ずつ加え，だれかが入ったクラブの集合ごとに数える
  const opt = [...Array(16).keys()].filter(s => { let n = 0; for (let i = 0; i < 4; i++) n += s >> i & 1; return n === 1 || n === 2; });
  let st = Array(16).fill(0); st[0] = 1; for (let i = 0; i < 8; i++) { const nx = Array(16).fill(0); st.forEach((c, s) => { for (const o of opt) nx[s | o] += c; }); st = nx; } out(11, st[15], '93320898');
}
console.log(bad ? 'NG あり' : 'ALL OK'); process.exitCode = bad ? 1 : 0;
