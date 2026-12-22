#!/usr/bin/env node
/* クラブ v3 の画面の通しの検査（活動日誌・コーチの返事・おうちの人のページ）。
   手元の Postgres と検査用サーバーを使い、アプリの通信を Playwright で そちらへ回す（本番の Supabase には さわらない）。
   使い方：NODE_PATH=$(npm root -g) node tools/club-test3.cjs [--db=…] [--no-shots]
   流れ：子どもが日誌を書く（ひとに言われて いやだったこと・コーチと話したい）→ コーチのホームに出る → 読む・返事 → 子どもに お知らせ →
        コーチが おうちの人のリンクを作る → 子どもが「おうちの人にも見せる」→ おうちの人が（ログインなし・プロフィールなしで）開く → 作りなおす・止める →
        サーバーが v2 のままのとき、日誌の入り口が 出ないこと → 画面の幅 320px
   画像：tools/_out/club3-*.png */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { start } = require('./club-dev-server.cjs');

const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'tools', '_out');
fs.mkdirSync(outDir, { recursive: true });
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const DB = arg('db', process.env.BG_DB || 'postgres://postgres@127.0.0.1:54434/bgtest');
if (/supabase\.co/.test(DB)) { console.error('本番には実行できません'); process.exit(2); }
const shots = !process.argv.includes('--no-shots');
const url = 'file://' + path.join(root, 'index.html');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) { pass++; console.log('  ✓ ' + m); } else { fail++; console.log('  ✗ ' + m + (x !== undefined ? '  ' + JSON.stringify(x).slice(0, 300) : '')); } };

(async () => {
  const srv = await start({ port: 54440, db: DB, schema: true });
  await srv.pool.query(`delete from bg_rate where key like 'family:%' or key like 'create:%'`);
  const rpc = async (fn, args) => (await fetch(`${srv.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-test-ip': '10.4.0.1' }, body: JSON.stringify(args) })).json();
  const browser = await chromium.launch();
  const errors = [];
  /* old：サーバーが v2 のまま（日誌の関数と、ホームの日誌の項目が ない）ふり */
  async function user(name, opt = {}) {
    const ctx = await browser.newContext({ viewport: { width: opt.w || 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: 'reduce', colorScheme: opt.dark ? 'dark' : 'light' });
    await ctx.route(/https:\/\/[a-z0-9]+\.supabase\.co\/rest\/v1\/rpc\/.*/, async (route) => {
      const fn = route.request().url().split('/rpc/')[1];
      if (opt.old && /journal|family/.test(fn)) return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
      const r = await fetch(`${srv.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-test-ip': opt.ip || '10.4.0.2' }, body: route.request().postData() || '{}' });
      let body = await r.text();
      if (opt.old && fn === 'bg_home') { const j = JSON.parse(body); delete j.journal; if (j.notices) delete j.notices.journal; if (j.counts) { delete j.counts.journals; delete j.counts.asks; } body = JSON.stringify(j); }
      route.fulfill({ status: r.status, contentType: 'application/json', body, headers: { 'access-control-allow-origin': '*' } });
    });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${name}：${e.message}`));
    if (opt.hash) await page.goto(url + '#' + opt.hash);
    else {
      await page.goto(url);
      await page.evaluate((me) => { localStorage.clear(); localStorage.setItem('bc.me', JSON.stringify(me)); }, { name, grade: opt.coach ? 'a' : 'e56', level: opt.coach ? null : 1, goals: ['dribble'], place: 'home', people: 1 });
      await page.reload();
    }
    return page;
  }
  const shot = async (page, name) => { if (shots) await page.screenshot({ path: path.join(outDir, `club3-${name}.png`), fullPage: true }); };
  const go = async (page, hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(80); };
  const text = (page, sel) => page.$eval(sel, (e) => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
  const wait = (page, sel, re) => page.waitForFunction(([s, r]) => { const e = document.querySelector(s); return e && new RegExp(r).test(e.innerText); }, [sel, re.source], { timeout: 6000 });
  const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const loginKid = async (page, code, k) => { await go(page, 'club'); await page.fill('[data-clform="kid"] [name="code"]', code); await page.fill('[data-clform="kid"] [name="no"]', String(k.no)); await page.fill('[data-clform="kid"] [name="pin"]', k.pin); await page.click('[data-clform="kid"] button[type="submit"]'); await page.waitForSelector('.cl-tabs'); };
  try {
    const cl = await rpc('bg_club_create', { p_name: 'さくらミニバス', p_pass: 'sakura-coach-2026', p_coach: 'たなか', p_levels: [{ name: '10級', color: '#e9e5dc', tasks: [{ title: 'ボディサークル', drill_id: '', target: 10, unit: '周', cond: '', how: '', photo: 'opt' }] }] });
    const add = async (n) => { const a = await rpc('bg_member_add', { p_token: cl.token, p_nickname: n, p_grade: 'e56' }); return { id: a.member.id, no: a.member.no, pin: a.pin, name: n }; };
    const K = await add('けんた'), Y = await add('ゆい');
    const TODAY = (await rpc('bg_home', { p_token: cl.token })).today;
    await rpc('bg_quest_save', { p_token: cl.token, p_id: null, p_title: 'ハンドリング', p_drill_id: '', p_target: 100, p_unit: '回', p_times: 5, p_start: TODAY, p_end: TODAY, p_photo: 'none', p_how: '', p_members: null });
    const evDay = new Date(Date.parse(TODAY) + 5 * 86400e3).toISOString().slice(0, 10);
    await rpc('bg_event_save', { p_token: cl.token, p_id: null, p_title: '練習試合', p_kind: 'game', p_day: evDay, p_time: '9:00', p_place: '市民体育館', p_note: 'バッシュと 水とう', p_deadline: null, p_capacity: 0, p_members: null });

    console.log('■ 子ども：日誌を書く');
    const kid = await user('けんた');
    await loginKid(kid, cl.club.code, K);
    ok((await kid.$$('.cl-tabs a')).length === 5 && (await wide(kid)) <= 0, 'タブに「日誌」（5つ・はみ出さない）');
    await kid.click('.cl-tabs a[href="#club/journal"]');
    await kid.waitForSelector('.cl-jform');
    ok(!(await kid.$('.cl-jform [name="family"]')) && /読めるのは、きみと クラブの コーチだけ/.test(await text(kid, '.cl-jform')), 'だれが読むかが 書いてある（おうちの人のページが ないときは、その項目を 出さない）');
    await kid.click('.cl-jform button[type="submit"]'); await kid.waitForTimeout(200);
    ok(await kid.$('.cl-jform'), 'なにも書かないと 送れない（書く画面のまま）');
    await kid.check('.cl-jform [name="kind"][value="game"]', { force: true });
    await kid.check('.cl-jform [name="feel"][value="2"]', { force: true });
    await kid.fill('.cl-jform [name="good"]', '左手で レイアップが 入った！');
    await kid.fill('.cl-jform [name="hard"]', '<b>「へたくそ」と 言われて</b> いやだった');
    await kid.check('.cl-jform [name="ask"]');
    await shot(kid, 'kid-form');
    await kid.click('.cl-jform button[type="submit"]');
    await kid.waitForSelector('.cl-j');
    ok(!(await kid.$('.cl-jform')) && /「へたくそ」と 言われて/.test(await text(kid, '.cl-j')) && !(await kid.$('.cl-j .cl-pre b')), '送れた（相談の文が 止められない・タグは 文字のまま）', await text(kid, '.cl-j'));
    ok(/まだ 読んでいません/.test(await text(kid, '.cl-j')) && /話したい/.test(await text(kid, '.cl-j')), 'まだ 読まれていない・話したい');
    await kid.click('.cl-j [data-cl="jday"]');
    await kid.waitForSelector('.cl-jform');
    ok((await kid.inputValue('.cl-jform [name="good"]')) === '左手で レイアップが 入った！' && (await kid.isChecked('.cl-jform [name="ask"]')) && (await kid.isChecked('.cl-jform [name="feel"][value="2"]')), '「直す」で、書いたものが もどる');
    await kid.fill('.cl-jform [name="next"]', 'もらう前に まわりを見る');
    await kid.click('.cl-jform button[type="submit"]');
    await wait(kid, '.cl-j', /もらう前に まわりを見る/);
    ok((await kid.$$('.cl-j')).length === 1, '直しても 1日に1つ');
    await kid.click('.btns [data-cl="jday"]');
    await kid.waitForSelector('.cl-jform');
    ok((await kid.inputValue('.cl-jform [name="good"]')) === '', 'きのうの分：空から');
    await kid.fill('.cl-jform [name="good"]', 'とちゅうの 文');
    const d2 = new Date(Date.parse(TODAY) - 2 * 86400e3).toISOString().slice(0, 10);
    await kid.selectOption('.cl-jform [name="day"]', d2);
    ok((await kid.inputValue('.cl-jform [name="good"]')) === 'とちゅうの 文', '日を変えても、書きかけは のこる');
    await kid.click('.cl-jform button[type="submit"]');
    await kid.waitForFunction(() => document.querySelectorAll('.cl-j').length === 2);
    await go(kid, 'club/quests'); await go(kid, 'club/journal'); await kid.waitForSelector('.cl-j');
    ok((await kid.$$('.cl-j')).length === 2, '開き直しても のこっている');

    console.log('■ コーチ：読む・返事');
    const coach = await user('コーチ', { coach: true, ip: '10.4.0.3' });
    await go(coach, 'club/coach');
    await coach.fill('[data-clform="coach"] [name="code"]', cl.club.code); await coach.fill('[data-clform="coach"] [name="name"]', 'たなか'); await coach.fill('[data-clform="coach"] [name="pass"]', 'sakura-coach-2026');
    await coach.click('[data-clform="coach"] button[type="submit"]');
    await coach.waitForSelector('.cl-tiles');
    ok(/日誌 2/.test(await text(coach, 'a[href="#club/journals"]')) && /話したい 1/.test(await text(coach, 'a[href="#club/journals"]')), 'ホーム：日誌 2・話したい 1', await text(coach, 'a[href="#club/journals"]'));
    await coach.click('a[href="#club/journals"]');
    await coach.waitForSelector('.cl-j');
    ok((await coach.$$('.cl-j')).length === 2 && /話したい子/.test(await text(coach, '.sec-h')) && /けんた/.test(await text(coach, '.cl-j.ask')), '「話したい子」が いちばん上');
    ok(!(await coach.$('.cl-jr [data-k="angry"]')), '日誌に 怒りの スタンプは ない');
    await coach.fill('.cl-j.ask [data-jc]', 'おしえてくれて ありがとう。あした 話そう');
    await coach.click('.cl-j.ask [data-cl="jstamp"][data-k="cheer"]');
    await coach.waitForSelector('.cl-j [data-k="cheer"][aria-pressed="true"]');
    ok(/あした 話そう/.test(await coach.$eval('[data-jc]', (e) => e.value)), 'スタンプを押すと、ひとことも いっしょに 送る');
    await shot(coach, 'coach-journals');
    await coach.selectOption('[data-jwho]', Y.id);
    await wait(coach, '.cl-jlist', /まだ ありません/);
    ok(true, 'ゆいさんだけに しぼる（まだ ない）');
    await go(coach, 'club'); await coach.waitForSelector('.cl-tiles');
    ok(!/話したい/.test(await text(coach, 'a[href="#club/journals"]')), '返事をしたら「話したい」が 消える');

    console.log('■ 子ども：お知らせと 返事');
    await kid.reload(); await go(kid, 'club'); await kid.waitForSelector('.cl-notice');
    ok(/日誌の 返事が 1つ/.test(await text(kid, '.cl-notice')) && /1/.test(await text(kid, '.cl-tabs a[href="#club/journal"] .cl-tdot')), 'お知らせと タブの数');
    await kid.click('.cl-tabs a[href="#club/journal"]'); await kid.waitForSelector('.cl-j');
    ok(/あした 話そう/.test(await text(kid, '.cl-jlist')) && /👀 コーチが 読みました/.test(await text(kid, '.cl-jlist')), '返事と「読みました」');
    await shot(kid, 'kid-list');

    console.log('■ おうちの人のページ');
    await go(coach, 'club/members'); await coach.waitForSelector(`a[href="#club/member/${K.id}"]`);
    await go(coach, 'club/member/' + K.id); await coach.waitForSelector('[data-cl="famnew"]'); await coach.waitForTimeout(200);
    await coach.click('[data-cl="famnew"]'); await coach.waitForSelector('.cl-linkbox');
    const link = await text(coach, '.cl-linkbox code');
    ok(/#club\/family\/[A-Za-z0-9_-]{24}$/.test(link) && /だれでも 見られます/.test(await text(coach, '#cl-fam')), 'リンクができる（注意つき）', link);
    await shot(coach, 'coach-family');
    const code = link.split('/family/')[1];
    const fam = await user('おうちの人', { hash: 'club/family/' + code, ip: '10.4.0.5' });
    await wait(fam, 'main, body', /けんたさんの がんばり/);
    let f = await text(fam, 'body');
    ok(/練習試合/.test(f) && /ハンドリング/.test(f) && !/レイアップ|へたくそ|ゆい/.test(f), 'プロフィールも ログインも なしで 開く。日誌は、本人が えらぶまで 出ない');
    await go(kid, 'club'); await go(kid, 'club/journal'); await kid.waitForSelector('.cl-j');
    await kid.click(`.cl-j [data-cl="jday"][data-d="${TODAY}"]`); await kid.waitForSelector('.cl-jform [name="family"]');
    ok(!(await kid.isChecked('.cl-jform [name="family"]')), '子どもの画面：「おうちの人にも 見せる」が出る（はじめは オフ）');
    await kid.check('.cl-jform [name="family"]'); await kid.click('.cl-jform button[type="submit"]'); await wait(kid, '.cl-jlist', /おうちの人にも 見せています/);
    await fam.reload(); await wait(fam, 'body', /レイアップ/);
    f = await text(fam, 'body');
    ok(/あした 話そう/.test(f) && !/とちゅうの 文|話したい/.test(f), '見せるとえらんだ日だけ・返事つき・「話したい」の印は 出ない');
    ok((await wide(fam)) <= 0, 'はみ出さない');
    await shot(fam, 'family');
    await coach.click('[data-cl="famnew"]'); ok(/もう一度 押すと/.test(await text(coach, '[data-cl="famnew"]')), '作りなおしは 2回 押す');
    await coach.click('[data-cl="famnew"]'); await coach.waitForFunction((c) => { const e = document.querySelector('.cl-linkbox code'); return e && !e.textContent.includes(c); }, code);
    await fam.reload(); await wait(fam, 'body', /このページは 見られません/);
    ok(true, '前のリンクは 使えなくなる（やさしい お知らせ）');
    await coach.click('[data-cl="famstop"]'); await coach.waitForFunction(() => !document.querySelector('.cl-linkbox'));
    ok(!(await coach.$('[data-cl="famstop"]')), '止める');

    console.log('■ 消す・古いサーバー・せまい画面');
    await go(kid, 'club'); await go(kid, 'club/journal'); await kid.waitForSelector('.cl-j');
    await kid.click('.cl-j [data-cl="jdel"]'); await kid.click('.cl-j [data-cl="jdel"]');
    await kid.waitForFunction(() => document.querySelectorAll('.cl-j').length === 1);
    ok(await kid.$('.cl-jform'), '2回 押して 消す → きょうの分を また 書ける');
    const old = await user('ゆい', { old: true, ip: '10.4.0.6' });
    await loginKid(old, cl.club.code, Y);
    ok((await old.$$('.cl-tabs a')).length === 4 && !(await old.$('a[href="#club/journal"]')), 'サーバーが v2 のままなら、日誌の入り口を 出さない（いままでと同じ 4つ）');
    await go(old, 'club/journal'); await wait(old, 'body', /じゅんびしています/);
    ok(true, '直接 開いても、じゅんび中の お知らせ');
    const thin = await user('ゆい', { w: 320, dark: true, ip: '10.4.0.7' });
    await loginKid(thin, cl.club.code, Y);
    await go(thin, 'club/journal'); await thin.waitForSelector('.cl-jform');
    const small = await thin.$$eval('.cl-tabs a, .cl-jform button, .cl-jform select, .cl-pills label', (b) => b.map((x) => [x.innerText, x.getBoundingClientRect().height]).filter((x) => x[1] < 40));
    ok((await wide(thin)) <= 0 && !small.length, '320px：はみ出さない・ボタンは 40px 以上', small);
    ok(await thin.$$eval('.cl-tabs a span', (s) => s.every((x) => x.scrollWidth <= x.parentElement.clientWidth + 1)), '320px：タブの字が 切れない');
    await shot(thin, 'thin-dark');
    await rpc('bg_club_delete', { p_token: cl.token, p_pass: 'sakura-coach-2026' });
  } catch (e) {
    fail++;
    console.log('  ✗ とちゅうで止まった：' + e.stack.split('\n').slice(0, 6).join('\n'));
  } finally {
    ok(!errors.length, '画面のエラーなし', errors.slice(0, 5));
    await browser.close();
    await srv.close();
  }
  console.log(`\n${fail ? '✗' : '✓'} ${pass} 合格・${fail} 不合格`);
  process.exit(fail ? 1 : 0);
})();
