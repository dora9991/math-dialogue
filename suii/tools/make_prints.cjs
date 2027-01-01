// 使い方: node suii/tools/make_prints.cjs [出力先（省略すると suii/print/pdf）] [セットID…]
//  学推対策の 週末課題プリント（A4）：セット（a2・b1・c1・d1）× 大問①〜⑤ × 問題／解答・解説 を PDF に する。
//  紙面は suii/print/sheet.html（問題データ suii/gaku/<ID>.js と、解説動画の 場面 suii/video/q/<ID>/ から 組み立てる）。
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const args = process.argv.slice(2), out = path.resolve(args.find((a) => !/^[a-d]\d$/.test(a)) || path.join(ROOT, 'suii/print/pdf'));
const SETS = args.filter((a) => /^[a-d]\d$/.test(a)); if (!SETS.length) SETS.push('a2', 'b1', 'c1', 'd1');
fs.mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`;
  const b = await chromium.launch(); const ctx = await b.newContext(); let bad = 0; const list = [];
  for (const id of SETS) for (const sec of [1, 2, 3, 4, 5]) for (const mode of ['q', 'a']) {
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 160))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 160)); });
    await p.goto(`${base}/suii/print/sheet.html?set=${id}&sec=${sec}&mode=${mode}`, { waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.__ready, null, { timeout: 20000 }).catch(() => errs.push('読みこみが おわらない'));
    const info = await p.evaluate(() => ({ errors: window.__errors || [], texerr: document.querySelectorAll('.texerr').length, title: document.title }));
    const file = path.join(out, `${id}-${sec}-${mode}.pdf`);
    await p.pdf({ path: file, preferCSSPageSize: true, printBackground: true });
    const pages = (fs.readFileSync(file, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    const e = [...errs, ...info.errors, ...(info.texerr ? [`数式エラー ${info.texerr}`] : [])];
    console.log(`${e.length ? 'NG' : 'OK'}  ${id} 大問${sec} ${mode === 'q' ? '問題    ' : '解答解説'}  ${pages}ページ  ${info.title}` + (e.length ? '\n    ' + e.join('\n    ') : ''));
    if (e.length) bad++; list.push({ id, sec, mode, pages, title: info.title });
    await p.close();
  }
  fs.writeFileSync(path.join(out, 'list.json'), JSON.stringify(list, null, 1) + '\n');
  await b.close(); srv.close(); console.log(bad ? `NG ${bad}` : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
