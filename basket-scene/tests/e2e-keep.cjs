// 選んだ動画を この端末に残す（js/sc-keep.js）・場面集（js/sc-reels.js）を確かめる
//   node tests/e2e-keep.cjs [dev|built]    SHOTS=フォルダ で画面の写真
//   動画を選んで記録（記録しながら、裏で この端末に写す）→ ホームから開く（選び直さない）→ ページを開き直しても → ② 場面の 続けて再生
//   → 場面集（残す・同じものは残さない・押すと続けて再生・名前を変える・消す・ホームから 1タップ・新しい順・ファイルで行き来）
//   → 残した動画だけ消す → 写している途中で閉じた → 続きから → 空きが足りない → 残さない設定 → つないだ動画 → 試合を消す → 見本の試合 → 画面の大きさ
const fs = require('fs');
const path = require('path');
const T = require('./helpers.cjs');
const MODE = process.argv[2] || 'dev';
const text = (page, sel) => page.$eval(sel, (e) => e.textContent).catch(() => '');
const vis = (page, sel) => page.isVisible(sel).catch(() => false);
const clearToasts = (page) => page.evaluate(() => { document.querySelector('#toasts').innerHTML = ''; });
const toasts = (page) => page.$$eval('#toasts > *', (l) => l.map((x) => x.textContent).join(' | ')).catch(() => '');
const state = (page) => page.evaluate(() => SC.keep.state());
/* 写し終えるまで待つ（動画がつながった知らせのあとに 写しはじめるので、少し待ってから） */
const idle = async (page) => { await T.sleep(400); await page.evaluate(() => SC.keep.idle()); };
const recsOf = async (page, gid) => (await state(page)).recs.filter((r) => r.gameId === gid);
const gid = (page) => page.evaluate(() => SC.app.S.game.id);
const tab = async (page, id) => { await page.click('#scTab-' + id); await T.sleep(150); };
const closeSheet = (page) => page.evaluate(() => BT.ui.closeSheet());
const okSheet = (page) => page.click('#sheet .sheet-foot .btn:last-child');
async function ours(page, t, type, no) { await T.seek(page, t); await page.click(`[data-type="${type}"]`); await page.click(`[data-no="${no}"]`); await T.sleep(100); }
async function opp(page, t, p) { await T.seek(page, t); await page.click(`[data-opp="${p}"]`); await T.sleep(100); }
/* 動画の中身が同じか（SHA-256） */
const sameBytes = (page) => page.evaluate(async () => {
  const hex = async (b) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await b.arrayBuffer()))).map((x) => x.toString(16).padStart(2, '0')).join('');
  const g = SC.app.S.game, orig = SC.app.S.files[0];
  const kept = (await SC.keep.load(g))[0];
  return { orig: orig ? orig.size : null, kept: kept ? kept.size : null, same: !!(orig && kept) && (await hex(orig)) === (await hex(kept)) };
});
/* ホームの「これまでの試合」を押して、動画がつながるまでの時間（ms。つながらなければ −1） */
async function openFromHome(page, id) {
  const t0 = Date.now();
  await page.click(`#scGames .sc-game[data-id="${id}"]`);
  try { await page.waitForFunction(() => SC.app.hasVideo(), null, { timeout: 6000 }); return Date.now() - t0; } catch (e) { return -1; }
}
async function home(page) { await page.click('#scHome'); await page.waitForSelector('#scPick'); await T.sleep(300); }

(async () => {
  const { browser, srv, close } = await T.launch(MODE);
  const VID = await T.video('g120.mp4', 120), V60 = await T.video('g60.mp4', 60), V30 = await T.video('k30.mp4', 30), V31 = await T.video('k31.mp4', 31);
  const P1 = await T.video('p20.mp4', 20), P2 = await T.video('p16.mp4', 16);
  try {
    T.section(`${MODE === 'built' ? '1ファイル版' : '開発版'}・動画を選んで記録 → 記録しながら、この端末に残す（スマホ 390×844）`);
    const { ctx, page, errors } = await T.open(browser, srv.url, { width: 390, height: 844 }, { keep: true });
    await page.evaluate(() => { SC.keep.test.chunk(256 * 1024); SC.keep.test.slow(200); });          // （小さく切って、ゆっくり写す：写している途中も見る）
    await T.start(page, VID, { nos: '4-15', name: 'ミライ', opp: 'ヒガシ' });
    await T.sleep(200);
    const G1 = await gid(page);
    let s = await state(page);
    T.ok(s.job && s.job.gid === G1 && s.job.total === 22, '動画を選んで記録をはじめると、裏で この端末に写しはじめる（5.6MB を 22 に切って）', s.job);
    T.ok(await vis(page, '#scKeepPill') && /💾 \d+%/.test(await text(page, '#scKeepPill')), '上の帯に「💾 ○%」（写している進み）', await text(page, '#scKeepPill'));
    T.ok((await toasts(page)).includes('この端末に残しています') && (await toasts(page)).includes('選ばずに すぐ開けます'), 'はじめての時だけ「💾 この動画を、この端末に残しています（記録は、そのまま続けられます）…」');
    await T.shot(page, 'keep-saving');
    await clearToasts(page);
    // 写しているあいだも、ふつうに記録できる
    await ours(page, 10, 'fg2', '4');
    await ours(page, 20, 'dreb', '7');
    await opp(page, 30, '2');
    await ours(page, 40, 'dreb', '4');
    await opp(page, 50, '3');
    await ours(page, 60, 'dreb', '7');
    T.eq((await T.game(page)).events.filter((e) => e.type !== 'period').map((e) => e.t), [10, 20, 30, 40, 50, 60], '写しているあいだも、ふつうに記録できる');
    T.ok(!!(await state(page)).job, '（まだ写している）');
    await page.evaluate(() => SC.keep.test.slow(25));
    await idle(page);
    await T.sleep(200);
    s = await state(page);
    const r1 = s.recs.find((r) => r.gameId === G1);
    T.ok(!s.job && r1 && r1.status === 'done' && r1.n === 1 && r1.name === 'g120.mp4' && r1.bytes === fs.statSync(VID).size && r1.saved === 22, '写し終えた：この端末に 1本（名前・大きさは 選んだ動画と同じ）', r1);
    T.ok((await text(page, '#scKeepPill')) === '💾 ✓' && (await toasts(page)).includes('この端末に残しました'), '写し終えると「💾 ✓」と「💾 この動画を、この端末に残しました…」');
    T.ok((await sameBytes(page)).same, '残した動画の中身は、選んだ動画と同じ（SHA-256）');
    const g1 = await T.game(page);
    T.ok(Object.keys(g1.parts[0]).every((k) => ['name', 'size', 'duration', 'w', 'h'].includes(k)) && !('keep' in g1), '試合（記録）には何も足さない（記録のファイルの形は そのまま）', g1.parts[0]);
    await page.click('#scSettings');
    await page.waitForSelector('#scSec-keep');
    T.ok(await page.$eval('#scSec-keep [data-pref="keepVideo"]', (e) => e.checked) && (await text(page, '#setKeepSt-0')).includes('この端末に残してあります'), '⚙ 設定の「💾 この端末に残す動画」：チェックはオン・「💾 この端末に残してあります（6MB）」', await text(page, '#setKeepSt-0'));
    await page.waitForFunction(() => /このサイトの保存場所/.test(document.querySelector('#setKeepSpace').textContent));
    T.ok((await text(page, '#scSec-video')).includes('この端末に残します'), '「🎬 動画」の説明も「選んだ動画は、この端末に残します」');
    await T.shot(page, 'keep-settings');
    await closeSheet(page);

    T.section('ホームから開く：動画を選び直さない');
    await home(page);
    T.eq(await page.$$eval(`#scGames .sc-game[data-id="${G1}"] .sc-keepmark`, (l) => l.map((x) => x.textContent)), ['💾 動画も すぐ開けます'], 'これまでの試合に「💾 動画も すぐ開けます」');
    T.ok((await text(page, '#scGamesNote')).includes('「💾」の試合は、動画も すぐ開きます'), '一覧の説明も');
    await T.shot(page, 'keep-home');
    let ms = await openFromHome(page, G1);
    T.ok(ms >= 0 && ms < 3000, `押すと、動画も そのまま開く（ファイルを選ばない・${ms}ms）`, ms);
    T.ok(await page.evaluate(() => SC.app.S.files[0] && SC.app.S.files[0].name === 'g120.mp4' && !SC.app.S.waitVideo && SC.app.S.tab === 'stats'), 'スタッツが開いて、動画は この端末に残したもの');
    await tab(page, 'scenes');
    await page.click('#snPlayAll');
    await page.waitForFunction(() => SC.app.S.media && !SC.app.S.media.paused, null, { timeout: 5000 });
    T.ok(await vis(page, '#snReelBar'), '② 場面の「▶ 続けて再生」も、そのまま見られる（書き出さない）');
    await page.click('#snReelStop');

    T.section('ページを開き直しても（このブラウザの中に残っている）');
    await page.reload();
    await page.waitForFunction(() => window.SC && SC.app && document.querySelector('#scPick'));
    await page.evaluate(() => { SC.keep.test.chunk(256 * 1024); SC.keep.test.slow(25); });
    await page.waitForSelector(`#scGames .sc-game[data-id="${G1}"] .sc-keepmark`, { timeout: 5000 });
    ms = await openFromHome(page, G1);
    T.ok(ms >= 0 && ms < 3000, `開き直したあとも、押すだけで動画も開く（${ms}ms）`, ms);
    await T.seek(page, 41);
    T.ok(await page.evaluate(() => Math.abs(SC.app.S.media.el.currentTime - 41) < 0.3), '好きな所へ動かせる（0:41）');

    T.section('場面集：しぼりこみに名前を付けて残す');
    await tab(page, 'scenes');
    T.ok(!(await page.$('#snReels')) && !(await page.$('#snReelAdd')), 'まだ場面集がなく、しぼりこんでいないときは、何も出さない');
    await page.click('[data-snplay="reb"]');
    await page.click('[data-snno="7"]');
    await T.sleep(150);
    T.ok(await vis(page, '#snReelAdd'), 'しぼりこむと「📚 場面集に残す」');
    await page.click('#snReelAdd');
    await page.waitForSelector('#snReelName');
    T.eq(await page.$eval('#snReelName', (e) => e.value), '#7 の リバウンド', '名前は、はじめは いまの しぼりこみの呼び名');
    T.ok((await text(page, '#sheet')).includes('2 場面'), '小窓に「いまの しぼりこみ（2 場面）を、この名前で残します」');
    await T.shot(page, 'reel-save');
    await page.click('#snReelSave');
    await T.sleep(250);
    let g = await T.game(page);
    T.eq(g.reels.map((r) => [r.id, r.name, r.f]), [['r1', '#7 の リバウンド', { nos: ['7'], tags: ['reb'] }]], '試合に残る：{ id: r1, name, f（しぼりこみ）}');
    T.ok((await text(page, '#snTitle')).startsWith('📚') && await page.$eval('#snReels [data-snreel="r1"]', (e) => e.classList.contains('on')) && !(await page.$('#snReelAdd')), '上に「📚 #7 の リバウンド」・場面集の列の r1 が「いま」・「残す」は もう出ない');
    T.ok((await toasts(page)).includes('📚 場面集に残しました'), '「📚 場面集に残しました。…ホームの「📚 場面集」から、すぐ見られます」');
    await clearToasts(page);
    await page.click('#snClearFilter');
    await T.sleep(150);
    T.ok(await vis(page, '#snReels') && !(await page.$('#snReelAdd')) && !(await page.$eval('#snReels [data-snreel="r1"]', (e) => e.classList.contains('on'))), 'しぼりこみを外すと：場面集の列は出たまま（どれも「いま」ではない）・「残す」は出ない');
    // 同じ しぼりこみは 残さない
    await page.click('[data-snno="7"]');
    await page.click('[data-snplay="reb"]');
    await T.sleep(150);
    await page.click('#snReelAdd');
    await page.fill('#snReelName', 'べつの名前');
    await page.click('#snReelSave');
    await T.sleep(250);
    T.ok((await T.game(page)).reels.length === 1 && (await toasts(page)).includes('同じ しぼりこみの場面集が、もうあります：「#7 の リバウンド」'), '同じ しぼりこみ（押した順がちがっても）は、もう1つ残さない（「もうあります」）');
    await clearToasts(page);
    // 2つめ：相手の得点
    await page.click('#snClearFilter');
    await T.sleep(100);
    await page.click('[data-snplay="opp"]');
    await T.sleep(100);
    await page.click('#snReelAdd');
    await page.fill('#snReelName', '  相手の   得点 ');
    await page.press('#snReelName', 'Enter');
    await T.sleep(250);
    g = await T.game(page);
    T.eq(g.reels.map((r) => [r.id, r.name]), [['r2', '相手の 得点'], ['r1', '#7 の リバウンド']], '2つめ（Enter でも残せる・空白はそろえる）。新しいものが先');
    T.eq(await page.$$eval('#snReels [data-snreel]', (l) => l.map((x) => x.textContent)), ['相手の 得点2', '#7 の リバウンド2'], '場面集の列：名前と場面の数');
    await T.shot(page, 'reel-bar');
    // 押すと、続けて再生
    await page.click('#snReels [data-snreel="r1"]');
    await page.waitForFunction(() => SC.app.S.media && !SC.app.S.media.paused, null, { timeout: 5000 });
    T.ok(await vis(page, '#snReelBar') && (await text(page, '#snReelPos')) === '1 / 2' && (await page.evaluate(() => SC.scenes.current().reel)) === 'r1', '場面集を押すと、その場面を 続けて再生（1 / 2）');
    await page.click('#snReelStop');
    // 記録を足すと、場面集の中身も ふえる
    await tab(page, 'tap');
    await ours(page, 70, 'dreb', '7');
    await tab(page, 'scenes');
    T.eq(await page.$eval('#snReels [data-snreel="r1"] small', (e) => e.textContent), '3', '記録を足すと、場面集の中身も ふえる（#7 のリバウンド 3）');
    // ✎ 名前を変える・消す
    await page.click('#snReelEdit');
    await page.waitForSelector('#snReelManage');
    await page.fill('[data-reelname="r2"]', '失点');
    await page.dispatchEvent('[data-reelname="r2"]', 'change');
    await T.sleep(150);
    T.eq((await T.game(page)).reels.map((r) => r.name), ['失点', '#7 の リバウンド'], '✎ で名前を変える');
    await T.shot(page, 'reel-manage');
    await page.click('[data-reeldel="r2"]');
    await T.sleep(150);
    T.ok((await T.game(page)).reels.map((r) => r.id).join() === 'r1' && (await page.$$('#snReelManage [data-reelrow]')).length === 1, '消す（記録は、そのまま）');
    await closeSheet(page);
    // えらんだ場面（ids）・新しい順（撮りながら記録の「⏪ 直近の失点」などから）
    await page.evaluate(() => { const g = SC.app.S.game; const ids = g.events.filter((e) => e.team === 1).map((e) => e.id); SC.app.setTab('scenes', { filter: { ids }, title: '直近の失点 2本（新しい順）', newest: true }); });
    await T.sleep(150);
    await page.click('#snReelAdd');
    T.eq(await page.$eval('#snReelName', (e) => e.value), '直近の失点 2本（新しい順）', 'えらんだ場面（ids）も残せる。名前は、いまの題');
    await page.fill('#snReelName', 'さっきの失点');
    await page.click('#snReelSave');
    await T.sleep(200);
    g = await T.game(page);
    T.ok(g.reels[0].newest === true && g.reels[0].f.ids.length === 2, '新しい順に見る、も残る', g.reels[0]);

    T.section('ホームの「📚 場面集」から 1タップで 続けて再生');
    await home(page);
    T.eq(await page.$$eval('#scReelList .sc-reelitem', (l) => l.map((x) => x.dataset.reel.split(':')[1] + '|' + x.querySelector('b').textContent + '|' + x.querySelector('small').textContent.split('・')[0] + '|' + x.querySelector('.sc-ri-v').textContent)),
      ['r2|さっきの失点|2 場面|💾', 'r1|#7 の リバウンド|3 場面|💾'], 'ホームに「📚 場面集」：名前・場面の数・💾（動画も この端末にある）');
    T.ok(!(await T.fits(page, '#scReelHome')).hscroll, 'はみ出さない');
    await T.shot(page, 'reel-home', true);
    await page.click(`#scReelList [data-reel="${G1}:r2"]`);
    await page.waitForFunction(() => SC.app.S.media && !SC.app.S.media.paused && document.querySelector('#snReelBar') && !document.querySelector('#snReelBar').hidden, null, { timeout: 8000 });
    const playing = await page.evaluate(() => ({ tab: SC.app.S.tab, cur: SC.scenes.current(), on: Array.from(document.querySelectorAll('.sn-row.on')).map((r) => r.dataset.id) }));
    g = await T.game(page);
    const lastOpp = g.events.filter((e) => e.team === 1).sort((a, b) => b.t - a.t)[0].id;
    T.ok(playing.tab === 'scenes' && playing.cur.reel === 'r2' && playing.cur.title === 'さっきの失点', '押すと：試合を開いて ② 場面・その場面集で、続けて再生（動画を選ばずに）', playing);
    T.ok(playing.on[0] === lastOpp && (await text(page, '#snTitle')).includes('さっきの失点'), '新しい順（0:50 の失点から）', playing.on);
    await T.shot(page, 'reel-play');
    await page.click('#snReelStop');

    T.section('記録のファイル（JSON）で行き来しても、場面集は残る');
    const json = path.join(T.WORK, 'keep-game.json');
    fs.writeFileSync(json, await page.evaluate(() => JSON.stringify(BT.exportData(SC.app.S.game))));
    await home(page);
    await T.pick(page, '#scImport', json);
    await page.waitForSelector('#scWork');
    await T.sleep(300);
    g = await T.game(page);
    T.ok(g.id !== G1 && g.reels && g.reels.map((r) => r.name).join('|') === 'さっきの失点|#7 の リバウンド', '読み込んだ試合にも 場面集（2つ）', g.reels);
    await page.click('#scSettings');
    await page.click('#setDelGame');
    await okSheet(page);
    await page.waitForSelector('#scPick');
    await T.sleep(300);

    T.section('残した動画だけ消す（記録・場面集は残す）→ 選び直すと、また残す');
    await openFromHome(page, G1);
    await page.click('#scSettings');
    await page.waitForSelector('[data-keepdel="0"]');
    await page.click('[data-keepdel="0"]');
    await T.sleep(400);
    T.ok((await recsOf(page, G1)).length === 0 && !(await page.evaluate(() => SC.app.hasVideo())), '「消す」：この端末の動画が消えて、動画も外れる（消した中身を再生し続けない）');
    g = await T.game(page);
    T.ok(g.events.length === 8 && g.reels.length === 2, '記録・場面集は そのまま');
    await closeSheet(page);
    T.ok(await vis(page, '#scPickHere'), '動画の所は「🎬 この試合の動画を選ぶ」');
    await home(page);
    T.ok(!(await page.$(`#scGames .sc-game[data-id="${G1}"] .sc-keepmark`)) && (await page.$eval(`#scReelList [data-reel="${G1}:r1"] .sc-ri-v`, (e) => e.textContent)) === '🎬', 'ホームの 💾 も消える（場面集は 🎬：動画を選ぶと見られる）');
    await page.click(`#scReelList [data-reel="${G1}:r1"]`);
    await page.waitForSelector('#snBanner');
    T.ok((await page.evaluate(() => SC.scenes.current().reel)) === 'r1' && !(await page.evaluate(() => SC.app.hasVideo())), '動画がない場面集を押すと：② 場面で その場面集を出す（「🎬 動画を選ぶと、場面を見られます」）');
    await T.pick(page, '#snPickVideo', VID);
    await T.ready(page);
    await idle(page);
    T.ok((await recsOf(page, G1)).filter((r) => r.status === 'done').length === 1, '選び直すと、また残す');
    await home(page);

    T.section('写している途中で ページを閉じた → 同じ動画を選ぶと、続きから');
    await page.evaluate(() => SC.keep.test.slow(120));
    await T.start(page, V60, { nos: '4-8', name: 'ミライ', opp: 'ニシ' });
    const G2 = await gid(page);
    await page.waitForFunction(() => { const s = SC.keep.state(); return s.job && s.job.saved >= 3; }, null, { timeout: 10000 });
    await page.reload();
    await page.waitForFunction(() => window.SC && SC.app && document.querySelector('#scPick'));
    await page.evaluate(() => { SC.keep.test.chunk(256 * 1024); SC.keep.test.slow(25); });
    await T.sleep(400);
    let part = (await recsOf(page, G2))[0];
    T.ok(part && part.status === 'saving' && part.saved >= 3 && part.saved < part.chunks, `途中まで残っている（${part && part.saved} / ${part && part.chunks}）`, part);
    T.ok(!(await page.$(`#scGames .sc-game[data-id="${G2}"] .sc-keepmark`)), '途中までのものは、ホームで「💾」にしない');
    ms = await openFromHome(page, G2);
    T.ok(ms < 0 && await vis(page, '#scPickHere'), '開くと、動画は選ぶ（途中までの動画は使わない）');
    await page.click('#scSettings');
    await page.waitForSelector('#setKeepSt-0');
    T.ok((await text(page, '#setKeepSt-0')).includes('途中まで残しました') && (await text(page, '#setKeepSt-0')).includes('続きから'), '設定に「途中まで残しました（○%）。同じ動画を選ぶと、続きから残します」');
    await closeSheet(page);
    await T.pick(page, '#scPickHere', V60);
    await T.ready(page);
    await page.waitForFunction(() => SC.keep.state().job, null, { timeout: 5000 }).catch(() => {});
    s = await state(page);
    T.ok(s.job && s.job.from === part.saved, `続きから写す（${part.saved} 番目の切れはしから）`, s.job);
    await idle(page);
    part = (await recsOf(page, G2))[0];
    T.ok(part.status === 'done' && part.saved === part.chunks && (await sameBytes(page)).same, '写し終えて、中身も選んだ動画と同じ');
    await home(page);

    T.section('この端末の保存場所が足りないとき：残さない');
    await page.evaluate(() => { window.__est = navigator.storage.estimate; navigator.storage.estimate = async () => ({ usage: 900e6, quota: 1000e6 }); });
    await T.start(page, V30, { nos: '4-8', name: 'ミライ', opp: 'キタ' });
    const G3 = await gid(page);
    await idle(page);
    await T.sleep(200);
    T.ok((await recsOf(page, G3)).length === 0 && (await toasts(page)).includes('保存場所が足りないので、この動画は残しませんでした'), '空きが足りない：残さない（「この端末の保存場所が足りないので…次に開くときは、また動画を選びます」）', await toasts(page));
    await page.click('#scSettings');
    await page.waitForSelector('#setKeepSt-0');
    T.ok((await text(page, '#setKeepSt-0')).includes('保存場所が足りない'), '設定にも「この端末の保存場所が足りないので、残していません」');
    await closeSheet(page);
    await page.evaluate(() => { navigator.storage.estimate = window.__est; });
    await clearToasts(page);
    await home(page);

    T.section('設定で「残さない」にすると、いままでどおり');
    await page.click('#scHomeSettings');
    await page.waitForSelector('#scSec-keep');
    T.ok((await text(page, '#setKeepAll')).includes('この端末に残した動画（2試合'), 'ホームの ⚙ にも「この端末に残した動画（2試合・…）」の一覧（消して空きを作れる）', await text(page, '#setKeepAll'));
    await page.uncheck('#scSec-keep [data-pref="keepVideo"]');
    await T.sleep(150);
    await closeSheet(page);
    await page.evaluate(() => SC.app.renderHome());
    T.ok((await text(page, '#scGamesNote')).includes('動画の中身は、保存していません'), 'ホームの説明も、前のものに');
    await T.start(page, V31, { nos: '4-8', name: 'ミライ', opp: 'ミナミ' });
    const G4 = await gid(page);
    await T.sleep(500);
    await idle(page);
    { const r4 = await recsOf(page, G4), pill = await page.$eval('#scKeepPill', (e) => (e.hidden ? null : e.textContent)); T.ok(r4.length === 0 && pill === null, '「残さない」にしたら、写さない', { r4, pill }); }
    await page.click('#scSettings');
    await page.waitForSelector('#scSec-keep');
    await page.check('#scSec-keep [data-pref="keepVideo"]');
    await T.sleep(200);
    await closeSheet(page);
    await idle(page);
    T.ok((await recsOf(page, G4)).filter((r) => r.status === 'done').length === 1, 'もう一度オンにすると、いま開いている動画を残す');
    {
      const pill = () => page.$eval('#scKeepPill', (e) => (e.hidden ? null : e.textContent));
      const here = await pill();
      await home(page);
      await openFromHome(page, G1);
      T.ok(here === '💾 ✓' && (await pill()) === null, '「💾 ✓」は、写し終えた その試合だけ（すぐに べつの試合を開いても、そちらには出ない）', { here, other: await pill() });
    }
    await home(page);

    T.section('つないだ動画（ピリオドごと）も、1本ずつ残す');
    await T.start(page, P1, { nos: '4-8', name: 'ミライ', opp: 'トウ' });
    const G5 = await gid(page);
    const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.evaluate(() => SC.app.pickVideo({ add: true }))]);
    await fc.setFiles(P2);
    await page.waitForSelector('#scPartPeriod');
    await page.click('#scPartPeriod');
    await T.ready(page);
    await idle(page);
    await T.sleep(200);
    T.eq((await recsOf(page, G5)).map((r) => [r.n, r.name, r.status]).sort(), [[1, 'p20.mp4', 'done'], [2, 'p16.mp4', 'done']], '2本とも残す（1本目・2本目）');
    await home(page);
    T.ok((await text(page, `#scGames .sc-game[data-id="${G5}"] .sc-keepmark`)) === '💾 動画も すぐ開けます', 'ホームの 💾');
    await openFromHome(page, G5);
    await T.sleep(300);
    T.ok(await page.evaluate(() => SC.app.S.files.filter(Boolean).length === 2 && SC.app.dur() === 36) && !(await page.$('#scParts .sc-part.none')), '開くと、2本とも選ばずに つながる（ぜんぶで 36 秒）');
    await page.click('#scSettings');
    await page.click('#setDelPart');
    await okSheet(page);
    await T.sleep(500);
    T.eq((await recsOf(page, G5)).map((r) => r.n), [1], '最後の動画を外すと、残した その動画も消す');
    await closeSheet(page);

    T.section('試合を消すと、残した動画も消える');
    await page.click('#scSettings');
    await page.click('#setDelGame');
    T.ok((await text(page, '#sheet')).includes('この端末に残した動画も消えます'), '「この試合を消しますか？」に「この端末に残した動画も消えます（もとの動画のファイルは消えません）」');
    await okSheet(page);
    await page.waitForSelector('#scPick');
    await T.sleep(500);
    T.ok((await recsOf(page, G5)).length === 0, '消した試合の動画は、この端末から消える');

    T.section('見本の試合は残さない');
    await page.click('#scDemo');
    await T.ready(page);
    await T.sleep(500);
    const D = await gid(page);
    T.ok((await recsOf(page, D)).length === 0 && !(await state(page)).job, '見本の試合の動画は、写さない');
    await home(page);
    T.ok(errors.length === 0, 'ページのエラーなし', errors);
    await ctx.close();

    T.section('小さなスマホ（320×568）：写しているあいだの「💾 ○%」が 上の帯に収まる');
    {
      const { ctx: c3, page: p3, errors: e3 } = await T.open(browser, srv.url, { width: 320, height: 568 }, { keep: true });
      await p3.evaluate(() => { SC.keep.test.chunk(256 * 1024); SC.keep.test.slow(300); });
      await T.start(p3, VID, { nos: '4-15', name: 'ミライ', opp: 'ヒガシ' });
      await p3.waitForFunction(() => { const e = document.querySelector('#scKeepPill'); return e && !e.hidden; }, null, { timeout: 5000 });
      const bar = await p3.evaluate(() => {
        const kids = Array.from(document.querySelectorAll('.sc-bar > *')).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
        let over = 0; for (let i = 1; i < kids.length; i++) over = Math.max(over, kids[i - 1].right - kids[i].left);
        const pill = document.querySelector('#scKeepPill').getBoundingClientRect();
        return { over: Math.round(over), right: Math.round(Math.max(...kids.map((r) => r.right))), pill: [Math.round(pill.width), Math.round(pill.height)], hscroll: document.documentElement.scrollWidth > innerWidth + 1 };
      });
      T.ok(bar.over <= 0 && bar.right <= 320 && !bar.hscroll && bar.pill[1] >= 32, '上の帯の ボタンが重ならない・はみ出さない', bar);
      await T.shot(p3, 'keep-320');
      await p3.evaluate(() => SC.keep.test.slow(0));
      await idle(p3);
      T.ok(e3.length === 0, 'ページのエラーなし', e3);
      await c3.close();
    }

    T.section('iPad（横 1180×820）：ホームの場面集・② 場面の列・設定');
    {
      const { ctx: c2, page: p2, errors: e2 } = await T.open(browser, srv.url, { width: 1180, height: 820 }, { keep: true });
      await p2.evaluate(() => { SC.keep.test.chunk(1024 * 1024); });
      await T.start(p2, VID, { nos: '4-15', name: 'ミライ', opp: 'ヒガシ' });
      await ours(p2, 12, 'dreb', '7');
      await ours(p2, 22, 'dreb', '7');
      await ours(p2, 32, 'fg3', '4');
      await idle(p2);
      await tab(p2, 'scenes');
      await p2.click('[data-snplay="reb"]');
      await p2.click('#snReelAdd');
      await p2.click('#snReelSave');
      await T.sleep(200);
      T.ok(!(await T.fits(p2, '#snReels')).hscroll && (await T.fits(p2, '#snReels')).inside, '② 場面の「📚 場面集」の列は、画面の中');
      await T.shot(p2, 'reel-ipad-scenes');
      await home(p2);
      T.ok((await T.fits(p2, '#scReelHome')).inside || !(await T.fits(p2, '#scReelHome')).hscroll, 'ホームの「📚 場面集」');
      await T.shot(p2, 'reel-ipad-home', true);
      await p2.click('#scReelList .sc-reelitem');
      await p2.waitForFunction(() => SC.app.S.media && !SC.app.S.media.paused, null, { timeout: 8000 });
      T.ok((await p2.evaluate(() => SC.scenes.current().reel)) === 'r1', 'iPad でも、ホームから 1タップで 続けて再生');
      T.ok(e2.length === 0, 'ページのエラーなし', e2);
      await c2.close();
    }
  } catch (e) { T.failed(e); }
  await close();
  T.done();
})();
