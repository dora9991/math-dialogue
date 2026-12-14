// 両チームの背番号：ユニフォームを決めずに記録 → あとで背番号を入れて「だれか」を付ける（🔢 背番号をあとで付ける）・
// 相手も くわしく記録する（自分 ／ 相手 の切りかえ）・直す小窓で チームを入れかえる・新しい試合で 相手の色・背番号・
// スタッツの「自分 ／ 相手」・場面の「相手の選手」
//   node tests/e2e-teams.cjs [dev|built]    SHOTS=フォルダ で画面の写真
const T = require('./helpers.cjs');
const MODE = process.argv[2] || 'dev';

(async () => {
  const { browser, srv, close } = await T.launch(MODE);
  try {
    const VID = await T.video('g120.mp4', 120);
    const recs = async (page) => T.plays(await T.game(page));
    const byT = async (page, t) => (await recs(page)).find((e) => Math.abs(e.t - t) < 0.6);
    const nosOf = (page, sel) => page.$$eval(sel, (els) => els.map((e) => e.dataset.no != null ? e.dataset.no : e.dataset.fxno));
    const rec = async (page, t, a, b) => { await T.seek(page, t); await page.click('#scPane-tap ' + a); if (b) await page.click('#scPane-tap ' + b); await T.sleep(120); };

    T.section(`${MODE === 'built' ? '1ファイル版' : '開発版'}・スマホ（390×844）：ユニフォーム（背番号）を決めずに記録`);
    let C = await T.open(browser, srv.url, { width: 390, height: 844 });
    let page = C.page;
    await T.start(page, VID, { name: 'ミライ', opp: 'ヒガシ', nos: '' });
    T.ok(!(await page.$('#tpSide')), '相手の背番号なし・設定オフ：「自分 ／ 相手」は出ない（いままでどおり）');
    T.eq(await nosOf(page, '#scPane-tap .tp-no'), [''], '自分の背番号もなし：「チーム」だけ');
    await rec(page, 10, '[data-type="fg2"]', '[data-no=""]');
    await rec(page, 20, '[data-type="fg2x"]', '[data-no=""]');
    await rec(page, 30, '[data-opp="2"]');
    await rec(page, 40, '[data-type="dreb"]', '[data-no=""]');
    let g = await T.game(page);
    T.eq(T.plays(g).map((e) => [e.type, e.team, e.no]), [['fg2', 0, null], ['fg2x', 0, null], ['fg2', 1, null], ['dreb', 0, null]], '「チーム」と +2 で記録（だれかは まだ）');

    // 📋 一覧の「🔢 背番号をあとで付ける」・背番号がまだないとき
    await page.click('#tpList');
    await page.waitForSelector('#tpFixOpen');
    T.ok((await page.textContent('#tpFixCount')).includes('ミライ 3件・ヒガシ 1件'), '📋 一覧：背番号なし「ミライ 3件・ヒガシ 1件」');
    await page.click('#tpFixOpen');
    await page.waitForSelector('#tpFix');
    T.ok(!(await page.$('#tpListSheet')) && await page.isVisible('#tpFixNoRoster') && await page.isVisible('#tpFixAddNo'), '🔢：背番号がまだないので「＋ 背番号を入れる」');
    await page.click('#tpFixAddNo');
    await page.waitForSelector('#scNoGrid');
    for (const n of ['4', '7', '9']) await page.click(`#scNoGrid [data-no="${n}"]`);
    await page.click('#tpAddDone');
    await T.sleep(150);
    T.eq(await nosOf(page, '#tpFixNos .tp-no[data-fxno]'), ['4', '7', '9', ''], '入れた背番号が並ぶ（＋「？」）');
    let st = await page.evaluate(() => SC.tap.state().fix);
    const first = T.plays(g)[0].id;
    T.ok(st && st.side === 0 && st.ids.length === 3 && st.ids[0] === first && (await page.getAttribute('#tpFixItem', 'data-eid')) === first, '自分の 背番号なし 3件を、時刻の順に（はじめは 0:10 の 2P）');
    T.ok((await page.textContent('#tpFixPos')).trim() === '1 / 3', '「1 / 3」');
    await T.sleep(700);
    const ct = await page.evaluate(() => SC.app.now());
    T.ok(ct >= 0 && ct <= 12.6, `その場面が流れる（いま ${ct.toFixed(1)} 秒・0:10 の場面の中）`);
    await T.shot(page, 'teams-fix-390x844');
    await page.click('#tpFixNos [data-fxno="7"]');
    T.ok((await byT(page, 10)).no === '7' && (await page.textContent('#tpFixPos')).trim() === '2 / 3', '「7」を押すと #7 が付いて、次の場面へ');
    await page.click('#tpFixSkip');
    T.ok((await page.textContent('#tpFixPos')).trim() === '3 / 3' && (await byT(page, 20)).no == null, '「とばす」：付けずに次へ');
    await page.click('#tpFixPrev');
    await page.click('#tpFixNos [data-fxno="9"]');
    T.ok((await byT(page, 20)).no === '9', '「‹ 前へ」でもどって #9');
    await page.click('#tpFixNos [data-fxno=""]');
    T.ok((await byT(page, 40)).no == null && await page.isVisible('#tpFixDone') && (await page.textContent('#tpFixDone')).includes('2件'), '「？」は付けないで次へ → 最後まで（2件に付けた）');
    // すべて：付け直す
    await page.click('[data-fxscope="all"]');
    st = await page.evaluate(() => SC.tap.state().fix);
    T.ok(st.all && st.ids.length === 3 && (await page.$eval('#tpFixNos [data-fxno="7"]', (b) => b.classList.contains('tp-sel'))), '「すべて」：背番号のある記録も（いまの番号に印）');
    await page.click('#tpFixNos [data-fxno="4"]');
    T.ok((await byT(page, 10)).no === '4', '付け直せる（#7 → #4）');
    // 相手：背番号を入れて付ける
    await page.click('[data-fxside="1"]');
    T.ok(await page.isVisible('#tpFixNoRoster'), '相手に切りかえ：相手の背番号がまだない');
    await page.click('#tpFixAddNo');
    await page.waitForSelector('#scNoGrid');
    T.ok((await page.textContent('#sheet header')).includes('ヒガシ'), '「背番号を足す（ヒガシ）」');
    for (const n of ['5', '11']) await page.click(`#scNoGrid [data-no="${n}"]`);
    await page.click('#tpAddDone');
    await T.sleep(150);
    T.eq(await nosOf(page, '#tpFixNos .tp-no[data-fxno]'), ['5', '11', ''], '相手の背番号が並ぶ');
    T.ok((await page.getAttribute('#tpFixItem', 'data-eid')) === T.plays(g)[2].id, '相手の 背番号なし：0:30 の +2');
    await page.click('#tpFixNos [data-fxno="11"]');
    g = await T.game(page);
    T.ok((await byT(page, 30)).no === '11' && (await byT(page, 30)).team === 1 && g.teams[1].players.map((p) => p.no).join() === '5,11', '相手 #11 に 2点を入れられた、が付く');
    await page.click('#tpFixEnd2');
    T.ok(await page.isVisible('#tpRoot') && !(await page.$('#tpFix')), '「おわる」：記録のパネルにもどる');

    T.section('相手も くわしく記録する（相手の背番号があるので「自分 ／ 相手」）');
    T.ok(await page.isVisible('#tpSide') && (await page.$$eval('#tpSide .tp-sb', (b) => b.map((x) => x.textContent.trim()))).join('|') === 'ミライ|ヒガシ', '「ミライ ／ ヒガシ」の切りかえ');
    T.eq(await nosOf(page, '#tpNos .tp-no'), ['4', '7', '9', ''], 'はじめは 自分の背番号');
    await page.click('#tpSide [data-side="1"]');
    T.eq(await nosOf(page, '#tpNos .tp-no'), ['5', '11', ''], '相手にすると、相手の背番号');
    T.ok((await page.textContent('#tpHint')).includes('ヒガシ') && await page.$eval('#tpRoot', (r) => r.classList.contains('tp-s1')), '案内も「ヒガシ」');
    await rec(page, 50, '[data-type="fg2x"]', '[data-no="11"]');
    await rec(page, 52, '[data-no="5"]', '[data-type="oreb"]');
    await rec(page, 54, '[data-opp="3"]');
    let e50 = await byT(page, 50), e52 = await byT(page, 52), e54 = await byT(page, 54);
    T.ok(e50.team === 1 && e50.no === '11' && e50.type === 'fg2x', '相手 #11 の 2P×（外した）');
    T.ok(e52.team === 1 && e52.no === '5' && e52.type === 'oreb', '相手 #5 の Oリバ（番号が先でも）');
    T.ok(e54.team === 1 && e54.no == null && e54.type === 'fg3', '+1・+2・+3 も そのまま使える');
    T.ok((await page.textContent('#tpLastBar')).includes('ヒガシ'), '下の帯：「ヒガシ」');
    await page.click('#tpNos [data-no="5"]');
    await page.click('#tpSide [data-side="0"]');
    T.ok((await page.evaluate(() => SC.tap.state().pick)) == null && (await nosOf(page, '#tpNos .tp-no')).join() === '4,7,9,', '背番号だけ選んで 切りかえると、その選びかけは やめる');
    await rec(page, 56, '[data-type="fg2"]', '[data-no="7"]');
    T.ok((await byT(page, 56)).team === 0, '自分にもどすと、自分の記録');
    await T.shot(page, 'teams-two-390x844');

    // 直す小窓：チーム・背番号（相手）・プレー
    await page.evaluate((id) => SC.tap.edit(id), e50.id);
    await page.waitForSelector('#tpEdit');
    T.ok(await page.$eval('#tpEdit [data-eteam="1"]', (b) => b.classList.contains('on')) && await page.$eval('#tpEdit [data-eno="11"]', (b) => b.classList.contains('on')) && !!(await page.$('#tpEdit [data-etype="fg2x"].tp-sel')),
      '相手の記録：チーム（ヒガシ）・相手の背番号（#11）・プレー（2P×）を直せる');
    await page.click('#tpEdit [data-eno="5"]');
    T.ok((await byT(page, 50)).no === '5', '相手の背番号を直す');
    await page.click('#tpEdit [data-eteam="0"]');
    e50 = await byT(page, 50);
    T.ok(e50.team === 0 && e50.no == null && !!(await page.$('#tpEdit [data-eno="7"]')), 'チームを「ミライ」に入れかえ（背番号は外れる・自分の背番号が並ぶ）');
    await page.click('#tpEditAddNo');
    await page.waitForSelector('#scNoGrid');
    await page.click('#scNoGrid [data-no="12"]');
    await page.click('#tpAddDone');
    await page.waitForSelector('#tpEdit');
    T.ok(!!(await page.$('#tpEdit [data-eno="12"]')), '直す小窓の「＋」：背番号を足して、直す小窓にもどる');
    await page.click('#tpEditDone');
    await T.shot(page, 'teams-edit-390x844');

    T.section('③ スタッツ：自分 ／ 相手');
    await page.evaluate(() => SC.app.setTab('stats'));
    await page.waitForSelector('#stSide');
    T.ok((await page.textContent('#stTeam')).includes('ミライ の数字'), 'はじめは 自分の数字');
    await page.click('#stSide [data-stside="1"]');
    T.ok((await page.textContent('#stTeam')).includes('ヒガシ の数字') && (await page.$$eval('#stTable tbody tr', (r) => r.map((x) => x.dataset.no))).join() === '11,5,?,*', '相手にすると、相手の数字（得点の多い順：#11・#5・番号なし・合計）');
    await page.click('#stTable tr[data-no="11"] .st-cell');
    await page.waitForSelector('#snTitle');
    T.ok((await page.textContent('#snTitle')).includes('ヒガシ #11') && (await page.$$eval('#snList .sn-row', (r) => r.length)) >= 1, '相手の数字を押すと、その選手の場面（② 場面）');
    await page.click('#snClearFilter');
    T.ok(await page.isVisible('#snOppNos') && !!(await page.$('#snOppNos [data-snono="11"]')), '② 場面：「相手の選手」のボタン');
    await page.click('#snOppNos [data-snono="11"]');
    const rows = await page.$$eval('#snList .sn-row', (r) => r.map((x) => x.textContent));
    T.ok(rows.length === 1 && rows[0].includes('#11'), '相手 #11 の場面だけ', rows);
    T.ok(await page.isVisible('#snOpp [data-snplay="oppreb"]'), '相手のタグ：「リバウンド」（相手も くわしく記録したので）');
    await T.shot(page, 'teams-scenes-390x844');
    T.eq(C.errors, [], 'エラーなし');
    await C.ctx.close();

    T.section('新しい試合で、相手のユニフォームの色・背番号も入れる');
    C = await T.open(browser, srv.url, { width: 390, height: 844 });
    page = C.page;
    await T.pick(page, '#scPick', VID);
    await page.waitForSelector('#scStart');
    T.ok(!(await page.isVisible('#scNoGridOpp')), '相手の色・背番号は たたんである（なくてもよい）');
    await page.fill('#scTeamName', 'ミライ');
    await page.fill('#scTeamNos', '4-8');
    await page.click('[data-color="黒"]');
    await page.fill('#scOppName', 'ニシ');
    await page.click('#scOppMore summary');
    await page.click('[data-oppcolor="緑"]');
    for (const n of ['4', '10']) await page.click(`#scNoGridOpp [data-no="${n}"]`);
    T.ok((await page.textContent('#scOppNosCount')).includes('2人'), '相手 2人');
    await T.shot(page, 'teams-new-390x844', true);
    await page.click('#scStart');
    await T.ready(page);
    g = await T.game(page);
    T.ok(g.teams[0].color === '#222222' && g.teams[1].color === '#2e9e5b' && g.teams[1].colorName === '緑' && g.teams[1].players.map((p) => p.no).join() === '4,10', '自分は黒・相手は緑・相手の背番号 #4 #10');
    T.ok(await page.isVisible('#tpSide'), 'はじめから「自分 ／ 相手」で記録できる');
    const mem = await page.evaluate(() => SC.store.team());
    T.ok(mem && mem.name === 'ミライ' && mem.color === '#222222' && !mem.oppPlayers && !mem.oppColor, '次の試合のために覚えるのは、自分のチーム（名前・色・背番号）だけ', mem);
    await C.ctx.close();

    T.section('相手が 得点だけ のとき（いままでどおり）・設定で くわしくにする');
    C = await T.open(browser, srv.url, { width: 390, height: 844 });
    page = C.page;
    await T.start(page, VID, { name: 'ミライ', opp: 'ヒガシ', nos: '4-8' });
    await rec(page, 10, '[data-type="dreb"]', '[data-no="4"]');
    await rec(page, 12, '[data-opp="2"]');
    const r10 = await byT(page, 10), r12 = await byT(page, 12);
    await page.evaluate((id) => SC.tap.edit(id), r12.id);
    await page.waitForSelector('#tpEdit');
    T.ok(!(await page.$('#tpEdit [data-eno]')) && !(await page.$('#tpEdit [data-etype]')) && await page.isVisible('#tpEdit [data-epts="2"]') && await page.isEnabled('#tpEdit [data-eteam="0"]'), '相手の +2：得点（+1・+2・+3）で直す。チームは入れかえられる');
    await page.click('#tpEditDone');
    await page.evaluate((id) => SC.tap.edit(id), r10.id);
    await page.waitForSelector('#tpEdit');
    T.ok(await page.isDisabled('#tpEdit [data-eteam="1"]'), '自分の Dリバ：相手が 得点だけなので、相手には できない');
    await page.click('#tpEditDone');
    await page.evaluate(() => SC.app.openSettings('rec'));
    await page.waitForSelector('#setOppFull [data-pref="oppFull"]');
    await page.click('#setOppFull [data-pref="oppFull"]');
    await page.evaluate(() => BT.ui.closeSheet());
    T.ok(await page.isVisible('#tpSide'), '設定「相手も、自分と同じボタンで記録する」：「自分 ／ 相手」が出る');
    await page.click('#tpSide [data-side="1"]');
    T.eq(await nosOf(page, '#tpNos .tp-no'), [''], '相手の背番号がなければ「チーム」だけ');
    await rec(page, 20, '[data-type="fg3x"]', '[data-no=""]');
    T.ok((await byT(page, 20)).team === 1 && (await byT(page, 20)).type === 'fg3x', '相手の 3P×（だれかは あとで）');
    T.eq(C.errors, [], 'エラーなし');
    await C.ctx.close();

    for (const vp of [{ width: 844, height: 390 }, { width: 1180, height: 820 }]) {
      T.section(`画面の大きさ：${vp.width}×${vp.height}`);
      C = await T.open(browser, srv.url, vp);
      page = C.page;
      await T.start(page, VID, { name: 'ミライ', opp: 'ヒガシ', nos: '4-15' });
      await page.evaluate(() => { const g = SC.app.S.game; g.teams[1].players = ['4', '5', '6', '7', '8', '9', '10', '11', '12', '13'].map((no) => ({ no, name: '' })); SC.app.save(); SC.app.emit('team'); });
      await T.sleep(200);
      const low = vp.height < 500;
      T.ok(await page.isVisible('#tpSide') && (await page.$eval('#tpSide', (e, lo) => e.parentElement.classList.contains(lo ? 'tp-more' : 'tp-in'), low)), low ? '低い画面：切りかえは 下の ★・一覧の行に' : '切りかえは 背番号の上');
      const f = await T.fits(page, '#tpSide');
      T.ok(!f.hscroll && f.inside, '切りかえが 画面の中・横にはみ出さない', f);
      await page.click('#tpSide [data-side="1"]');
      const f2 = await T.fits(page, '#tpNos [data-no="13"]');
      T.ok(f2.inside, '相手の 10人（＋？）も 画面の中', f2);
      await T.shot(page, `teams-two-${vp.width}x${vp.height}`);
      await rec(page, 10, '[data-type="fg2"]', '[data-no=""]');
      await page.evaluate(() => SC.tap.fix(1));
      await page.waitForSelector('#tpFixItem');
      const f3 = await T.fits(page, '#tpFixNos [data-fxno=""]');
      T.ok(!f3.hscroll, '🔢 付ける画面：横にはみ出さない', f3);
      await T.shot(page, `teams-fix-${vp.width}x${vp.height}`);
      T.eq(C.errors, [], 'エラーなし');
      await C.ctx.close();
    }
  } catch (e) { T.failed(e); } finally { await close(); }
  T.done();
})();
