// 使い方: node kotsu-daily/tools/test_app.cjs <公開用の木（リポジトリ または gh-pages）> [写真の出力先]
//  毎日の1問：生徒の画面（kotsu-daily/）と ホームの カード（solo/）を、にせもののサーバーで ためす。日付は 2026-12-25（金）10:00（日本時間）に 固定。
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(process.argv[2] || path.resolve(__dirname, '../..')), OUT = process.argv[3];
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (!u.startsWith('/math-dialogue/')) { r.writeHead(404); return r.end(); } let p = path.join(ROOT, u.slice(15)); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html'); if (!p.startsWith(ROOT) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const NOW = new Date('2026-12-25T10:00:00+09:00');
const acct = { server: 'http://127.0.0.1:54473', token: 'tok-student-0001', org: { code: 'TEST01', name: 'テスト中学', kind: 'school', fb_named: false }, user: { role: 'student', login: 's001', nick: 'テスト' }, rev: 1, sent: null, sentAt: 0, err: null, at: NOW.getTime() };
const st = { v: 1, profile: { name: 'テスト', grade: 'J1', goal: { tier: 'std', track: '', uni: '' } }, units: {}, daily: {}, totals: { n: 0, c: 0, xp: 0, hi3: 0, hi4: 0 }, reached: {}, badges: {}, diag: null, log: [], misc: {}, mtally: {}, analysis: null, talks: {}, plist: {}, utest: {}, kotsu: {}, refl: {}, today: null, goalLog: {}, weakNote: null, jugyo: [], zenkai: null, visits: {} };
let fail = 0; const ok = (n, c, i) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + n + (c || i === undefined ? '' : '  ' + JSON.stringify(i).slice(0, 300))); if (!c) fail++; };
// にせものの サーバー（migration.sql と 同じ きまり）：ほかの生徒 4人が 12/25 初級を 解いている
function mockDB() {
  const rows = {}; const others = [['o1', '2026-12-25', 1, 's'], ['o2', '2026-12-25', 1, 's'], ['o3', '2026-12-25', 1, 'g'], ['o4', '2026-12-25', 2, 's'], ['o5', '2026-12-24', 1, 's']];
  let clock = 1; for (const [u, d, lv, k] of others) rows[u + d + lv] = { u, d, lv, tries: 1, s: k === 's' ? clock++ : null, g: k === 'g' ? clock++ : null };
  const stats = (me, a, b) => { const g = {}; for (const r of Object.values(rows)) if (r.d >= a && r.d <= b) { const k = r.d + ':' + r.lv; (g[k] = g[k] || { d: r.d, lv: r.lv, solved: 0, tried: 0, mine: null }); g[k].tried++; if (r.s) g[k].solved++; if (r.u === me) g[k].mine = { tries: r.tries, solved: !!r.s, gaveup: !!r.g }; } return Object.values(g).sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : x.lv - y.lv); };
  return {
    rows, calls: [],
    today: '2026-12-25',
    mark(b) { this.calls.push(b); const late = (Date.parse(this.today) - Date.parse(b.p_d)) / 864e5 >= 3; const k = 'me' + b.p_d + b.p_lv; const r = rows[k] || (rows[k] = { u: 'me', d: b.p_d, lv: b.p_lv, tries: 0, s: null, g: null }); if (b.p_ev !== 'give') r.tries++; if (b.p_ev === 'ok' && !late && !r.s && !r.g) r.s = clock++; if (b.p_ev === 'give' && !r.s && !r.g) r.g = clock++;
      const rank = r.s ? Object.values(rows).filter((x) => x.d === r.d && x.lv === r.lv && x.s && x.s <= r.s).length : null; return { ok: true, solved: !!r.s, gaveup: !!r.g, tries: r.tries, late, rank, stats: stats('me', b.p_d, b.p_d) }; },
    stats(b) { return { ok: true, stats: stats('me', b.p_from, b.p_to), students: 105 }; },
  };
}
async function setup(b, { login = true, db, now = NOW, viewport = { width: 420, height: 900 } } = {}) {
  const ctx = await b.newContext({ viewport, timezoneId: 'Asia/Tokyo', locale: 'ja-JP' });
  await ctx.addInitScript(([st, acct, login]) => { if (!localStorage.getItem('kt-seeded')) { localStorage.setItem('kt-seeded', '1'); localStorage.setItem('mathlab-solo-v1', JSON.stringify(st)); if (login) localStorage.setItem('kotsu-account-v1', JSON.stringify(acct)); } }, [st, acct, login]);
  await ctx.route('http://127.0.0.1:54473/**', async (r) => {
    const name = r.request().url().split('/rpc/')[1] || ''; let body = {}; try { body = JSON.parse(r.request().postData() || '{}'); } catch {}
    let res = { ok: true };
    if (name === 'me') res = { org: acct.org, user: acct.user, state: { rev: 1 } };
    else if (name === 's_notes') res = { notes: [], unread: 0 };
    else if (name === 'state_push') res = { rev: 2 };
    else if (name === 'state_pull') res = { empty: true };
    else if (/^s_daily_/.test(name) && db.missing) return r.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ code: 'PGRST202', message: 'Could not find the function kotsu.' + name }) });
    else if (name === 's_daily_mark') res = db.mark(body);
    else if (name === 's_daily_stats') res = db.stats(body);
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(res) });
  });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const p = await ctx.newPage(); await p.clock.setFixedTime(now);
  const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  p.on('dialog', (d) => d.accept());
  return { ctx, p, errs };
}
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: path.join(OUT, n + '.png'), fullPage: true }); };
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const B = `http://127.0.0.1:${srv.address().port}/math-dialogue`; const b = await chromium.launch();
  if (OUT) fs.mkdirSync(OUT, { recursive: true });
  // ---- 1) 生徒の 画面 ----
  const db = mockDB(); let { ctx, p, errs } = await setup(b, { db });
  await p.goto(`${B}/kotsu-daily/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
  let v = await p.evaluate(() => ({ dl: document.querySelector('.dl') && document.querySelector('.dl').innerText, tabs: [...document.querySelectorAll('.tab')].map((x) => x.innerText.replace(/\s+/g, ' ')), hist: document.querySelectorAll('.hrow').length, stat: (document.querySelector('.stat') || {}).innerText, url: location.search, tex: document.querySelectorAll('.katex-error,.texerr').length }));
  ok('きょう（12/25 金）の 初級が ひらく・これまでの問題は 2日', /12月25日（金）/.test(v.dl) && /きょうの問題/.test(v.dl) && v.hist === 2 && /lv=1/.test(v.url), v);
  ok('みんなの 人数：初級 2人・中級 1人（105人中）', /2人/.test(v.tabs[0]) && /1人/.test(v.tabs[1]) && /2\s*人/.test(v.stat) && /105人中/.test(v.stat) && /ちょうせんした人 3人/.test(v.stat), v);
  ok('数式の エラーなし', v.tex === 0, v);
  await shot(p, 'daily-1-today');
  const ans = await p.evaluate(() => { const d = window.__daily, it = d.item('2026-12-25', 1); return { v: d.sec(it).ans.value, unit: it.unit }; });
  await p.fill('#in', '99999'); await p.click('#go'); await p.waitForTimeout(300);
  v = await p.evaluate(() => ({ msg: document.getElementById('msg').innerText, give: !!document.getElementById('giveb'), rv: (document.querySelector('.rv') || {}).innerText || '', sol: !!document.getElementById('sol') }));
  ok('まちがい → 「おしい！」・サーバーに try', /おしい/.test(v.msg) && db.calls.some((c) => c.p_ev === 'try' && c.p_lv === 1), v);
  ok('公開前（12/25 の問題）：「答えと解き方を見る」は 出ない・「12月28日（月）に公開（あと3日）」', !v.give && !v.sol && /12月28日（月）/.test(v.rv) && /あと 3日/.test(v.rv), v);
  await p.fill('#in', ans.v + (ans.unit || '')); await p.click('#go'); await p.waitForTimeout(700);
  v = await p.evaluate(() => ({ open: !document.getElementById('party').hidden, t: document.getElementById('party').innerText.replace(/\s+/g, ' ') }));
  ok('正解（単位つきでも）→「おめでとう！」・3人目・中級へ', v.open && /おめでとう/.test(v.t) && /3人目/.test(v.t) && /中級にも ちょうせん/.test(v.t) && /やったね/.test(v.t), v);
  await shot(p, 'daily-2-party');
  await p.click('#psol'); await p.waitForTimeout(300);
  v = await p.evaluate(() => ({ solved: (document.querySelector('.solved') || {}).innerText, sol: !!document.getElementById('sol'), tab: document.querySelector('.tab.on').innerText.replace(/\s+/g, ' '), stat: document.querySelector('.stat').innerText.replace(/\s+/g, ' ') }));
  ok('閉じると「解けた！ 答え」・解き方・タブに ✓・人数 3人', /解けた/.test(v.solved) && v.sol && /✓/.test(v.tab) && /^3\s*人/.test(v.stat), v);
  v = await p.evaluate(() => (document.querySelector('.rv') || {}).innerText || '');
  ok('自分で 解けたら 公開前でも 解き方が 見られる・「答えは ないしょに」', /ないしょ/.test(v) && /12月28日/.test(v), v);
  await shot(p, 'daily-3-solved');
  // 前の日・URL・再読みこみ
  await p.click('#prev'); await p.waitForTimeout(200);
  v = await p.evaluate(() => ({ dl: document.querySelector('.dl').innerText, url: location.search, next: !document.getElementById('next').disabled, prev: document.getElementById('prev').disabled }));
  ok('‹ で 12/24 へ（これまでの問題）・› は 押せる・‹ は 最初で 押せない', /12月24日/.test(v.dl) && /これまでの問題/.test(v.dl) && /d=2026-12-24/.test(v.url) && v.next && v.prev, v);
  await p.goto(`${B}/kotsu-daily/?d=2026-12-25&lv=1`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
  v = await p.evaluate(() => ({ solved: !!document.querySelector('.solved'), loc: JSON.parse(localStorage.getItem('kotsu-daily-v1'))['TEST01:s001'] }));
  ok('再読みこみしても 解けた・記録は 組織:ID ごと', v.solved && v.loc['2026-12-25:1'].s, v);
  await p.goto(`${B}/kotsu-daily/?d=2027-01-07&lv=3`, { waitUntil: 'networkidle' }); await p.waitForTimeout(200);
  v = await p.evaluate(() => document.querySelector('.dl').innerText);
  ok('まだ来ていない日（1/7）は ひらかない → きょうに', /12月25日/.test(v), v);
  ok('生徒の 画面：エラーなし', errs.length === 0, errs);
  // 全45問の 正解が 判定を とおる（単位つきも）
  const all = await p.evaluate(() => { const d = window.__daily, bad = []; window.DAILY_APP.items.forEach((it) => { const a = d.sec(it).ans; if (!d.judge(it, String(a.value)).ok) bad.push(it.d + it.lv); if (it.unit && !d.judge(it, String(a.value) + it.unit).ok) bad.push(it.d + it.lv + 'u'); if (d.judge(it, '1' + String(a.value)).ok) bad.push(it.d + it.lv + 'x'); }); return { n: window.DAILY_APP.items.length, bad }; });
  ok('全45問：正解（単位つきも）は 正解・ちがう数は ちがう', all.n === 45 && all.bad.length === 0, all);
  await ctx.close();
  // ---- 1b) 答えの 公開後（12/29 に ひらく：12/24〜12/26 は 公開ずみ・12/27 は まだ）----
  { const dbl = mockDB(); dbl.today = '2026-12-29'; ({ ctx, p, errs } = await setup(b, { db: dbl, now: new Date('2026-12-29T10:00:00+09:00') }));
    await p.goto(`${B}/kotsu-daily/?d=2026-12-27&lv=1`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
    v = await p.evaluate(() => ({ give: !!document.getElementById('giveb'), rv: (document.querySelector('.rv') || {}).innerText || '' }));
    ok('12/29 に 12/27 の問題：まだ 公開前（12月30日・あと1日）', !v.give && /12月30日/.test(v.rv) && /あと 1日/.test(v.rv), v);
    await p.goto(`${B}/kotsu-daily/?d=2026-12-26&lv=2`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
    v = await p.evaluate(() => ({ give: !!document.getElementById('giveb'), rv: !!document.querySelector('.rv'), sol: !!document.getElementById('sol'), msg: document.getElementById('msg').innerText }));
    ok('12/29 に 12/26 の問題：公開ずみ →「答えと解き方を見る」が 最初から 出る', v.give && !v.rv && !v.sol && /公開/.test(v.msg), v);
    await p.click('#giveb'); await p.waitForTimeout(300);
    v = await p.evaluate(() => ({ sol: (document.getElementById('sol') || {}).innerText || '', give: !!document.getElementById('giveb'), tab: document.querySelector('.tab.on').innerText.replace(/\s+/g, ' ') }));
    ok('押すと 答えと解き方（確かめの ダイアログなし）・タブは「答えを見た」', /解き方/.test(v.sol) && /答え/.test(v.sol) && !v.give && /答えを見た/.test(v.tab), v);
    const a26 = await p.evaluate(() => window.__daily.sec(window.__daily.item('2026-12-26', 2)).ans.value);
    await p.fill('#in', a26); await p.click('#go'); await p.waitForTimeout(400);
    v = await p.evaluate(() => ({ party: !document.getElementById('party').hidden, msg: document.getElementById('msg').innerText }));
    ok('答えを見たあとの 正解：「せいかい！（数えない）」・おめでとうは 出ない', !v.party && /せいかい/.test(v.msg) && /数えない/.test(v.msg), v);
    await p.click('.tab[data-lv="3"]'); await p.waitForTimeout(200);
    const a263 = await p.evaluate(() => window.__daily.sec(window.__daily.item('2026-12-26', 3)).ans.value);
    await p.fill('#in', a263); await p.click('#go'); await p.waitForTimeout(600);
    v = await p.evaluate(() => ({ open: !document.getElementById('party').hidden, t: document.getElementById('party').innerText.replace(/\s+/g, ' ') }));
    const sv = dbl.rows['me2026-12-263'];
    ok('公開後に 自分で 正解：おめでとう は 出る・「人数には 数えない」・○人目は 出ない・サーバーも 数えない', v.open && /おめでとう/.test(v.t) && /数えない/.test(v.t) && !/人目/.test(v.t) && sv && !sv.s, { v, sv });
    ok('公開後：エラーなし', errs.length === 0, errs);
    await ctx.close(); }
  // ---- 2) ログインなし ----
  ({ ctx, p, errs } = await setup(b, { login: false, db: mockDB() }));
  await p.goto(`${B}/kotsu-daily/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
  v = await p.evaluate(() => ({ note: document.body.innerText.includes('ログインすると'), stat: !!document.querySelector('.stat') }));
  ok('ログインなし：人数は 出ない・ログインの 案内', v.note && !v.stat, v);
  const a1 = await p.evaluate(() => window.__daily.sec(window.__daily.item('2026-12-25', 1)).ans.value);
  await p.fill('#in', a1); await p.click('#go'); await p.waitForTimeout(400);
  v = await p.evaluate(() => document.getElementById('party').innerText.replace(/\s+/g, ' '));
  ok('ログインなしでも おめでとう（端末に 記録）', /おめでとう/.test(v) && /すごい/.test(v), v);
  ok('ログインなし：エラーなし', errs.length === 0, errs);
  await ctx.close();
  // ---- 2b) サーバーに まだ 表が ない（公開が 先に なったとき）----
  { const dbm = mockDB(); dbm.missing = true; ({ ctx, p, errs } = await setup(b, { db: dbm }));
    await p.goto(`${B}/kotsu-daily/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const am = await p.evaluate(() => window.__daily.sec(window.__daily.item('2026-12-25', 1)).ans.value);
    await p.fill('#in', am); await p.click('#go'); await p.waitForTimeout(500);
    v = await p.evaluate(() => ({ party: /おめでとう/.test(document.getElementById('party').innerText), stat: !!document.querySelector('.stat'), q: (JSON.parse(localStorage.getItem('kotsu-daily-v1'))['_q:TEST01:s001'] || []).length }));
    ok('サーバーに 表が ないとき：おめでとうは 出る・人数の 欄は 出さない・記録は ためて あとで 送る', v.party && !v.stat && v.q === 1, v);
    ok('サーバーに 表が ないとき：ページの エラーなし', errs.filter((x) => !/404/.test(x)).length === 0, errs);
    await ctx.close(); }
  // ---- 3) ホームの カード（solo に パッチが 入っているとき）----
  const soloIdx = path.join(ROOT, 'solo/index.html'), hasCard = fs.existsSync(soloIdx) && fs.readFileSync(soloIdx, 'utf8').match(/solo-[\w-]+\.js/); const bundle = hasCard && fs.existsSync(path.join(ROOT, 'assets', hasCard[0])) ? fs.readFileSync(path.join(ROOT, 'assets', hasCard[0]), 'utf8') : '';
  if (/dyCard/.test(bundle)) {
    const db3 = mockDB(); ({ ctx, p, errs } = await setup(b, { db: db3 }));
    await p.addInitScript(() => { localStorage.setItem('kotsu-daily-v1', JSON.stringify({ 'TEST01:s001': { '2026-12-25:1': { t: 2, s: 1 } } })); });
    await p.goto(`${B}/solo/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
    v = await p.evaluate(() => { const c = document.querySelector('.dy-card'); const top = c && [...c.parentElement.children].indexOf(c); const bn = document.querySelector('.gakusui-bn'); return c ? { t: c.innerText.replace(/\s+/g, ' '), links: [...c.querySelectorAll('a')].map((a) => a.getAttribute('href')), beforeBanner: bn ? !!(c.compareDocumentPosition(bn) & Node.DOCUMENT_POSITION_FOLLOWING) : null, top } : null; });
    ok('ホーム：いちばん上（学推の帯より上）に「毎日の1問」・きょうの日付', !!v && /毎日の1問/.test(v.t) && /12月25日/.test(v.t) && v.beforeBanner === true, v);
    ok('ホーム：初級に ✓（解けた）・人数（初級 2人・中級 1人）・3つの リンク', !!v && /✓/.test(v.t) && /2人/.test(v.t) && /1人/.test(v.t) && v.links.length === 3 && v.links[2] === '/math-dialogue/kotsu-daily/?d=2026-12-25&lv=3', v);
    if (OUT) await p.screenshot({ path: path.join(OUT, 'home-card.png') });
    await p.click('.dy-card a >> nth=1'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(300);
    v = await p.evaluate(() => ({ url: location.pathname + location.search, tab: (document.querySelector('.tab.on') || {}).innerText }));
    ok('カードの 中級を 押すと 生徒の 画面の 中級へ', /kotsu-daily\/\?d=2026-12-25&lv=2/.test(v.url) && /中級/.test(v.tab), v);
    ok('ホーム：エラーなし', errs.length === 0, errs);
    await ctx.close();
  } else console.log('（ホームの カードは まだ 入っていない木なので とばす）');
  await b.close(); srv.close();
  console.log(fail ? `FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
