// 使い方: node kotsu-daily/tools/build_app.cjs [c1] [出力先（省略すると kotsu-daily/app）]
//  生徒の画面（kotsu-daily/index.html）と ホームの カードが 読む データを 作る。
//   <set>.js        … 問題（文・図）と、答え・ヒント・解き方・やったね（ひと目で 読めないように 符号化。中身は ページで もどす）
//   <set>-index.json … ホームの カード用（日付・レベル・題・分野だけ。答えは 入れない）
//   v/<8字>.js      … ホー先生の 黒板の 解説（video/<set>/<日付>-<レベル>.js を 写す。名前は 中身の sha256 の 先頭 8字で、答え合わせ前に 当てられない。名前は 符号化した 中に 入れる）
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
fs.mkdirSync(OUT, { recursive: true });
// 解説（場面ファイル）：あるものだけ 写す。場面の import "../../../suii/video/dsl.js" は video/<set>/ と app/v/ の どちらからでも 同じ 所を さす
const VDIR = path.join(ROOT, 'kotsu-daily/video', SET), VOUT = path.join(OUT, 'v'), vids = {}, keep = new Set();
for (const p of items) { const f = path.join(VDIR, p.date + '-' + p.level + '.js'); if (!fs.existsSync(f)) continue;
  const src = fs.readFileSync(f), name = require('crypto').createHash('sha256').update(src).digest('base64url').slice(0, 8) + '.js';
  fs.mkdirSync(VOUT, { recursive: true }); fs.writeFileSync(path.join(VOUT, name), src); vids[p.date + ':' + p.level] = 'v/' + name; keep.add(name); }
if (fs.existsSync(VOUT)) for (const f of fs.readdirSync(VOUT)) if (/^[\w-]{8}\.js$/.test(f) && !keep.has(f)) fs.unlinkSync(path.join(VOUT, f));   // 前の 版の 解説（この 道具が 作ったもの）だけ 片づける
const out = items.map((p) => ({ d: p.date, lv: p.level, title: p.title, cat: p.cat, text: p.text, fig: p.fig || '', unit: p.unit || '',
  x: enc(Object.assign({ ans: p.ans, hint: p.hint, sol: p.sol, yatta: p.yatta }, vids[p.date + ':' + p.level] ? { vid: vids[p.date + ':' + p.level] } : {}), p.date, p.level) }));
fs.writeFileSync(path.join(OUT, SET + '.js'), '/* 毎日の1問（' + SET + '）kotsu-daily/tools/build_app.cjs で 作る。直接 直さない */\nwindow.DAILY_APP=' + JSON.stringify({ set: SET, items: out }) + ';\n');
fs.writeFileSync(path.join(OUT, SET + '-index.json'), JSON.stringify({ set: SET, items: items.map((p) => ({ d: p.date, lv: p.level, title: p.title, cat: p.cat })) }));
console.log(`ok  ${SET}：${items.length}問（解説 ${keep.size}本）→ ${path.relative(ROOT, OUT)}/${SET}.js・${SET}-index.json${keep.size ? '・v/' : ''}`);
