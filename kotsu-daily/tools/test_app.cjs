// 使い方: node kotsu-daily/tools/test_app.cjs <公開用の木（リポジトリ または gh-pages）> [写真の出力先]
//  毎日の1問：生徒の画面（kotsu-daily/）と ホームの カード（solo/）を、にせもののサーバーで ためす。日付は 2026-12-25（金）10:00（日本時間）などに 固定。
//  きまり（その2）：答え合わせ（正誤）は 問題の日の 3日後。それまでは 答えを 出す／変える だけ。
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(process.argv[2] || path.resolve(__dirname, '../..')), OUT = process.argv[3];
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (!u.startsWith('/math-dialogue/')) { r.writeHead(404); return r.end(); } let p = path.join(ROOT, u.slice(15)); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html'); if (!p.startsWith(ROOT) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const NOW = new Date('2026-12-25T10:00:00+09:00');
const acct = { server: 'http://127.0.0.1:54473', token: 'tok-student-0001', org: { code: 'TEST01', name: 'テスト中学', kind: 'school', fb_named: false }, user: { role: 'student', login: 's001', nick: 'テスト' }, rev: 1, sent: null, sentAt: 0, err: null, at: NOW.getTime() };
const st = { v: 1, profile: { name: 'テスト', grade: 'J1', goal: { tier: 'std', track: '', uni: '' } }, units: {}, daily: {}, totals: { n: 0, c: 0, xp: 0, hi3: 0, hi4: 0 }, reached: {}, badges: {}, diag: null, log: [], misc: {}, mtally: {}, analysis: null, talks: {}, plist: {}, utest: {}, kotsu: {}, refl: {}, today: null, goalLog: {}, weakNote: null, jugyo: [], zenkai: null, visits: {} };
let fail = 0; const ok = (n, c, i) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + n + (c || i === undefined ? '' : '  ' + JSON.stringify(i).slice(0, 300))); if (!c) fail++; };
// にせものの サーバー（migration_2.sql と 同じ きまり）：ほかの生徒 5人
const later = (today, d) => (Date.parse(today) - Date.parse(d)) / 864e5 >= 3;
function mockDB(today = '2026-12-25') {
  const rows = {}; const others = [['o1', '2026-12-25', 1, true], ['o2', '2026-12-25', 1, true], ['o3', '2026-12-25', 1, false], ['o4', '2026-12-25', 2, true], ['o5', '2026-12-24', 1, true]];
  for (const [u, d, lv, okk] of others) rows[u + d + lv] = { u, d, lv, tries: 1, a: 'x', ok: okk, at: '2026-12-25T01:00:00Z' };
  const stats = (me, a, b, today) => { const g = {}; for (const r of Object.values(rows)) if (r.d >= a && r.d <= b) { const k = r.d + ':' + r.lv, op = later(today, r.d); (g[k] = g[k] || { d: r.d, lv: r.lv, open: op, answered: 0, correct: 0, mine: null }); g[k].answered++; if (r.ok) g[k].correct++; if (r.u === me) g[k].mine = { answer: r.a, at: r.at, tries: r.tries, correct: op ? r.ok : null }; } return Object.values(g).map((x) => ({ ...x, correct: x.open ? x.correct : null })).sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : x.lv - y.lv); };
  return {
    rows, calls: [], today,
    seedMine(d, lv, a, okk) { rows['me' + d + lv] = { u: 'me', d, lv, tries: 1, a, ok: okk, at: '2026-12-25T02:00:00Z' }; },
    answer(b) { this.calls.push(b); if (later(this.today, b.p_d)) return { ok: true, locked: true, stats: stats('me', b.p_d, b.p_d, this.today) };
      const k = 'me' + b.p_d + b.p_lv, r = rows[k] || (rows[k] = { u: 'me', d: b.p_d, lv: b.p_lv, tries: 0 }); r.tries++; r.a = b.p_ans.trim(); r.ok = b.p_ok; r.at = new Date().toISOString();
      return { ok: true, locked: false, at: r.at, tries: r.tries, stats: stats('me', b.p_d, b.p_d, this.today) }; },
    stats(b) { return { ok: true, stats: stats('me', b.p_from, b.p_to, this.today), students: 105 }; },
  };
}
async function setup(b, { login = true, db, now = NOW, seed = null, viewport = { width: 420, height: 900 } } = {}) {
  const ctx = await b.newContext({ viewport, timezoneId: 'Asia/Tokyo', locale: 'ja-JP' });
  await ctx.addInitScript(([st, acct, login, seed]) => { if (!localStorage.getItem('kt-seeded')) { localStorage.setItem('kt-seeded', '1'); localStorage.setItem('mathlab-solo-v1', JSON.stringify(st)); if (login) localStorage.setItem('kotsu-account-v1', JSON.stringify(acct)); if (seed) localStorage.setItem('kotsu-daily-v1', JSON.stringify(seed)); } }, [st, acct, login, seed]);
  await ctx.route('http://127.0.0.1:54473/**', async (r) => {
    const name = r.request().url().split('/rpc/')[1] || ''; let body = {}; try { body = JSON.parse(r.request().postData() || '{}'); } catch {}
    let res = { ok: true };
    if (name === 'me') res = { org: acct.org, user: acct.user, state: { rev: 1 } };
    else if (name === 's_notes') res = { notes: [], unread: 0 };
    else if (name === 'state_push') res = { rev: 2 };
    else if (name === 'state_pull') res = { empty: true };
    else if (/^s_daily_/.test(name) && db.missing) return r.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ code: 'PGRST202', message: 'Could not find the function kotsu.' + name }) });
    else if (name === 's_daily_answer') res = db.answer(body);
    else if (name === 's_daily_stats') res = db.stats(body);
    else if (name === 's_daily_mark') return r.fulfill({ status: 404, contentType: 'application/json', body: '{"message":"gone"}' });
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(res) });
  });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const p = await ctx.newPage(); await p.clock.setFixedTime(now);
  const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  p.on('dialog', (d) => d.accept());
  return { ctx, p, errs };
}
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: path.join(OUT, n + '.png'), fullPage: true }); };
const look = (p) => p.evaluate(() => ({ msg: (document.getElementById('msg') || {}).innerText || '', mine: (document.getElementById('mine') || {}).innerText || '', go: (document.getElementById('go') || {}).innerText || '', inp: (document.getElementById('in') || {}).value, sol: !!document.getElementById('sol'), solved: !!document.querySelector('.solved'), wrong: !!document.querySelector('.wrong'), party: !document.getElementById('party').hidden, ptext: document.getElementById('party').innerText.replace(/\s+/g, ' '), rv: (document.querySelector('.rv') || {}).innerText || '', stat: ((document.querySelector('.stat') || {}).innerText || '').replace(/\s+/g, ' '), tabs: [...document.querySelectorAll('.tab')].map((x) => x.innerText.replace(/\s+/g, ' ')), give: !!document.getElementById('giveb'), dl: (document.querySelector('.dl') || {}).innerText || '' }));
const A = (p, d, lv) => p.evaluate(([d, lv]) => { const it = window.__daily.item(d, lv); return { v: String(window.__daily.sec(it).ans.value), unit: it.unit || '' }; }, [d, lv]);
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const B = `http://127.0.0.1:${srv.address().port}/math-dialogue`; const b = await chromium.launch();
  if (OUT) fs.mkdirSync(OUT, { recursive: true });
  // ---- 1) 答え合わせの 前（12/25 に 12/25 の問題）----
  const db = mockDB(); let { ctx, p, errs } = await setup(b, { db });
  await p.goto(`${B}/kotsu-daily/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
  let v = await look(p);
  ok('きょう（12/25 金）の 初級が ひらく・これまでの問題は 2日', /12月25日（金）/.test(v.dl) && /きょうの問題/.test(v.dl) && (await p.evaluate(() => document.querySelectorAll('.hrow').length)) === 2 && /lv=1/.test(await p.evaluate(() => location.search)), v);
  ok('人数は「答えを 出した人」だけ（初級 3人・中級 1人／105人中）・正解の 人数は 出さない', /3人/.test(v.tabs[0]) && /1人/.test(v.tabs[1]) && /^3\s*人 答えを 出した人（105人中）/.test(v.stat) && /12月28日（月）の 答え合わせで/.test(v.stat) && !/正解\d|正解した人 \d/.test(v.stat + v.tabs.join()), v);
  ok('「答え合わせは 12月28日（月）（あと 3日）」・解き方は 出ない・ボタンは「出す」', /答え合わせは 12月28日（月）（あと 3日）/.test(v.rv) && !v.sol && !v.give && v.go === '出す', v);
  ok('数式の エラーなし', (await p.evaluate(() => document.querySelectorAll('.katex-error,.texerr').length)) === 0);
  await shot(p, 'daily-1-today');
  const a1 = await A(p, '2026-12-25', 1);
  await p.fill('#in', 'abc'); await p.click('#go'); await p.waitForTimeout(200); v = await look(p);
  ok('読めない 入れかた → 「読めない」・出さない', /読めない/.test(v.msg) && db.calls.length === 0, v);
  await p.fill('#in', '99999'); await p.click('#go'); await p.waitForTimeout(400); v = await look(p);
  const c1 = db.calls[db.calls.length - 1];
  ok('まちがいの 答えを 出す →「答えを 出したよ！」・正誤は 出さない（おしい も おめでとう も なし）', /答えを 出したよ/.test(v.msg) && !/おしい|ちがう|正解|せいかい/.test(v.msg + v.mine) && !v.party && !v.solved && !v.wrong && !v.sol, v);
  ok('サーバーに 答えと 端末の 判定（まちがい）を 送る・出した人 4人に', c1 && c1.p_ans === '99999' && c1.p_ok === false && c1.p_lv === 1 && /^4\s*人/.test(v.stat), { c1, stat: v.stat });
  ok('「あなたの答え 99999」・ボタンは「変える」・入力に 今の 答え・タブに ✎', /あなたの答え/.test(v.mine) && /99999/.test(v.mine) && v.go === '変える' && v.inp === '99999' && /✎/.test(v.tabs[0]) && /出した/.test(v.tabs[0]), v);
  await shot(p, 'daily-2-sent');
  await p.fill('#in', a1.v + a1.unit); await p.click('#go'); await p.waitForTimeout(400); v = await look(p);
  const c2 = db.calls[db.calls.length - 1];
  ok('答えを 変える（正解・単位つき）→「答えを 変えたよ！」・2回目・まだ 正誤は 出ない・出した人は 4人のまま', /答えを 変えたよ/.test(v.msg) && /2回目/.test(v.mine) && !v.party && !v.solved && !v.sol && /^4\s*人/.test(v.stat) && c2.p_ok === true, { v, c2 });
  await shot(p, 'daily-3-changed');
  const n0 = db.calls.length; await p.click('#go'); await p.waitForTimeout(200); v = await look(p);
  ok('同じ 答えで もう一度 → 「いまの 答えと 同じだよ」・送らない', /同じ/.test(v.msg) && db.calls.length === n0, v);
  await p.click('#prev'); await p.waitForTimeout(200); v = await look(p);
  ok('‹ で 12/24 へ（答え合わせは 12月27日）・‹ は 最初で 押せない', /12月24日/.test(v.dl) && /答え合わせは 12月27日/.test(v.dl) && await p.evaluate(() => document.getElementById('prev').disabled), v);
  await p.goto(`${B}/kotsu-daily/?d=2026-12-25&lv=1`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400); v = await look(p);
  const loc = await p.evaluate(() => JSON.parse(localStorage.getItem('kotsu-daily-v1'))['TEST01:s001']['2026-12-25:1']);
  ok('再読みこみしても 自分の 答え（組織:ID ごと）', v.inp === a1.v + a1.unit && /あなたの答え/.test(v.mine) && loc.a === a1.v + a1.unit && loc.n === 2, { v, loc });
  await p.goto(`${B}/kotsu-daily/?d=2027-01-07&lv=3`, { waitUntil: 'networkidle' }); await p.waitForTimeout(200);
  ok('まだ来ていない日（1/7）は ひらかない → きょうに', /12月25日/.test(await p.evaluate(() => document.querySelector('.dl').innerText)));
  ok('答え合わせの 前：エラーなし', errs.length === 0, errs);
  const all = await p.evaluate(() => { const d = window.__daily, bad = []; window.DAILY_APP.items.forEach((it) => { const a = d.sec(it).ans; if (!d.judge(it, String(a.value)).ok) bad.push(it.d + it.lv); if (it.unit && !d.judge(it, String(a.value) + it.unit).ok) bad.push(it.d + it.lv + 'u'); if (d.judge(it, (/^\(/.test(String(a.value)) ? '2' : '1') + String(a.value)).ok) bad.push(it.d + it.lv + 'x'); }); return { n: window.DAILY_APP.items.length, bad }; });
  const NALL = await p.evaluate(() => window.DAILY_APP.items.length);
  ok('全' + NALL + '問（12/24〜1/31）：正解（単位つきも）は 正解・ちがう数は ちがう', all.n === NALL && NALL === 117 && all.bad.length === 0, all);
  await ctx.close();
  // ---- 1b) 答え合わせ（12/28 に ひらく：12/24・12/25 は 答え合わせ ずみ、12/26 は まだ）----
  { const dbr = mockDB('2026-12-28'); const tmp = await setup(b, { db: mockDB() }); await tmp.p.goto(`${B}/kotsu-daily/`, { waitUntil: 'networkidle' });
    const r1 = await A(tmp.p, '2026-12-25', 1), r3 = await A(tmp.p, '2026-12-25', 3); await tmp.ctx.close();
    dbr.seedMine('2026-12-25', 1, r1.v, true); dbr.seedMine('2026-12-25', 2, '1', false);
    const seed = { 'TEST01:s001': { '2026-12-25:1': { a: r1.v, at: Date.parse('2026-12-25T11:00:00+09:00'), n: 2 }, '2026-12-25:2': { a: '1', at: Date.parse('2026-12-25T11:05:00+09:00'), n: 1 }, '2026-12-24:1': { t: 1, s: Date.parse('2026-12-24T09:00:00+09:00') } }, '_q:TEST01:s001': [{ d: '2026-12-24', lv: 2, ev: 'try' }] };
    ({ ctx, p, errs } = await setup(b, { db: dbr, seed, now: new Date('2026-12-28T10:00:00+09:00') }));
    await p.goto(`${B}/kotsu-daily/?d=2026-12-25`, { waitUntil: 'networkidle' }); await p.waitForTimeout(900); v = await look(p);
    ok('答え合わせの日：初級（正解の 答え）→「おめでとう！」・正解した人 3人（出した人 4人）', v.party && /おめでとう/.test(v.ptext) && /正解！/.test(v.ptext) && /正解した人 3人（答えを 出した人 4人）/.test(v.ptext) && /中級の 答え合わせも 見る/.test(v.ptext), v);
    await shot(p, 'check-1-party');
    await p.click('#pnext'); await p.waitForTimeout(300); v = await look(p);
    ok('中級（まちがいの 答え）→「ざんねん…」・正しい答え・解き方・おめでとうは なし・答えは 変えられない', !v.party && v.wrong && /ざんねん/.test(await p.evaluate(() => document.querySelector('.wrong').innerText)) && /正しい答え/.test(await p.evaluate(() => document.querySelector('.wrong').innerText)) && v.sol && v.inp === undefined, v);
    ok('タブ：初級 ✓ 正解！・正解3人／中級 ざんねん・正解1人／上級 まだ・人数「正解した人 1人（出した人 2人）」', /✓/.test(v.tabs[0]) && /正解！・正解3人/.test(v.tabs[0]) && /ざんねん・正解1人/.test(v.tabs[1]) && /まだ/.test(v.tabs[2]) && /^1\s*人 正解した人/.test(v.stat) && /答えを 出した人 2人/.test(v.stat), v);
    await shot(p, 'check-2-wrong');
    await p.click('.tab[data-lv="3"]'); await p.waitForTimeout(200); v = await look(p);
    ok('上級（出さなかった）：自分で 解ける・「答えと解き方を見る」も ある', v.inp === '' && v.give && /答え合わせが すんだ/.test(v.msg), v);
    const nc = dbr.calls.length; await p.fill('#in', r3.v); await p.click('#go'); await p.waitForTimeout(400); v = await look(p);
    ok('出さなかった問題を あとで 正解 →「せいかい！」・人数には 数えない・サーバーに 送らない', v.party && /せいかい/.test(v.ptext) && /数えない/.test(v.ptext) && dbr.calls.length === nc, v);
    await p.goto(`${B}/kotsu-daily/?d=2026-12-25&lv=1`, { waitUntil: 'networkidle' }); await p.waitForTimeout(500); v = await look(p);
    const hist = await p.evaluate(() => [...document.querySelectorAll('.hrow')].map((x) => x.innerText.replace(/\s+/g, ' ')));
    ok('2回目は おめでとうを 出さない・「正解！ あなたの答え」・これまでの問題に ✓ ✕ ✓・「きょう 答え合わせ」', !v.party && v.solved && hist.some((x) => /12月25日/.test(x) && /✓ ✕ ✓/.test(x) && /きょう 答え合わせ/.test(x)), { v, hist });
    await p.goto(`${B}/kotsu-daily/?d=2026-12-24&lv=1`, { waitUntil: 'networkidle' }); await p.waitForTimeout(500); v = await look(p);
    ok('前の版の「解けた」は「正解の 答えを 出した」に 読みかえ → 正解', v.solved && (v.party ? /おめでとう/.test(v.ptext) : true), v);
    await p.goto(`${B}/kotsu-daily/?d=2026-12-26&lv=1`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300); v = await look(p);
    ok('12/26 の問題は まだ 答え合わせ前（12月29日・あと 1日）', /12月29日（火）（あと 1日）/.test(v.rv) && !v.sol, v);
    const q = await p.evaluate(() => JSON.parse(localStorage.getItem('kotsu-daily-v1'))['_q:TEST01:s001']);
    ok('前の版の 送りのこし（ev）は すてる', Array.isArray(q) && q.length === 0, q);
    ok('答え合わせ：エラーなし', errs.length === 0, errs);
    await ctx.close(); }
  // ---- 1c) つづき（1/12 に ひらく：きょうは 1/12、1/9 まで 答え合わせ ずみ、1/10 は まだ）----
  { ({ ctx, p, errs } = await setup(b, { db: mockDB('2027-01-12'), now: new Date('2027-01-12T10:00:00+09:00') }));
    await p.goto(`${B}/kotsu-daily/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(500); v = await look(p);
    const it = await p.evaluate(() => { const x = window.__daily.item('2027-01-12', 1); return x && x.title; });
    ok('1/12：きょうの 初級が ひらく（つづきの 問題）・これまでの問題は きょうまでの 20日', /1月12日（火）/.test(v.dl) && /きょうの問題/.test(v.dl) && !!it && (await p.evaluate(() => document.querySelectorAll('.hrow').length)) === 20, { dl: v.dl, it });
    await p.goto(`${B}/kotsu-daily/?d=2027-01-09&lv=3`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400); v = await look(p);
    ok('1/9 上級：答え合わせ ずみ（「答えと解き方を見る」がある）', /1月9日/.test(v.dl) && v.give, v);
    await p.goto(`${B}/kotsu-daily/?d=2027-01-10&lv=2`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400); v = await look(p);
    ok('1/10 中級：答え合わせは 1月13日（水）（あと 1日）', /答え合わせは 1月13日（水）（あと 1日）/.test(v.rv) && !v.sol && !v.give, v);
    await p.goto(`${B}/kotsu-daily/?d=2027-01-13&lv=1`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
    ok('まだ来ていない日（1/13）は ひらかない → きょう（1/12）に', /1月12日/.test(await p.evaluate(() => document.querySelector('.dl').innerText)));
    // ホー先生の 黒板の 解説（1/8 初級：答えと解き方を 見ると ボタン → 黒板が ひらく）
    await p.goto(`${B}/kotsu-daily/?d=2027-01-08&lv=1`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
    ok('解説の ボタンは 答え合わせ前の 画面には ない・答えを 見る前にも ない', !(await p.$('#vidb')));
    await p.click('#giveb'); await p.waitForTimeout(300);
    ok('「答えと解き方を見る」→「🦉 ホー先生の 黒板で 解説を 見る」', !!(await p.$('#vidb')) && /ホー先生/.test(await p.evaluate(() => document.getElementById('vidb').innerText)));
    await p.click('#vidb'); await p.waitForFunction(() => window.__vplayer, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(400);
    v = await p.evaluate(() => ({ open: !document.getElementById('dv').hidden, n: window.__vplayer && window.__vplayer.count, pos: document.getElementById('dv-pos').innerText, title: document.getElementById('dv-title').innerText, cap: (document.querySelector('#dv .ck-cap') || {}).innerText || '' }));
    ok('黒板が ひらく（題・1 / n・字幕）', v.open && v.n >= 4 && v.pos === '1 / ' + v.n && /1月8日 初級/.test(v.title) && v.cap.length > 5, v);
    if (OUT) await p.screenshot({ path: path.join(OUT, 'video-1.png') });
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
    ok('→ で つぎの コマ（2 / n）', (await p.evaluate(() => document.getElementById('dv-pos').innerText)) === '2 / ' + v.n);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    ok('Esc で とじる・ページは そのまま', await p.evaluate(() => document.getElementById('dv').hidden && !!document.getElementById('sol') && document.body.style.overflow === ''));
    await p.goto(`${B}/kotsu-daily/?d=2026-12-26&lv=1`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300); await p.click('#giveb'); await p.waitForTimeout(200);
    v = await p.evaluate(async () => { const d = window.__daily, its = window.DAILY_APP.items.filter((it) => d.sec(it).vid), bad = [];
      for (const it of its) { try { const m = await import(new URL('app/' + d.sec(it).vid, location.href).href); const sc = m.default; if (!sc || !Array.isArray(sc.steps) || sc.steps.length < 4 || sc.key !== it.d + '-' + it.lv) bad.push(it.d + it.lv); } catch (e) { bad.push(it.d + it.lv + ':' + String(e).slice(0, 80)); } }
      return { n: its.length, all: its.every((it) => it.d >= '2027-01-08'), bad }; });
    ok('解説は 1/8〜1/31 の 72問 すべて・どれも 読みこめる（key も 合う）', v.n === 72 && v.all && v.bad.length === 0, v);
    ok('解説の ない 問題（12/26）には ボタンを 出さない', !(await p.$('#vidb')) && !!(await p.$('#sol')));
    ok('数式の エラーなし・ページの エラーなし', (await p.evaluate(() => document.querySelectorAll('.katex-error,.texerr').length)) === 0 && errs.length === 0, errs);
    await ctx.close(); }
  // ---- 2) ログインなし ----
  ({ ctx, p, errs } = await setup(b, { login: false, db: mockDB() }));
  await p.goto(`${B}/kotsu-daily/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
  v = await p.evaluate(() => ({ note: document.body.innerText.includes('ログインすると'), stat: !!document.querySelector('.stat') }));
  ok('ログインなし：人数は 出ない・ログインの 案内', v.note && !v.stat, v);
  await p.fill('#in', '12'); await p.click('#go'); await p.waitForTimeout(300); v = await look(p);
  const g = await p.evaluate(() => JSON.parse(localStorage.getItem('kotsu-daily-v1')).guest['2026-12-25:1']);
  ok('ログインなしでも 答えを 出せる（端末に 記録）', /答えを 出したよ/.test(v.msg) && g && g.a === '12', { v, g });
  ok('ログインなし：エラーなし', errs.length === 0, errs);
  await ctx.close();
  // ---- 2b) サーバーに つながらない → ためて、つながったら 送る ----
  { const dbm = mockDB(); dbm.missing = true; ({ ctx, p, errs } = await setup(b, { db: dbm }));
    await p.goto(`${B}/kotsu-daily/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    await p.fill('#in', '77'); await p.click('#go'); await p.waitForTimeout(500);
    v = await p.evaluate(() => ({ msg: document.getElementById('msg').innerText, stat: !!document.querySelector('.stat'), q: JSON.parse(localStorage.getItem('kotsu-daily-v1'))['_q:TEST01:s001'] }));
    ok('つながらないとき：答えは 出せる・人数の 欄は 出さない・送りのこしを ためる', /答えを 出したよ/.test(v.msg) && !v.stat && v.q.length === 1 && v.q[0].a === '77', v);
    await p.fill('#in', '78'); await p.click('#go'); await p.waitForTimeout(400);
    v = await p.evaluate(() => JSON.parse(localStorage.getItem('kotsu-daily-v1'))['_q:TEST01:s001']);
    ok('変えたら 送りのこしは 新しい 答え 1つだけ', v.length === 1 && v[0].a === '78', v);
    dbm.missing = false; await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    v = await p.evaluate(() => ({ q: JSON.parse(localStorage.getItem('kotsu-daily-v1'))['_q:TEST01:s001'], stat: ((document.querySelector('.stat') || {}).innerText || '').replace(/\s+/g, ' ') }));
    ok('つながったら 送る（送りのこし 0・出した人 4人）', v.q.length === 0 && dbm.calls.some((c) => c.p_ans === '78') && /^4\s*人/.test(v.stat), v);
    ok('つながらないとき：ページの エラーなし', errs.filter((x) => !/404/.test(x)).length === 0, errs);
    await ctx.close(); }
  // ---- 3) ホームの カード（solo に パッチが 入っているとき）----
  const soloIdx = path.join(ROOT, 'solo/index.html'), hasCard = fs.existsSync(soloIdx) && fs.readFileSync(soloIdx, 'utf8').match(/solo-[\w-]+\.js/); const bundle = hasCard && fs.existsSync(path.join(ROOT, 'assets', hasCard[0])) ? fs.readFileSync(path.join(ROOT, 'assets', hasCard[0]), 'utf8') : '';
  if (/dyCard/.test(bundle)) {
    const card = (p) => p.evaluate(() => { const c = document.querySelector('.dy-card'); const bn = document.querySelector('.gakusui-bn'); return c ? { t: c.innerText.replace(/\s+/g, ' '), links: [...c.querySelectorAll('a')].map((a) => a.getAttribute('href')), ck: !!c.querySelector('.dy-ck'), beforeBanner: bn ? !!(c.compareDocumentPosition(bn) & Node.DOCUMENT_POSITION_FOLLOWING) : null } : null; });
    ({ ctx, p, errs } = await setup(b, { db: mockDB(), seed: { 'TEST01:s001': { '2026-12-25:1': { a: '5', at: 1, n: 1 } } } }));
    await p.goto(`${B}/solo/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); v = await card(p);
    ok('ホーム：いちばん上（学推の帯より上）に「毎日の1問」・きょうの日付・「答え合わせは 3日後」', !!v && /毎日の1問/.test(v.t) && /12月25日/.test(v.t) && /答え合わせは 3日後/.test(v.t) && v.beforeBanner === true, v);
    ok('ホーム：初級に ✎（出した）・人数（初級 3人 回答・中級 1人 回答）・3つの リンク・答え合わせの 帯は なし', !!v && /✎/.test(v.t) && /3人 回答/.test(v.t) && /1人 回答/.test(v.t) && !/解けた|正解/.test(v.t) && v.links.length === 3 && v.links[2] === '/math-dialogue/kotsu-daily/?d=2026-12-25&lv=3' && !v.ck, v);
    if (OUT) await p.screenshot({ path: path.join(OUT, 'home-card.png') });
    await p.click('.dy-card a >> nth=1'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(300);
    v = await p.evaluate(() => ({ url: location.pathname + location.search, tab: (document.querySelector('.tab.on') || {}).innerText }));
    ok('カードの 中級を 押すと 生徒の 画面の 中級へ', /kotsu-daily\/\?d=2026-12-25&lv=2/.test(v.url) && /中級/.test(v.tab), v);
    ok('ホーム：エラーなし', errs.length === 0, errs);
    await ctx.close();
    ({ ctx, p, errs } = await setup(b, { db: mockDB('2026-12-27'), now: new Date('2026-12-27T08:00:00+09:00') }));
    await p.goto(`${B}/solo/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); v = await card(p);
    ok('ホーム 12/27：「📣 きょうは 12月24日（木）の問題の 答え合わせ！」＋ きょうの 3問', !!v && v.ck && /きょうは 12月24日（木）の問題の 答え合わせ/.test(v.t) && v.links[0] === '/math-dialogue/kotsu-daily/?d=2026-12-24' && v.links.length === 4, v);
    if (OUT) await p.screenshot({ path: path.join(OUT, 'home-check.png') });
    await p.click('.dy-ck'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(300);
    ok('答え合わせの 帯を 押すと 12/24 の 答え合わせへ', /12月24日/.test(await p.evaluate(() => document.querySelector('.dl').innerText)));
    await ctx.close();
    ({ ctx, p, errs } = await setup(b, { db: mockDB('2027-01-09'), now: new Date('2027-01-09T08:00:00+09:00') }));
    await p.goto(`${B}/solo/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); v = await card(p);
    ok('ホーム 1/9（つづきの 問題）：答え合わせ（1/6）の 帯 ＋ 1/9 の 3問', !!v && v.ck && /1月6日/.test(v.t) && /1月9日/.test(v.t) && v.links.length === 4 && v.links[3] === '/math-dialogue/kotsu-daily/?d=2027-01-09&lv=3', v);
    await ctx.close();
    ({ ctx, p, errs } = await setup(b, { db: mockDB('2027-01-31'), now: new Date('2027-01-31T08:00:00+09:00') }));
    await p.goto(`${B}/solo/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); v = await card(p);
    ok('ホーム 1/31（さいごの日）：答え合わせ（1/28）＋ 1/31 の 3問', !!v && v.ck && /1月28日/.test(v.t) && v.links.length === 4 && v.links[1] === '/math-dialogue/kotsu-daily/?d=2027-01-31&lv=1', v);
    await ctx.close();
    ({ ctx, p, errs } = await setup(b, { db: mockDB('2027-02-01'), now: new Date('2027-02-01T08:00:00+09:00') }));
    await p.goto(`${B}/solo/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); v = await card(p);
    ok('ホーム 2/1（問題は もう ない）：答え合わせ（1/29）の 帯だけ', !!v && v.ck && /1月29日/.test(v.t) && v.links.length === 1, v);
    await ctx.close();
    ({ ctx, p, errs } = await setup(b, { db: mockDB('2027-02-04'), now: new Date('2027-02-04T08:00:00+09:00') }));
    await p.goto(`${B}/solo/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
    ok('ホーム 2/4（答え合わせも おわり）：カードは 出ない', (await card(p)) === null);
    ok('ホーム（日付いろいろ）：エラーなし', errs.length === 0, errs);
    await ctx.close();
  } else console.log('（ホームの カードは まだ 入っていない木なので とばす）');
  await b.close(); srv.close();
  console.log(fail ? `FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
