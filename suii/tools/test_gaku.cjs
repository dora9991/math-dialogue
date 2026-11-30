// 使い方: node suii/tools/test_gaku.cjs [写真の出力先]
//  学推対策 模擬テスト（suii/mogi.html・本物の形の類題）の 通し確認。
//  全セット・全大問を ひらく（数式エラーなし）／正解を 全部 入れると 満点／わざと まちがえると その分 へる／
//  「まちがえたところだけ もう一度」／つづきから／通し（③〜⑤から2題）／学習時間／スマホ幅
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const ROOT = path.resolve(__dirname, '../..'); const out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0].split('#')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
let fail = 0; const ok = (n, c, i) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + n + (i !== undefined ? '  ' + JSON.stringify(i) : '')); if (!c) fail++; };
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${srv.address().port}/suii/mogi.html`; const b = await chromium.launch();
  const mk = async (vp) => { const ctx = await b.newContext({ viewport: vp || { width: 1100, height: 900 } }); const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(m.text())) p.__e.push(m.text().slice(0, 200)); }); p.on('dialog', d => d.accept()); await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); return p; };
  // 正解を 入れる（choice は ボタン、ほかは 入力）。wrong に 入っている key は わざと まちがえる
  const fill = (p, wrong) => p.evaluate((wrong) => {
    const run = JSON.parse(localStorage.getItem('gaku-run-v1')), set = GAKU.sets.find(s => s.id === run.set);
    set.sections.forEach(sec => { if (!run.secs.includes(sec.no)) return; sec.qs.forEach((q, qi) => GAKU.parts(q).forEach((pt, pi) => {
      const k = `${sec.no}-${qi}-${pi}`, bad = wrong.includes(k);
      if (pt.kind === 'choice') { const v = bad ? (pt.correct + 1) % pt.options.length : pt.correct; document.querySelector(`.cbtn[data-k="${k}"][data-v="${v}"]`).click(); }
      else { const el = document.querySelector(`input[data-k="${k}"]`); el.value = bad ? '99999' : String(pt.value).replace(/\*pi/, 'π'); el.dispatchEvent(new Event('input', { bubbles: true })); }
    })); });
  }, wrong || []);
  const p = await mk(); await p.goto(U); await p.waitForTimeout(400);
  const sets = await p.evaluate(() => GAKU.sets.map(s => ({ id: s.id, secs: s.sections.map(x => x.no), n: s.sections.reduce((t, x) => t + x.qs.length, 0), pts: GAKU.total(s, [1, 2, 3, 4]) })));
  ok('セットが 3つ以上・どれも 大問①〜⑤', sets.length >= 3 && sets.every(s => s.secs.join() === '1,2,3,4,5'), sets);
  ok('通し（①②③④）の 満点が 100点', sets.every(s => s.pts === 100), sets.map(s => s.pts));
  // 1) 全セット・全大問：ひらく → 正解で 満点 → エラーなし
  for (const s of sets) for (const no of s.secs) {
    await p.evaluate(() => { localStorage.removeItem('gaku-run-v1'); }); await p.goto(U); await p.waitForTimeout(150);
    await p.click(`button[data-a=one][data-set="${s.id}"][data-no="${no}"]`); await p.waitForTimeout(200);
    await fill(p); await p.waitForTimeout(100); await p.click('button[data-a=finish]'); await p.waitForTimeout(200);
    const r = await p.evaluate(() => ({ big: document.querySelector('.score .big').textContent, ng: document.querySelectorAll('.res.ng').length, texerr: document.querySelectorAll('.texerr').length, errs: GAKU.errors.slice(0, 3) }));
    const full = /^(\d+(\.\d+)?)／(\d+)点$/.exec(r.big.replace(/\s/g, ''));
    if (!(full && full[1] === full[3] && r.ng === 0 && r.texerr === 0 && !r.errs.length)) ok(`${s.id} 大問${no}：正解で 満点・数式エラーなし`, false, r);
  }
  ok('全セット・全大問：正解を 入れると 満点、数式エラーなし', fail === 0);
  ok('エラーなし（全大問）', p.__e.length === 0, p.__e.slice(0, 3)); await p.context().close();
  // 2) 通し：③〜⑤から2題・まちがい・まちがえたところだけ・記録・つづきから
  const q = await mk(); await q.goto(U); await q.evaluate(() => { localStorage.clear(); localStorage.setItem('mathlab-solo-v1', JSON.stringify({ v: 1, profile: { name: 't' }, daily: {} })); }); await q.goto(U);
  const sid = sets[0].id; await q.click(`button[data-a=full][data-set="${sid}"]`); await q.waitForTimeout(200);
  await q.click('input[name=pk][value="4"]'); await q.click('button[data-a=go]'); ok('2題でないと はじめられない', /2題を選んで/.test(await q.textContent('#pkmsg')));
  await q.click('input[name=pk][value="5"]'); await q.click('button[data-a=go]'); await q.waitForTimeout(300);
  const secs = await q.evaluate(() => JSON.parse(localStorage.getItem('gaku-run-v1')).secs); ok('通し：①②③⑤', secs.join() === '1,2,3,5', secs);
  ok('のこり時間 45分', /^4[45]:\d\d$/.test(await q.textContent('#timer')));
  await fill(q, ['1-0-0', '1-4-0', '2-4-1']); await q.waitForTimeout(700);
  await q.reload(); await q.waitForTimeout(300); ok('再読みこみで「つづきから」', (await q.$('button[data-a=resume]')) !== null);
  await q.click('button[data-a=resume]'); await q.waitForTimeout(300);
  ok('つづきで、入れた答えが のこる', (await q.evaluate(() => document.querySelectorAll('input[data-k]').length)) > 5 && (await q.inputValue('input[data-k="1-4-0"]')) === '99999');
  if (out) await q.screenshot({ path: out + '/solve.png', fullPage: true });
  await q.waitForTimeout(2500); await q.click('button[data-a=finish]'); await q.waitForTimeout(300);
  const rv = await q.evaluate(() => ({ big: document.querySelector('.score .big').textContent.replace(/\s/g, ''), ng: document.querySelectorAll('.res.ng').length }));
  ok('3か所 まちがえ → 100点より 低い・× が 3問', /^9\d(\.\d)?／100点$/.test(rv.big) && rv.ng === 3, rv);
  if (out) await q.screenshot({ path: out + '/review.png', fullPage: true });
  await q.click('button[data-a=retry]'); await q.waitForTimeout(300);
  const left = await q.evaluate(() => { const r = JSON.parse(localStorage.getItem('gaku-run-v1')); return { wrongGone: !('1-4-0' in r.ans), kept: Object.keys(r.ans).length }; });
  ok('まちがえたところだけ もう一度：まちがいは 消え、正解は のこる', left.wrongGone && left.kept > 10, left);
  await fill(q); await q.click('button[data-a=finish]'); await q.waitForTimeout(300);
  ok('なおすと 100点', /^100／100点$/.test((await q.textContent('.score .big')).replace(/\s/g, '')));
  const st = await q.evaluate(() => ({ s: JSON.parse(localStorage.getItem('gaku-v1')), d: JSON.parse(localStorage.getItem('mathlab-solo-v1')).daily, c: JSON.parse(localStorage.getItem('kotsu-time-credit-v1') || 'null') }));
  ok('記録：2回ぶん・最高点', st.s.hist.length === 2 && st.s.best[sid + '-1'] === 1, { hist: st.s.hist.length, best: st.s.best });
  const dsec = Object.values(st.d).map(x => x.sec)[0]; ok('学習時間（tst）に 秒が 入る', dsec >= 2 && st.c && st.c.s.tst >= 2, { dsec, c: st.c && st.c.s });
  await q.click('button[data-a=home] >> nth=0'); await q.waitForTimeout(300); ok('もくじに 前回の点・最高%', /前回 100点/.test(await q.textContent('body')) && /最高 100%/.test(await q.textContent('body')));
  ok('エラーなし（通し）', q.__e.length === 0, q.__e.slice(0, 3)); await q.context().close();
  // 3) 入力の 読みとり（全角・分数・π・単位）
  const r3 = await mk(); await r3.goto(U); const pv = await r3.evaluate(() => [GAKU.judge({ kind: 'num', value: '-2/3' }, '－２／３').ok, GAKU.judge({ kind: 'num', value: '48*pi' }, '48πcm³').ok, GAKU.judge({ kind: 'expr', value: '(7x+4)/12', vars: ['x'] }, '7/12x+1/3').ok]);
  ok('入力の 読みとり（全角・π・単位・分数の形）', pv.every(Boolean), pv); await r3.context().close();
  // 4) スマホ
  const m = await mk({ width: 390, height: 844 }); await m.goto(U); await m.click(`button[data-a=one][data-set="${sid}"][data-no="5"]`); await m.waitForTimeout(400);
  ok('スマホ：横スクロールなし（大問⑤）', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  if (out) await m.screenshot({ path: out + '/sp.png', fullPage: true });
  ok('エラーなし（スマホ）', m.__e.length === 0, m.__e.slice(0, 3)); await m.context().close();
  await b.close(); srv.close(); console.log(fail ? 'FAILS ' + fail : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
