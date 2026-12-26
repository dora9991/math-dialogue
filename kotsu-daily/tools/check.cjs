// 使い方: node kotsu-daily/tools/check.cjs <c1|c123> <l1|l2|l3|all|l1b|l2b|l3b|allb> [--shots <出力先>] [--q]
//  l1〜l3・all は 12/24〜1/7、l1b〜l3b・allb は 1/8〜1/31（中1版の つづき・学推の形）。
//  毎日の1問の データ（kotsu-daily/data/<セット>/<担当>.js）の 検査：形・数式の 表示・正解が 判定を とおるか・15日そろっているか。
//  --shots で、日ごとの 紙面の 写真（解答つき。--q で 問題だけ）。
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const ROOT = path.resolve(__dirname, '../..');
const args = process.argv.slice(2), SET = /^c\d+$/.test(args[0] || '') ? args.shift() : 'c123', who = args[0] || 'all', si = args.indexOf('--shots'), shots = si >= 0 ? args[si + 1] : null, onlyQ = args.includes('--q');
const B = /b$/.test(who), LV = { l1: '1', l2: '2', l3: '3' }[who.replace(/b$/, '')] || '', FROM = B ? '2027-01-08' : '2026-12-24', TO = B ? '2027-01-31' : '2027-01-07';
const DATES = []; for (let d = new Date(FROM + 'T12:00:00Z'); d <= new Date(TO + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) DATES.push(d.toISOString().slice(0, 10));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`;
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 900, height: 1200 } })).newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await p.goto(`${base}/kotsu-daily/print.html?set=${SET}&mode=${onlyQ ? 'q' : 'a'}${LV ? '&level=' + LV : ''}&from=${FROM}&to=${TO}`, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.__ready, null, { timeout: 20000 }).catch(() => errs.push('読みこみが おわらない'));
  const r = await p.evaluate(() => ({ errors: window.__errors || [], count: window.__count, dates: window.__dates || [], items: DAILY.items.map((x) => ({ date: x.date, level: x.level })), tex: document.querySelectorAll('.texerr').length }));
  const want = LV ? [Number(LV)] : [1, 2, 3], miss = [];
  for (const d of DATES) for (const l of want) { const n = r.items.filter((x) => x.date === d && x.level === l).length; if (n !== 1) miss.push(`${d} L${l}：${n}問`); }
  const e = [...errs, ...r.errors, ...(r.tex ? [`数式エラー ${r.tex}か所`] : []), ...miss.map((m) => '日付と レベル：' + m + '（1問ずつ）')];
  console.log((e.length ? 'NG' : 'OK') + `  ${SET} ${who}：${r.count}問`); e.forEach((x) => console.log('   ' + x));
  if (shots) {
    fs.mkdirSync(shots, { recursive: true }); const secs = await p.$$('section.day');
    for (let i = 0; i < secs.length; i++) await secs[i].screenshot({ path: path.join(shots, `${r.dates[i]}${onlyQ ? '-q' : ''}.png`) });
    console.log('   写真：' + secs.length + '枚 → ' + shots);
  }
  await b.close(); srv.close(); process.exit(e.length ? 1 : 0);
})();
