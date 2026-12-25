// 使い方: node kotsu-daily/tools/test_teacher.cjs <公開用の木（gh-pages または リポジトリ）> [写真の出力先]
//  毎日の1問・先生の 一覧（gh-pages は solo/teacher/daily/、リポジトリは kotsu-daily/teacher/）と、先生の画面の 入り口（gh-pages のとき）を、にせものの サーバーで ためす。
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(process.argv[2] || path.resolve(__dirname, '../..')), OUT = process.argv[3];
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (!u.startsWith('/math-dialogue/')) { r.writeHead(404); return r.end(); } let p = path.join(ROOT, u.slice(15)); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html'); if (!p.startsWith(ROOT) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const PAGE = fs.existsSync(path.join(ROOT, 'solo/teacher/daily/index.html')) ? 'solo/teacher/daily/' : 'kotsu-daily/teacher/';
const HAS_TEACHER = fs.existsSync(path.join(ROOT, 'solo/teacher/index.html'));
const staff = { token: 'tok-teacher-1', user: { role: 'teacher', nick: '先生', login: 't1', id: 'u-t1' }, org: { code: 'TEST01', name: 'テスト中学' }, server: 'http://127.0.0.1:54473', keep: true };
const C1 = '00000000-0000-0000-0000-0000000000c1', C2 = '00000000-0000-0000-0000-0000000000c2';
let fail = 0; const ok = (n, c, i) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + n + (c || i === undefined ? '' : '  ' + JSON.stringify(i).slice(0, 400))); if (!c) fail++; };
function mock({ roster = null, nameEnc = null, missing = false } = {}) {
  const students = [{ id: 'u1', no: 1, nick: 'たろう', login: 's001', name_enc: nameEnc }, { id: 'u2', no: 2, nick: 'はなこ', login: 's002', name_enc: null }, { id: 'u3', no: 3, nick: 'じろう', login: 's003', name_enc: null }];
  const logs = [
    { u: 'u1', d: '2026-12-25', lv: 1, answer: '53π', correct: true, at: '2026-12-25T04:42:00Z', tries: 2 },
    { u: 'u2', d: '2026-12-25', lv: 1, answer: '50π', correct: false, at: '2026-12-25T05:00:00Z', tries: 1 },
    { u: 'u1', d: '2026-12-25', lv: 2, answer: '120', correct: true, at: '2026-12-25T06:00:00Z', tries: 1 },
    { u: 'u2', d: '2026-12-24', lv: 1, answer: null, correct: true, at: '2026-12-24T01:00:00Z', tries: 1 },
    { u: 'u1', d: '2026-12-24', lv: 3, answer: '12', correct: false, at: '2026-12-24T02:00:00Z', tries: 1 },
  ];
  return { calls: [], missing,
    home: { ok: true, me: staff.user, org: { code: 'TEST01', name: 'テスト中学', roster }, classes: [{ id: C2, name: '1年2組', n: 0, mine: false, active7: 0, teachers: [] }, { id: C1, name: '1年1組', n: 3, mine: true, active7: 0, teachers: [] }] },
    daily(b) { this.calls.push(b); return { ok: true, class: { id: b.p_class, name: b.p_class === C1 ? '1年1組' : '1年2組' }, today: '2026-12-25', students: b.p_class === C1 ? students : [], logs: b.p_class === C1 ? logs.filter((x) => x.d >= b.p_from && x.d <= b.p_to) : [] }; },
    cls(b) { return { ok: true, class: { id: b.p_class, name: '1年1組', year: 2026 }, students: students.map((s) => ({ ...s, role: 'student', grade: 'J1', active: true, summary: {}, rev: 1 })) }; },
  };
}
async function setup(b, { m, now = new Date('2026-12-25T10:00:00+09:00'), login = staff, student = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: 1100, height: 900 }, timezoneId: 'Asia/Tokyo', locale: 'ja-JP' });
  await ctx.addInitScript(([s, student]) => { if (!sessionStorage.getItem('kt-seeded')) { sessionStorage.setItem('kt-seeded', '1'); if (s) localStorage.setItem('kotsu-staff-v1', JSON.stringify(s)); if (student) localStorage.setItem('kotsu-account-v1', JSON.stringify({ server: 'http://127.0.0.1:54473', token: 'st', user: { role: 'student', login: 's001' }, org: { code: 'TEST01' } })); } }, [login, student]);
  await ctx.route('http://127.0.0.1:54473/**', async (r) => {
    const name = r.request().url().split('/rpc/')[1] || ''; let body = {}; try { body = JSON.parse(r.request().postData() || '{}'); } catch {}
    if (body.p_token !== staff.token) return r.fulfill({ status: 200, contentType: 'application/json', body: '{"error":"auth"}' });
    let res = { ok: true };
    if (name === 't_home') res = m.home;
    else if (name === 't_daily') { if (m.missing) return r.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ code: 'PGRST202', message: 'Could not find the function kotsu.t_daily' }) }); res = m.daily(body); }
    else if (name === 't_class') res = m.cls(body);
    else if (name === 't_notes') res = { ok: true, notes: [] };
    else if (name === 'me') res = { ok: true, user: staff.user, org: m.home.org };
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(res) });
  });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const p = await ctx.newPage(); await p.clock.setFixedTime(now);
  const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200))); p.on('console', (x) => { if (x.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(x.text())) errs.push(x.text().slice(0, 200)); });
  return { ctx, p, errs };
}
// 名簿の かぎ（先生の画面と 同じ 作りかた）を ページの 中で 作って IndexedDB に しまい、暗号の 本名を 作る
const makeRoster = (p) => p.evaluate(async () => {
  const enc = new TextEncoder(), b64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const aad = (s) => enc.encode(`kotsu-roster|TEST01|${s}`), salt = crypto.getRandomValues(new Uint8Array(16)), iter = 1000;
  const base = await crypto.subtle.importKey('raw', enc.encode('ひみつの あいことば'), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const box = async (ad, text) => { const iv = crypto.getRandomValues(new Uint8Array(12)); const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad(ad) }, key, enc.encode(text)); return `v1.${b64(iv)}.${b64(c)}`; };
  const check = await box('check', 'kotsu-roster:v1'), nameEnc = await box('s001', '山田 太郎');
  await new Promise((res, rej) => { const rq = indexedDB.open('kotsu-roster-keys', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('keys'); rq.onerror = () => rej(rq.error); rq.onsuccess = () => { const db = rq.result, tx = db.transaction('keys', 'readwrite'); tx.objectStore('keys').put({ key, check }, 'TEST01'); tx.oncomplete = () => { db.close(); res(); }; tx.onerror = () => rej(tx.error); }; });
  return { roster: { salt: b64(salt), check, iter }, nameEnc };
});
const look = (p) => p.evaluate(() => ({ t: document.getElementById('app').innerText.replace(/\s+/g, ' '), rows: [...document.querySelectorAll('tbody tr')].map((r) => [...r.children].map((c) => c.innerText.replace(/\s+/g, ' ').trim())), sum: [...document.querySelectorAll('.sum .s')].map((x) => x.innerText.replace(/\s+/g, ' ')), foot: [...document.querySelectorAll('tfoot td')].map((x) => x.innerText.trim()), cls: (document.getElementById('cls') || {}).value, url: location.search }));
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const B = `http://127.0.0.1:${srv.address().port}/math-dialogue`; const b = await chromium.launch();
  if (OUT) fs.mkdirSync(OUT, { recursive: true });
  const shot = async (p, n) => { if (OUT) await p.screenshot({ path: path.join(OUT, n + '.png'), fullPage: true }); };
  // ---- 1) 12/25（12/24・12/25 は 答え合わせ前）・名簿の かぎ あり ----
  let m = mock(); let { ctx, p, errs } = await setup(b, { m });
  await p.goto(`${B}/${PAGE}?nothing=1`, { waitUntil: 'domcontentloaded' });
  const R = await makeRoster(p); m.home.org.roster = R.roster; m = Object.assign(m, { home: m.home }); const m1 = mock({ roster: R.roster, nameEnc: R.nameEnc }); Object.assign(m, { daily: m1.daily.bind(m1) });
  await p.goto(`${B}/${PAGE}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  let v = await look(p);
  ok('担当の クラス（1年1組）が えらばれる・日ごと・きょう 12/25', v.cls === C1 && /12月25日（金）/.test(v.t) && /class=/.test(v.url) && /d=2026-12-25/.test(v.url), v);
  ok('本名（名簿の かぎで もどす）・番号順・ニックネーム', v.rows[0][0] === '1' && v.rows[0][1] === '山田 太郎' && v.rows[1][1] === 'はなこ' && v.rows[2][1] === 'じろう' && !/🔒/.test(v.t), v.rows);
  ok('答え合わせ前：答え・時刻・回数は 見える／正誤は かくす（✎）', /✎ ?53π/.test(v.rows[0][2]) && /2回 出した/.test(v.rows[0][2]) && /✎ ?50π/.test(v.rows[1][2]) && !/[✓✕]/.test(v.rows.flat().join()) && v.rows[2][2] === '—', v.rows);
  ok('上の まとめ：題・正しい答え・出した 2人（正解の 人数は かくす）', /初級 トナカイのロープ/.test(v.sum[0]) && /答え 53π m²/.test(v.sum[0]) && /出した 2人（3人中）/.test(v.sum[0]) && !/正解/.test(v.sum[0]) && /答え合わせは 12月28日（月）/.test(v.t), v);
  await shot(p, 't1-day-hidden');
  await p.check('#peek'); await p.waitForTimeout(200); v = await look(p);
  ok('「正誤も 見る」→ ✓ ✕ と 正解の 人数・「生徒には まだ ないしょ」', /✓ ?53π/.test(v.rows[0][2]) && /✕ ?50π/.test(v.rows[1][2]) && /正解 1人/.test(v.sum[0]) && /ないしょ/.test(v.t), v);
  await p.click('#prev'); await p.waitForTimeout(200); v = await look(p);
  ok('‹ で 12/24：前の しくみの 正解は「（前のしくみで 正解）」', /12月24日/.test(v.t) && /前のしくみで 正解/.test(v.rows[1][2]) && /✕ ?12/.test(v.rows[0][4]), v.rows);
  await p.click('#vall'); await p.waitForTimeout(200); v = await look(p);
  ok('まとめ：日ごとの 列（12/24・12/25）・正解／出した・合計・出した人', /12\/24/.test(v.t) && /12\/25/.test(v.t) && /view=all/.test(v.url) && v.rows[0].length === 6 && v.rows[0][3] === '2/2' && v.rows[0][2] === '0/1' && v.foot.includes('2人'), v);
  await shot(p, 't2-all');
  await p.uncheck('#peek'); await p.waitForTimeout(200); v = await look(p);
  ok('まとめ：正誤を かくすと ✎（出した数）・正解の 合計は 0（答え合わせ ずみの 日が ない）', v.rows[0][3] === '✎2' && v.rows[0][4] === '0' && v.rows[0][5] === '3' && v.rows[2][2] === '·', v.rows);
  await p.click('[data-go="2026-12-25"]'); await p.waitForTimeout(200); v = await look(p);
  ok('まとめの 日付を 押すと その日の 一覧へ', /12月25日/.test(v.t) && /d=2026-12-25/.test(v.url), v.url);
  await p.selectOption('#cls', C2); await p.waitForTimeout(400); v = await look(p);
  ok('クラスを かえると 読みこみ直す（生徒 0人の 案内）', /生徒が いません/.test(v.t) && v.cls === C2 && new RegExp('class=' + C2).test(v.url), v.t.slice(0, 200));
  ok('1)：エラーなし', errs.length === 0, errs);
  await ctx.close();
  // ---- 2) 12/28（12/24・12/25 は 答え合わせ ずみ）・名簿の かぎ なし ----
  m = mock({ roster: { salt: 'x', check: 'v1.aa.bb', iter: 1000 }, nameEnc: 'v1.aaaa.bbbb' }); ({ ctx, p, errs } = await setup(b, { m, now: new Date('2026-12-28T10:00:00+09:00') }));
  await p.goto(`${B}/${PAGE}?class=${C1}&d=2026-12-25`, { waitUntil: 'networkidle' }); await p.waitForTimeout(500); v = await look(p);
  ok('答え合わせ ずみ：✓ ✕ が 最初から・正解の 人数・「答え合わせ ずみ」', /✓ ?53π/.test(v.rows[0][2]) && /✕ ?50π/.test(v.rows[1][2]) && /正解 1人/.test(v.sum[0]) && /答え合わせ ずみ/.test(v.t) && !/正誤も 見る/.test(v.t), v);
  ok('名簿の かぎが ない → ニックネーム と 🔒 の 案内', v.rows[0][1] === 'たろう' && /🔒 本名を 出すには/.test(v.t), v.rows[0]);
  await p.click('#vall'); await p.waitForTimeout(200); v = await look(p);
  ok('まとめ（12/28）：答え合わせ ずみの 日の 正解の 合計（たろう 2・はなこ 1）', v.rows[0][7] === '2' && v.rows[0][8] === '3' && v.rows[1][7] === '1' && v.rows[1][8] === '2', v.rows);
  await shot(p, 't3-all-open');
  ok('2)：エラーなし', errs.length === 0, errs);
  await ctx.close();
  // ---- 3) ログインなし・生徒・サーバーに 機能なし ----
  ({ ctx, p, errs } = await setup(b, { m: mock(), login: null }));
  await p.goto(`${B}/${PAGE}`, { waitUntil: 'networkidle' }); v = await look(p);
  ok('ログインなし → 「先生の アカウントで ログイン」と 先生の画面への リンク', /先生の アカウントで ログイン/.test(v.t) && (await p.$('a[href="../"]')) !== null, v.t);
  await ctx.close();
  ({ ctx, p, errs } = await setup(b, { m: mock(), login: null, student: true }));
  await p.goto(`${B}/${PAGE}`, { waitUntil: 'networkidle' }); v = await look(p);
  ok('生徒の ログインだけ → 入れない', /先生の アカウントで ログイン/.test(v.t), v.t);
  await ctx.close();
  ({ ctx, p, errs } = await setup(b, { m: mock({ missing: true }) }));
  await p.goto(`${B}/${PAGE}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300); v = await look(p);
  ok('サーバーに t_daily が ない → 「まだ 入っていません」', /まだ 入っていません/.test(v.t), v.t);
  await ctx.close();
  ({ ctx, p, errs } = await setup(b, { m: mock(), login: { ...staff, token: 'old' } }));
  await p.goto(`${B}/${PAGE}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300); v = await look(p);
  ok('ログインの 期限切れ → 先生の画面で ログインし直す 案内', /ログインの期限が切れた/.test(v.t) && /先生の画面/.test(v.t), v.t);
  await ctx.close();
  // ---- 4) 先生の画面の 入り口（gh-pages の 木）----
  const tIdx = HAS_TEACHER ? fs.readFileSync(path.join(ROOT, 'solo/teacher/index.html'), 'utf8').match(/teacher-[\w-]+\.js/) : null;
  const tb = tIdx && fs.existsSync(path.join(ROOT, 'assets', tIdx[0])) ? fs.readFileSync(path.join(ROOT, 'assets', tIdx[0]), 'utf8') : '';
  if (/daily\//.test(tb)) {
    m = mock(); ({ ctx, p, errs } = await setup(b, { m }));
    await p.goto(`${B}/solo/teacher/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
    v = await p.evaluate(() => { const a = [...document.querySelectorAll('a')].find((x) => /毎日の1問/.test(x.textContent)); return a ? { text: a.textContent, href: a.getAttribute('href') } : null; });
    ok('先生の画面（担当の クラス）に「🧩 毎日の1問（だれが解いたか）」', !!v && /\/solo\/teacher\/daily\/$/.test(v.href), v);
    if (OUT) await p.screenshot({ path: path.join(OUT, 't4-teacher-home.png') });
    await p.click('a:has-text("毎日の1問")'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(500); v = await look(p);
    ok('押すと 先生の 一覧（同じ タブ・ログインを 引きつぐ）', /\/solo\/teacher\/daily\//.test(p.url()) && v.cls === C1 && v.rows.length === 3, { url: p.url(), cls: v.cls });
    await p.goto(`${B}/solo/teacher/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    const card = await p.$('text=1年1組'); if (card) { await card.click(); await p.waitForTimeout(1200); }
    const tab = await p.$('button:has-text("毎日の1問")');
    ok('クラスの 画面の 見出しに「🧩 毎日の1問」', !!tab);
    if (tab) { await tab.click(); await p.waitForLoadState('networkidle'); await p.waitForTimeout(600); v = await look(p);
      ok('押すと そのクラスの 一覧（?class=）', /\/solo\/teacher\/daily\/\?class=/.test(p.url()) && v.cls === C1, p.url()); }
    ok('先生の画面：エラーなし', errs.length === 0, errs);
    await ctx.close();
  } else console.log('（先生の画面の 入り口は まだ 入っていない木なので とばす）');
  await b.close(); srv.close();
  console.log(fail ? `FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
