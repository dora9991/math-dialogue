// これまでの分析とプリント（js/sc-totals.js）：ホームの入り口・3つの目的・試合をえらぶ・ひとこと・画像・印刷（A4 の枚数）・CSV・戻る・画面の大きさ
//   node tests/e2e-totals.cjs [dev|built]    SHOTS=フォルダ で画面の写真
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const T = require('./helpers.cjs');
const MODE = process.argv[2] || 'dev';
const SEED = path.join(__dirname, 'seed-games.js');
const pagesIn = (pdf) => (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
/* 紙に書いた文字を集める（canvas なので、fillText を のぞく） */
const spy = (page) => page.evaluate(() => { const P = CanvasRenderingContext2D.prototype, o = P.fillText; window.__ink = []; P.fillText = function (s, x, y) { window.__ink.push([String(s), x, y, this.textAlign, this.measureText(String(s)).width]); return o.apply(this, arguments); }; });
const ink = async (page, fn) => { await page.evaluate(() => { window.__ink = []; }); await fn(); await T.sleep(60); return page.evaluate(() => window.__ink.map((a) => a[0]).join('|')); };
async function save(page, sel, name) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(sel)]);
  const f = path.join(T.WORK, `${name}-${MODE}`);
  await dl.saveAs(f);
  return { name: dl.suggestedFilename(), file: f };
}
const home = async (o, n) => { await o.page.addScriptTag({ path: SEED }); await o.page.evaluate((k) => { __seedGames(k); SC.app.renderHome(); }, n); };

(async () => {
  const { browser, srv, close } = await T.launch(MODE);

  async function main() {
    const o = await T.open(browser, srv.url, { width: 390, height: 844 }, {}), { page, ctx, errors } = o;
    T.ok(!(await page.$('#scTotals')), '試合がないときは、入り口を出さない');
    await home(o, 6);
    T.ok(/6試合から/.test(await page.textContent('#scTotals')), 'ホームに入り口（試合の数つき）');
    await spy(page);
    let s = await ink(page, () => page.click('#scTotals'));
    await page.waitForSelector('#ttScreen');
    T.eq(await page.$$eval('.tt-page', (c) => c.map((x) => [x.width, x.height])), [[1240, 1754], [1240, 1754]], 'チームのふり返り：A4 で 2枚');
    T.ok(['チームのふり返り', '得点と失点', 'ピリオドごとの差（平均）', '守り方ごと（1分あたりの失点）', 'シュートの場所と成功率', '👍 よい所', '🏀 次の練習で', 'ゆうと'].every((w) => s.includes(w)), '勝敗・流れ・ピリオド・守り方・場所・よい所・次の練習・選手の表', s.slice(0, 300));
    const agg = await page.evaluate(() => { const L = SC.store.games().map((g) => SC.store.loadGame(g.id)); const R = BT.agg.compute(BT.agg.pick(BT.agg.gamesFor(L, 'ミライ'))); return [`${R.w}勝${R.l}敗${R.d ? R.d + '分' : ''}`, BT.agg.fmtAvg(R.pf / R.n), BT.agg.fmtAvg(R.pa / R.n)]; });
    T.ok(agg.every((w) => s.split('|').includes(w)), '勝敗・平均得点・平均失点が、集計と同じ', agg);
    await T.shot(page, 'totals-team');

    // 試合をえらぶ
    await page.click('[data-ttrecent="3"]');
    T.eq(await page.textContent('#ttSum'), '3試合', '新しい 3試合だけ');
    await page.click('[data-ttrecent="0"]');
    await page.click('#ttGames summary');
    await page.click('[data-ttgame="gs5"]');
    T.ok((await page.textContent('#ttSum')) === '5試合' && (await page.$eval('#ttGames', (d) => d.open)), '1試合だけ外す（えらぶ所は 開いたまま）');
    await page.click('[data-ttgame="gs5"]');

    // CSV・画像
    const c1 = await save(page, '#ttCsvP', 'tt-p.csv'), c2 = await save(page, '#ttCsvG', 'tt-g.csv'), t1 = fs.readFileSync(c1.file, 'utf8'), t2 = fs.readFileSync(c2.file, 'utf8');
    T.ok(t1.charCodeAt(0) === 0xfeff && /たけし/.test(t1) && t2.trim().split('\n').length >= 7 && /選手ごと\.csv$/.test(c1.name), 'CSV：選手ごと・試合ごと（Excel で開ける形）', [c1.name, c2.name]);
    const im = await save(page, '#ttImage', 'tt.png');
    T.ok(/ミライ_チームのふり返り\.png$/.test(im.name) && execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', im.file]).toString().trim() === '1240,1754', '画像で保存（A4 の大きさ）', im.name);

    // 選手に渡す
    s = await ink(page, () => page.click('[data-ttgoal="player"]'));
    T.ok(/#4 ゆうと/.test(s) && /👍 よかった所/.test(s) && /🏀 次の めあて/.test(s), '選手に渡す：はじめは 1人目');
    s = await ink(page, () => page.click('[data-ttno="7"]'));
    T.ok(/#7 たけし/.test(s) && !/ゆうと|りく|はると/.test(s), '#7 の紙には、ほかの選手の名前が 入らない');
    s = await ink(page, async () => { await page.fill('#ttWord', '声が よく出ていたね'); await T.sleep(500); });
    T.ok(/声が よく出ていたね/.test(s) && (await page.evaluate(() => document.activeElement.id)) === 'ttWord', 'ひとことが 紙に入る（打っているあいだ、入力の場所は そのまま）');
    await T.shot(page, 'totals-player');
    T.ok(/7番_たけし_選手に渡す\.png$/.test((await save(page, '#ttImage', 'tt7.png')).name), 'ファイルの名前に、番号と名前');
    s = await ink(page, () => page.click('[data-ttno="all"]'));
    T.ok((await page.$$('.tt-page')).length === 8 && /声が よく出ていたね/.test(s) && (await page.isDisabled('#ttImage')), '全員分：1人 1枚（ひとことも 入る）');
    // 印刷
    await page.evaluate(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; }; });
    await page.click('#ttPrint');
    await page.waitForFunction(() => window.__printed === 1);
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    T.eq(pagesIn(pdf), 8, '印刷：A4 で 8枚ちょうど（白い紙が はさまらない）');
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    T.ok(!(await page.$('.tt-print')) && (await page.isVisible('#ttScreen')), '印刷のあとは、もとの画面');

    // 保護者へのおたより
    s = await ink(page, () => page.click('[data-ttgoal="parents"]'));
    T.ok(/ミライ だより/.test(s) && /vs ヒガシ/.test(s) && !/たけし|ゆうと|#\d|成功率|失点/.test(s), 'おたより：選手の名前・失敗の数は 入らない', s);
    T.eq(await page.inputValue('#ttWord'), '', 'ひとことは、目的ごとに 別々');
    s = await ink(page, () => page.click('[data-ttopt="score"]'));
    T.ok(/vs ヒガシ/.test(s) && !/勝ち|負け|\d+ − \d+/.test(s), '点数と 勝ち負けを 出さないことも できる');
    s = await ink(page, () => page.click('[data-ttopt="names"]'));
    T.ok(/得点を決めた選手/.test(s) && /たけし/.test(s), '押したときだけ、得点した選手の名前');
    await T.shot(page, 'totals-parents');

    // 残る・戻る
    await page.click('#ttClose');
    await page.click('#scTotals');
    T.eq([await page.getAttribute('[data-ttgoal="parents"]', 'aria-pressed'), await page.getAttribute('[data-ttopt="names"]', 'aria-pressed')], ['true', 'false'], '開き直しても、前の目的のまま。名前は「出さない」に戻る');
    s = await ink(page, () => page.click('[data-ttgoal="player"]').then(() => page.click('[data-ttno="7"]')));
    T.ok(/声が よく出ていたね/.test(s), 'ひとことは、この端末に残る');
    T.ok(!/vs|undefined|NaN/.test(s), '「NaN」や「undefined」が 出ない');
    await page.goBack(); await T.sleep(150);
    T.ok(!(await page.$('#ttScreen')) && (await page.isVisible('#scTotals')), 'ブラウザの「戻る」で、ホームへ（アプリは閉じない）');
    await page.click('#scTotals'); await page.keyboard.press('Escape'); await T.sleep(150);
    T.ok(!(await page.$('#ttScreen')), 'Esc で とじる');
    T.eq(errors, [], 'エラーなし');
    await ctx.close();
  }

  /* ---------- 1試合だけ・背番号なし・試合が多い ---------- */
  async function edge() {
    const o = await T.open(browser, srv.url, { width: 390, height: 844 }, {}), { page, ctx, errors } = o;
    await home(o, 1);
    await page.evaluate(() => { const g = SC.store.loadGame('gs0'); g.events.forEach((e) => { e.no = null; }); g.teams[0].players = []; SC.store.saveGame(g); SC.app.renderHome(); });
    await spy(page);
    let s = await ink(page, () => page.click('#scTotals'));
    T.ok((await page.$$('.tt-page')).length === 1 && !/NaN|undefined/.test(s), '1試合・背番号なし：チームの紙は 1枚（白い表は 出さない）', (await page.$$('.tt-page')).length);
    await page.click('[data-ttgoal="player"]');
    T.ok(/背番号/.test(await page.textContent('#ttNone')) && !(await page.$('#ttImage')), '選手の紙は、背番号の付け方を 案内');
    await page.click('[data-ttgoal="team"]');
    await page.click('#ttGames summary'); await page.click('[data-ttgame="gs0"]');
    T.ok(/選んで/.test(await page.textContent('#ttNone')), '試合を ぜんぶ外したら、案内');
    await page.click('#ttClose');

    // 30試合・長い名前・長いひとこと：紙から はみ出さない
    await page.evaluate(() => {
      for (let i = 0; i < 30; i++) { __seedGames(1); const g = SC.store.loadGame('gs0'); g.id = 'm' + i; g.startedAt += i * 86400000; g.date = new Date(g.startedAt).toISOString().slice(0, 10); g.teams[1].name = 'とてもとても長い名前のミニバスケットボールクラブ' + i; g.teams[0].players.forEach((p) => { p.name = 'ながいなまえのせんしゅ' + p.no; }); SC.store.saveGame(g); }
      SC.app.renderHome();
    });
    await page.click('#scTotals');
    for (const goal of ['team', 'player', 'parents']) {
      await page.click(`[data-ttgoal="${goal}"]`);
      if (goal === 'parents') await page.click('[data-ttopt="names"]');
      await page.evaluate(() => { window.__ink = []; });
      await page.fill('#ttWord', 'ことば'.repeat(100)); await T.sleep(600);
      const out = await page.evaluate(() => window.__ink.map(([t, x, y, a, w]) => [t.slice(0, 20), Math.round(a === 'right' ? x - w : a === 'center' ? x - w / 2 : x), Math.round(a === 'right' ? x : a === 'center' ? x + w / 2 : x + w), Math.round(y)]).filter((q) => q[1] < 20 || q[2] > 1222 || q[3] > 1735 || q[3] < 20));
      T.eq(out, [], `31試合・長い名前・長いことば（${goal}）：紙から はみ出さない`);
      const low = await page.evaluate(() => { const ys = window.__ink.filter((q) => q[0] !== 'バスケ シーン' && q[2] < 1706).map((q) => q[2]); return Math.max(...ys); });
      T.ok(low < 1690, `いちばん下の行が、下の注と 重ならない（${goal}）`, low);
      await T.shot(page, `totals-many-${goal}`);
    }
    T.eq(errors, [], 'エラーなし');
    await ctx.close();
  }

  async function sizes() {
    for (const [w, hh, cine] of [[320, 640, false], [844, 390, true], [1180, 820, false]]) {
      const o = await T.open(browser, srv.url, { width: w, height: hh }, { cine, scheme: w === 1180 ? 'dark' : 'light' });
      await home(o, 6);
      await o.page.evaluate(() => SC.totals.open()); await o.page.waitForSelector('#ttScreen');
      await o.page.click('[data-ttgoal="player"]'); await T.sleep(200);
      const bad = await o.page.$$eval('#ttScreen button:not(.linkbtn), #ttScreen select, #ttScreen summary', (b) => b.map((x) => [x.id || x.textContent, x.getBoundingClientRect().height]).filter((x) => x[1] < 39.5));
      const over = await o.page.evaluate(() => { const p = document.querySelector('#ttScreen'); return p.scrollWidth > p.clientWidth + 1; });
      T.ok(!bad.length && !over, `${w}×${hh}：ボタンは 40px 以上・横にはみ出さない`, [bad, over]);
      await T.shot(o.page, `totals-${w}`);
      T.eq(o.errors, [], 'エラーなし');
      await o.ctx.close();
    }
  }
  try {
    T.section(`${MODE === 'built' ? '1ファイル版' : '開発版'}（ふつうに使う・少ない/多い試合・画面の大きさ）`);
    const rs = await Promise.allSettled([main(), edge(), sizes()]);
    rs.forEach((r) => { if (r.status === 'rejected') T.failed(r.reason); });
  } catch (e) { T.failed(e); } finally { await close(); }
  T.done();
})();
