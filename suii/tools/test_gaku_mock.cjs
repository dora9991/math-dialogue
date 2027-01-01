// 使い方: node suii/tools/test_gaku_mock.cjs [写真の出力先]
//  学推対策の「画面で 解く（入試の模試と 同じ 形）」（suii/mogi.html #m/…）の 通し確認。
//  もくじの 入り口／はじめ（通し・大問ごと・時間）／1問ずつ（答えの 入力・読みとり・選択肢・まえ・とばす・番号の 一覧）／
//  ③④⑤から 2題を 選ぶ／採点（部分点・選んだ 2題）／結果（大問ごと・まちがえた問・解説動画から もどる）／記録／つづきから／時間切れ／
//  全セット・全問の 表示（数式エラーなし）／スマホ幅
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const ROOT = process.env.GAKU_ROOT ? path.resolve(process.env.GAKU_ROOT) : path.resolve(__dirname, '../..'); const out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0].split('#')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
let fail = 0; const ok = (n, c, i) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + n + (!c && i !== undefined ? '  ' + JSON.stringify(i).slice(0, 400) : '')); if (!c) fail++; };
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${srv.address().port}/suii/mogi.html`; const b = await chromium.launch();
  const mk = async (vp) => { const ctx = await b.newContext({ viewport: vp || { width: 1100, height: 900 } }); await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort()); const p = await ctx.newPage(); p.__e = []; p.on('pageerror', (e) => p.__e.push(String(e).slice(0, 200))); p.on('dialog', (d) => { p.__d = (p.__d || []).concat(d.message()); d.accept(); }); return p; };
  const shot = async (p, n, full) => { if (out) await p.screenshot({ path: path.join(out, n + '.png'), fullPage: !!full }); };
  const p = await mk(); await p.goto(U); await p.waitForTimeout(400);
  await p.evaluate(() => localStorage.setItem('mathlab-solo-v1', JSON.stringify({ v: 1, profile: { name: 't' }, daily: {} })));
  // 0) もくじ
  const nBtn = await p.$$eval('a.btn.pri[href^="#m/"]', (a) => a.map((x) => x.textContent));
  ok('もくじ：どの セットにも「🖥 画面で 解く（模試の形）」', nBtn.length === 4 && nBtn.every((t) => /画面で 解く/.test(t)), nBtn);
  await shot(p, 'm0-home');
  // 1) はじめ
  await p.click('a[href="#m/a2"]'); await p.waitForTimeout(200);
  ok('はじめ：通し（45分・100点）と 大問ごと・時間を はかる・はじめる（100点まんてん・45分）', (await p.$$('#mwhich button')).length === 6 && (await p.textContent('#mgo')) === 'はじめる（100点まんてん・45分）' && await p.isChecked('#mtimed'));
  await p.click('#mwhich button[data-w="3"]'); ok('大問を 選ぶと 時間の らんは かくれる・「大問③・20点」', (await p.textContent('#mgo')) === 'はじめる（大問③・20点）' && await p.isHidden('#mtrow'));
  await p.click('#mwhich button[data-w="all"]');
  await shot(p, 'm1-intro');
  await p.click('#mgo'); await p.waitForTimeout(300);
  const head = await p.evaluate(() => ({ line: document.querySelector('.mline').innerText.replace(/\s+/g, ' '), t: document.getElementById('mtimer').textContent, nav: document.querySelectorAll('.mn').length, h: location.hash }));
  ok('1問め：「1 / 21」・① 計算・方程式・4点・⏱ 45:00・番号の 一覧（①②の15問＋選ぶ）', /^1 \/ 21 ① 計算・方程式 4点$/.test(head.line) && head.t === '45:00' && head.nav === 16 && head.h === '#m/a2/run', head);
  await p.waitForTimeout(3200); ok('タイマーが 動く', /^44:5\d$/.test(await p.textContent('#mtimer')), await p.textContent('#mtimer'));
  // 答えを 入れる道具：いまの 問の 正しい答え（まちがえるときは 別の 答え）
  const answer = async (wrong) => {
    const parts = await p.evaluate(() => { const r = window.__gaku.MK().a2; const set = GAKU.sets.find((s) => s.id === 'a2'); const L = []; return [...document.querySelectorAll('.mpart')].map((el) => { const inp = el.querySelector('input[type=text]'); const btns = el.querySelectorAll('.cbtn'); return { k: inp ? inp.dataset.k : btns[0].dataset.k, choice: !inp }; }); });
    for (const pt of parts) {
      const spec = await p.evaluate((k) => { const [no, qn, pi] = k.split('-').map(Number); const q = GAKU.sets.find((s) => s.id === 'a2').sections.find((s) => s.no === no).qs[qn - 1]; const pp = GAKU.parts(q)[pi]; return { kind: pp.kind, value: pp.value, correct: pp.correct, n: pp.options ? pp.options.length : 0 }; }, pt.k);
      if (pt.choice) await p.click(`.cbtn[data-k="${pt.k}"][data-v="${wrong ? (spec.correct + 1) % spec.n : spec.correct}"]`);
      else await p.fill(`input[data-k="${pt.k}"]`, wrong ? '12345' : String(spec.value));
    }
  };
  // ① 問1 は まちがえる・のこりは 正しく
  await answer(true); await p.click('#mnext'); await p.waitForTimeout(80);
  await answer(false);
  const pv = await p.evaluate(() => document.querySelector('.pv').innerHTML);
  ok('入力の 読みとり（→ 数式で 見える）', /katex/.test(pv), pv.slice(0, 100));
  await p.fill('.mpart input[type=text]', '3x+'); await p.waitForTimeout(50);
  ok('読みとれない 入力は「読みとれない」と 出る', /読みとれない/.test(await p.textContent('.pv')));
  await answer(false); await p.click('#mprev'); await p.waitForTimeout(80);
  ok('「‹ まえ」で もどれる・答えは のこる', /① ?計算/.test(await p.textContent('.mline')) && (await p.$$eval('.cbtn[aria-pressed=true]', (x) => x.length)) === 1);
  await p.click('#mnext'); await p.waitForTimeout(80);
  for (let i = 2; i < 15; i++) {
    await p.click('#mnext'); await p.waitForTimeout(60); await answer(false);
    if (i === 14) { const t = await p.evaluate(() => document.body.innerText); ok('② 問4 (2) では「問4 (1) の 文」も 見られる', /問4 \(1\) の 文/.test(t)); await shot(p, 'm2-q'); }
  }
  await p.click('#mnext'); await p.waitForTimeout(150);
  ok('番号の 一覧：答えた問は 色つき（①②の 15問）', (await p.$$('.mn.on')).length === 15);
  ok('②の あと：「③，④，⑤のうち，2題を 選んで」・すすむは 2題 選ぶまで 押せない', /2題を 選んで 解答しなさい/.test(await p.textContent('.sel')) && await p.isDisabled('#mpick') && (await p.$$('.pkl')).length === 3);
  await p.check('.pkl input[value="3"]'); await p.check('.pkl input[value="5"]'); await p.click('.pkl input[value="4"]'); await p.waitForTimeout(50);
  ok('3つめは 選べない・2題で すすめる', !(await p.isChecked('.pkl input[value="4"]')) && !(await p.isDisabled('#mpick')) && /③・⑤/.test(await p.textContent('#pkmsg')));
  await shot(p, 'm3-pick');
  await p.click('#mpick'); await p.waitForTimeout(150);
  const h3 = await p.evaluate(() => ({ line: document.querySelector('.mline').innerText.replace(/\s+/g, ' '), lead: !!document.querySelector('details.mlead[open]'), nav: document.querySelectorAll('.mn').length }));
  ok('選んだ ③から：「16 / 21」・大問③の 文と図（ひらいている）・一覧は 22（選ぶ＋6問）', /^16 \/ 21 ③/.test(h3.line) && h3.lead && h3.nav === 22, h3);
  await answer(false); await shot(p, 'm4-sec3');
  for (let i = 0; i < 2; i++) { await p.click('#mnext'); await p.waitForTimeout(60); await answer(false); }
  // ⑤は 答えない（とばす）→ 最後で おわる
  for (let i = 0; i < 4; i++) { await p.click('#mskip'); await p.waitForTimeout(80); }
  await p.waitForTimeout(300);
  ok('答えていない 問が あると 確かめる', (p.__d || []).some((m) => /まだ 答えていない 問題が 3問/.test(m)), p.__d);
  const res = await p.evaluate(() => ({ h: location.hash, score: document.getElementById('mscore').innerText.replace(/\s+/g, ''), secs: [...document.querySelectorAll('.msec')].map((x) => x.innerText.replace(/\s+/g, ' ')), wrong: document.querySelectorAll('details.mr').length, open: document.querySelectorAll('.mcard details.mr[open]').length, yo: (document.querySelector('details.mr .yo') || {}).innerText }));
  ok('結果：76点／100（①問1・⑤ が 0点）', res.h === '#m/a2/result' && res.score === '76点/100', res);
  ok('大問ごと：①36/40・②20/20・③20/20（選んだ）・⑤0/20（選んだ）', res.secs.length === 4 && /9\/10問 36 \/ 40/.test(res.secs[0]) && /5\/5問 20 \/ 20/.test(res.secs[1]) && /③.*選んだ.*3\/3問 20 \/ 20/.test(res.secs[2]) && /⑤.*選んだ.*0\/3問 0 \/ 20/.test(res.secs[3]), res.secs);
  ok('まちがえた問（4問）と 正解した問（17問）・あなたの答えに ×', (await p.$$('.mcard:not(details) details.mr')).length === 4 && (await p.$$('details.mcard details.mr')).length === 17 && /×/.test(res.yo), res);
  await shot(p, 'm5-result', true);
  const st = await p.evaluate(() => ({ S: JSON.parse(localStorage.getItem('gaku-v2')), cr: JSON.parse(localStorage.getItem('kotsu-time-credit-v1') || 'null') }));
  ok('記録：これまで（76点）と 通しの 最高点', st.S.mock[0].score === 76 && st.S.mock[0].max === 100 && st.S.mbest.a2 === 76, st.S.mock);
  ok('解いていた時間が 学習時間（tst）に', st.cr && st.cr.s.tst >= 3, st.cr);
  // 解説動画 → とじると 結果に もどる
  await p.click('details.mr[open] a.vbtn'); await p.waitForFunction(() => window.__player, null, { timeout: 8000 }).catch(() => {});
  ok('まちがえた問から 解説動画が ひらく', !(await p.evaluate(() => document.getElementById('overlay').hidden)));
  await p.click('#ov-close'); await p.waitForTimeout(400);
  ok('動画を とじると 模試の 結果に もどる', (await p.evaluate(() => location.hash)) === '#m/a2/result' && !!(await p.$('#mscore')));
  // 部分点（a2 ② 問4 (1)：4つの うち 2つ 正しい → 2点）
  const part = await p.evaluate(() => { const set = GAKU.sets.find((s) => s.id === 'a2'); return window.__gaku.gradeMock(set, { secs: [2], ans: { '2-4-0': '5x+8', '2-4-1': '7x-4', '2-4-2': '1', '2-4-3': '' } }).per[2].got; });
  ok('部分点：4つの らんの うち 2つ 正しい → 2点', part === 2, part);
  await p.goto(U + '#'); await p.waitForTimeout(200);
  ok('もくじに「画面 最高 76点」', /画面 最高 76点/.test(await p.textContent('#app')));
  // 2) 大問ごと・つづきから
  await p.goto(U + '#m/a2'); await p.waitForTimeout(150); await p.click('#mwhich button[data-w="4"]'); await p.click('#mgo'); await p.waitForTimeout(200);
  const h4 = { line: (await p.innerText('.mline')).replace(/\s+/g, ' ').trim(), t: await p.textContent('#mtimer') };
  ok('大問④だけ：「1 / 3」・時間は 0 から 数える', /^1 \/ 3 ④/.test(h4.line) && /^00:0\d$/.test(h4.t), h4);
  await answer(false); await p.click('#mnext'); await p.waitForTimeout(80); await p.click('#mquit'); await p.waitForTimeout(150);
  ok('中断 → はじめに「とちゅうの 模試が あります」', /とちゅうの 模試が あります（大問④・1問 答えた）/.test(await p.textContent('#app')));
  await p.reload(); await p.waitForTimeout(300); await p.click('#mres'); await p.waitForTimeout(150);
  ok('読みこみ直しても つづきから（2問めに・1問めの 答えも のこる）', /^2 \/ 3/.test((await p.innerText('.mline')).replace(/\s+/g, ' ')) && (await p.$$('.mn.on')).length === 1);
  // 3) 時間切れ
  await p.goto(U + '#m/b1'); await p.waitForTimeout(150); await p.click('#mgo'); await p.waitForTimeout(200); await answer(false).catch(() => {});
  await p.evaluate(() => { const r = window.__gaku.MK().b1; r.sec = r.limit - 2; }); await p.waitForTimeout(3500);
  ok('時間が きたら おわり（時間切れ）', (await p.evaluate(() => location.hash)) === '#m/b1/result' && /時間切れ/.test(await p.textContent('.mhero')) && (p.__d || []).some((m) => /時間に なりました/.test(m)));
  ok('③④⑤を 選ぶ前に 時間切れでも 100点まんてん', /\/100$/.test((await p.textContent('#mscore')).replace(/\s+/g, '')));
  // 4) 全セット・全問：大問ごとに 1問ずつ 表示（数式エラーなし・答えの らん）
  let bad = [];
  for (const id of ['a2', 'b1', 'c1', 'd1']) for (const no of [1, 2, 3, 4, 5]) {
    await p.evaluate(([id, no]) => { const M = window.__gaku.MK(); M[id] = { v: 1, set: id, secs: [no], pick: null, ans: {}, i: 0, sec: 0, limit: 0, phase: 'run', at: Date.now() }; localStorage.setItem('gaku-mock-v1', JSON.stringify(M)); }, [id, no]);
    await p.goto(`${U}#m/${id}/run`); await p.reload(); await p.waitForTimeout(120);
    const n = await p.$$eval('.mn', (x) => x.length);
    for (let i = 0; i < n; i++) {
      if (i) { await p.click(`.mn[data-i="${i}"]`); await p.waitForTimeout(40); }
      const r = await p.evaluate(() => ({ tex: document.querySelectorAll('.texerr').length, err: GAKU.errors.length, ans: document.querySelectorAll('.mpart').length, q: !!document.querySelector('.qt') }));
      if (r.tex || r.err || !r.ans || !r.q) bad.push([id, no, i, r]);
    }
  }
  ok('全4セット・全96問：画面で 出る・答えの らん・数式エラーなし', bad.length === 0, bad.slice(0, 5));
  ok('エラーなし', p.__e.length === 0, p.__e);
  // 5) スマホ
  const m = await mk({ width: 390, height: 844 }); await m.goto(U + '#m/c1'); await m.waitForTimeout(300); await m.click('#mgo'); await m.waitForTimeout(200);
  await m.evaluate(() => { const r = window.__gaku.MK().c1; r.pick = [3, 4]; r.i = 16; localStorage.setItem('gaku-mock-v1', JSON.stringify(window.__gaku.MK())); }); await m.reload(); await m.waitForTimeout(300);
  const mob = await m.evaluate(() => ({ sx: document.documentElement.scrollWidth <= innerWidth + 1, next: document.getElementById('mnext').getBoundingClientRect().height, inp: (document.querySelector('.mpart input') || document.querySelector('.cbtn')).getBoundingClientRect().height, line: document.querySelector('.mline').innerText }));
  ok('スマホ：③の 問で 横スクロールなし・ボタンと 答えの らんが 大きい（48px 以上）', mob.sx && mob.next >= 48 && mob.inp >= 46, mob);
  await shot(m, 'm6-phone-q');
  await m.evaluate(() => { const r = window.__gaku.MK().c1; r.i = 15; r.pick = null; localStorage.setItem('gaku-mock-v1', JSON.stringify(window.__gaku.MK())); }); await m.reload(); await m.waitForTimeout(300);
  ok('スマホ：2題を 選ぶ 画面も 横スクロールなし', await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.querySelectorAll('.pkl').length === 3));
  await shot(m, 'm7-phone-pick');
  ok('エラーなし（スマホ）', m.__e.length === 0, m.__e);
  await b.close(); srv.close();
  console.log(fail ? `FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
