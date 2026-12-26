// 使い方: node kotsu-daily/tools/build_app.cjs [c1] [出力先（省略すると kotsu-daily/app）]
//  生徒の画面（kotsu-daily/index.html）と ホームの カードが 読む データを 作る。
//   <set>.js        … 問題（文・図）と、答え・ヒント・解き方・やったね（ひと目で 読めないように 符号化。中身は ページで もどす）
//   <set>-index.json … ホームの カード用（日付・レベル・題・分野だけ。答えは 入れない）
const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const args = process.argv.slice(2), SET = /^c\d+$/.test(args[0] || '') ? args.shift() : 'c1', OUT = path.resolve(args[0] || path.join(ROOT, 'kotsu-daily/app'));
global.window = global; window.DAILY = { items: [], add(o) { this.items.push(o); } };
for (const l of ['l1', 'l2', 'l3', 'l1b', 'l2b', 'l3b']) { const f = path.join(ROOT, 'kotsu-daily/data', SET, l + '.js'); if (fs.existsSync(f)) { delete require.cache[f]; require(f); } }
const items = DAILY.items.slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.level - b.level);
if (!items.length) { console.error('データが ない: ' + SET); process.exit(1); }
// 符号化：JSON → UTF-8 → 日付とレベルから作る 鍵で XOR → base64（ページの dec() と 対）
const key = (d, lv) => { const s = 'kotsu-daily:' + d + ':' + lv; let h = 2166136261 >>> 0; const k = []; for (let i = 0; i < 32; i++) { h ^= s.charCodeAt(i % s.length) + i; h = Math.imul(h, 16777619) >>> 0; k.push(h & 255); } return k; };
const enc = (o, d, lv) => { const b = Buffer.from(JSON.stringify(o), 'utf8'), k = key(d, lv); for (let i = 0; i < b.length; i++) b[i] ^= k[i % k.length]; return b.toString('base64'); };
const out = items.map((p) => ({ d: p.date, lv: p.level, title: p.title, cat: p.cat, text: p.text, fig: p.fig || '', unit: p.unit || '',
  x: enc({ ans: p.ans, hint: p.hint, sol: p.sol, yatta: p.yatta }, p.date, p.level) }));
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, SET + '.js'), '/* 毎日の1問（' + SET + '）kotsu-daily/tools/build_app.cjs で 作る。直接 直さない */\nwindow.DAILY_APP=' + JSON.stringify({ set: SET, items: out }) + ';\n');
fs.writeFileSync(path.join(OUT, SET + '-index.json'), JSON.stringify({ set: SET, items: items.map((p) => ({ d: p.date, lv: p.level, title: p.title, cat: p.cat })) }));
console.log(`ok  ${SET}：${items.length}問 → ${path.relative(ROOT, OUT)}/${SET}.js・${SET}-index.json`);
