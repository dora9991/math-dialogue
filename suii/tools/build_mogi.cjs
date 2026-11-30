// 使い方: node suii/tools/build_mogi.cjs
//  学推対策の「模擬テスト」（suii/mogi.html）が 使う データ suii/mogi-data.js を、黒板ページ（suii/*.html と katsuyo/ruidai.html）から つくる。
//  黒板ページを ブラウザで 動かして、K3.run に わたされる 台本（問題の ステップ＋答えの ステップ）を そのまま 読みとる。
//  ページの 問題・答えを 直したら、このコマンドを もう一度 走らせる（--check で ずれの 確認だけ）。
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0].split('#')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const FIELDS = [['shiki', '数と式'], ['kansu', '関数'], ['zukei', '図形'], ['data', 'データ']];
const PAGES = [];
for (const g of [1, 2, 3]) for (const [k] of FIELDS) PAGES.push({ file: `suii/${g}-${k}.html`, rel: `${g}-${k}.html`, g, k });
PAGES.push({ file: 'katsuyo/ruidai.html', rel: '../katsuyo/ruidai.html', g: 0, k: 'data' });
(async () => {
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const port = srv.address().port; const b = await chromium.launch(); const pages = [];
  for (const pg of PAGES) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); const p = await ctx.newPage(); await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await p.addInitScript(() => { let k; Object.defineProperty(window, 'K3', { configurable: true, get() { return k; }, set(v) { k = v; const run = v.run; v.run = function (cfg) { window.__cfg = JSON.parse(JSON.stringify(cfg, (key, val) => typeof val === 'function' ? undefined : val)); return run.apply(this, arguments); }; } }); });
    await p.goto(`http://127.0.0.1:${port}/${pg.file}`); await p.waitForTimeout(500);
    const cfg = await p.evaluate(() => window.__cfg); await ctx.close();
    const title = (cfg.title.match(/　(.+?)（?\d*題?）?$/) || [0, cfg.title])[1].replace(/（5題）$/, '');
    const items = []; let cur = null;
    cfg.steps.forEach((s, i) => {
      if (s.bh) { cur = { no: items.length + 1, title: s.bh.replace(/^類題\d+　/, ''), stem: s.q, notes: s.notes || [], probStep: i + 1, answers: [] }; items.push(cur); }
      else if (cur && s.a != null && s.a !== '') cur.answers.push({ q: s.q, a: s.a, sub: s.sub || '', step: i + 1 });
    });
    pages.push({ file: pg.rel, g: pg.g, k: pg.k, title, items });
    console.log(pg.file, title, items.map(it => it.answers.length).join(','));
  }
  await b.close(); srv.close();
  const out = '/* 学推対策 模擬テストの データ。suii/tools/build_mogi.cjs が 黒板ページから つくる（手で 直さない）。 */\nwindow.MOGI_DATA = ' + JSON.stringify({ fields: FIELDS, pages }, null, 1) + ';\n';
  const dst = path.join(ROOT, 'suii/mogi-data.js');
  if (process.argv.includes('--check')) { const same = fs.existsSync(dst) && fs.readFileSync(dst, 'utf8') === out; console.log(same ? 'OK：mogi-data.js は 黒板ページと 合っている' : 'ずれている：node suii/tools/build_mogi.cjs で つくりなおす'); process.exit(same ? 0 : 1); }
  fs.writeFileSync(dst, out); console.log('書きこみ', out.length, '文字');
})();
