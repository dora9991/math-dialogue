// 撮りながら記録（この端末のカメラ。js/sc-cam.js）を確かめる
//   node tests/e2e-cam.cjs [dev|built]    SHOTS=フォルダ で画面の写真
//   カメラは偽物（canvas の映像。コマに、そのときの時刻を 32 ビットの白黒で描く）。録った動画のコマを読んで、記録の時刻と動画の時刻が合うかを確かめる
//   ホーム →「撮りながら記録する」→ カメラ → ● 録画スタート → 記録（時刻は いま録っている所）→ ⏪ 10秒（すぐ見返す・見終わってライブ）
//   → ⏪ 直近の失点（新しい順に続けて）・連続失点 → 見返し中の記録は 見ている所 → ● ライブにもどる → ■ 止める → 撮影を再開（2本目）
//   → ホームから開き直す・読み込み直す（この端末の動画）→ 途中で閉じた録画を仕上げる → ⚙ 設定 → 試合を消すと動画も消える → 画面の大きさ
const fs = require('fs');
const path = require('path');
const T = require('./helpers.cjs');
const MODE = process.argv[2] || 'dev';
const text = (page, sel) => page.$eval(sel, (e) => e.textContent).catch(() => '');
const vis = (page, sel) => page.isVisible(sel).catch(() => false);
const clearToasts = (page) => page.evaluate(() => { document.querySelector('#toasts').innerHTML = ''; });
const st = (page) => page.evaluate(() => {
  const A = SC.app, m = A.S.media, c = SC.cam.state();
  return { live: !!(m && m.live), has: A.hasVideo(), now: A.now(), dur: A.dur(), rec: c.rec, camLive: c.live, recNow: SC.cam.now(), paused: m ? m.paused : null, snapEnd: A.S.snapEnd, n: A.S.game ? A.S.game.parts.length : 0, files: Array.from(A.S.files, Boolean) };
});

/* 偽のカメラ（basket-tap/tests/e2e-camera.cjs と同じ）：コマに Date.now() の下 32 ビットを白黒の 32 マスで描く */
function fakeCamera() {
  window.__camDeny = false;
  const md = navigator.mediaDevices;
  if (!md) return;
  md.getUserMedia = async (c) => {
    if (window.__camDeny) { const e = new Error('Permission denied'); e.name = 'NotAllowedError'; throw e; }
    const cv = document.createElement('canvas');
    cv.width = 640; cv.height = 360;
    const g = cv.getContext('2d');
    const draw = () => { const t = Date.now() % 4294967296; for (let i = 0; i < 32; i++) { g.fillStyle = Math.floor(t / 2 ** i) % 2 ? '#ffffff' : '#000000'; g.fillRect((i % 8) * 80, Math.floor(i / 8) * 90, 80, 90); } };
    draw();
    const timer = setInterval(draw, 8);
    const st = cv.captureStream(30);
    if (c && c.audio) {
      try { const ac = new AudioContext(); const o = ac.createOscillator(); const d = ac.createMediaStreamDestination(); o.connect(d); o.start(); d.stream.getAudioTracks().forEach((t) => st.addTrack(t)); } catch (e) { /* 音なし */ }
    }
    st.getVideoTracks()[0].addEventListener('ended', () => clearInterval(timer));
    window.__camStream = st;
    return st;
  };
}
/* いま出ている動画（見返し）のコマに描かれた時刻と、「録画を始めた時刻 ＋ 見ている所」のずれ（ミリ秒） */
const frameErr = (page) => page.evaluate(async () => {
  const A = SC.app, m = A.S.media, c = SC.cam.state();
  const v = m.el;
  await new Promise((r) => setTimeout(r, 120));
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(v, 0, 0, 640, 360);
  let low = 0;
  for (let i = 0; i < 32; i++) { const px = g.getImageData((i % 8) * 80 + 40, Math.floor(i / 8) * 90 + 45, 1, 1).data; if ((px[0] + px[1] + px[2]) / 3 > 127) low += 2 ** i; }
  const p = A.S.game.parts[m.part];
  const meta = await BT.vstore.getVideo(p.vid);
  const expect = meta.startedAt + v.currentTime * 1000;
  const hi = Math.floor(expect / 4294967296);
  const drawn = [hi - 1, hi, hi + 1].map((k) => k * 4294967296 + low).reduce((a, b) => (Math.abs(b - expect) < Math.abs(a - expect) ? b : a));
  return { err: Math.round(drawn - expect), local: +v.currentTime.toFixed(2), part: m.part, rec: !!c.rec };
});
const near = (a, b, d) => Math.abs(a - b) <= (d || 0.35);

(async () => {
  const { browser, srv, close } = await T.launch(MODE);
  try {
    T.section(`${MODE === 'built' ? '1ファイル版' : '開発版'}・ホーム → 撮りながら記録する（スマホ 390×844）`);
    const { ctx, page, errors } = await (async () => {          // （T.open と同じ設定に、偽のカメラを足す）
      const r = await T.open(browser, srv.url, { width: 390, height: 844 });
      await r.ctx.addInitScript(fakeCamera);
      await r.ctx.grantPermissions(['camera', 'microphone']).catch(() => {});
      await r.page.reload();
      await r.page.waitForFunction(() => window.SC && SC.app && document.querySelector('#scPick'));
      return r;
    })();
    await page.waitForSelector('#scCamNew');
    T.ok((await text(page, '#scCamNew')).includes('撮りながら記録する'), 'ホームに「📹 撮りながら記録する」');
    T.ok(await page.evaluate(() => BT.vstore.DB === 'bscene-media'), '撮った動画の保存先は bscene-media（もとの「バスケ タップ記録」の btap-media とは別）');
    await T.shot(page, 'cam-home');
    await page.click('#scCamNew');
    await page.waitForSelector('#scCamPicked');
    T.ok((await text(page, '#sheet')).includes('撮りながら記録する試合') && (await text(page, '#scStart')).includes('カメラを開く') && !(await page.$('#scJoin')), '小窓：「撮りながら記録する試合」・「📹 カメラを開く」（前の試合に つなぐ は出ない）');
    await page.fill('#scTeamName', 'ミライ');
    await page.fill('#scTeamNos', '4-15');
    await page.fill('#scOppName', 'ヒガシ');
    await T.shot(page, 'cam-sheet');
    await page.click('#scStart');
    await page.waitForSelector('#scRecStart', { state: 'visible', timeout: 8000 });
    await page.waitForFunction(() => { const v = document.querySelector('#scLiveVideo'); return v && v.readyState >= 2 && v.videoWidth > 0; }, null, { timeout: 5000 });
    let s = await st(page);
    let g = await T.game(page);
    T.ok(g.cam === true && s.live && s.camLive && !s.rec && !s.has, '試合（cam: true）を作って、カメラの映像（ライブ）。まだ録画していない');
    T.ok(await page.evaluate(() => document.querySelector('#scWork').classList.contains('sc-islive')) && !(await vis(page, '#scSeek')) && !(await vis(page, '.sc-ctl')), 'ライブのあいだは、位置のバー・再生のボタンを出さない');
    T.ok((await text(page, '#scCamBar')).includes('録画スタート') && !/null|undefined/.test(await text(page, '#scCamBar')), '動画の下に「「● 録画スタート」で、録画と記録を始めます」（よけいな文字なし）');
    await T.shot(page, 'cam-ready');
    // 録画の前に記録しようとすると
    await clearToasts(page);
    await page.click('[data-opp="2"]');
    await T.sleep(200);
    T.ok((await text(page, '#toasts')).includes('録画スタート') && (await T.game(page)).events.filter((e) => e.type !== 'period').length === 0, '録画の前に記録しようとすると「先に「● 録画スタート」を押してください」（記録しない）');

    T.section('● 録画スタート → 記録（時刻は、いま録っている所）');
    await page.click('#scRecStart');
    await page.waitForFunction(() => SC.cam.state().rec, null, { timeout: 5000 });
    g = await T.game(page);
    T.ok(g.parts.length === 1 && /^v/.test(g.parts[0].vid || '') && g.parts[0].duration == null && /_動画1\.(mp4|webm)$/.test(g.parts[0].name), '録画を始めると、1本目の動画（vid・名前。長さは止めたときに決まる）', g.parts);
    await T.sleep(1300);
    T.ok(await vis(page, '#scRecBadge') && /録画 0:0[1-2]/.test(await text(page, '#scRecBadge')) && (await text(page, '#scRecClock')).includes('録画'), '映像の左上に「● 録画 0:01」・下の帯にも時計');
    T.ok(await vis(page, '#scReplay') && await vis(page, '#scLost') && await vis(page, '#scRecStop'), '下の帯：⏪ 10秒・⏪ 直近の失点・■');
    await T.sleep(700);
    const t1 = (await st(page)).recNow;
    await page.click('[data-type="fg2"]'); await page.click('[data-no="7"]');
    await T.sleep(900);
    await page.click('[data-opp="2"]');
    await T.sleep(900);
    await page.click('[data-opp="3"]');
    await T.sleep(900);
    await page.click('[data-opp="2"]');
    g = await T.game(page);
    let ps = T.plays(g);
    T.ok(ps.length === 4 && near(ps[0].t, t1, 0.4) && ps.every((e, i) => i === 0 || e.t > ps[i - 1].t + 0.6) && ps[3].t <= (await st(page)).recNow + 0.05, '記録の時刻は、いま録っている所（録画のはじめから の秒）', ps.map((e) => e.t));
    await page.waitForSelector('#scRun', { state: 'visible' });
    T.ok((await text(page, '#scRun')).includes('連続失点 7'), '上の帯に「連続失点 7」（自分のチームの得点のあと、相手が 2+3+2）');
    T.ok((await text(page, '#scLost')).replace(/\s+/g, '').includes('直近の失点3'), '「⏪ 直近の失点 3」');
    await T.shot(page, 'cam-rec');
    T.ok(!errors.length, 'エラーなし', errors);

    T.section('⏪ 10秒：録画は止めずに、すぐ見返す → 見終わったら ライブ');
    await T.sleep(1500);
    const before = await st(page);
    const tc = Date.now();
    await page.click('#scReplay');
    await page.waitForFunction(() => { const m = SC.app.S.media; return m && !m.live && SC.app.hasVideo() && !m.paused; }, null, { timeout: 8000 });
    const lag = Date.now() - tc;
    s = await st(page);
    T.ok(s.rec && !s.live && s.files[0] && s.snapEnd > before.recNow - 3.5, '録画は続いたまま、いままでの動画で見返す', { s, before });
    T.ok(s.now >= Math.max(0, before.recNow - 10.3) && s.now <= before.recNow + 0.5, 'いまの 10秒前から再生', { now: s.now, recNow: before.recNow });
    T.ok(lag < 4000, `押してから 再生まで ${lag}ms（ここでは 4秒より短い）`);
    T.ok(await vis(page, '#scGoLive') && (await text(page, '#scRevNote')).includes('見ている所'), '見返し中は「● ライブにもどる」・「記録の時刻は、見ている所」');
    const fe = await frameErr(page);
    T.ok(Math.abs(fe.err) <= 120, `見返しの動画のコマの時刻 ＝ 録画のはじめ ＋ 見ている所（ずれ ${fe.err}ms）`, fe);
    await T.shot(page, 'cam-replay');
    await page.waitForFunction(() => SC.app.S.media && SC.app.S.media.live, null, { timeout: 16000 });
    s = await st(page);
    T.ok(s.live && s.rec && !!(await page.$('#scRecClock')) && await vis(page, '#scRecBadge'), '見終わったら、ライブにもどる（録画は続いている。せまい画面では、録画の時計は 映像の左上だけ）');

    T.section('⏪ 直近の失点：新しい順に続けて見る');
    await page.click('#scLost');
    await page.waitForSelector('#snTitle');
    T.ok((await text(page, '#snTitle')).includes('直近の失点 3本（新しい順）'), '② 場面に「直近の失点 3本（新しい順）」');
    const want = ps.filter((e) => e.team === 1).sort((a, b) => b.t - a.t).map((e) => e.id);
    T.eq(await page.$$eval('#snList .sn-row', (els) => els.map((e) => e.dataset.id)), want, '並びは 新しい順');
    await page.waitForFunction(() => { const m = SC.app.S.media; return m && !m.live && !m.paused; }, null, { timeout: 8000 });
    s = await st(page);
    const first = ps.filter((e) => e.team === 1).sort((a, b) => b.t - a.t)[0];
    T.ok(s.now >= first.t - 6 && s.now <= first.t + 3, 'いちばん新しい失点から再生', { now: s.now, t: first.t });
    T.ok(await vis(page, '#snReelBar') || (await text(page, '#snReelPos')).includes('/'), '続けて再生のバー');
    await T.shot(page, 'cam-lost');
    await page.click('#snReelStop').catch(() => {});
    await T.sleep(200);

    T.section('見返し中の記録は、見ている所の時刻');
    await page.click('#scTab-tap');
    await T.seek(page, 2);
    await page.waitForFunction(() => SC.app.hasVideo() && !SC.app.S.media.live, null, { timeout: 8000 });
    s = await st(page);
    await page.click('[data-opp="1"]');
    g = await T.game(page);
    let lastE = T.plays(g).slice().sort((a, b) => b.id.localeCompare(a.id, 'en', { numeric: true }))[0];
    T.ok(lastE.type === 'ft' || lastE.team === 1, '相手の +1 を記録', lastE);
    T.ok(near(lastE.t, s.now, 0.15) && lastE.t < 3, `時刻は 見ている所（${lastE.t}秒。いま録っている所ではない）`, { t: lastE.t, now: s.now });
    await page.click('#tpUndo').catch(async () => { await page.evaluate(() => { const g = SC.app.S.game; const e = g.events[g.events.length - 1]; BT.removeEvent(g, e.id); SC.app.save(); }); });
    await T.sleep(200);
    T.ok(T.plays(await T.game(page)).length === 4, '（取り消し）');
    await page.click('#scGoLive');
    await page.waitForFunction(() => SC.app.S.media && SC.app.S.media.live, null, { timeout: 4000 });
    await T.sleep(200);
    T.ok((await st(page)).live && await vis(page, '#scLiveVideo') && await page.evaluate(() => !document.querySelector('#scLiveVideo').paused), '「● ライブにもどる」で、カメラの映像（動いている）');
    // ① 記録の「▶ 見る」（ライブから）：見終わったらライブ
    await page.click('#tpWatch');
    await page.waitForFunction(() => { const m = SC.app.S.media; return m && !m.live && !m.paused; }, null, { timeout: 8000 });
    T.ok(true, '① 記録の「▶ 見る」：その場面を見返す');
    await page.waitForFunction(() => SC.app.S.media && SC.app.S.media.live, null, { timeout: 15000 });
    T.ok((await st(page)).live, '見終わったら、ライブにもどる');
    T.ok(!errors.length, 'エラーなし', errors);

    T.section('■ 止める → 動画が仕上がる → 撮影を再開（2本目）');
    const recLen = (await st(page)).recNow;
    await page.click('#scRecStop');
    await page.waitForSelector('#sheet .btn.primary');
    T.ok((await text(page, '#sheet')).includes('録画を止めますか'), '止める前に聞く');
    const ts = Date.now();
    await page.click('#sheet .btn.primary');
    await page.waitForFunction(() => !SC.cam.state().rec && SC.app.hasVideo() && !SC.app.S.media.live, null, { timeout: 15000 });
    const stopMs = Date.now() - ts;
    g = await T.game(page);
    const v1 = await page.evaluate((vid) => BT.vstore.getVideo(vid).then((v) => ({ status: v.status, plan: !!v.plan, duration: v.duration, ext: v.ext })), g.parts[0].vid);
    T.ok(g.parts[0].duration > 0 && near(g.parts[0].duration, recLen, 1.6) && v1.status === 'done' && (v1.plan || v1.ext === 'webm'), `止めると、1本目の長さが決まる（${g.parts[0].duration}秒・保存した動画も仕上がり）`, { parts: g.parts, v1 });
    T.ok(stopMs < 5000, `止めて 見返せるまで ${stopMs}ms`);
    await page.waitForSelector('#scSeek', { state: 'visible', timeout: 2000 }).catch(() => {});          // （動画がつながった次の描画で出る）
    T.ok(await vis(page, '#scCamResume') && await vis(page, '#scSeek'), '止めたあとは、ふつうの見返し（位置のバー）・「📹 撮影を再開」');
    s = await st(page);
    T.ok(near(s.dur, g.parts[0].duration, 0.2), 'ぜんぶの長さ ＝ 1本目の長さ', s);
    await T.shot(page, 'cam-stopped');
    await page.click('#scCamResume');
    await page.waitForSelector('#scRecStart', { state: 'visible', timeout: 6000 });
    await page.click('#scRecStart');
    await page.waitForFunction(() => SC.cam.state().rec, null, { timeout: 5000 });
    g = await T.game(page);
    T.ok(g.parts.length === 2 && g.parts[1].vid && g.parts[1].vid !== g.parts[0].vid && /_動画2\./.test(g.parts[1].name), '撮影を再開すると、2本目の動画', g.parts);
    await T.sleep(2200);
    await page.click('[data-opp="2"]');
    g = await T.game(page);
    lastE = T.plays(g)[T.plays(g).length - 1];
    T.ok(lastE.t > g.parts[0].duration + 1.5 && lastE.t < g.parts[0].duration + 3.5, `2本目の記録の時刻は、通しの時刻（1本目の長さ ${g.parts[0].duration} の続き：${lastE.t}）`);
    await T.sleep(1500);
    // 2本目の途中を見返す
    await page.click('#scReplay');
    await page.waitForFunction(() => { const m = SC.app.S.media; return m && !m.live && SC.app.hasVideo() && !m.paused; }, null, { timeout: 8000 });
    s = await st(page);
    const fe2 = await frameErr(page);
    T.ok(s.files[0] && s.files[1] && fe2.part === 1 && Math.abs(fe2.err) <= 120, `2本目を見返す（1本目も つながったまま・コマのずれ ${fe2.err}ms）`, { s, fe2 });
    await page.evaluate(() => SC.cam.stop());
    await page.waitForFunction(() => !SC.cam.state().rec && SC.app.hasVideo() && !SC.app.S.media.live, null, { timeout: 15000 });
    g = await T.game(page);
    T.ok(g.parts[1].duration > 2.5, '2本目も、止めると長さが決まる', g.parts);
    const total = Math.round((g.parts[0].duration + g.parts[1].duration) * 10) / 10;
    T.ok(near((await st(page)).dur, total, 0.2), `ぜんぶの長さ ${total}秒`);
    T.ok(!errors.length, 'エラーなし', errors);

    T.section('ホームから開き直す・読み込み直す（この端末の動画）');
    await page.click('#scHome');
    await page.waitForSelector('#scGames');
    T.ok((await text(page, `.sc-game[data-id="${g.id}"]`)).includes('📹 撮りながら記録'), 'ホームの一覧に「・📹 撮りながら記録」');
    await page.click(`.sc-game[data-id="${g.id}"]`);
    await page.waitForFunction(() => SC.app.hasVideo() && SC.app.S.files.filter(Boolean).length === 2, null, { timeout: 10000 });
    s = await st(page);
    T.ok(!s.live && !s.rec && near(s.dur, total, 0.2), '開き直すと、この端末の 2本の動画で見返せる（カメラは開かない）', s);
    await T.seek(page, g.parts[0].duration + 1);
    T.ok((await page.evaluate(() => SC.app.S.media.part)) === 1, '2本目の所へ動ける');
    await page.reload();
    await page.waitForSelector('#scGames');
    await page.click(`.sc-game[data-id="${g.id}"]`);
    await page.waitForFunction(() => SC.app.hasVideo() && SC.app.S.files.filter(Boolean).length === 2, null, { timeout: 10000 });
    T.ok(true, 'ページを読み込み直しても、動画は残っている');

    T.section('録画の途中でページが閉じた → 開き直すと仕上げる');
    await page.click('#scCamResume');
    await page.waitForSelector('#scRecStart', { state: 'visible', timeout: 6000 });
    await page.click('#scRecStart');
    await page.waitForFunction(() => SC.cam.state().rec, null, { timeout: 5000 });
    await T.sleep(3200);
    await page.reload();          // （止めずに閉じる）
    await page.waitForSelector('#scGames');
    await page.click(`.sc-game[data-id="${g.id}"]`);
    await page.waitForFunction(() => SC.app.hasVideo() && SC.app.S.files.filter(Boolean).length === 3, null, { timeout: 15000 });
    g = await T.game(page);
    const v3 = await page.evaluate((vid) => BT.vstore.getVideo(vid).then((v) => v && v.status), g.parts[2].vid);
    T.ok(g.parts.length === 3 && g.parts[2].duration >= 1.5 && v3 === 'done', `途中で閉じた 3本目も、仕上げて つなぐ（${g.parts[2].duration}秒）`, g.parts);

    T.section('⚙ 設定の「🎬 動画」');
    await page.click('#scSettings');
    await page.waitForSelector('#setCamParts');
    T.ok((await page.$$('#setCamParts [data-campart]')).length === 3 && (await page.$$('#setCamParts [data-camsave]')).length === 3, '撮った動画 3本（それぞれ「保存」）');
    T.ok(await page.$('#setCamResume') && await page.$('[data-camq="1080"]') && (await text(page, '#sheet')).includes('どこにも送りません'), '撮影を再開・画質・「どこにも送りません」');
    await page.waitForFunction(() => /保存場所/.test((document.querySelector('#setCamSpace') || {}).textContent || ''), null, { timeout: 4000 }).catch(() => {});
    await T.shot(page, 'cam-settings');
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }), page.click('[data-camsave="0"]')]);
    T.ok(/_動画1\.(mp4|webm)$/.test(dl.suggestedFilename()), `保存：${dl.suggestedFilename()}`);

    T.section('試合を消すと、撮った動画も消える');
    const gid = g.id;
    await page.click('#setDelGame');
    T.ok((await text(page, '#sheet')).includes('撮った動画も消えます'), '消す前に「撮った動画も消えます」');
    await page.click('#sheet .danger-fill');
    await page.waitForSelector('#scCamNew');
    await page.waitForFunction((id) => BT.vstore.videosOf(id).then((l) => l.length === 0), gid, { timeout: 6000 }).catch(() => {});
    T.ok(await page.evaluate((id) => BT.vstore.videosOf(id).then((l) => l.length === 0), gid), 'この端末に保存した動画も消えた');
    T.ok(!errors.length, 'エラーなし', errors);
    await ctx.close();

    T.section('画面の大きさ（録画中・ライブ）');
    for (const [w, hgt, name, cine] of [[390, 844, 'phone', false], [844, 390, 'phone-land', true], [1180, 820, 'ipad', false]]) {
      const r = await T.open(browser, srv.url, { width: w, height: hgt }, { cine, screen: cine ? { width: 390, height: 844 } : undefined });
      await r.ctx.addInitScript(fakeCamera);
      await r.page.reload();
      await r.page.waitForSelector('#scCamNew');
      await r.page.click('#scCamNew');
      await r.page.waitForSelector('#scStart');
      await r.page.fill('#scTeamNos', '4-15');
      await r.page.click('#scStart');
      await r.page.waitForSelector('#scRecStart', { state: 'visible', timeout: 8000 });
      T.ok((await T.fits(r.page, '#scRecStart')).inside, `${name}：「● 録画スタート」が画面の中`);
      await T.shot(r.page, `cam-${name}-ready`);
      await r.page.click('#scRecStart');
      await r.page.waitForFunction(() => SC.cam.state().rec, null, { timeout: 5000 });
      await T.sleep(1200);
      if (!cine) {
        await r.page.click('[data-opp="3"]'); await r.page.click('[data-opp="3"]');
        await T.sleep(300);
        const f = await T.fits(r.page, '#scCamBar');
        T.ok(!f.hscroll && f.inside, `${name}：はみ出さない・動画の下の帯は画面の中`, f);
        T.ok((await T.fits(r.page, '#scRun')).inside && await vis(r.page, '#scRun'), `${name}：上の帯の「連続失点 6」も画面の中`);
      } else {
        const f = await T.fits(r.page);
        T.ok(!f.hscroll && await r.page.evaluate(() => document.querySelector('#scWork').classList.contains('sc-cine')), `${name}：スマホの横（動画を画面いっぱい）でも はみ出さない`, f);
      }
      await T.shot(r.page, `cam-${name}-rec`);
      await r.page.evaluate(() => SC.cam.stop());
      T.ok(!r.errors.length, `${name}：エラーなし`, r.errors);
      await r.ctx.close();
    }

    T.section('カメラを使えないとき');
    {
      const r = await T.open(browser, srv.url, { width: 390, height: 844 });
      await r.ctx.addInitScript(fakeCamera);
      await r.ctx.addInitScript(() => { window.__camDeny = true; });
      await r.page.reload();
      await r.page.waitForSelector('#scCamNew');
      await r.page.click('#scCamNew');
      await r.page.waitForSelector('#scStart');
      await r.page.click('#scStart');
      await r.page.waitForSelector('#scCamOpen', { state: 'visible', timeout: 6000 });
      await T.sleep(300);
      T.ok((await text(r.page, '#toasts')).includes('許可されていません') && (await text(r.page, '#scLiveOver')).includes('許可されていません'), 'カメラを断られたら「カメラの使用が許可されていません…」・「📹 カメラを開く」');
      await T.shot(r.page, 'cam-denied');
      await r.ctx.close();
    }
  } catch (e) { T.failed(e); }
  await close();
  T.done();
})();
