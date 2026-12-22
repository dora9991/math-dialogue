// モチベーションビデオ（js/sc-motiv.js・js/sc-tune.js）：おまかせ・直す・見る・動画にする（絵・音・長さ）・自分の曲・ほかの試合・やめる・もとの再生に戻る・画面の大きさ
//   node tests/e2e-motiv.cjs [dev|built]    SHOTS=フォルダ で画面の写真
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const T = require('./helpers.cjs');
const MODE = process.argv[2] || 'dev';
const PREFS = { hints: { scenes: true } };
const text = (page, sel) => page.textContent(sel).then((s) => (s || '').replace(/\s+/g, ' ').trim());
const seed = (page, list) => page.evaluate((L) => { const g = SC.app.S.game, ps = g.teams[0].players; [['7', 'たけし'], ['4', 'ゆうと']].forEach(([n, m]) => { const p = ps.find((x) => x.no === n); if (p) p.name = m; }); L.forEach(([t, type, no]) => BT.addEvent(g, { t, type, team: 0, no })); SC.app.save(); }, list);
const PLAYS = [[10, 'fg2', '7'], [20, 'fg3', '4'], [21, 'ast', '5'], [30, 'stl', '7'], [45, 'fg2', '7'], [60, 'blk', '8'], [80, 'fg2', '5'], [100, 'fg3', '7']];
const plan = (page) => page.evaluate(() => { const P = SC.motiv.plan(); return { secs: P.secs, clips: P.clips.map((c) => c.key.split(':')[1]), segs: P.segs.map((s) => (s.k === 'card' ? s.kind : 'clip')) }; });
/* テストを早くするため、言葉と場面を短く */
const quick = (page) => page.evaluate(() => { const C = SC.motiv.core; C.CARD.open = C.CARD.word = C.CARD.end = 1; Object.values(C.THEMES).forEach((t) => { t.before = 1.4; t.after = 0.6; }); });
const db = (file, af) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-vn', '-af', (af ? af + ',' : '') + 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }); const m = /mean_volume: (-?[\d.]+)/.exec(r.stderr); return m ? +m[1] : -99; };
async function make(page, name) {
  await page.click('#mvMake');
  await page.waitForSelector('#mvSave', { timeout: 60000 });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#mvSave')]);
  const raw = path.join(T.WORK, `${name}-${MODE}-raw`), out = path.join(T.WORK, `${name}-${MODE}.mp4`);
  await dl.saveAs(raw);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', raw, '-r', '30', '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'aac', out]);
  const len = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString();
  return { out, len, file: dl.suggestedFilename() };
}
const px = (file, t, x, y) => { const b = execFileSync('ffmpeg', ['-loglevel', 'error', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', `crop=8:8:iw*${x}:ih*${y},scale=1:1`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']); return [b[0], b[1], b[2]]; };

(async () => {
  const { browser, srv, close } = await T.launch(MODE);
  const VID = await T.video('g120.mp4', 120), VID2 = await T.video('mv40.mp4', 40);
  const SONG = path.join(T.WORK, 'song.wav');
  if (!fs.existsSync(SONG)) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'sine=frequency=3000:duration=20', '-ar', '44100', SONG]);

  /* ---------- 1つの試合で ---------- */
  async function one() {
    const { ctx, page, errors } = await T.open(browser, srv.url, { width: 390, height: 844 }, { prefs: PREFS });
    await T.start(page, VID, { name: 'ミライ', opp: 'ヒガシ' });
    await quick(page);
    await page.click('#scTab-scenes');
    T.ok(!(await page.$('#snMotiv')), '記録がないときは、ボタンを出さない');
    await seed(page, PLAYS);
    await page.click('#snMotiv');
    await page.waitForSelector('#mvScreen');
    let P = await plan(page);
    T.ok(P.segs[0] === 'open' && P.segs[P.segs.length - 1] === 'end' && P.clips.length >= 4, '開いたら、もうできている（はじめの言葉・場面・おわりの言葉）', P);
    T.eq([await page.inputValue('#mvOpen'), await page.inputValue('#mvSub')], ['ミライ', 'vs ヒガシ'], 'はじめの言葉：チーム名と相手');
    T.ok(await page.evaluate(() => { const c = document.querySelector('#mvCanvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 40) if (d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240) n++; return n > 50; }), '見本に、はじめの言葉が出ている');
    await T.shot(page, 'motiv-open');

    // 感じ・長さ・だれの
    await page.fill('#mvWord0', '声で 勝とう');
    await page.click('[data-mvtheme="fun"]');
    T.eq([await page.inputValue('#mvWord0'), await page.inputValue('#mvEnd')], ['声で 勝とう', '次も みんなで 楽しもう！'], '感じを変えると、言葉も変わる（自分で直した言葉は そのまま）');
    await page.click('[data-mvlen="60"]');
    T.eq([await page.$$eval('#mvWords input', (e) => e.length), (await plan(page)).segs.filter((x) => x === 'word').length], [5, 2], '60秒：あいだの言葉は 2つ');
    await page.click('[data-mvlen="30"]');
    await page.click('[data-mvwho="7"]');
    T.eq([await page.inputValue('#mvOpen'), (await plan(page)).clips], ['#7 たけし', ['e2', 'e5', 'e6', 'e9']], '#7：その選手の場面だけ・はじめの言葉も 名前に');
    await page.click('[data-mvwho="all"]');
    T.eq(await page.inputValue('#mvOpen'), 'ミライ', 'チームに戻すと、チーム名に');
    // 場面を自分で
    const n0 = (await plan(page)).clips.length;
    await page.click('.mv-row[aria-pressed="true"]');
    T.ok((await plan(page)).clips.length === n0 - 1 && await page.isVisible('#mvAuto'), '場面を押すと外れる・「おまかせに戻す」が出る');
    await page.click('#mvAuto');
    T.eq((await plan(page)).clips.length, n0, 'おまかせに戻す');
    await page.evaluate(() => { const want = ['e3', 'e7']; const g = SC.app.S.game; g.motiv.ids = want.map((x) => g.id + ':' + x); });
    await page.click('#mvClose');
    T.ok(!(await page.$('#mvScreen')), '✕ とじる');
    await page.click('#snMotiv');
    T.eq([(await plan(page)).clips, await page.inputValue('#mvWord0')], [['e3', 'e7'], '声で 勝とう'], '開き直しても、選んだ場面と 言葉が残っている');

    // 見る
    await page.click('#mvPlay');
    await page.waitForFunction(() => { const j = SC.motiv.state().job; return j && j.i === 0; }, null, { timeout: 15000, polling: 30 });
    T.ok(await page.$eval('.mv-row.on', (e) => e.dataset.mv.endsWith(':e3')) && (await text(page, '#mvPlay')) === '■ とめる', '「▶ 見る」：いまの場面の行が光る');
    await page.waitForFunction(() => { const s = SC.motiv.state(); return s.job && SC.app.S.media.rate === 0.5; }, null, { timeout: 15000, polling: 15 }).then(() => T.ok(true, '決まる所は スロー（×0.5）'));
    await page.click('#mvPlay'); await T.sleep(200);
    T.ok(await page.evaluate(() => !SC.motiv.state().job && SC.app.S.media.paused && SC.app.S.media.rate === 1), '■ で止まる・速さは もとに');

    // 動画にする
    const secs = (await plan(page)).secs;
    const r = await make(page, 'mv-one');
    T.ok(/_ミライ_モチベーションビデオ\.(mp4|webm)$/.test(r.file), 'ファイルの名前', r.file);
    T.ok(Math.abs(r.len - secs) < 1.2, `長さ：${secs} 秒の予定 → ${r.len.toFixed(1)} 秒`);
    const c0 = px(r.out, 0.6, 0.02, 0.05), c1 = px(r.out, 2.2, 0.05, 0.5);
    T.ok(c0[0] > 200 && c0[1] > 150 && c0[2] < 200 && c1[0] > 200 && c1[1] < 60, '絵：はじめは「楽しい」の明るい色 → 場面の映像', [c0, c1]);
    const v = db(r.out), hi = db(r.out, 'bandpass=f=3000:width_type=h:w=60');
    T.ok(v > -40, `音：内蔵の曲が入っている（${v} dB）`);
    T.ok(await page.isVisible('#mvOut') && !(await page.isVisible('#mvCanvas')), 'できた動画を、その場で見られる');
    await T.shot(page, 'motiv-done');
    await page.click('#mvAgain');
    T.ok(await page.isVisible('#mvMake') && !(await page.$('#mvOut')), '「直す」で、もとの画面に');

    // 自分の曲
    const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-mvtune="own"]')]);
    await fc.setFiles(SONG);
    await page.waitForSelector('#mvAt');
    T.eq(await page.evaluate(() => { const s = SC.motiv.state().song; return [s.name, Math.round(s.secs)]; }), ['song', 20], '自分の曲を選ぶ（20秒の wav）');
    await page.$eval('#mvAt', (e) => { e.value = 5; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); });
    T.eq([await text(page, '#mvAtV'), await page.evaluate(() => SC.motiv.state().song.at)], ['0:05', 5], '「曲のここから」');
    await page.click('[data-mvtheme="heart"]');
    const r2 = await make(page, 'mv-song');
    const hi2 = db(r2.out, 'bandpass=f=3000:width_type=h:w=60');
    T.ok(hi2 > -30 && hi2 > hi + 12, `できた動画に、自分の曲（3000Hz）が入っている（内蔵の曲 ${hi} dB → ${hi2} dB）`);

    // 途中でやめる
    await page.click('#mvAgain');
    await page.click('#mvMake');
    await page.waitForSelector('#mvStop');
    T.ok(await page.evaluate(() => document.querySelector('.mv-opts').inert), '作っているあいだは、設定を さわれない');
    await T.sleep(500);
    await page.click('#mvStop'); await T.sleep(400);
    T.ok(await page.isVisible('#mvMake') && await page.evaluate(() => !SC.motiv.state().out && !SC.motiv.state().job), '「やめる」で、もとの画面に（動画は残らない）');
    await page.click('#mvMake'); await page.waitForSelector('#mvStop'); await T.sleep(300);
    await page.click('#mvClose');
    T.ok(await page.isVisible('#mvScreen') && await page.evaluate(() => BT.ui.sheetOpen()), '作っている途中で とじると、たしかめる');
    await page.click('#sheet .danger-fill'); await T.sleep(400);
    T.ok(!(await page.$('#mvScreen')), '「やめる」で とじる');

    // もとの再生
    await page.click('#snList .sn-row[data-id="e2"] .sn-play');
    await page.waitForFunction(() => !SC.app.S.media.paused);
    T.ok(await page.evaluate(() => SC.app.S.media.rate === 1 && !!SC.app.S.media._actx && SC.app.S.media._actx.state === 'running'), 'とじたあと、場面の再生は ふつうにできる');
    await page.evaluate(() => { SC.app.stopRange(); SC.app.pause(); });
    await page.click('#snMotiv'); await page.waitForSelector('#mvScreen');
    await page.evaluate(() => history.back()); await T.sleep(300);
    T.ok(!(await page.$('#mvScreen')) && await page.evaluate(() => SC.app.S.view !== 'home'), '端末の「戻る」で とじる（ホームへは行かない）');
    T.eq(errors, [], 'エラーなし');
    await ctx.close();
  }

  /* ---------- ほかの試合も入れる（動画を この端末に残した試合） ---------- */
  async function two() {
    const { ctx, page, errors } = await T.open(browser, srv.url, { width: 820, height: 1180 }, { prefs: PREFS, keep: true });
    const kept = () => page.waitForFunction(() => SC.keep.has(SC.app.S.game.id), null, { timeout: 20000 });
    await T.start(page, VID2, { name: 'ミライ', opp: 'ミナミ' });
    await seed(page, [[10, 'fg3', '4'], [25, 'stl', '8']]);
    await kept();
    await page.click('#scHome'); await page.waitForSelector('#scPick');
    await T.start(page, VID, { name: 'ミライ', opp: 'ヒガシ' });
    await quick(page);
    await seed(page, [[20, 'fg3', '7'], [60, 'blk', '5']]);
    await kept();
    await page.click('#scTab-scenes'); await page.click('#snMotiv'); await page.waitForSelector('#mvGames');
    T.ok((await text(page, '#mvGames')).includes('vs ミナミ'), '「試合」：動画を残した ほかの試合が並ぶ', await text(page, '#mvGames'));
    await page.click('[data-mvgame]');
    await page.waitForFunction(() => SC.motiv.state().more === 1 && SC.motiv.state().own, null, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('.mv-row').length === 4);
    T.eq(await page.$$eval('.mv-row', (e) => e.map((x) => [x.querySelector('small').textContent, x.querySelectorAll('small')[1].textContent])), [['vs ヒガシ', '0:20'], ['vs ヒガシ', '1:00'], ['vs ミナミ', '0:10'], ['vs ミナミ', '0:25']], '2つの試合の場面が並ぶ（それぞれの試合の時刻）');
    await T.shot(page, 'motiv-games');
    const secs = (await plan(page)).secs, r = await make(page, 'mv-two');
    T.ok(Math.abs(r.len - secs) < 2, `2試合分の動画（${secs} → ${r.len.toFixed(1)} 秒）`);
    const at = await page.evaluate(() => { let s = 0; const o = []; SC.motiv.plan().segs.forEach((x) => { if (x.k === 'clip') o.push([s + x.dur / 2, x.t0]); s += x.dur; }); return o; });
    if (T.SHOTS) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(at[2][0]), '-i', r.out, '-frames:v', '1', path.join(T.SHOTS, 'motiv-two.png')]);
    T.ok(px(r.out, at[2][0], 0.05, 0.4)[0] > 180 && at[2][1] > 120, '3つめの場面は、もう1つの試合の映像', [at, px(r.out, at[2][0], 0.05, 0.4)]);
    await page.click('#mvClose');
    T.ok(await page.evaluate(() => !SC.motiv.isOpen() && SC.app.hasVideo() && Math.round(SC.app.dur()) === 120), 'とじると、もとの試合の動画のまま');
    T.eq(errors, [], 'エラーなし');
    await ctx.close();
  }

  /* ---------- 画面の大きさ ---------- */
  async function sizes() {
    for (const [w, hh, cine] of [[320, 640, false], [844, 390, true], [1180, 820, false]]) {
      const o = await T.open(browser, srv.url, { width: w, height: hh }, { prefs: PREFS, cine, scheme: w === 1180 ? 'dark' : 'light' });
      await T.start(o.page, VID, { name: 'ミライ', opp: 'ヒガシ' });
      await seed(o.page, PLAYS);
      await o.page.evaluate(() => SC.motiv.open()); await o.page.waitForSelector('#mvScreen'); await T.sleep(300);
      const bad = await o.page.$$eval('#mvScreen button:not(.linkbtn), #mvScreen input', (b) => b.map((x) => [x.id || x.textContent, x.getBoundingClientRect().height]).filter((x) => x[1] < 39.5));
      const over = await o.page.evaluate(() => { const p = document.querySelector('#mvScreen'); return p.scrollWidth > p.clientWidth + 1; });
      T.ok(!bad.length && !over, `${w}×${hh}：ボタンは 40px 以上・横にはみ出さない`, [bad, over]);
      T.ok(await o.page.evaluate(() => { const a = document.querySelector('#mvCanvas').getBoundingClientRect(), b = document.querySelector('#mvMake').getBoundingClientRect(); return a.width > 200 && a.height > 100 && b.bottom <= innerHeight; }), `${w}×${hh}：見本と「動画にする」が、はじめから見えている`);
      await T.shot(o.page, `motiv-${w}`);
      T.eq(o.errors, [], 'エラーなし');
      await o.ctx.close();
    }
  }
  try {
    T.section(`${MODE === 'built' ? '1ファイル版' : '開発版'}（1つの試合・ほかの試合も・画面の大きさ）`);
    const rs = await Promise.allSettled([one(), two(), sizes()]);
    rs.forEach((r) => { if (r.status === 'rejected') T.failed(r.reason); });
  } catch (e) { T.failed(e); } finally { await close(); }
  T.done();
})();
