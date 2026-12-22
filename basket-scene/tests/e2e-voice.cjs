// 声で記録の お試しページ（voice/・2版目）：にせものの聞き取りで、① 流しながら → ② 止めて → ③ 録れるか・途中で切れたときの つなぎ直し・結果・小さい画面
//   node tests/e2e-voice.cjs [dev|built]    SHOTS=フォルダ で画面の写真
// 本物の声の聞き取りは、ここでは確かめられない（ブラウザが Apple や Google に送って文字にするため）。
const fs = require('fs');
const T = require('./helpers.cjs');
const MODE = process.argv[2] || 'dev';

/* にせもの：window.__voice = { mode: 'ok' | 'silent' | 'abort'（話し始めると切れる）| 'cut2'（1回の押しで 2度切れてから つながる）| 'needstop'（動画が止まっているときだけ ok）| 'deny' | 'wrong', pauseVideo, mic: 'ok' | 'deny' } */
const FAKE = () => {
  const q = window.__voice = { mode: 'ok', made: 0, live: 0, snap: [], gum: 0, mic: 'ok', cuts: 0 };
  const V = () => document.querySelector('#v'), on = () => !document.querySelector('#trial').hidden;
  class R {
    start() {
      q.made++; q.live++; this.on = true;
      if (q.mode === 'deny') { setTimeout(() => { this.onerror({ error: 'not-allowed' }); this.end(); }, 30); return; }
      setTimeout(() => {
        if (!this.on) return;
        if (q.pauseVideo && on()) V().pause();
        if (on()) q.snap.push([V().muted, V().paused]);
        if (this.onstart) this.onstart();
        if (this.onaudiostart) this.onaudiostart();
        const cut = on() && (q.mode === 'abort' || (q.mode === 'needstop' && !V().paused) || (q.mode === 'cut2' && q.cuts-- > 0));
        if (cut) setTimeout(() => { if (this.on) { this.onerror({ error: 'aborted', message: 'No speech detected' }); this.end(); } }, 40);
      }, 40);
    }
    stop() {
      if (q.mode === 'silent') return;
      const el = document.querySelector('#say'), t = q.mode === 'wrong' ? '何番 天気' : el.className.includes('free') ? (q.free || '7番 2点') : el.textContent;
      setTimeout(() => { const r = [{ transcript: t }]; r.isFinal = true; if (this.on) this.onresult({ results: [r] }); this.end(); }, 50);
    }
    abort() { setTimeout(() => this.end(), 10); }
    end() { if (!this.on) return; this.on = false; q.live--; if (this.onend) this.onend(); }
  }
  window.SpeechRecognition = window.webkitSpeechRecognition = R;
  let ac = null;
  navigator.mediaDevices.getUserMedia = async () => {          // マイクのかわりに、計算で作った音
    q.gum++;
    if (q.mic === 'deny') { const e = new Error('x'); e.name = 'NotAllowedError'; throw e; }
    ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(), d = ac.createMediaStreamDestination(); g.gain.value = 0.4; o.connect(g).connect(d); o.start(); return d.stream;
  };
};
(async () => {
  const { browser, srv, close } = await T.launch(MODE);
  try {
    const VID = await T.video('g120.mp4', 120), body = fs.readFileSync(VID);
    const open = async (vp, o) => {
      const ctx = await browser.newContext(Object.assign({ viewport: vp, hasTouch: true, isMobile: vp.width < 900, deviceScaleFactor: T.SHOTS ? 2 : 1, locale: 'ja-JP', colorScheme: 'light', permissions: ['clipboard-read', 'clipboard-write'] }, o && o.ctx));
      const page = await ctx.newPage(), errors = [], out = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      page.on('request', (r) => { if (!r.url().startsWith(srv.url) && !/^(blob|data):/.test(r.url())) out.push(r.url()); });
      if (!(o && o.none)) await page.addInitScript(FAKE);
      else await page.addInitScript(() => { delete window.webkitSpeechRecognition; delete window.SpeechRecognition; });
      await page.route('**/sample.mp4', (r) => r.fulfill({ status: 200, contentType: 'video/mp4', body }));          // テスト用の Chromium は H.264 を再生できない
      await page.goto(srv.url + 'voice/');
      return { ctx, page, errors, out };
    };
    const go = async (page) => { await page.click('#go'); await page.waitForSelector('#trial:not([hidden])'); await T.sleep(200); };
    const press = async (page, ms) => { const b = await page.locator('#hold').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await T.sleep(ms || 400); };
    /* はなして、終わるまで待つ（決め打ちの時間では待たない）。now：待たない */
    const idle = async (page) => { await page.waitForFunction(() => document.querySelector('#hold').className === 'hold idle' && !SCVoiceTest.busy(), null, { timeout: 12000 }); await T.sleep(120); };
    const free = async (page, now) => { await page.mouse.up(); if (!now) await idle(page); };
    const set = (page, o) => page.evaluate((x) => Object.assign(__voice, x), o);
    const st = (page) => page.evaluate(() => { const v = document.querySelector('#v'), S = SCVoiceTest.S; return { n: S.list.length, i: S.i, part: S.part, muted: v.muted, paused: v.paused, live: __voice.live }; });
    const text = (page, s) => page.textContent(s);

    const A = async () => {
      T.section(`${MODE === 'built' ? '公開用' : '開発版'}・スマホ（390×844）：① 流しながら → 4回で終わり`);
      const C = await open({ width: 390, height: 844 }), page = C.page;
      await T.shot(page, 'voice-start');
      await go(page);
      let s = await st(page);
      T.ok(!s.paused && s.muted && s.live === 0, '動画は はじめから音なしで流れる（聞き取りは止まっている）', s);
      T.ok((await text(page, '#say')) === '7番 2点' && (await text(page, '#step')).includes('1 / 4'), '1回目の言葉');
      await press(page);
      s = await st(page);
      T.ok(s.muted && !s.paused && (await text(page, '#holdT')) === '話して！' && (await page.isVisible('#badge.listening')), '押している間：動画は流れたまま「話して！」', s);
      await T.shot(page, 'voice-hold');
      await free(page);
      s = await st(page);
      T.ok(!s.paused && s.n === 1 && (await text(page, '#res b')) === '✓ #7 2P成功' && (await text(page, '#say')) === '相手 11番 3点', 'はなすと「#7 2P成功」・次の言葉へ', s);
      await page.mouse.down(); await T.sleep(40); await free(page);
      T.ok((await st(page)).n === 1 && (await text(page, '#res b')).startsWith('はやすぎました'), 'ちょんと押しただけなら、回数に入れない');
      for (let i = 1; i < 4; i++) { await press(page, 350); await free(page); }
      await page.waitForSelector('#end:not([hidden])');
      s = await st(page);
      T.ok(s.n === 4 && s.paused && (await text(page, '#verdict')) === 'この端末では、使えそうです' && (await text(page, '#nums')).includes('4 / 4'), '4回とも聞き取れたら 終わり');
      T.ok(await page.evaluate(() => __voice.snap.every((x) => x[0] && !x[1])), '聞き取りの間も、動画の音・流れ方を さわらない');
      await page.click('#copy');
      const txt = await page.evaluate(() => navigator.clipboard.readText());
      T.ok(/① 動画を流しながら：4 \/ 4/.test(txt) && /①○ 7番 2点 → 「7番 2点」/.test(txt), '結果をコピー', txt.slice(0, 200));
      await T.shot(page, 'voice-end');
      await page.click('#free');
      await set(page, { free: '相手113点' });
      await press(page); await free(page);
      T.ok((await text(page, '#log li')).includes('相手 #11 3P成功'), '自由に試す：一覧に「相手 #11 3P成功」と 動画の時刻');
      await T.shot(page, 'voice-free');
      await page.click('#skip');
      T.ok(await page.isVisible('#end') && !(await T.fits(page)).hscroll, '「おわる」で 結果にもどる・横にはみ出さない');
      T.eq([C.errors, C.out], [[], []], 'エラーなし・外への通信なし');
      T.ok(await page.evaluate(() => localStorage.length + sessionStorage.length) === 0, '何も保存しない');
      await C.ctx.close();
    };
    const B = async () => {
      T.section('途中で切れる端末：つなぎ直し → ② 止めて → ③ 録れるか');
      let C = await open({ width: 390, height: 844 }), page = C.page;
      await go(page);
      await set(page, { mode: 'cut2', cuts: 2 });
      await press(page, 180);
      T.ok((await text(page, '#holdT')) === 'つなぎ直し中…', '押している間に切れたら「つなぎ直し中…」');
      await T.shot(page, 'voice-again');
      await T.sleep(1200); await free(page);
      T.ok((await text(page, '#res b')) === '✓ #7 2P成功' && (await text(page, '#res')).includes('つなぎ直し 2回'), '2回切れても、押したまま つながって記録になる', await text(page, '#res'));
      await page.click('#skip'); await page.click('#skip'); await page.click('#skip');
      let s = await st(page);
      T.ok(s.part === 'stop' && await page.isVisible('#hint'), '3回そろわなければ ② へ（とばした分は数えない）', s);
      await C.ctx.close();

      C = await open({ width: 390, height: 844 }); page = C.page;
      await go(page);
      await set(page, { mode: 'needstop' });
      for (let i = 0; i < 2; i++) { await press(page, 2300); await free(page); }
      s = await st(page);
      T.ok(s.part === 'stop' && s.n === 2 && s.live === 0 && !s.paused && (await text(page, '#step')).startsWith('② '), '2回つづけて切れたら、4回を待たずに ② 動画を止めて', s);
      T.ok((await page.evaluate(() => SCVoiceTest.S.list[0])).error === 'aborted' && (await page.evaluate(() => SCVoiceTest.S.list[0].tries)) === 4, '切れた回も、だめだった回として数える（つなぎ直し 4回）');
      await T.shot(page, 'voice-stop');
      await press(page);
      s = await st(page);
      T.ok(s.paused && (await text(page, '#holdT')) === '話して！', '② 押している間は 動画が止まる', s);
      await free(page);
      T.ok(!(await st(page)).paused, 'はなすと また流れる');
      await press(page, 350); await free(page, true); await press(page, 1000);         // 文字を待たずに、すぐ次を押す
      s = await st(page);
      T.ok(s.paused && s.n === 4 && (await text(page, '#holdT')) === '話して！', '文字を待たずに次を押しても、次が始まる（動画も止まる）', s);
      await free(page);
      await press(page, 350); await free(page);
      await page.waitForSelector('#end:not([hidden])');
      T.ok((await text(page, '#verdict')) === '動画を止めれば、使えそうです' && /①× 7番 2点 → aborted（.*No speech detected/.test(await page.evaluate(() => SCVoiceTest.report())), '結果：「動画を止めれば、使えそうです」・切れた流れも入る');
      T.eq(C.errors, [], 'エラーなし');
      await C.ctx.close();
    };
    const D = async () => {
      T.section('どちらもだめな端末 → ③ 声を録れるか');
      let C = await open({ width: 390, height: 844 }), page = C.page;
      await go(page);
      await set(page, { mode: 'silent' });
      for (let i = 0; i < 4; i++) { await press(page, 350); await free(page); }
      let s = await st(page);
      T.ok(s.part === 'rec' && s.n === 4 && (await text(page, '#step')).startsWith('③'), '①②とも返事なし：③ へ', s);
      await press(page, 900);
      T.ok((await text(page, '#holdT')) === '話して！' && !(await st(page)).paused, '③ 動画を流しながら録る');
      await free(page); await page.waitForFunction(() => SCVoiceTest.S.rec && SCVoiceTest.S.rec.len);
      const r = await page.evaluate(() => SCVoiceTest.S.rec);
      T.ok(r && r.level > 0.2 && r.len > 0.5 && r.len < 2.5 && await page.isVisible('#heard') && (await T.fits(page, '[data-rec="no"]')).inside, '録れた長さと大きさ・「はっきり聞こえましたか？」', r);
      await T.shot(page, 'voice-rec');
      await page.click('[data-rec="yes"]');
      T.ok((await text(page, '#verdict')).includes('ブラウザの聞き取りは、むずかしそう') && (await text(page, '#verdictS')).includes('別の方法') && await page.isHidden('#free'), '結果：別の方法なら見込みがある');
      T.ok(/③ 声を録れるか：はっきり聞こえた・大きさ \d+/.test(await page.evaluate(() => SCVoiceTest.report())) && await page.evaluate(() => !SCVoiceTest.mic.stream), 'コピーに③も入る・マイクは閉じる');
      await T.shot(page, 'voice-end-rec');
      T.eq([C.errors, C.out], [[], []], 'エラーなし・録った声を どこにも送らない');
      await page.click('#again'); await T.sleep(200);
      s = await st(page);
      T.ok(s.part === 'play' && s.n === 0 && !s.paused, '「もう一度」で はじめから', s);
      await set(page, { mode: 'abort', mic: 'deny' });
      for (let i = 0; i < 4; i++) { await press(page, 2300); await free(page); }
      await press(page, 300); await free(page);
      T.ok((await text(page, '#res b')) === '声を録れませんでした。', 'マイクを録れない');
      await page.click('#skip');
      T.ok((await text(page, '#verdict')).startsWith('この端末では、声での記録は むずかしそう'), '結果：むずかしそう');
      await C.ctx.close();
    };
    const E = async () => {
      T.section('許可しない・対応していないブラウザ・自分の動画・スペースキー・ちがう言葉');
      let C = await open({ width: 1180, height: 820 }, { ctx: { isMobile: false, hasTouch: false } }), page = C.page;
      await set(page, { mode: 'deny' });
      await page.click('#go'); await T.sleep(300);
      T.ok((await text(page, '#startMsg')).includes('マイク') && await page.isVisible('#start') && await page.isEnabled('#go'), '許可しない：直し方が出て、もう一度押せる');
      await set(page, { mode: 'ok' });
      const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('#own')]);
      await fc.setFiles(VID);
      await go(page);
      T.ok((await page.evaluate(() => document.querySelector('#v').src)).startsWith('blob:') && !(await st(page)).paused, '自分の動画で試せる');
      await page.keyboard.down('Space'); await T.sleep(350);
      T.ok((await text(page, '#holdT')) === '話して！', 'スペースキーを押している間');
      await page.keyboard.up('Space'); await idle(page);
      T.ok((await st(page)).n === 1, 'スペースキーをはなすと 記録');
      await T.shot(page, 'voice-pc');
      await set(page, { mode: 'wrong' });
      await press(page); await free(page);
      T.ok((await text(page, '#res')).includes('ちがう言葉に聞こえました') && (await text(page, '#res')).includes('何番 天気'), 'ちがう言葉：聞こえたままを出す');
      await set(page, { mode: 'ok', pauseVideo: true });
      await press(page); await free(page);
      const s = await st(page);
      T.ok(!s.paused && await page.evaluate(() => SCVoiceTest.S.list[2].cut), '端末が勝手に動画を止めたら、また流す（結果にも書く）', s);
      T.eq(C.errors, [], 'エラーなし');
      await C.ctx.close();
      C = await open({ width: 390, height: 844 }, { none: true }); page = C.page;
      T.ok((await text(page, '#startMsg')).includes('対応していません') && await page.isDisabled('#go'), '対応していないブラウザ：はじめに分かる');
      await C.ctx.close();
      for (const [name, vp, dark] of [['320', { width: 320, height: 568 }], ['844', { width: 844, height: 390 }], ['820', { width: 820, height: 1180 }], ['dark', { width: 390, height: 844 }, true]]) {
        C = await open(vp, { ctx: { colorScheme: dark ? 'dark' : 'light' } }); page = C.page;
        await go(page); await press(page); await free(page);
        const f = await T.fits(page, '#hold'), a = await T.fits(page, '#say');
        T.ok(!f.hscroll && f.inside && a.inside, `${name}：ボタンと言葉が画面の中`, { f, a });
        await T.shot(page, 'voice-' + name);
        await C.ctx.close();
      }
    };
    await Promise.all([A, B, D, E].map((f) => f().catch(T.failed)));          // 別々の窓なので 同時に
  } catch (e) { T.failed(e); } finally { await close(); }
  T.done();
})();
