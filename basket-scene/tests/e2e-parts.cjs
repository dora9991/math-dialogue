// つないだ動画（ピリオドごとの動画を、1つの試合につなぐ）を確かめる
//   node tests/e2e-parts.cjs [dev|built]    SHOTS=フォルダ で画面の写真
//   1本目で記録 → 動画の最後で「次のピリオドの動画をつなぐ」→ 2本目（通しの時刻は 1本目の長さから）→ 記録・場面・続けて再生・1本の動画
//   → ホームから開き直す（選んだ動画だけ見られる）→ 3本目を足す・外す → ホームで「前の試合に つなぐ」→ 長さのちがう動画を選んだら聞く → ファイルで行き来
const fs = require('fs');
const path = require('path');
const T = require('./helpers.cjs');
const MODE = process.argv[2] || 'dev';
const text = (page, sel) => page.$eval(sel, (e) => e.textContent).catch(() => '');
const st = (page) => page.evaluate(() => { const A = SC.app, m = A.S.media; return { now: A.now(), dur: A.dur(), has: A.hasVideo(), part: m ? m.part : null, local: m ? Math.round(m.el.currentTime * 10) / 10 : null, paused: m ? m.paused : null, ended: m ? m.ended : null, files: Array.from(A.S.files, Boolean), n: A.S.game.parts.length }; });
const clearToasts = (page) => page.evaluate(() => { document.querySelector('#toasts').innerHTML = ''; });
const rec = async (page, t, a, b) => { await T.seek(page, t); await page.click(a); if (b) await page.click(b); };
const near = (a, b, d) => Math.abs(a - b) <= (d || 0.35);
(async () => {
  const { browser, srv, close } = await T.launch(MODE);
  try {
    const Q1 = await T.video('p20.mp4', 20), Q2 = await T.video('p16.mp4', 16), Q3 = await T.video('p12.mp4', 12);

    T.section(`${MODE === 'built' ? '1ファイル版' : '開発版'}・1本目で記録 → 2本目をつなぐ（スマホ 390×844）`);
    const { ctx, page, errors } = await T.open(browser, srv.url, { width: 390, height: 844 });
    await T.start(page, Q1, { name: 'ミライ', opp: 'ヒガシ', nos: '4-15' });
    let g = await T.game(page);
    T.ok(g.parts.length === 1 && g.parts[0].name === 'p20.mp4' && g.parts[0].duration === 20 && g.src.duration === 20, '動画が 1本の試合：parts に 1本（長さ 20 秒）・src も同じ', g.parts);
    T.ok(await page.$eval('#scParts', (e) => e.hidden) && !(await page.$('.sc-part')), '動画が 1本のあいだは、動画の並びは出ない（前と同じ画面）');
    await rec(page, 5, '[data-type="fg2"]', '[data-no="7"]');
    await rec(page, 19.5, '[data-type="fg2x"]', '[data-no="5"]');
    T.ok(await page.$eval('#scEnd', (e) => e.hidden), '動画の途中では、「次の動画をつなぐ」は出ない');
    // ピリオドの小窓にも、つなぐ入口
    await page.click('#scPeriod');
    T.ok(await page.isVisible('#scPerAddVideo') && (await text(page, '#scPerAddVideo')).includes('別の動画'), 'ピリオドの小窓に「🎬 次のピリオドは、別の動画 → つなぐ」');
    await page.evaluate(() => BT.ui.closeSheet());
    // 最後まで再生すると、動画の上に「次のピリオドの動画をつなぐ」
    await T.seek(page, 18.8);
    await page.evaluate(() => SC.app.play());
    await page.waitForFunction(() => SC.app.S.media.ended, null, { timeout: 10000 });
    await page.waitForSelector('#scNextVideo', { state: 'visible' });
    T.ok((await text(page, '#scNextVideo')).includes('次のピリオドの動画をつなぐ') && (await T.fits(page, '#scNextVideo')).inside, '動画の最後まで来ると「🎬 次のピリオドの動画をつなぐ」（動画の上・画面の中）');
    await T.shot(page, 'parts-end');
    await T.pick(page, '#scNextVideo', Q2);
    await page.waitForSelector('#scPartPeriod');
    T.ok((await text(page, '#sheet')).includes('2本目の動画を つなぎました') && (await text(page, '#sheet')).includes('0:20 から先') && (await text(page, '#scPartPeriod')).includes('2Q'), '選ぶと「2本目の動画を つなぎました」（この動画は 0:20 から先・「この動画のはじめから 2Q にする」）');
    await T.shot(page, 'parts-added');
    await page.click('#scPartPeriod');
    await T.ready(page);
    await T.sleep(400);
    g = await T.game(page);
    let s = await st(page);
    T.ok(g.parts.length === 2 && g.parts[1].name === 'p16.mp4' && g.parts[1].duration === 16 && g.src.name === 'p20.mp4', '試合に 2本（2本目は 16 秒）。src は 1本目のまま', g.parts);
    T.ok(s.dur === 36 && near(s.now, 20) && s.part === 1 && near(s.local, 0) && s.paused, 'ぜんぶの長さは 36 秒。いまは 2本目のはじめ（通しの時刻 0:20・止まっている）', s);
    T.ok(g.events.some((e) => e.type === 'period' && e.period === 2 && e.t === 20) && (await text(page, '#scPeriod')) === '2Q', '2本目のはじめ（0:20）から 2Q', g.events.filter((e) => e.type === 'period'));
    T.eq(g.events.filter((e) => e.type !== 'period').map((e) => e.t), [5, 19.5], 'いままでの記録は、そのまま');
    T.eq(await page.$$eval('#scParts .sc-part', (els) => els.map((e) => e.textContent.replace(/\s+/g, '') + (e.classList.contains('on') ? '*' : '') + (e.classList.contains('none') ? '?' : ''))), ['①0:20', '②0:16*', '＋動画'], '動画の並び：① 0:20・② 0:16（いま）・＋ 動画');
    T.ok(!(await T.fits(page, '#scParts')).hscroll && (await T.fits(page, '#scParts')).inside && (await text(page, '#scTime')).replace(/\s+/g, '') === '0:20/0:36', '並びは画面の中・時刻は通し（0:20 / 0:36）');
    T.ok(await page.$$eval('#scSeek .marks i.cut', (els) => els.length === 1 && Math.abs(parseFloat(els[0].style.left) - 55.56) < 0.2), '位置のバーに、動画の境目の印（20/36 の所）');
    await T.shot(page, 'parts-two');

    T.section('2本目で記録・行き来');
    await rec(page, 23, '[data-type="fg3"]', '[data-no="5"]');
    await rec(page, 30, '[data-opp="2"]');
    g = await T.game(page);
    T.eq(g.events.filter((e) => e.type !== 'period').map((e) => [e.t, e.type]), [[5, 'fg2'], [19.5, 'fg2x'], [23, 'fg3'], [30, 'fg2']], '2本目の記録の時刻は、通しの時刻（0:23・0:30）');
    T.ok(await page.evaluate(() => BT.periodAt(SC.app.S.game, 23) === 2 && BT.periodAt(SC.app.S.game, 19.5) === 1) && (await text(page, '#scScore')).includes('5 − 2'), '2本目の記録は 2Q・得点は 1つの試合として合わさる（5 − 2）');
    await T.seek(page, 5);
    s = await st(page);
    T.ok(s.part === 0 && near(s.local, 5) && near(s.now, 5) && (await text(page, '#scPeriod')) === '1Q', '0:05 へ動かすと、1本目の動画に切りかわる（1Q）', s);
    T.ok(await page.$eval('#scParts [data-part="0"]', (e) => e.classList.contains('on')), '並びの「いまの動画」も ① に');
    await T.seek(page, 30);
    s = await st(page);
    T.ok(s.part === 1 && near(s.local, 10) && near(s.now, 30), '0:30 へ動かすと、2本目の 0:10', s);
    await page.click('#scParts [data-part="0"]');
    await T.sleep(500);
    s = await st(page);
    T.ok(s.part === 0 && near(s.now, 0), '並びの ① を押すと、1本目のはじめへ', s);
    // 位置のバーを なぞる（2本目の所）
    const bar = await page.$eval('#scSeek', (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + r.height / 2, w: r.width }; });
    await page.mouse.move(bar.x + bar.w * 0.2, bar.y); await page.mouse.down(); await page.mouse.move(bar.x + bar.w * 0.75, bar.y, { steps: 4 }); await page.mouse.up();
    await T.sleep(700);
    s = await st(page);
    T.ok(s.part === 1 && near(s.now, 27, 0.6), '位置のバーを なぞって 2本目の所へ（0:27 あたり）', s);
    // 1本目の終わりから、そのまま 2本目へ
    await T.seek(page, 18.6);
    await page.evaluate(() => SC.app.play());
    await page.waitForFunction(() => SC.app.S.media.part === 1 && SC.app.now() > 20.6, null, { timeout: 12000 });
    s = await st(page);
    T.ok(!s.paused && !s.ended && s.now > 20.6 && s.now < 23 && await page.$eval('#scEnd', (e) => e.hidden), '再生していると、1本目の終わりから 2本目へ、そのまま続く（止まらない・「つなぐ」も出ない）', s);
    await page.evaluate(() => SC.app.pause());
    // 速さ：動画が切りかわっても、そのまま
    await page.click('#scRate');
    await T.seek(page, 3);
    await T.seek(page, 25);
    T.ok(await page.evaluate(() => SC.app.S.media.rate === 0.5 && SC.app.S.media.el.playbackRate === 0.5), '再生の速さ（×0.5）は、動画が切りかわっても そのまま');
    await page.click('#scRate'); await page.click('#scRate'); await page.click('#scRate');
    T.ok(await page.evaluate(() => SC.app.S.media.rate === 1), '速さを ×1 に戻す');

    T.section('② 場面：動画をまたがない・続けて再生・1本の動画');
    await page.click('#scTab-scenes');
    await page.waitForSelector('#snList .sn-row');
    const scs = await page.evaluate(() => SC.scenes.list().map((x) => [x.id, x.t, x.t0, x.t1, x.part]));
    T.eq(scs.map((x) => x.slice(1)), [[5, 0, 7, 0], [19.5, 9.5, 19.9, 0], [23, 20, 25, 1], [30, 20, 32, 1]], '場面は、その記録の動画の中に収まる（0:23 の場面は 0:20 から。0:19.5 の場面は 0:19.9 まで）');
    await page.click(`#snList .sn-row[data-id="${scs[2][0]}"] .sn-play`);
    await page.waitForFunction(() => SC.app.S.media.part === 1 && !SC.app.S.media.paused, null, { timeout: 8000 });
    await page.waitForFunction(() => SC.app.S.media.paused && SC.app.now() >= 24.8, null, { timeout: 15000 });
    s = await st(page);
    T.ok(s.part === 1 && near(s.now, 25, 0.3), '2本目の場面を押すと、2本目の動画で再生して、場面の終わり（0:25）で止まる', s);
    // 続けて再生（1本目の 2 場面 → 2本目の 2 場面）
    await clearToasts(page);
    await page.click('#snPlayAll');
    await page.waitForFunction(() => SC.app.S.media.part === 0 && !SC.app.S.media.paused, null, { timeout: 8000 });
    await page.waitForFunction(() => SC.app.S.media.part === 1 && SC.app.now() > 21, null, { timeout: 40000 });
    T.ok(true, '「▶ 続けて再生」：1本目の場面のあと、2本目の場面へ続く');
    await page.waitForFunction(() => document.querySelector('#toasts').textContent.includes('最後まで見ました'), null, { timeout: 40000 });
    s = await st(page);
    T.ok(s.paused && near(s.now, 32, 0.4), '最後の場面（0:32）まで見て止まる', s);
    T.eq(await page.evaluate(() => SC.scenes.core.reelOf(SC.scenes.list().filter((x) => x.on), 24).map((x) => [x.t0, x.t1, x.ids.length])), [[0, 7, 1], [9.5, 19.9, 1], [20, 32, 2]], '続けて再生の区間：動画をまたいで つながない（0:19.9 まで／0:20 から）');
    // 1本の動画にする（2本の動画から）
    await page.evaluate(() => SC.app.setTab('scenes', { filter: { types: ['fg2', 'fg3'], team: 0 }, title: '得点' }));
    await page.click('#snExport');
    await page.waitForSelector('#snExpBar');
    T.ok(await page.evaluate(() => SC.app.S.media.hold === true), '作っているあいだは、動画の終わりで 次の動画へ進まない（hold）');
    await page.waitForSelector('#snExpSave', { timeout: 60000 });
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#snExpSave')]);
    const out = path.join(T.WORK, 'parts-out.' + dl.suggestedFilename().split('.').pop());
    await dl.saveAs(out);
    T.ok(fs.statSync(out).size > 20000 && /2場面/.test(dl.suggestedFilename()) && await page.evaluate(() => SC.app.S.media.hold === false), `2本の動画の場面から、1本の動画ができる（${dl.suggestedFilename()}・${Math.round(fs.statSync(out).size / 1024)} KB）`);
    await page.click('#snExpClose');
    await page.click('#snClearFilter');

    T.section('ホームから開き直す（選んだ動画だけ見られる）');
    await page.click('#scHome');
    await page.waitForSelector('#scGames');
    T.ok((await text(page, '#scGames')).includes('動画 2本') && (await text(page, '#scGames')).includes('4件の記録'), 'これまでの試合に「4件の記録・動画 2本」');
    T.ok(await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('bscene:games'))[0]; return s.parts.length === 2 && s.src.name === 'p20.mp4'; }), '一覧の覚え書きにも、つないだ動画の名前');
    await page.click('#scGames .sc-game');
    await page.waitForSelector('#scPickHere');
    s = await st(page);
    T.ok(!s.has && s.dur === 36 && s.n === 2 && (await text(page, '#scPickHere')).includes('まとめて選べます') && (await text(page, '#scSrcList')).includes('① p20.mp4（0:20）') && (await text(page, '#scSrcList')).includes('② p16.mp4（0:16）'), '動画なしで開く：長さは 36 秒のまま・「🎬 この試合の動画を選ぶ（まとめて選べます）」・記録した動画 ① ②', s);
    await page.click('#scTab-tap');
    await T.shot(page, 'parts-novideo');
    // 2本目だけ選ぶ
    await T.pick(page, '#scPickHere', Q2);
    await T.ready(page);
    await T.sleep(400);
    s = await st(page);
    T.eq(s.files, [false, true], '2本目の動画だけ選ぶ（名前で、どの動画か分かる）');
    T.ok(s.part === 1 && s.now >= 20 && s.dur === 36, '2本目の所から見られる', s);
    T.eq(await page.$$eval('#scParts .sc-part', (els) => els.map((e) => e.textContent.replace(/\s+/g, '') + (e.classList.contains('none') ? '?' : ''))), ['①選ぶ?', '②0:16', '＋動画'], '並び：① は「選ぶ」（点線）');
    T.ok(await page.$$eval('#scSeek .marks i.gap', (els) => els.length === 1 && Math.abs(parseFloat(els[0].style.width) - 55.56) < 0.2), '位置のバー：選んでいない動画の所は、しま模様');
    await clearToasts(page);
    await T.seek(page, 23);
    await T.seek(page, 5);
    s = await st(page);
    T.ok(near(s.now, 23) && (await text(page, '#toasts')).includes('1本目の動画を選ぶと、ここが見られます'), '選んでいない動画の所へは動かない（「1本目の動画を選ぶと、ここが見られます」）', s);
    await page.click('#scTab-scenes');
    await page.waitForSelector('#snList .sn-row');
    T.eq(await page.$$eval('#snList .sn-row', (els) => els.map((e) => e.classList.contains('nov'))), [true, true, false, false], '② 場面：1本目の場面は、うすく（「動画1を選ぶ」）');
    await clearToasts(page);
    await page.click(`#snList .sn-row[data-id="${scs[0][0]}"] .sn-play`);
    await T.sleep(200);
    T.ok((await text(page, '#toasts')).includes('1本目の動画を選ぶと、この場面を見られます'), 'その場面を押すと「1本目の動画を選ぶと、この場面を見られます」');
    await T.shot(page, 'parts-scenes-missing');
    await clearToasts(page);
    await page.click('#snPlayAll');
    await page.waitForFunction(() => SC.app.S.media.part === 1 && !SC.app.S.media.paused, null, { timeout: 8000 });
    T.ok((await text(page, '#toasts')).includes('動画を選んでいない 2 場面は、とばします'), '続けて再生：選んでいない動画の場面は、とばす');
    await page.click('#snPlayAll');
    await page.evaluate(() => SC.app.pause());
    // ① を押して、1本目も選ぶ
    await T.pick(page, '#scParts [data-part="0"]', Q1);
    await page.waitForFunction(() => SC.app.S.files.filter(Boolean).length === 2 && SC.app.hasVideo(), null, { timeout: 20000 });
    await T.sleep(400);
    await T.seek(page, 5);
    s = await st(page);
    T.ok(s.part === 0 && near(s.now, 5) && !(await page.$('#scSeek .marks i.gap')) && !(await page.$('#snList .sn-row.nov')), '並びの ① を押して 1本目を選ぶと、ぜんぶ見られる', s);

    T.section('3本目を足す・外す（設定の「🎬 動画」）');
    await page.click('#scTab-tap');
    await T.pick(page, '#scAddPart', Q3);
    await page.waitForSelector('#scPartKeep');
    T.ok((await text(page, '#sheet')).includes('3本目の動画を つなぎました') && (await text(page, '#scPartPeriod')).includes('3Q') && (await text(page, '#scPartKeep')).includes('2Q のまま'), '並びの「＋ 動画」→ 3本目（「3Q にする」か「2Q のまま つづける」）');
    await page.click('#scPartKeep');
    await T.ready(page);
    await T.sleep(300);
    s = await st(page);
    T.ok(s.n === 3 && s.dur === 48 && near(s.now, 36) && (await text(page, '#scPeriod')) === '2Q', '3本目（12 秒）がつながる：ぜんぶで 48 秒・ピリオドは 2Q のまま', s);
    await T.pick(page, '#scAddPart', Q3);
    await T.sleep(500);
    T.ok((await text(page, '#toasts')).includes('もう 3本目に つないであります') && (await st(page)).n === 3, '同じ動画を もう一度つなごうとしても、増えない');
    await page.click('#scSettings');
    await page.waitForSelector('#setParts');
    T.ok(await page.$$eval('#setParts [data-vpart]', (els) => els.length === 3 && els[2].textContent.includes('p12.mp4') && els[2].textContent.includes('0:36 から')) && await page.isVisible('#setAddPart') && await page.isVisible('#setDelPart'), '設定の「🎬 動画」：3本の一覧（③ p12.mp4・0:36 から）・「＋ 次の動画をつなぐ」・「外す」');
    await T.shot(page, 'parts-settings');
    await page.click('#setDelPart');
    await page.click('#sheet .danger-fill');
    await T.sleep(500);
    s = await st(page);
    T.ok(s.n === 2 && s.dur === 36 && s.has && s.now <= 36 && (await page.$$('#scParts [data-part]')).length === 2, '記録のない最後の動画は、外せる（2本に戻る）', s);
    await page.click('#scSettings');
    await page.waitForSelector('#setDelPart');
    await clearToasts(page);
    await page.click('#setDelPart');
    await T.sleep(200);
    T.ok((await text(page, '#toasts')).includes('記録が 2件あります') && (await st(page)).n === 2, '記録のある動画は、外せない（「2本目の動画には、記録が 2件あります」）');
    await page.evaluate(() => BT.ui.closeSheet());

    T.section('ホームで選んだ動画を、前の試合に つなぐ');
    await page.click('#scHome');
    await page.waitForSelector('#scPick');
    await T.pick(page, '#scPick', Q3);
    await page.waitForSelector('#scJoin [data-join]');
    T.ok((await text(page, '#scJoin')).includes('前の試合のつづき') && (await text(page, '#scJoin [data-join]')).includes('ミライ 5 − 2 ヒガシ に つなぐ') && await page.isVisible('#scStart'), '新しい試合の小窓に「前の試合のつづき…のときは、こちら」（ミライ 5 − 2 ヒガシ に つなぐ）');
    await T.shot(page, 'parts-join');
    await page.click('#scJoin [data-join]');
    await page.waitForSelector('#scPartPeriod');
    await page.click('#scPartPeriod');
    await T.ready(page);
    await T.sleep(400);
    s = await st(page);
    g = await T.game(page);
    T.ok(s.n === 3 && s.dur === 48 && near(s.now, 36) && s.part === 2 && (await text(page, '#scPeriod')) === '3Q' && await page.evaluate(() => SC.app.S.tab === 'tap'), '前の試合に 3本目としてつながる（0:36 から・3Q・① 記録が開く）', s);
    T.eq(s.files, [false, false, true], '選んだのは 3本目だけ（1・2本目は、選ばなくても 続きを記録できる）');
    await rec(page, 40, '[data-type="fg2"]', '[data-no="7"]');
    g = await T.game(page);
    T.ok(g.events.filter((e) => e.type !== 'period').length === 5 && (await text(page, '#scScore')).includes('7 − 2') && await page.evaluate(() => SC.store.games().filter((x) => !x.demo).length === 1), '続きを記録（0:40・得点 7 − 2）。試合は 1つのまま');

    T.section('ファイル（JSON）で行き来しても、つないだ動画は残る');
    const json = path.join(T.WORK, 'parts-game.json');
    fs.writeFileSync(json, await page.evaluate(() => JSON.stringify(BT.exportData(SC.app.S.game))));
    await page.click('#scHome');
    await page.waitForSelector('#scImport');
    await T.pick(page, '#scImport', json);
    await page.waitForSelector('#scWork');
    s = await st(page);
    T.ok(s.n === 3 && s.dur === 48, '読み込んだ試合にも 3本（ぜんぶで 48 秒）', s);
    T.eq(errors, [], 'ページのエラーなし');
    await ctx.close();

    T.section('前の版の試合（動画 1本）に、長さのちがう動画を選んだとき');
    {
      const old = { format: 'basket-tap', version: 1, id: 'gOld', mode: 'video', title: '', date: '2026-11-27', tz: 540, createdAt: 1795000000000, startedAt: 1795000000000, endedAt: null, rvPos: 6, seq: 2,
        src: { name: 'p20.mp4', size: fs.statSync(Q1).size, duration: 20, w: 640, h: 360 },
        teams: [{ name: 'ミライ', color: '#2f6fed', colorName: '青', players: [{ no: '7', name: '' }] }, { name: 'ヒガシ', color: '#d93636', colorName: '赤', players: [] }],
        events: [{ id: 'e1', t: 0, type: 'period', period: 1 }, { id: 'e2', t: 6, type: 'fg2', team: 0, no: '7' }] };
      const sum = { id: 'gOld', title: '', date: '2026-11-27', startedAt: 1795000000000, names: ['ミライ', 'ヒガシ'], colors: ['#2f6fed', '#d93636'], score: [2, 0], n: 1, rv: true, at: 1795000000000, src: { name: 'p20.mp4', size: old.src.size, duration: 20 } };
      const o = await T.open(browser, srv.url, { width: 1180, height: 820 }, { store: { 'bscene:games': [sum], 'bscene:game:gOld': old } });
      const p2 = o.page;
      await p2.click('#scGames .sc-game');
      await p2.waitForSelector('#scPickHere');
      T.ok(await p2.evaluate(() => SC.app.S.game.parts.length === 1 && SC.app.S.game.parts[0].duration === 20 && SC.app.dur() === 20), '前の版の試合（parts なし）も、そのまま開ける（src から 1本目）');
      await T.pick(p2, '#scPickHere', Q2);
      await p2.waitForSelector('#scAsNext');
      T.ok((await text(p2, '#sheet')).includes('この動画は、どれですか？') && (await text(p2, '#sheet')).includes('ちがう動画のようです') && await p2.$eval('#scAsNext', (e) => e.classList.contains('primary')) && (await text(p2, '[data-aspart="0"]')).includes('長さがちがう'),
        '名前も長さも ちがう動画を選ぶと、聞く（「次の動画としてつなぐ（2本目）」が大きいボタン・「1本目の動画として開く…長さがちがう」も選べる）');
      await T.shot(p2, 'parts-ask');
      await p2.click('#scAsNext');
      await p2.waitForSelector('#scPartPeriod');
      await p2.click('#scPartPeriod');
      await T.ready(p2);
      await T.sleep(300);
      let s2 = await st(p2);
      T.ok(s2.n === 2 && s2.dur === 36 && near(s2.now, 20) && (await text(p2, '#scPeriod')) === '2Q', '「次の動画としてつなぐ」→ 2本目になり、2Q から続きを記録できる（前の記録は そのまま）', s2);
      T.eq(s2.files, [false, true], '1本目は選ばなくてもよい');
      T.ok(!(await T.fits(p2, '#scParts')).hscroll && (await T.fits(p2, '#scParts')).inside, 'iPad 横でも、動画の並びは画面の中');
      await T.shot(p2, 'parts-ipad');
      // 同じ長さの動画（名前だけ ちがう）は、聞かずに その動画として開く
      await p2.click('#scHome');
      await p2.waitForSelector('#scGames');
      await p2.evaluate((g0) => { localStorage.setItem('bscene:game:gOld2', JSON.stringify(Object.assign({}, g0, { id: 'gOld2', src: Object.assign({}, g0.src, { name: 'IMG_0001.MOV', size: 123 }) }))); const l = JSON.parse(localStorage.getItem('bscene:games')); l.push(Object.assign({}, l[0], { id: 'gOld2', startedAt: 1, at: 1, parts: undefined, src: { name: 'IMG_0001.MOV', size: 123, duration: 20 } })); localStorage.setItem('bscene:games', JSON.stringify(l)); SC.app.renderHome(); }, old);
      await p2.click('#scGames .sc-game[data-id="gOld2"]');
      await p2.waitForSelector('#scPickHere');
      await T.pick(p2, '#scPickHere', Q1);
      await T.ready(p2);
      await T.sleep(300);
      s2 = await st(p2);
      T.ok(s2.n === 1 && s2.dur === 20 && near(s2.now, 6) && !(await p2.evaluate(() => BT.ui.sheetOpen())) && await p2.evaluate(() => SC.app.S.game.parts[0].name === 'p20.mp4'), '名前がちがっても長さが同じ動画は、聞かずに開く（前と同じ。見ていた 0:06 から・名前は選んだものに）', s2);
      T.eq(o.errors, [], 'ページのエラーなし');
      await o.ctx.close();
    }

    T.section('スマホの横（画面いっぱい）でも、つないだ動画');
    {
      const o = await T.open(browser, srv.url, { width: 844, height: 390 }, { cine: true });
      const p3 = o.page;
      await T.start(p3, Q1, { name: 'ミライ', opp: 'ヒガシ', nos: '4-15' });
      await p3.waitForFunction(() => SC.cine && SC.cine.active());
      await p3.click('#scPeriod');
      await T.pick(p3, '#scPerAddVideo', Q2);
      await p3.waitForSelector('#scPartPeriod');
      await p3.click('#scPartPeriod');
      await T.ready(p3);
      await T.sleep(400);
      const box = (sel) => p3.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; });
      let s3 = await st(p3);
      const strip = await box('#scParts'), ctl = await box('.sc-ctl');
      T.ok(s3.n === 2 && near(s3.now, 20) && await p3.evaluate(() => SC.cine.active()) && strip.h > 20 && strip.b <= ctl.t + 1 && strip.l >= 0 && strip.r <= 844 && !(await T.fits(p3)).hscroll, 'ピリオドの小窓から 2本目をつなぐ。動画の並びは、下の操作の中（再生のボタンの上・画面の中）', { s3, strip, ctl });
      await T.shot(p3, 'parts-cine');
      // 「記録」→ 2本目の時刻で記録 → 動画にもどる
      await T.seek(p3, 24);
      await p3.click('#scCineRec');
      await p3.waitForFunction(() => SC.cine.isOpen());
      await p3.click('[data-type="fg2"]');
      await p3.click('[data-no="7"]');
      await p3.waitForFunction(() => !SC.cine.isOpen());
      const g3 = await T.game(p3);
      T.ok(g3.events.some((e) => e.type === 'fg2' && e.t === 24 && e.no === '7') && await p3.evaluate(() => BT.periodAt(SC.app.S.game, 24) === 2), '「記録」→ プレーと背番号 → 2本目の時刻（0:24・2Q）で記録して、動画にもどる');
      // 最後まで来たときの「次の動画をつなぐ」は、下の操作に かくれない
      await T.seek(p3, 35.2);
      await p3.evaluate(() => SC.app.play());
      await p3.waitForFunction(() => SC.app.S.media.ended, null, { timeout: 10000 });
      await p3.waitForSelector('#scNextVideo', { state: 'visible' });
      const nb = await box('#scNextVideo'), un = await box('.sc-under'), bar = await box('.sc-bar');
      T.ok(nb.b <= un.t + 1 && nb.t >= bar.b - 1 && await p3.evaluate(() => { const b = document.querySelector('#scNextVideo'), r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e === b || b.contains(e); }), '動画の最後の「🎬 次のピリオドの動画をつなぐ」は、上の帯・下の操作に重ならず、押せる', { nb, un, bar });
      await T.shot(p3, 'parts-cine-end');
      // 1本目へ もどって、境目をこえて再生
      await T.seek(p3, 18.8);
      await p3.evaluate(() => SC.app.play());
      await p3.waitForFunction(() => SC.app.S.media.part === 1 && SC.app.now() > 20.5, null, { timeout: 12000 });
      s3 = await st(p3);
      T.ok(!s3.paused && await p3.evaluate(() => SC.cine.active()), '画面いっぱいのままでも、1本目の終わりから 2本目へ続く', s3);
      await p3.evaluate(() => SC.app.pause());
      T.eq(o.errors, [], 'ページのエラーなし');
      await o.ctx.close();
    }
  } catch (e) { T.failed(e); }
  await close();
  T.done();
})();
