// 使い方: node kotsu-daily/tools/make_pdf.cjs <c1|c123> [出力先（省略すると kotsu-daily/pdf）] [--from 2027-01-08 --to 2027-01-31]
//  毎日の1問の PDF を作る：「毎日の1問_<版>_問題.pdf」（1日1ページ・初級／中級／上級）と「…_解答と解説.pdf」。
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const argv = process.argv.slice(2), fi = argv.indexOf('--from'), ti = argv.indexOf('--to'), FROM = fi >= 0 ? argv[fi + 1] : '2026-12-24', TO = ti >= 0 ? argv[ti + 1] : '2027-01-07';
const args = argv.filter((x, i) => !(i === fi || i === fi + 1 || i === ti || i === ti + 1)), SET = /^c\d+$/.test(args[0] || '') ? args.shift() : 'c123', TAG = { c1: '中1版', c123: '中1〜中3版' }[SET];
const ROOT = path.resolve(__dirname, '../..'), out = path.resolve(args[0] || path.join(ROOT, 'kotsu-daily/pdf'));
fs.mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`;
  const b = await chromium.launch(); let bad = 0;
  const SPAN = FROM.slice(5).replace('-', '') + '-' + TO.slice(5).replace('-', '');
  for (const [mode, name] of [['q', `毎日の1問_${TAG}_問題_${SPAN}.pdf`], ['a', `毎日の1問_${TAG}_解答と解説_${SPAN}.pdf`]]) {
    const p = await (await b.newContext()).newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
    await p.goto(`${base}/kotsu-daily/print.html?set=${SET}&mode=${mode}&from=${FROM}&to=${TO}`, { waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.__ready, null, { timeout: 20000 }).catch(() => errs.push('読みこみが おわらない'));
    const info = await p.evaluate(() => ({ errors: window.__errors || [], count: window.__count, days: (window.__dates || []).length, tex: document.querySelectorAll('.texerr').length }));
    const file = path.join(out, name); await p.pdf({ path: file, preferCSSPageSize: true, printBackground: true });
    const pages = (fs.readFileSync(file, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    const e = [...errs, ...info.errors, ...(info.tex ? [`数式エラー ${info.tex}`] : [])];
    console.log(`${e.length ? 'NG' : 'OK'}  ${name}：${info.days}日・${info.count}問・${pages}ページ` + (e.length ? '\n   ' + e.join('\n   ') : '')); if (e.length) bad++;
    await p.context().close();
  }
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
