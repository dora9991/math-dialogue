// 先生からの ひとこと：「✓ 見ました」で 一覧から 消える・ぜんぶ見ました・もどす・再読みこみでも のこる（公開用の木で、サーバーは にせもの）
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = process.argv[2], OUT = process.argv[3];
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (!u.startsWith('/math-dialogue/')) { r.writeHead(404); return r.end(); } let p = path.join(ROOT, u.slice(15)); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html'); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const day = 864e5, now = Date.now(), iso = (t) => new Date(t).toISOString();
const NOTES = [
  { id: 'n1', at: iso(now - 1 * day), msg: 'きのうの 小テスト よく がんばったね', from: '数学 先生', stamp: '💯', read_at: null },
  { id: 'n2', at: iso(now - 2 * day), msg: '方程式の まちがい なおしを しよう', from: '数学 先生', stamp: '📝', read_at: null },
  { id: 'n3', at: iso(now - 5 * day), msg: '毎日 つづいて いるね', from: '数学 先生', stamp: '🌱', read_at: iso(now - 4 * day) },
  { id: 'n4', at: iso(now - 30 * day), msg: 'ふるい ひとこと その1', from: '数学 先生', stamp: '👍', read_at: iso(now - 29 * day) },
  { id: 'n5', at: iso(now - 40 * day), msg: 'ふるい ひとこと その2', from: '数学 先生', stamp: '⭐', read_at: iso(now - 39 * day) },
];
const st = { v: 1, profile: { name: 'テスト', grade: 'J1', goal: { tier: 'std', track: '', uni: '' } }, units: {}, daily: {}, totals: { n: 0, c: 0, xp: 0, hi3: 0, hi4: 0 }, reached: {}, badges: {}, diag: null, log: [], misc: {}, mtally: {}, analysis: null, talks: {}, plist: {}, utest: {}, kotsu: {}, refl: {}, today: null, goalLog: {}, weakNote: null, jugyo: [], zenkai: null, visits: {}, yoji: {} };
const acct = { server: 'http://127.0.0.1:54473', token: 'tok', org: { code: 'TEST01', name: 'テスト中学', kind: 'school', fb_named: false }, user: { role: 'student', login: 's001', nick: 'テスト' }, rev: 1, sent: null, sentAt: 0, err: null, at: now };
let fail = 0; const ok = (n, c, i) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + n + (i !== undefined ? '  ' + JSON.stringify(i) : '')); if (!c) fail++; };
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const B = `http://127.0.0.1:${srv.address().port}/math-dialogue`; const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 420, height: 900 }, timezoneId: 'Asia/Tokyo' });
  await ctx.addInitScript(([st, acct]) => { if (!localStorage.getItem('kt-seeded')) { localStorage.setItem('kt-seeded', '1'); localStorage.setItem('mathlab-solo-v1', JSON.stringify(st)); localStorage.setItem('kotsu-account-v1', JSON.stringify(acct)); } }, [st, acct]);
  const reads = []; const notes = JSON.parse(JSON.stringify(NOTES));
  await ctx.route('http://127.0.0.1:54473/**', async (r) => {
    const name = r.request().url().split('/rpc/')[1] || ''; let body = {}; try { body = JSON.parse(r.request().postData() || '{}'); } catch {}
    let res = { ok: true };
    if (name === 'me') res = { org: acct.org, user: acct.user, state: { rev: 1 } };
    else if (name === 's_notes') res = { notes, unread: notes.filter(n => !n.read_at).length };
    else if (name === 's_note_read') { reads.push(...(body.p_ids || [])); for (const n of notes) if ((body.p_ids || []).includes(n.id) && !n.read_at) n.read_at = new Date().toISOString(); res = { ok: true }; }
    else if (name === 'state_push') res = { rev: 2 };
    else if (name === 'state_pull') res = { empty: true };
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(res) });
  });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await p.goto(`${B}/solo/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  const card = () => p.evaluate(() => { const c = [...document.querySelectorAll('.tn-card')].find(x => /先生から/.test(x.innerText) && !x.id); return c ? { txt: c.innerText.replace(/\s+/g, ' '), seen: c.querySelectorAll('.tn-seen').length, notes: c.querySelectorAll('.tn-note').length } : null; });
  const c0 = await card(); ok('ホーム：「先生から」カードに あたらしい ひとこと 2こ', !!c0 && /あたらしい ひとこと 2こ/.test(c0.txt), c0);
  await p.click('.tn-open'); await p.waitForTimeout(500);
  const c1 = await card(); ok('ひらく → 2つの ひとことに「✓ 見ました」', c1 && c1.notes === 2 && c1.seen === 2, c1);
  if (OUT) await p.screenshot({ path: OUT + '/notes-home.png' });
  await p.click('.tn-card .tn-seen >> nth=0'); await p.waitForTimeout(300);
  const c2 = await card(); ok('「✓ 見ました」で 1つ 消える', c2 && c2.notes === 1, c2);
  await p.click('.tn-card .tn-seen >> nth=0'); await p.waitForTimeout(300);
  const c3 = await card(); ok('2つとも 見ました → ホームの カードが 消える', c3 === null, c3);
  ok('ひらいた ひとことは 既読に（s_note_read）', reads.includes('n1') && reads.includes('n2'), reads);
  // 記録の 画面の 一覧
  await p.evaluate(() => { const b = [...document.querySelectorAll('button,a')].find(x => /記録/.test(x.innerText) && x.closest('nav,.tabbar,.bottom-nav,footer,.tabs')); (b || [...document.querySelectorAll('button')].find(x => x.innerText.trim() === '記録'))?.click(); });
  await p.waitForTimeout(800);
  const l0 = await p.evaluate(() => { const c = document.getElementById('teacher-notes'); return c ? { txt: c.innerText.replace(/\s+/g, ' '), notes: c.querySelectorAll('.tn-note').length } : null; });
  ok('記録：「先生からの ひとこと」に 見ました にしたもの（2こ）は 出ない・もどす の リンク', !!l0 && l0.notes === 1 && /ふるいひとこと 2こ/.test(l0.txt) && /見ました にした ひとこと 2こを もどす/.test(l0.txt), l0);
  if (OUT) await p.screenshot({ path: OUT + '/notes-records.png', fullPage: false });
  await p.click('#teacher-notes .tn-old-btn'); await p.waitForTimeout(300);
  await p.click('#teacher-notes .tn-seen >> nth=0'); await p.waitForTimeout(300);
  const l1 = await p.evaluate(() => document.getElementById('teacher-notes').innerText.replace(/\s+/g, ' '));
  ok('一覧で もう1つ 見ました → 3こを もどす', /見ました にした ひとこと 3こを もどす/.test(l1) && !/毎日 つづいて いるね/.test(l1), l1.slice(0, 160));
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  const hid = await p.evaluate(() => JSON.parse(localStorage.getItem('kotsu-notes-hidden-v1')));
  ok('再読みこみしても のこる（組織:ID ごと）', hid && Array.isArray(hid['TEST01:s001']) && hid['TEST01:s001'].length === 3, hid);
  await p.evaluate(() => { (([...document.querySelectorAll('button')].find(x => x.innerText.trim() === '記録'))||{click(){}}).click(); }); await p.waitForTimeout(800);
  if (await p.$('#teacher-notes .tn-unhide')) { await p.click('#teacher-notes .tn-unhide'); await p.waitForTimeout(300); }
  const l2 = await p.evaluate(() => { const c = document.getElementById('teacher-notes'); return c ? { notes: c.querySelectorAll('.tn-note').length, txt: c.innerText.replace(/\s+/g, ' ') } : null; });
  ok('「もどす」で 見ました にしたものが もどる', !!l2 && /ふるいひとこと 2こ/.test(l2.txt) && !/もどす/.test(l2.txt) && l2.notes >= 3, l2 && { n: l2.notes, t: l2.txt.slice(0, 120) });
  await p.click('#teacher-notes .tn-allseen'); await p.waitForTimeout(300);
  const l3 = await p.evaluate(() => document.getElementById('teacher-notes').innerText.replace(/\s+/g, ' '));
  ok('「✓ ぜんぶ 見ました」で 一覧の 3こが 消える', /ひとこと 0こ/.test(l3) && /3こを もどす/.test(l3), l3.slice(0, 120));
  ok('エラーなし', errs.length === 0, errs.slice(0, 3));
  await b.close(); srv.close(); console.log(fail ? 'FAILS ' + fail : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
