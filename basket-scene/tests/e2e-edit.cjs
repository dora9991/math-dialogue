// 場面の編集（js/sc-fx.js・js/sc-edit.js）：✨ から開く・文字・スタンプ・線・ズーム・スロー・指で動かす・時間の帯・元に戻す・見るとき・1本の動画の中身・読み込み・画面の大きさ
//   node tests/e2e-edit.cjs [dev|built]    SHOTS=フォルダ で画面の写真
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const T = require('./helpers.cjs');
const MODE = process.argv[2] || 'dev';
const PREFS = { hints: { scenes: true } };
const seed = (page) => page.evaluate(() => { const g = SC.app.S.game; BT.addEvent(g, { t: 30, type: 'fg2', team: 0, no: '7' }); BT.addEvent(g, { t: 34, type: 'oreb', team: 0, no: '4' }); BT.addEvent(g, { t: 50, type: 'fg3', team: 0, no: '4' }); SC.app.save(); });
const fx = (page) => page.evaluate(() => JSON.parse(JSON.stringify(SC.app.S.game.fx || [])));
const last = async (page) => (await fx(page)).slice().sort((a, b) => +a.id.slice(1) - +b.id.slice(1)).pop();
const text = (page, sel) => page.textContent(sel).then((s) => (s || '').replace(/\s+/g, ' ').trim());
const look = (page) => page.evaluate(() => ({ tf: SC.app.S.media.el.style.transform, rate: SC.app.S.media.rate, cv: !!document.querySelector('#scFxCanvas'), on: SC.fx.state().on, t: SC.app.S.media.time, paused: SC.app.S.media.paused }));
/* 映像の上の絵（キャンバス）に、色が塗られているか：[x, y] は映像の 0〜1 */
const inked = (page, x, y, w, hh) => page.evaluate(([X, Y, W, H]) => { const cv = document.querySelector('#scFxCanvas'); if (!cv) return 0; const r = SC.fx.rect(), k = devicePixelRatio, d = cv.getContext('2d').getImageData(Math.round((r.x + X * r.w) * k), Math.round((r.y + Y * r.h) * k), Math.max(1, Math.round(W * r.w * k)), Math.max(1, Math.round(H * r.h * k))).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n / (d.length / 4); }, [x, y, w, hh]);
/* 映像の上を指でなぞる（0〜1 の場所で） */
async function drag(page, a, b) {
  const r = await page.evaluate(() => { const s = SC.app.S.W.stage.getBoundingClientRect(), q = SC.fx.rect(); return { x: s.left + q.x, y: s.top + q.y, w: q.w, h: q.h }; });
  const P = ([x, y]) => [r.x + x * r.w, r.y + y * r.h];
  await page.mouse.move(...P(a)); await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(...P([a[0] + (b[0] - a[0]) * i / 6, a[1] + (b[1] - a[1]) * i / 6]));
  await page.mouse.up(); await T.sleep(120);
}
const px = (file, t, x, y) => { const b = execFileSync('ffmpeg', ['-loglevel', 'error', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', `crop=8:8:iw*${x}:ih*${y},scale=1:1`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']); return [b[0], b[1], b[2]]; };

(async () => {
  const { browser, srv, close } = await T.launch(MODE);
  try {
    const VID = await T.video('g120.mp4', 120);
    T.section(`${MODE === 'built' ? '1ファイル版' : '開発版'}・スマホ（390×844）`);
    const { ctx, page, errors } = await T.open(browser, srv.url, { width: 390, height: 844 }, { prefs: PREFS });
    await T.start(page, VID, { name: 'ミライ', opp: 'ヒガシ' });
    await seed(page);
    await page.click('#scTab-scenes');

    // ---------- 開く ----------
    T.eq(await page.$$eval('#snList [data-snfx]', (e) => e.length), 3, '場面の行に ✨（編集）');
    await page.click('[data-snfx="e2"]');
    await page.waitForSelector('#edPane');
    await T.sleep(300);
    T.ok(!(await page.$('#snList')) && (await text(page, '.ed-title')).includes('#7 2P成功'), '「② 場面」の所が、その場面の編集に変わる');
    let l = await look(page);
    T.ok(l.paused && Math.abs(l.t - 20) < 0.2, '場面のはじめ（0:20）で止まっている', l);
    T.eq([await text(page, '.ed-scale'), await page.isDisabled('#edUndo')], ['0:2012秒0:32', true], '帯：0:20〜0:32・12秒。↶ は押せない');
    await T.shot(page, 'edit-open');

    // ---------- 文字 ----------
    await page.evaluate(() => SC.app.seek(24)); await T.sleep(200);
    await page.click('[data-edadd="text"]');
    await page.waitForSelector('#edText');
    let n = await last(page);
    T.ok(n.k === 'text' && n.t === 24 && n.dur === 3 && n.text === 'ナイス！', '「文字」：いまの所（0:24）に 3 秒・「ナイス！」', n);
    T.ok(await page.evaluate(() => document.activeElement.id === 'edText'), 'すぐに打てる（入力の所に入っている）');
    await page.fill('#edText', 'ナイス パス！');
    T.eq((await last(page)).text, 'ナイス パス！', '打つと、すぐ変わる');
    T.ok(await page.evaluate(() => document.activeElement.id === 'edText'), '打っているあいだ、入力の所は消えない');
    await page.press('#edText', 'Enter');
    T.ok(await inked(page, 0.4, 0.76, 0.2, 0.12) > 0.3 && await inked(page, 0.4, 0.2, 0.2, 0.12) === 0, '映像の上（まん中の下）に、文字が出ている');
    await page.click('[data-edcolor="1"]'); await page.click('[data-edsize="3"]');
    n = await last(page);
    T.eq([n.c, n.s], [1, 3], '色・大きさ');
    await drag(page, [0.5, 0.82], [0.5, 0.2]);
    n = await last(page);
    T.ok(Math.abs(n.x - 0.5) < 0.03 && Math.abs(n.y - 0.2) < 0.03, '映像の上の文字を 指でなぞると、上へ動く', n);
    T.ok(await inked(page, 0.4, 0.14, 0.2, 0.12) > 0.3 && await inked(page, 0.4, 0.76, 0.2, 0.12) === 0, '絵も動いている');
    T.ok((await look(page)).paused, '（なぞっても、再生は始まらない）');
    await page.click('#edTp'); await page.click('#edDm');
    n = await last(page);
    T.eq([n.t, n.dur, await text(page, '#edT'), await text(page, '#edD')], [24.5, 2.5, '0:24.5', '2.5秒'], '出る所 ＋0.5秒・長さ −0.5秒');
    await page.click('#edUndo'); await page.click('#edUndo');
    n = await last(page);
    T.eq([n.t, n.dur], [24, 3], '↶ を2回で、もとに');
    await T.shot(page, 'edit-text');

    // ---------- スタンプ ----------
    await page.click('[data-edadd="stamp"]');
    await page.click('[data-edstamp="🔥"]');
    n = await last(page);
    T.ok(n.k === 'stamp' && n.st === '🔥' && n.t >= 24 && n.t < 25, 'スタンプ 🔥', n);
    T.ok(await inked(page, 0.47, 0.35, 0.06, 0.1) > 0.5, '映像のまん中に出ている');

    // ---------- 時間の帯 ----------
    {
      const b = await page.locator(`[data-ed="${n.id}"]`).boundingBox(), W = (await page.locator('#edTl').boundingBox()).width;
      await page.mouse.move(b.x + 12, b.y + 15); await page.mouse.down(); await page.mouse.move(b.x + 40, b.y + 15); await page.mouse.move(b.x + 12 + W / 12 * 2, b.y + 15); await page.mouse.up();
      const m = await last(page);
      T.ok(Math.abs(m.t - n.t - 2) < 0.2 && m.dur === n.dur, '帯の札を右へなぞると、2 秒あとに', [n.t, m.t]);
      const b2 = await page.locator(`[data-ed="${n.id}"] .ed-hd`).boundingBox();
      await page.mouse.move(b2.x + 10, b2.y + 15); await page.mouse.down(); await page.mouse.move(b2.x + 25, b2.y + 15); await page.mouse.move(b2.x + 10 + W / 12, b2.y + 15); await page.mouse.up();
      const m2 = await last(page);
      T.ok(Math.abs(m2.dur - m.dur - 1) < 0.2 && m2.t === m.t, '右のはしをなぞると、1 秒長く', [m.dur, m2.dur]);
      const tl = await page.locator('#edTl').boundingBox();
      await page.mouse.click(tl.x + tl.width * 0.75, tl.y + tl.height - 3); await T.sleep(300);
      T.ok(Math.abs((await look(page)).t - 29) < 0.3, '帯の何もない所を押すと、そこへ（0:29）', await look(page));
    }

    // ---------- 線 ----------
    await page.click('[data-edadd="draw"]');
    await page.waitForSelector('#scPenPut');
    T.ok(!(await page.$('#scPenSave')), '線：✏️ の道具が出る（「画像で保存」のかわりに「✓ 入れる」）');
    {
      const r = await page.locator('.sc-pencv').boundingBox();
      await page.mouse.move(r.x + r.width * 0.2, r.y + r.height * 0.3); await page.mouse.down(); await page.mouse.move(r.x + r.width * 0.4, r.y + r.height * 0.5); await page.mouse.move(r.x + r.width * 0.6, r.y + r.height * 0.6); await page.mouse.up();
    }
    await page.click('#scPenPut');
    await page.waitForFunction(() => (SC.app.S.game.fx || []).some((x) => x.k === 'draw'));
    n = await last(page);
    T.ok(n.k === 'draw' && n.strokes.length === 1 && Math.abs(n.strokes[0].pts[0][0] - 0.2) < 0.03 && !(await page.$('.sc-pencv')), '描いた線が、この場面に入る', n);
    T.ok(await inked(page, 0.36, 0.4, 0.1, 0.16) > 0.05, '線が、映像の上に出ている');

    // ---------- ズーム・スロー ----------
    await page.evaluate(() => SC.app.seek(28)); await T.sleep(250);
    await page.click('[data-edadd="zoom"]');
    await T.sleep(250);
    n = await last(page);
    l = await look(page);
    T.ok(n.k === 'zoom' && n.z === 2 && !l.tf, 'ズーム：止めているあいだは、全体が見えて、写す所の枠が出る', [n, l]);
    T.ok(await inked(page, 0.02, 0.4, 0.1, 0.2) > 0.9 && await inked(page, 0.28, 0.6, 0.08, 0.1) < 0.1, '枠の外は暗い');
    await drag(page, [0.5, 0.5], [0.2, 0.2]);
    n = await last(page);
    T.ok(n.x === 0.25 && n.y === 0.25, '枠を左上へ：映像の外には出ない（0.25, 0.25）', n);
    await T.shot(page, 'edit-zoom');
    await page.click('[data-edadd="slow"]');
    n = await last(page);
    T.ok(n.k === 'slow' && n.r === 0.5 && n.dur === 2, 'スロー：半分の速さで 2 秒');
    T.eq(await text(page, '#edLen'), '12秒（スローで 14秒）', '長さ：「12秒（スローで 14秒）」');
    const E = await page.evaluate(() => { const a = (id, t, o) => SC.fx.core.update(SC.app.S.game, id, Object.assign({ t }, o)); const L = SC.app.S.game.fx; const by = (k) => L.find((x) => x.k === k).id; a(by('text'), 21, { dur: 3 }); a(by('stamp'), 21, { dur: 2 }); a(by('draw'), 21, { dur: 1 }); a(by('zoom'), 25, { dur: 3 }); a(by('slow'), 28.5, { dur: 1 }); SC.app.save(); return SC.app.S.game.fx.map((x) => [x.k, x.t, x.dur]); });
    T.eq(E, [['text', 21, 3], ['stamp', 21, 2], ['draw', 21, 1], ['zoom', 25, 3], ['slow', 28.5, 1]], '（確かめやすい時刻にそろえる）');

    // ---------- 通して見る ----------
    await page.click('#edPlay');
    await page.waitForFunction(() => SC.app.S.media.time > 26 && !SC.app.S.media.paused, null, { timeout: 15000, polling: 30 });
    l = await look(page);
    T.ok(/scale\(2/.test(l.tf) && l.rate === 1, '「▶ 通して見る」：0:26 では 2倍にズーム', l);
    T.eq(await text(page, '#edPlay'), '■ とめる', 'ボタンは「■ とめる」に');
    await page.waitForFunction(() => SC.app.S.media.time > 28.6, null, { timeout: 15000, polling: 20 });
    l = await look(page);
    T.ok(l.rate === 0.5 && !l.tf, '0:28.6 では スロー（×0.5）・ズームは終わっている', l);
    await page.waitForFunction(() => SC.app.S.media.paused, null, { timeout: 15000 });
    l = await look(page);
    T.ok(Math.abs(l.t - 32) < 0.3 && l.rate === 1, '場面のおわり（0:32）で止まり、速さは ×1 に戻っている', l);

    // ---------- 一覧に戻る・場面として見る・① 記録では かからない ----------
    await page.click('#edBack');
    await page.waitForSelector('#snList');
    T.ok(await page.$$eval('#snList .sn-fxbtn.on', (e) => e.length) === 2, '← で一覧へ。編集した場面の ✨ に色（同じ時刻にかかる リバウンドの場面も）');
    T.ok(!(await page.$('#scFxCanvas')) && !(await look(page)).tf, '編集を閉じると、映像の上には何もない');
    T.ok((await text(page, '#snSum')).startsWith('3 場面・'), 'まとめ', await text(page, '#snSum'));
    await page.click('#snList .sn-row[data-id="e2"] .sn-play');
    await page.waitForFunction(() => SC.app.S.media.time > 21.4 && !SC.app.S.media.paused, null, { timeout: 15000, polling: 30 });
    T.ok(await inked(page, 0.4, 0.14, 0.2, 0.12) > 0.2 && (await look(page)).on, '一覧の ▶ でも、文字が出る');
    await page.waitForFunction(() => SC.app.S.media.time > 26, null, { timeout: 15000, polling: 30 });
    T.ok(/scale\(2/.test((await look(page)).tf), '一覧の ▶ でも、ズームする');
    await page.evaluate(() => SC.app.stopRange());
    l = await look(page);
    T.ok(!l.tf && !l.cv && !l.on, '場面をやめると、すぐ もとの映像に');
    await page.evaluate(() => { SC.app.setTab('tap'); SC.app.pause(); });
    await T.seek(page, 26);
    l = await look(page);
    T.ok(!l.tf && !l.cv && l.rate === 1, '① 記録で同じ所を見ても、編集は かからない');

    // ---------- 1本の動画にする ----------
    await page.click('#scTab-scenes');
    await page.click('[data-snfx="e2"]');
    await page.waitForSelector('#edPane');
    await page.evaluate(() => { SC.app.S.prefs.cards = false; SC.app.S.prefs.captions = false; SC.app.S.media.rate = 0.5; });
    await page.click('#edExport');
    await page.waitForSelector('#snExpBox:not([hidden])', { timeout: 10000 });
    T.ok(!(await page.$('#edPane')) && (await page.$$eval('#snList .sn-row', (e) => e.length)) === 1, '「🎬 この場面を動画に」：一覧に戻って、その場面だけを書き出す');
    await page.waitForSelector('#snExpSave', { timeout: 60000 });
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#snExpSave')]);
    const out = path.join(T.WORK, 'edit-out-' + MODE + path.extname(dl.suggestedFilename()));
    await dl.saveAs(out);
    const fixed = path.join(T.WORK, `edit-fixed-${MODE}.mp4`);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', out, '-an', '-r', '30', '-c:v', 'libx264', '-preset', 'ultrafast', fixed]);
    const len = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fixed]).toString();
    T.ok(Math.abs(len - 13) < 0.8, `できた動画の長さ：12 秒 ＋ スローの 1 秒（${len.toFixed(1)} 秒）。見ていた速さ（×0.5）は うつらない`);
    const near = (c, w) => c.every((v, i) => Math.abs(v - w[i]) < 70);
    const c0 = px(fixed, 4.4, 0.3, 0.95), c1 = px(fixed, 6.5, 0.3, 0.95), c2 = px(fixed, 11.5, 0.3, 0.95);
    T.ok(near(c0, [0, 255, 0]) && near(c1, [255, 0, 0]) && near(c2, [0, 255, 0]), 'ズームの所：左上が 2倍に広がっている（左から 1/4 の色が、緑 → 赤 → 緑）', [c0, c1, c2]);
    if (T.SHOTS) for (const [t, nm] of [[2, 'text'], [6.5, 'zoom']]) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(t), '-i', fixed, '-frames:v', '1', path.join(T.SHOTS, `edit-out-${nm}.png`)]);
    const yellow = (() => { const b = execFileSync('ffmpeg', ['-loglevel', 'error', '-ss', '2.5', '-i', fixed, '-frames:v', '1', '-vf', 'crop=iw*0.5:ih*0.16:iw*0.25:ih*0.12', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']); let k = 0; for (let i = 0; i < b.length; i += 3) if (b[i] < 60 && b[i + 1] < 60 && b[i + 2] < 60) k++; return k / (b.length / 3); })();
    T.ok(yellow > 0.03, '文字も入っている（ふちの黒が 出ている）', yellow);
    T.eq(await page.evaluate(() => SC.app.S.media.rate), 0.5, '書き出しのあと、見ていた速さ（×0.5）に戻る');
    await page.evaluate(() => { SC.app.S.media.rate = 1; });
    await page.click('#snExpClose');
    await page.evaluate(() => SC.app.setTab('scenes', {}));

    // ---------- 長さ（トリミング）・消す・全部消えたら ----------
    await page.evaluate(() => SC.edit.open('e2')); await T.sleep(300);
    await page.click('#edTrim');
    await page.waitForSelector('#snAdj');
    await page.click('#snS0m');
    T.ok(!(await page.$('#snAdjFx')) && (await text(page, '.ed-scale')).startsWith('0:19'), '✂️ 長さ：はじめを 1 秒前に → 帯も 0:19 から', await text(page, '.ed-scale'));
    await page.evaluate(() => BT.ui.closeSheet());
    const ids = (await fx(page)).map((x) => x.id);
    for (const id of ids) { await page.evaluate((x) => document.querySelector(`[data-ed="${x}"]`).scrollIntoView(), id); await page.evaluate((x) => { const b = document.querySelector(`[data-ed="${x}"]`); b.focus(); }, id); await page.keyboard.press('Enter'); await page.click('#edDel'); }
    T.ok(await page.evaluate(() => !('fx' in SC.app.S.game)) && !(await page.$('.ed-b')), 'ぜんぶ消すと、試合の記録からも なくなる');
    await page.click('#edUndo');
    T.eq((await fx(page)).length, 1, '↶ で、最後に消したものが もどる');
    T.eq(await page.evaluate(() => (JSON.parse(localStorage.getItem('bscene:game:' + SC.app.S.game.id)).fx || []).length), 1, '試合といっしょに保存されている');
    await page.evaluate(() => history.back()); await T.sleep(300);
    T.ok(await page.$('#snList') && !(await page.$('#edPane')), '端末の「戻る」で、一覧に');

    // ---------- 書き出し・読み込み（JSON） ----------
    const back = await page.evaluate(async () => { const raw = JSON.parse(JSON.stringify(SC.app.S.game)); raw.fx.push({ k: 'evil', t: 1 }); const f = new File([JSON.stringify(raw)], 'g.json', { type: 'application/json' }); return { n: raw.fx.length, f: await f.text() }; });
    T.eq(await page.evaluate((s) => { const raw = JSON.parse(s); const g = BT.importData(raw); const c = SC.fx.core.clean(raw.fx); return [('fx' in g), c.length]; }, back.f), [false, 1], '読み込み：形をそろえて戻す（読めないものは捨てる）');
    T.eq(errors, [], 'エラーなし');
    await ctx.close();

    // ---------- 動画なし ----------
    T.section('動画がないとき・画面の大きさ');
    for (const [w, hh, cine] of [[320, 640, false], [844, 390, true], [820, 1180, false], [1180, 820, false]]) {
      const o = await T.open(browser, srv.url, { width: w, height: hh }, { prefs: PREFS, cine });
      await T.start(o.page, VID, { name: 'ミライ', opp: 'ヒガシ' });
      await seed(o.page);
      await o.page.evaluate(() => SC.app.setTab('scenes')); await T.sleep(400);
      await o.page.click('[data-snfx="e2"]'); await o.page.waitForSelector('#edPane'); await T.sleep(300);
      for (const k of ['stamp', 'zoom', 'slow', 'text']) { await o.page.click(`[data-edadd="${k}"]`); await T.sleep(120); }
      const bad = await o.page.$$eval('#edPane button', (b) => b.filter((x) => !x.classList.contains('ed-b')).map((x) => [x.id || x.textContent, x.getBoundingClientRect().height]).filter((x) => x[1] < 39.5));
      const over = await o.page.evaluate(() => { const p = document.querySelector('#edPane'); return document.documentElement.scrollWidth > innerWidth + 1 || p.scrollWidth > p.clientWidth + 1; });
      T.ok(!bad.length && !over, `${w}×${hh}：ボタンは 40px 以上・横にはみ出さない`, [bad, over]);
      T.ok(await o.page.evaluate(() => { const r = SC.app.S.media.el.getBoundingClientRect(); return r.width > 150 && r.height > 80 && r.bottom > 0; }), `${w}×${hh}：編集中も、映像が見えている`);
      await T.shot(o.page, `edit-${w}`);
      if (w === 320) {
        await o.page.click('#scHome'); await o.page.waitForSelector('#scGames');
        await o.page.click('#scGames .sc-game'); await o.page.evaluate(() => SC.app.setTab('scenes')); await T.sleep(200);
        await o.page.click('[data-snfx="e2"]'); await T.sleep(200);
        T.ok(!(await o.page.$('#edPane')) && (await text(o.page, '#toasts')).includes('動画を選んでから'), '動画がないとき：「動画を選んでからできます」');
        T.ok(await o.page.evaluate(() => (SC.app.S.game.fx || []).length) === 4, '開き直しても、編集は残っている');
      }
      T.eq(o.errors, [], 'エラーなし');
      await o.ctx.close();
    }
  } catch (e) { T.failed(e); } finally { await close(); }
  T.done();
})();
