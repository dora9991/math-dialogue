// スマホを横にしたとき：動画を画面いっぱい・右の「記録」でタブを出す・記録したら動画にもどる・上下の操作をかくす・向きを変える・設定・小窓・画面の大きさ
//   node tests/e2e-cine.cjs [dev|built]    SHOTS=フォルダ で画面の写真
const T = require('./helpers.cjs');
const MODE = process.argv[2] || 'dev';
const PH = { width: 844, height: 390 };
const PREFS = { hints: { scenes: true } };      // 「② 場面で、すぐ見られます」のお知らせは出さない

/* いまの様子 */
const st = (page) => page.evaluate(() => {
  const W = SC.app.S.W, cl = W ? W.root.classList : { contains: () => false };
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  const vis = (el) => !!el && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
  return {
    cine: cl.contains('sc-cine'), drawer: cl.contains('sc-drawer'), hide: cl.contains('sc-cine-hide'), active: SC.cine.active(),
    paused: !SC.app.S.media || SC.app.S.media.paused, t: SC.app.now(), tab: SC.app.S.tab,
    video: r(document.querySelector('#scStage video')), side: r(W && W.side), bar: r(W && W.bar), under: r(W && document.querySelector('.sc-under')), rec: r(document.querySelector('#scCineRec')),
    sideVis: vis(W && W.side), barVis: vis(W && W.bar), underVis: vis(document.querySelector('.sc-under')), recVis: vis(document.querySelector('#scCineRec')),
    hscroll: document.documentElement.scrollWidth > innerWidth + 1, vw: innerWidth, vh: innerHeight,
    recd: (window.__rec || []).slice(), n: SC.app.S.game.events.filter((e) => e.type !== 'period').length
  };
});
const lastRec = async (page) => { const r = T.plays(await T.game(page)); return r[r.length - 1]; };
const clearToasts = (page) => page.evaluate(() => { document.querySelector('#toasts').innerHTML = ''; });
const playNow = async (page) => { await page.evaluate(() => SC.app.play()); await page.waitForFunction(() => !SC.app.S.media.paused); };
const pauseNow = async (page) => { await page.evaluate(() => { SC.app.stopRange(); SC.app.pause(); }); await T.sleep(100); };
const listen = (page) => page.evaluate(() => { window.__rec = []; SC.app.on('recorded', (e) => window.__rec.push(e ? e.type : null)); });
/* 動画（左の見えている所）のまん中を押す */
const tapVideo = async (page) => { const s = await st(page); await page.mouse.click(s.video.l + s.video.w * 0.4, s.video.t + s.video.h / 2); await T.sleep(150); };
const openRec = async (page) => { await page.click('#scCineRec'); await page.waitForFunction(() => SC.app.S.W.root.classList.contains('sc-drawer')); await T.sleep(260); };
const closedPlaying = (page) => page.waitForFunction(() => !SC.app.S.W.root.classList.contains('sc-drawer') && !SC.app.S.media.paused, null, { timeout: 4000 }).then(() => T.sleep(260)).then(() => true, () => false);
/* 右のタブの中身：ボタンは 40px 以上・横にはみ出さない・全部押せる */
const paneCheck = (page, sel) => page.evaluate((s) => {
  const pane = document.querySelector(s), pr = pane.getBoundingClientRect();
  const btns = Array.from(pane.querySelectorAll('button')).filter((b) => b.offsetParent);
  const bad = [];
  btns.forEach((b) => {
    const r = b.getBoundingClientRect();
    if (r.height < 39.5) bad.push(['低い', b.id || b.dataset.type || b.dataset.no || b.dataset.opp, Math.round(r.height)]);
    if (!b.closest('.sn-chips') && (r.left < pr.left - 0.5 || r.right > pr.right + 0.5)) bad.push(['横にはみ出す', b.id || b.dataset.type || b.dataset.no]);
  });
  const hit = (b) => { const r = b.getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return el && (el === b || b.contains(el)); };
  const seen = new Set();
  pane.scrollTop = 0; btns.forEach((b) => { if (hit(b)) seen.add(b); });
  pane.scrollTop = pane.scrollHeight; btns.forEach((b) => { if (hit(b)) seen.add(b); });
  pane.scrollTop = 0;
  const hidden = btns.filter((b) => !seen.has(b)).map((b) => b.id || b.dataset.type || b.dataset.no || b.dataset.opp || b.className);
  const minW = Math.min(...btns.filter((b) => b.closest('.tp-plays, .tp-nos')).map((b) => b.getBoundingClientRect().width));
  return { n: btns.length, bad, hidden, paneH: pane.scrollWidth > pane.clientWidth + 1, scroll: pane.scrollHeight - pane.clientHeight, pane: [Math.round(pr.width), Math.round(pr.height)], minW: Math.round(minW), low: !!document.querySelector('#tpRoot.tp-low') };
}, sel);

(async () => {
  const { browser, srv, close } = await T.launch(MODE);
  try {
    const VID = await T.video('g120.mp4', 120);

    T.section(`${MODE === 'built' ? '1ファイル版' : '開発版'}・スマホの横（844×390）`);
    let C = await T.open(browser, srv.url, PH, { cine: true, prefs: PREFS });
    let page = C.page;
    T.ok(!(await page.evaluate(() => !!document.querySelector('.sc-cine'))), 'ホームでは、画面いっぱいにしない');
    await T.start(page, VID, { name: 'ミライ', opp: 'ヒガシ', nos: '4-15' });
    await listen(page);
    await page.waitForFunction(() => SC.app.S.W.root.classList.contains('sc-cine'));
    let s = await st(page);
    T.ok(s.cine && s.active && !s.drawer, '動画がつながると、画面いっぱい（#scWork に sc-cine）');
    T.ok(s.video.h >= PH.height - 1 && s.video.w >= PH.width - 1 && s.video.t <= 0.5, `動画の所は、画面いっぱい（${Math.round(s.video.w)}×${Math.round(s.video.h)}）`, s.video);
    T.ok(!s.sideVis && !(await page.isVisible('#scPane-tap')) && !(await page.isVisible('#scTab-tap')), 'タブ（① 記録・② 場面・③ スタッツ）は、見えない');
    T.ok(await page.evaluate(() => { const el = document.elementFromPoint(innerWidth - 120, 120); return !el.closest('.sc-side'); }), 'タブは、押せない（右の所を押しても、タブに当たらない）');
    T.ok(s.recVis && s.rec.w >= 64 && s.rec.h >= 64 && s.rec.r <= PH.width - 8 && s.rec.l > PH.width / 2, `右のはしに「記録」ボタン（${Math.round(s.rec.w)}×${Math.round(s.rec.h)}）`, s.rec);
    T.ok((await page.textContent('#scCineRec')).includes('記録'), 'ボタンの文字は「記録」');
    T.ok(s.barVis && s.underVis && s.bar.t <= 0.5 && Math.abs(s.under.b - PH.height) <= 1, '止まっているあいだ：上の帯と下の操作が、動画の上に重なって出ている');
    T.ok(await page.evaluate(() => getComputedStyle(document.querySelector('#scSeek')).visibility === 'visible' && document.querySelector('#scPlay').getBoundingClientRect().bottom <= innerHeight), '位置のバー・再生のボタンが、画面の中');
    T.ok((await page.textContent('#toasts')).includes('「記録」を押すと') && await page.evaluate(() => SC.app.S.prefs.hints.cine === true && JSON.parse(localStorage.getItem('bscene:prefs')).hints.cine === true), 'はじめての時だけ：お知らせ（覚えておく）');
    T.ok(!s.hscroll, '横にはみ出さない');
    await clearToasts(page);
    await T.seek(page, 20);
    await T.shot(page, 'cine-844x390-paused');

    // 再生中は、上下の操作をかくす
    T.section('上の帯・下の操作をかくす');
    await playNow(page);
    await T.sleep(1500);
    s = await st(page);
    T.ok(!s.hide && s.barVis, '再生してすぐは、まだ出ている');
    await page.waitForFunction(() => SC.app.S.W.root.classList.contains('sc-cine-hide'), null, { timeout: 4000 }).catch(() => {});
    await T.sleep(300);
    s = await st(page);
    T.ok(s.hide && !s.barVis && !s.underVis && s.recVis, '約 3 秒で、上の帯と下の操作がかくれる（「記録」ボタンは、出たまま）');
    T.ok(await page.evaluate(() => { const b = document.querySelector('#scPlay').getBoundingClientRect(); const el = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !el || !el.closest('.sc-under'); }), 'かくれた操作は、押せない');
    await T.shot(page, 'cine-844x390-playing');
    await tapVideo(page);
    s = await st(page);
    T.ok(!s.hide && s.barVis && !s.paused, '動画を押すと、また出る（再生は止まらない）');
    await tapVideo(page);
    s = await st(page);
    T.ok(s.paused && !s.hide, '出ているときに動画を押すと、一時停止（いつもどおり）');
    await tapVideo(page);
    s = await st(page);
    T.ok(!s.paused, 'もう一度押すと、再生');
    await page.click('#scBack');
    await T.sleep(2000);
    T.ok(!(await st(page)).hide, '操作をさわると、また 3 秒から数えなおす');
    await page.waitForFunction(() => SC.app.S.W.root.classList.contains('sc-cine-hide'), null, { timeout: 4000 }).catch(() => {});
    T.ok((await st(page)).hide, '…そのあと、かくれる');

    // 「記録」→ 記録 → 動画にもどる
    T.section('「記録」を押す → 記録 → 動画にもどる');
    await openRec(page);
    s = await st(page);
    const t0 = s.t;
    T.ok(s.paused && s.drawer && s.sideVis && s.tab === 'tap' && await page.isVisible('#scPane-tap [data-type="fg2"]'), '「記録」：動画が止まり、右から ① 記録のタブが出る');
    T.ok(!s.hide && s.barVis && s.underVis && !s.recVis, '上の帯・下の操作が出る（「記録」ボタンは引っこむ）');
    T.ok(s.side.r >= PH.width - 0.5 && s.side.w >= 320 && s.side.w <= 420 && s.side.t <= 0.5 && s.side.b >= PH.height - 0.5, `タブは右に、高さいっぱい（幅 ${Math.round(s.side.w)}）`, s.side);
    T.ok(s.video.r <= s.side.l + 0.5 && s.video.l >= -0.5 && s.video.t >= s.bar.b - 0.5 && s.video.b <= s.under.t + 0.5 && s.video.w >= 380 && s.video.h >= 200, `止めた動画は、左に全部見える（${Math.round(s.video.w)}×${Math.round(s.video.h)}・帯にもタブにも かくれない）`, { v: s.video, bar: s.bar, under: s.under, side: s.side });
    T.ok(s.bar.r <= s.side.l + 0.5, '上の帯も、タブにかくれない');
    T.ok(await page.isVisible('#scCineBack') && (await page.textContent('#scCineBack')).includes('動画にもどる'), '「✕ 動画にもどる」');
    T.ok(await page.evaluate(() => { const b = document.querySelector('#scCineBack').getBoundingClientRect(), t = document.querySelector('#scTab-stats').getBoundingClientRect(); return b.width >= 44 && b.height >= 40 && t.right <= innerWidth + 0.5 && Math.abs(b.top - t.top) < 8; }), '「✕ 動画にもどる」は、タブと同じ行（タブもはみ出さない）');
    const pc = await paneCheck(page, '#scPane-tap');
    T.ok(!pc.bad.length && !pc.hidden.length && !pc.paneH && !s.hscroll, `① 記録：ボタンは 40px 以上・はみ出さない・全部押せる（${pc.pane.join('×')}・ボタン ${pc.n}・いちばん細い ${pc.minW}px・すべる ${pc.scroll}px${pc.low ? '・低い画面の並べ方' : ''}）`, pc);
    await T.shot(page, 'cine-844x390-drawer-tap');
    await page.click('#scPane-tap [data-type="fg2"]');
    await page.click('#scPane-tap [data-no="7"]');
    T.ok(await closedPlaying(page), '2P → #7：タブが引っこみ、動画がまた動く');
    let e = await lastRec(page);
    T.eq([e.t, e.type, e.team, e.no], [t0, 'fg2', 0, '7'], '記録の時刻は、止めた時刻');
    s = await st(page);
    T.eq(s.recd, ['fg2'], "'recorded' は1回だけ");
    T.ok((await page.textContent('#toasts')).includes('記録しました'), '「✓ 記録しました」と知らせる');
    T.ok(s.recVis && !s.sideVis, '「記録」ボタンが、また出る・タブは見えない');
    // 相手 +2・★
    for (const [sel, type, name] of [['#scPane-tap [data-opp="2"]', 'fg2', '相手 +2'], ['#tpMark', 'mark', '★']]) {
      await openRec(page);
      const ta = (await st(page)).t;
      await page.click(sel);
      T.ok(await closedPlaying(page), `${name}：1回押すと、タブが引っこみ、動画がまた動く`);
      e = await lastRec(page);
      T.ok(e.type === type && e.t === ta, `${name}：止めた時刻（${ta}）で記録`, e);
    }
    T.eq((await st(page)).recd, ['fg2', 'fg2', 'mark'], "'recorded'：2P・相手 +2・★");
    // 止まっていたときは、止まったまま
    await pauseNow(page);
    await openRec(page);
    await page.click('#scPane-tap [data-no="5"]');
    await page.click('#scPane-tap [data-type="ast"]');
    await T.sleep(300);
    s = await st(page);
    T.ok(!s.drawer && s.paused && (await lastRec(page)).type === 'ast', '止まっていたときは、記録すると、タブは引っこみ、動画は止まったまま');
    // 「✕ 動画にもどる」（選びかけは、やめる）
    await playNow(page);
    await openRec(page);
    let n0 = (await st(page)).n;
    await page.click('#scPane-tap [data-type="fg3"]');
    await page.click('#scCineBack');
    T.ok(await closedPlaying(page), '「✕ 動画にもどる」：タブが引っこみ、動画がまた動く');
    T.ok((await st(page)).n === n0 && !(await page.evaluate(() => SC.tap.state().pick)), '選びかけ（3P だけ）は、やめる（記録は増えない）');
    // 動画を押しても、もどる
    await openRec(page);
    await tapVideo(page);
    T.ok(await closedPlaying(page), 'タブを出しているときに動画を押すと、タブが引っこむ（動画は、また動く）');
    // 「✕ 動画にもどる」：ブラウザの「戻る」
    await openRec(page);
    await page.goBack();
    await T.sleep(300);
    s = await st(page);
    T.ok(!s.drawer && s.cine && (await page.evaluate(() => SC.app.S.view)) === 'work', 'ブラウザの「戻る」：ホームへは行かず、タブを引っこめる');
    await pauseNow(page);
    T.ok(C.errors.length === 0, 'ページのエラーなし', C.errors);

    // シュートの場所
    T.section('シュートの場所（オン）');
    await page.evaluate(() => { SC.app.S.prefs.shotLoc = true; SC.app.savePrefs(); window.__rec.length = 0; });
    await playNow(page);
    await openRec(page);
    await page.click('#scPane-tap [data-type="fg2"]');
    await page.click('#scPane-tap [data-no="6"]');
    await page.waitForSelector('#tpShot');
    await T.sleep(450);
    s = await st(page);
    T.ok(s.drawer && s.paused && !s.recd.length, '2P を記録：場所を聞くあいだは、タブは出たまま・止まったまま（まだ記録し終わっていない）');
    const sh = await page.evaluate(() => { const c = document.querySelector('#sheet .sheet-card').getBoundingClientRect(), court = document.querySelector('#tpShot svg.court').getBoundingClientRect(); const p = BT.shot.client(document.querySelector('#tpShot svg.court'), 0.5, 0.5); const el = document.elementFromPoint(p.x, p.y); return { card: c.top >= -0.5 && c.bottom <= innerHeight + 0.5, court: court.height >= 200 && court.bottom <= innerHeight, top: !!el && !!el.closest('#tpShot') }; });
    T.ok(sh.card && sh.court && sh.top && await page.isVisible('#tpShotLater'), '場所の小窓：画面に入り、いちばん上（コートを押せる・「あとで」も見える）', sh);
    await T.shot(page, 'cine-844x390-shot');
    const pt = await page.evaluate(() => BT.shot.client(document.querySelector('#tpShot svg.court'), 0.85, 0.3));
    await page.mouse.click(pt.x, pt.y);
    T.ok(await closedPlaying(page), '場所を押すと：小窓が閉じ、タブも引っこみ、動画がまた動く');
    e = await lastRec(page);
    T.ok(Math.abs(e.x - 0.85) < 0.01 && (await st(page)).recd.length === 1, "場所つきで記録・'recorded' は小窓のあとに1回", { e, recd: (await st(page)).recd });
    await openRec(page);
    await page.click('#scPane-tap [data-type="fg3x"]');
    await page.click('#scPane-tap [data-no="8"]');
    await page.waitForSelector('#tpShot');
    T.ok((await st(page)).drawer, '3P×：場所の小窓のあいだ、タブは出たまま');
    await page.click('#tpShotLater');
    T.ok(await closedPlaying(page), '「あとで」でも、タブが引っこみ、動画がまた動く');
    await pauseNow(page);
    await page.evaluate(() => { SC.app.S.prefs.shotLoc = false; SC.app.savePrefs(); });

    // 直す小窓・一覧では、'recorded' を出さない
    T.section('小窓（直す・一覧・ピリオド・設定）');
    await openRec(page);
    let rc = (await st(page)).recd.length;
    await page.click('#tpLast');
    await page.waitForSelector('#tpEdit');
    await T.sleep(250);
    const ed = await page.evaluate(() => { const c = document.querySelector('#sheet .sheet-card').getBoundingClientRect(), b = document.querySelector('#sheet .sheet-body'); return { inside: c.top >= -0.5 && c.bottom <= innerHeight + 0.5, scrolls: b.scrollHeight > b.clientHeight, onTop: document.elementFromPoint(c.left + c.width / 2, c.top + 20).closest('#sheet') !== null }; });
    T.ok(ed.inside && ed.onTop, '直す小窓：画面に入り、タブの上に出る', ed);
    await page.click('#tpEdit [data-nudge="1"]');
    await page.evaluate(() => { const b = document.querySelector('#sheet .sheet-body'); b.scrollTop = b.scrollHeight; });
    T.ok(await page.isVisible('#tpDel') && await page.evaluate(() => { const r = document.querySelector('#tpDel').getBoundingClientRect(); return r.bottom <= innerHeight; }), '小窓の中は、たてにすべって、いちばん下（🗑 消す）まで届く');
    await page.click('#tpEditDone');
    T.ok((await st(page)).recd.length === rc && (await st(page)).drawer, "直しても 'recorded' は出ない・タブは出たまま");
    await page.click('#tpList');
    await page.waitForSelector('#tpListSheet');
    await page.evaluate(() => BT.ui.closeSheet());
    T.ok((await st(page)).recd.length === rc, "一覧を開いて閉じても 'recorded' は出ない");
    await page.click('#scCineBack');
    // ピリオド・設定（上の帯から）
    await page.click('#scPeriod');
    await page.waitForSelector('#scNextPeriod');
    T.ok(await page.evaluate(() => { const r = document.querySelector('#scNextPeriod').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; }), 'ピリオドの小窓：画面に入る');
    await page.evaluate(() => BT.ui.closeSheet());
    await page.click('#scSettings');
    await page.waitForSelector('#scSec-cine');
    await T.sleep(250);
    const se = await page.evaluate(() => { const c = document.querySelector('#sheet .sheet-card').getBoundingClientRect(), b = document.querySelector('#sheet .sheet-body'); const top0 = b.scrollTop; b.scrollTop = 99999; const moved = b.scrollTop > top0; b.scrollTop = 0; return { inside: c.top >= -0.5 && c.bottom <= innerHeight + 0.5, moved, h: Math.round(c.height) }; });
    T.ok(se.inside && se.moved, `設定：画面に入り（高さ ${se.h}）、たてにすべる`, se);
    T.ok((await page.textContent('#scSec-cine')).includes('スマホを横にしたら、動画を画面いっぱいにする') && (await page.textContent('#scSec-cine')).includes('記録したら、自動で動画にもどる'), '設定に「📱 スマホを横にしたとき」（2つ）');
    T.ok(await page.isChecked('#scSec-cine input[data-pref="cine"]') && await page.isChecked('#scSec-cine input[data-pref="cineAuto"]'), 'はじめは、どちらもオン');
    await page.evaluate(() => document.querySelector('#scSec-cine').scrollIntoView());
    T.ok(await page.evaluate(() => { const w = document.querySelector('#scWork'), b = document.querySelector('.sc-bar').getBoundingClientRect(); return w.scrollLeft === 0 && w.scrollTop === 0 && Math.abs(b.left) < 0.5; }), '画面いっぱいの所は、横にずれない（引っこめたタブの所へ すべらない）');
    await T.shot(page, 'cine-844x390-settings');
    await page.click('#scSec-cine input[data-pref="cineAuto"]');
    T.ok(await page.evaluate(() => SC.app.S.prefs.cineAuto === false && JSON.parse(localStorage.getItem('bscene:prefs')).cineAuto === false), '「記録したら、自動で動画にもどる」を外す → 保存');
    await page.evaluate(() => BT.ui.closeSheet());
    // 自動でもどらない
    await playNow(page);
    await openRec(page);
    await page.click('#scPane-tap [data-opp="3"]');
    await T.sleep(400);
    s = await st(page);
    T.ok(s.drawer && s.paused, 'オフ：記録しても、タブは出たまま・止まったまま');
    await page.click('#scPane-tap [data-type="ft"]');
    await page.click('#scPane-tap [data-no="4"]');
    await T.sleep(300);
    T.ok((await st(page)).drawer, 'オフ：続けて記録できる');
    await page.click('#scCineBack');
    T.ok(await closedPlaying(page), '「✕ 動画にもどる」で、動画がまた動く（「記録」を押したときに動いていたので）');
    await pauseNow(page);
    await page.evaluate(() => { SC.app.S.prefs.cineAuto = true; SC.app.savePrefs(); });

    // ② 場面・③ スタッツ（タブの中で）
    T.section('② 場面・③ スタッツ（タブの中で）');
    await openRec(page);
    await page.click('#scTab-scenes');
    await page.waitForSelector('#snList .sn-row');
    await clearToasts(page);
    s = await st(page);
    T.ok(s.drawer && s.tab === 'scenes' && await page.isVisible('#scPane-scenes'), '② 場面のタブに切りかえられる');
    const sc = await paneCheck(page, '#scPane-scenes');
    T.ok(!sc.bad.length && !sc.paneH, `② 場面：はみ出さない・押す所は 40px 以上（${sc.pane.join('×')}）`, sc);
    await page.click('#snList .sn-row .sn-play');
    await page.waitForFunction(() => !SC.app.S.media.paused, null, { timeout: 5000 });
    await T.sleep(800);
    s = await st(page);
    T.ok(s.drawer && !s.paused && s.video.r <= s.side.l + 0.5 && s.video.w >= 380, '場面を押すと、左の動画で再生（タブは出たまま）');
    await T.sleep(3200);
    T.ok(!(await st(page)).hide, 'タブを出しているあいだは、上下の操作をかくさない');
    await T.shot(page, 'cine-844x390-drawer-scenes');
    await page.evaluate(() => SC.app.stopRange());
    await pauseNow(page);
    await page.click('#scCineBack');
    T.ok(!(await st(page)).drawer && (await st(page)).paused, '場面を見たあとで「✕ 動画にもどる」：勝手には動かさない');
    // 上の帯の得点 → ③ スタッツのタブが出る → 反省会の画面
    await page.click('#scScore');
    await T.sleep(300);
    s = await st(page);
    T.ok(s.drawer && s.tab === 'stats' && await page.isVisible('#scPane-stats'), '上の帯の得点を押すと、③ スタッツのタブが出る');
    await page.waitForSelector('#stOpenReport');
    await page.click('#stOpenReport');
    await page.waitForSelector('#stRTable');
    const rp = await page.evaluate(() => { const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2); const c = document.querySelector('#stRClose').getBoundingClientRect(); return { top: !!el.closest('#stReport'), close: c.right <= innerWidth && c.bottom <= innerHeight }; });
    T.ok(rp.top && rp.close, '反省会の画面：いちばん上に、画面いっぱい（閉じるも見える）', rp);
    await page.click('#stRClose');
    T.ok((await st(page)).drawer, '反省会の画面を閉じると、タブにもどる');
    await page.click('#scCineBack');
    T.ok(C.errors.length === 0, 'ページのエラーなし', C.errors);

    // 向きを変える
    T.section('向きを変える');
    await page.setViewportSize({ width: 390, height: 844 });
    await T.sleep(400);
    s = await st(page);
    T.ok(!s.cine && s.sideVis && !s.recVis && await page.isVisible('#scPane-' + s.tab), 'たてにすると、いつもの画面（タブが下に・「記録」ボタンはない）');
    T.ok(s.video.h <= 844 * 0.34 + 1 && s.video.w === 390 && s.side.t >= s.under.b - 0.5, `動画は上に（${Math.round(s.video.w)}×${Math.round(s.video.h)}）`, s);
    const tv = await page.evaluate(() => ['.sc-work', '.sc-bar', '.sc-video', '.sc-stage', '.sc-side'].map((q) => getComputedStyle(document.querySelector(q)).position).join(','));
    T.eq(tv, 'static,static,static,relative,static', 'たて：並べ方は、いつものまま');
    await page.setViewportSize(PH);
    await T.sleep(400);
    s = await st(page);
    T.ok(s.cine && !s.drawer && !s.sideVis && s.video.h >= PH.height - 1, '横にもどすと、また画面いっぱい');
    await openRec(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await T.sleep(400);
    s = await st(page);
    T.ok(!s.cine && !s.drawer && s.sideVis, 'タブを出したまま、たてにしても、いつもの画面');
    await page.setViewportSize(PH);
    await T.sleep(400);
    s = await st(page);
    T.ok(s.cine && !s.drawer && !s.sideVis, '横にもどすと、タブは引っこめた状態');
    // 設定で外す
    await page.click('#scSettings');
    await page.waitForSelector('#scSec-cine');
    await page.click('#scSec-cine input[data-pref="cine"]');
    await page.evaluate(() => BT.ui.closeSheet());
    s = await st(page);
    T.ok(!s.cine && s.sideVis && !s.recVis && s.video.r <= s.side.l + 1 && await page.isVisible('#scPane-tap [data-type="fg2"]'), '設定で外すと、すぐに いつもの横の画面（左に動画・右にタブ）');
    T.ok(await page.evaluate(() => JSON.parse(localStorage.getItem('bscene:prefs')).cine === false), '外したことを覚える');
    await page.evaluate(() => { SC.app.S.prefs.cine = true; SC.app.savePrefs(); });
    T.ok((await st(page)).cine, 'もどすと、また画面いっぱい');
    // ホームへ
    await page.click('#scHome');
    await page.waitForSelector('#scPick');
    T.ok(await page.evaluate(() => !document.querySelector('.sc-cine') && !document.querySelector('#scCineRec') && !SC.cine.active()), 'ホームへもどると、画面いっぱいは終わり');
    T.ok(C.errors.length === 0, 'ページのエラーなし', C.errors);
    await C.ctx.close();

    // 設定でオフ・iPad・パソコン・動画なし
    T.section('画面いっぱいにしないとき');
    for (const [name, vp, opts] of [['設定でオフ（844×390）', PH, { cine: true, prefs: { cine: false } }], ['iPad 横（1180×820）', { width: 1180, height: 820 }, { cine: true }], ['iPad 縦（820×1180）', { width: 820, height: 1180 }, { cine: true }], ['スマホ たて（390×844）', { width: 390, height: 844 }, { cine: true }],
      /* iPad：窓が小さい・画面を拡大・キーボードを出した、などで 高さが 520px 以下になっても、画面いっぱいにしない（端末の画面で決める） */
      ['iPad 横の小さい窓（1000×480・端末 1180×820）', { width: 1000, height: 480 }, { cine: true, screen: { width: 1180, height: 820 } }],
      ['iPad mini 横の小さい窓（860×500・端末 1133×744）', { width: 860, height: 500 }, { cine: true, screen: { width: 1133, height: 744 } }],
      ['iPad 横・画面を拡大（700×440・端末 1024×768）', { width: 700, height: 440 }, { cine: true, screen: { width: 1024, height: 768 } }]]) {
      const P = await T.open(browser, srv.url, vp, opts);
      await T.start(P.page, VID, {});
      const r = await st(P.page);
      T.ok(!r.cine && !r.active && r.sideVis && !(await P.page.$('#scCineRec')) && !(await P.page.$('#scCineHead')), `${name}：いつもの画面（何も足さない）`, r);
      T.ok(await P.page.isVisible('#tpRoot') && (await T.fits(P.page, '.tp-pt[data-type="fg2"]')).inside && (await T.fits(P.page, '.tp-nobtn, [data-no="7"]')).inside, `${name}：右に ① 記録が出たまま（「記録」ボタンを押さなくても、記録できる）`);
      { const before = (await T.game(P.page)).events.length; await P.page.click('.tp-pt[data-type="fg2"]'); await P.page.click('[data-no="7"]'); T.eq((await T.game(P.page)).events.length, before + 1, `${name}：そのまま 2P・#7 が記録できる`); }
      if (vp.width >= 860) await T.shot(P.page, 'cine-ipad-' + vp.width + 'x' + vp.height);
      T.ok(P.errors.length === 0, `${name}：ページのエラーなし`, P.errors);
      await P.ctx.close();
    }
    {
      // スマホは、これまでどおり（端末の画面の短いほうが 600px 未満）
      const P = await T.open(browser, srv.url, PH, { cine: true });
      T.ok(await P.page.evaluate(() => SC.cine.phone() && Math.min(screen.width, screen.height) < 600), 'スマホ（844×390）：スマホとして あつかう');
      await T.start(P.page, VID, {});
      T.ok(await P.page.evaluate(() => SC.cine.active()), 'スマホの横は、これまでどおり 画面いっぱい');
      await P.ctx.close();
      const Q = await T.open(browser, srv.url, { width: 1000, height: 480 }, { cine: true, screen: { width: 1180, height: 820 } });
      T.ok(await Q.page.evaluate(() => !SC.cine.phone()), 'iPad（端末 1180×820）：スマホとして あつかわない');
      await Q.ctx.close();
    }
    {
      // パソコンの、高さの低い窓（指で操作しない）
      const ctx = await browser.newContext({ viewport: { width: 1000, height: 480 }, hasTouch: false, isMobile: false, locale: 'ja-JP' });
      const pg = await ctx.newPage();
      await pg.goto(srv.url);
      await pg.waitForFunction(() => window.SC && SC.app && document.querySelector('#scPick'));
      await T.start(pg, VID, {});
      T.ok(!(await pg.evaluate(() => SC.cine.active())), 'パソコンの低い窓（1000×480・マウス）：画面いっぱいにしない');
      await ctx.close();
    }

    // 画面の大きさ（15人・全部オン）
    T.section('画面の大きさ（15人・全部オン）');
    for (const vp of [{ width: 667, height: 375 }, PH, { width: 932, height: 430 }]) {
      const name = `${vp.width}×${vp.height}`;
      const P = await T.open(browser, srv.url, vp, { cine: true, prefs: Object.assign({ hints: { scenes: true, cine: true } }) });
      await T.start(P.page, VID, { name: 'ミライ', opp: 'ヒガシ', nos: '4-18' });
      await P.page.waitForFunction(() => SC.cine.active());
      await T.seek(P.page, 30);
      let r = await st(P.page);
      T.ok(!r.hscroll && r.video.h >= vp.height - 1 && r.recVis && !(await P.page.evaluate(() => document.querySelector('#toasts').textContent.includes('画面いっぱいにしました'))), `${name}：画面いっぱい・はみ出さない（お知らせは、もう出さない）`, r);
      await openRec(P.page);
      r = await st(P.page);
      const pq = await paneCheck(P.page, '#scPane-tap');
      T.ok(!r.hscroll && !pq.bad.length && !pq.hidden.length && !pq.paneH && pq.scroll <= 1, `${name}：① 記録のボタンは 40px 以上・はみ出さない・すべらせずに全部押せる（${pq.pane.join('×')}・ボタン ${pq.n}・いちばん細い ${pq.minW}px・すべる ${pq.scroll}px）`, pq);
      T.ok(r.video.r <= r.side.l + 0.5 && r.video.t >= r.bar.b - 0.5 && r.video.b <= r.under.t + 0.5 && r.video.w >= 300 && r.video.h >= 150, `${name}：止めた動画は、左に全部見える（${Math.round(r.video.w)}×${Math.round(r.video.h)}）`, r);
      const ctl = await P.page.evaluate(() => { const L = Array.from(document.querySelectorAll('.sc-ctl .sc-tb')).map((b) => b.getBoundingClientRect()); const bar = Array.from(document.querySelectorAll('.sc-bar > *')).map((b) => b.getBoundingClientRect()); const side = SC.app.S.W.side.getBoundingClientRect().left; return { ok: L.every((b) => b.right <= side + 0.5 && b.height >= 35), barOk: bar.every((b) => b.right <= side + 0.5), minW: Math.round(Math.min(...L.map((b) => b.width))) }; });
      const tabs = await P.page.evaluate(() => Array.from(document.querySelectorAll('.sc-tab')).map((t) => { const b = t.querySelector('b').getBoundingClientRect(); return b.height < 26 && t.getBoundingClientRect().right <= innerWidth + 0.5; }));
      T.ok(tabs.every(Boolean), `${name}：タブの文字は1行・はみ出さない`, tabs);
      T.ok(ctl.ok && ctl.barOk, `${name}：再生のボタン・上の帯は、左の動画の所に収まる（いちばん細いボタン ${ctl.minW}px）`, ctl);
      await P.page.click('[data-type="fg2"]');
      const hv = await P.page.evaluate(() => { const e = document.querySelector('#tpHint'); const b = e.getBoundingClientRect(); return b.width > 0 && b.bottom <= innerHeight && document.querySelector('#tpCancel').getBoundingClientRect().right <= innerWidth; });
      T.ok(hv, `${name}：選びかけ（2P → 番号は？・やめる）が見える`);
      await T.shot(P.page, `cine-${vp.width}x${vp.height}-drawer`);
      await P.page.click('[data-no="18"]');
      T.ok(await P.page.waitForFunction(() => !SC.app.S.W.root.classList.contains('sc-drawer'), null, { timeout: 3000 }).then(() => true, () => false) && (await lastRec(P.page)).no === '18', `${name}：18 番で記録 → タブが引っこむ`);
      T.ok(P.errors.length === 0, `${name}：ページのエラーなし`, P.errors);
      await P.ctx.close();
    }
  } catch (err) { T.failed(err); } finally { await close(); }
  T.done();
})();
