// 声で記録の お試しページ（voice/）：にせものの聞き取りで、許可 → 8回 → 結果・動画の音・返事がないとき・自由に試す・小さい画面
//   node tests/e2e-voice.cjs [dev|built]    SHOTS=フォルダ で画面の写真
// 本物の声の聞き取りは、ここでは確かめられない（ブラウザが Apple や Google に送って文字にするため）。
const fs = require('fs');
const T = require('./helpers.cjs');
const MODE = process.argv[2] || 'dev';

/* にせもの：window.__voice = { mode: 'ok' | 'silent' | 'deny' | 'wrong', pauseVideo } */
const FAKE = () => {
  window.__voice = { mode: 'ok', made: 0, live: 0, muted: [], paused: [] };
  class R {
    start() {
      const q = window.__voice; q.made++; q.live++; this.on = true;
      if (q.mode === 'deny') { setTimeout(() => { this.onerror({ error: 'not-allowed' }); this.end(); }, 30); return; }
      setTimeout(() => { if (!this.on) return; const v = document.querySelector('#v'); if (q.pauseVideo && !document.querySelector('#trial').hidden) v.pause(); q.muted.push(v.muted); q.paused.push(v.paused); this.onstart && this.onstart(); this.onaudiostart && this.onaudiostart(); }, 60);
    }
    stop() {
      const q = window.__voice; if (q.mode === 'silent') return;
      const t = q.mode === 'wrong' ? '何番 天気' : document.querySelector('#say').className.includes('free') ? (q.free || '7番 2点') : document.querySelector('#say').textContent.replace(/(\d)点/, '$1点');
      setTimeout(() => { const r = [{ transcript: t }]; r.isFinal = true; if (this.on) this.onresult({ results: [r] }); this.end(); }, 60);
    }
    abort() { setTimeout(() => this.end(), 10); }
    end() { if (!this.on) return; this.on = false; window.__voice.live--; if (this.onend) this.onend(); }
  }
  window.SpeechRecognition = window.webkitSpeechRecognition = R;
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
    const press = async (page, ms) => { const b = await page.locator('#hold').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await T.sleep(ms || 420); };
    const free = async (page, wait) => { await page.mouse.up(); await T.sleep(wait || 480); };
    const st = (page) => page.evaluate(() => ({ n: SCVoiceTest.S.list.length, i: SCVoiceTest.S.i, muted: document.querySelector('#v').muted, paused: document.querySelector('#v').paused, live: __voice.live }));

    T.section(`${MODE === 'built' ? '公開用' : '開発版'}・スマホ（390×844）：許可 → 8回 → 結果`);
    let C = await open({ width: 390, height: 844 }), page = C.page;
    await T.shot(page, 'voice-start');
    await page.click('#go');
    await page.waitForSelector('#trial:not([hidden])');
    await T.sleep(400);
    let s = await st(page);
    T.ok(!s.paused && !s.muted && s.live === 0, '許可のあと、動画が音つきで流れている（聞き取りは止まっている）', s);
    T.ok((await page.textContent('#say')) === '7番 2点' && (await page.textContent('#step')).startsWith('1 / 8'), '1回目の言葉');
    await press(page);
    s = await st(page);
    T.ok(s.muted && !s.paused && (await page.textContent('#holdT')) === '話して！' && (await page.isVisible('#badge.listening')), '押している間：動画は流れたまま音だけ消えて「話して！」', s);
    await T.shot(page, 'voice-hold');
    await free(page);
    s = await st(page);
    T.ok(!s.muted && !s.paused && s.n === 1 && (await page.textContent('#res b')) === '✓ #7 2P成功', 'はなすと「#7 2P成功」・音がもどる', s);
    T.ok((await page.textContent('#say')) === '相手 11番 3点', '次の言葉へ');
    await page.mouse.move(195, 780); await page.mouse.down(); await T.sleep(40); await page.mouse.up(); await T.sleep(500);
    s = await st(page);
    T.ok(s.n === 1 && !s.muted && (await page.textContent('#res b')).startsWith('はやすぎました'), 'ちょんと押しただけなら、回数に入れない・音ももどる', s);
    await T.shot(page, 'voice-short');
    for (let i = 1; i < 8; i++) { await press(page, 380); await free(page); }
    await page.waitForSelector('#end:not([hidden])');
    s = await st(page);
    T.ok(s.n === 8 && s.paused && (await page.textContent('#verdict')) === 'この端末では、使えそうです' && (await page.textContent('#nums')).includes('8 / 8'), '8回で終わり・「使えそうです」・8 / 8');
    await page.click('[data-snd="小さいまま"]');
    await page.click('#copy');
    const txt = await page.evaluate(() => navigator.clipboard.readText());
    T.ok(/聞き取れた：8 \/ 8/.test(txt) && /試したあとの音：小さいまま/.test(txt) && /1 ○ \[音を消す\] 7番 2点 → 「7番 2点」/.test(txt), '結果をコピー', txt.slice(0, 200));
    await T.shot(page, 'voice-end', false);
    T.ok(!(await T.fits(page)).hscroll, '横にはみ出さない');

    T.section('自由に試す');
    await page.click('#free');
    await page.evaluate(() => { __voice.free = '相手113点'; });
    await press(page); await free(page);
    T.ok((await page.textContent('#log li')).includes('相手 #11 3P成功'), '一覧に「相手 #11 3P成功」と 動画の時刻');
    await T.shot(page, 'voice-free');
    await page.click('#skip');
    T.ok(await page.isVisible('#end'), '「おわる」で 結果にもどる');
    T.eq([C.errors, C.out], [[], []], 'エラーなし・外への通信なし');
    T.ok(await page.evaluate(() => localStorage.length + sessionStorage.length) === 0, '何も保存しない');
    await C.ctx.close();

    T.section('返事がないとき（iPhone で報告のある形）→ 動画を止める形に');
    C = await open({ width: 390, height: 844 }); page = C.page;
    await page.click('#go'); await page.waitForSelector('#trial:not([hidden])'); await T.sleep(200);
    await page.evaluate(() => { __voice.mode = 'silent'; });
    for (let i = 0; i < 2; i++) { await press(page); await free(page, 5600); }
    s = await st(page);
    T.ok(s.n === 2 && !s.muted && s.live === 0 && (await page.isVisible('#hint')), '2回つづけて返事がない：待ちつづけずに「動画を止める形」をすすめる', s);
    await T.shot(page, 'voice-hint');
    await page.click('#toStop');
    await page.evaluate(() => { __voice.mode = 'ok'; });
    await press(page);
    s = await st(page);
    T.ok(s.paused && !s.muted, '止める形：押している間は 動画が止まる', s);
    await free(page);
    s = await st(page);
    T.ok(!s.paused && s.n === 3 && (await page.textContent('#res b')).startsWith('✓'), 'はなすと また流れる・記録になる', s);
    await page.click('[data-mode="mute"]');
    await page.evaluate(() => { __voice.pauseVideo = true; });
    await press(page); await free(page);
    s = await st(page);
    T.ok(!s.paused && await page.evaluate(() => SCVoiceTest.S.list[3].cut), '端末が勝手に動画を止めたら、また流す（結果にも書く）', s);
    await page.evaluate(() => { __voice.pauseVideo = false; __voice.mode = 'wrong'; });
    await press(page); await free(page);
    T.ok((await page.textContent('#res')).includes('ちがう言葉に聞こえました') && (await page.textContent('#res')).includes('何番 天気'), 'ちがう言葉：聞こえたままを出す');
    await page.click('#skip'); await page.click('#skip'); await page.click('#skip');
    await page.waitForSelector('#end:not([hidden])');
    T.ok((await page.textContent('#nums')).includes('2 / 5') && /silent（start|silent（/.test(await page.evaluate(() => SCVoiceTest.report())), 'とばした回は数えない・だめだった回は くわしい流れも入る', await page.textContent('#nums'));
    T.eq(C.errors, [], 'エラーなし');
    await C.ctx.close();

    T.section('許可しない・対応していないブラウザ・自分の動画・スペースキー');
    C = await open({ width: 1180, height: 820 }, { ctx: { isMobile: false, hasTouch: false } }); page = C.page;
    await page.evaluate(() => { __voice.mode = 'deny'; });
    await page.click('#go'); await T.sleep(300);
    T.ok((await page.textContent('#startMsg')).includes('マイク') && await page.isVisible('#start') && await page.isEnabled('#go'), '許可しない：直し方が出て、もう一度押せる');
    await page.evaluate(() => { __voice.mode = 'ok'; });
    const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('#own')]);
    await fc.setFiles(VID);
    await page.click('#go'); await page.waitForSelector('#trial:not([hidden])'); await T.sleep(300);
    T.ok((await page.evaluate(() => document.querySelector('#v').src)).startsWith('blob:') && !(await st(page)).paused, '自分の動画で試せる');
    await page.keyboard.down('Space'); await T.sleep(400);
    T.ok((await page.textContent('#holdT')) === '話して！', 'スペースキーを押している間');
    await page.keyboard.up('Space'); await T.sleep(480);
    T.ok((await st(page)).n === 1, 'スペースキーをはなすと 記録');
    await T.shot(page, 'voice-pc');
    T.eq(C.errors, [], 'エラーなし');
    await C.ctx.close();
    C = await open({ width: 390, height: 844 }, { none: true }); page = C.page;
    T.ok((await page.textContent('#startMsg')).includes('対応していません') && await page.isDisabled('#go'), '対応していないブラウザ：はじめに分かる');
    await C.ctx.close();

    T.section('小さい画面・横・暗い色');
    for (const [name, vp, dark] of [['320', { width: 320, height: 568 }], ['844', { width: 844, height: 390 }], ['820', { width: 820, height: 1180 }], ['dark', { width: 390, height: 844 }, true]]) {
      C = await open(vp, { ctx: { colorScheme: dark ? 'dark' : 'light' } }); page = C.page;
      await page.click('#go'); await page.waitForSelector('#trial:not([hidden])'); await T.sleep(200);
      await press(page); await free(page);
      const f = await T.fits(page, '#hold'), a = await T.fits(page, '#say');
      T.ok(!f.hscroll && f.inside && a.inside, `${name}：ボタンと言葉が画面の中`, { f, a });
      await T.shot(page, 'voice-' + name);
      await C.ctx.close();
    }
  } catch (e) { T.failed(e); } finally { await close(); }
  T.done();
})();
