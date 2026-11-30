// 使い方: node suii/tools/test_mogi.cjs <写真の出力先>   学推対策 模擬テスト（suii/mogi.html）の 通し確認（全65大問の黒板・答え欄・採点・記録・つづきから・学習時間・スマホ）
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const ROOT = '/home/user/math-dialogue';
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0].split('#')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
let fail = 0; const ok = (n, c, i) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + n + (i !== undefined ? '  ' + JSON.stringify(i) : '')); if (!c) fail++; };
(async () => { await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const port = srv.address().port; const U = `http://127.0.0.1:${port}/suii/mogi.html`; const b = await chromium.launch(); const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const mk = async (vp) => { const ctx = await b.newContext({ viewport: vp || { width: 1280, height: 800 } }); const p = await ctx.newPage(); p.__errs = []; p.on('pageerror', e => p.__errs.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(m.text())) p.__errs.push(m.text().slice(0, 200)); }); p.on('dialog', d => d.accept()); await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); return p; };
  const data = await (async () => { const p = await mk(); await p.goto(U); const d = await p.evaluate(() => MOGI_DATA); await p.context().close(); return d; })();
  // 1) 全 大問：問題の 黒板が その 大問を 出す
  const p = await mk(); await p.goto(U); await p.waitForTimeout(300);
  ok('ホーム：通し 5 ／ 大問の 行 25（4分野×5）＋ 総合 5', (await p.$$('button[data-a=set]')).length === 5 && (await p.$$('button[data-a=one]')).length === 25);
  let bad = [], n = 0;
  for (const pg of data.pages) for (const it of pg.items) {
    const g = pg.g || 1; await p.evaluate(([g]) => { localStorage.setItem('mogi-v1', JSON.stringify({ v: 1, grade: g, res: {}, hist: [] })); }, [g]); await p.goto(U); await p.waitForTimeout(150);
    const id = (pg.g ? `${pg.g}-${pg.k}` : '0-data') + '-' + it.no; await p.click(`button[data-a=one][data-id="${id}"]`);
    await p.waitForFunction(() => { const f = document.getElementById('bb'); try { return f && f.contentDocument && f.contentDocument.getElementById('q') && f.contentDocument.getElementById('q').textContent.length > 3 && getComputedStyle(f.contentDocument.querySelector('.bar')).display === 'none'; } catch (e) { return false; } }, null, { timeout: 8000 }).catch(() => { });
    const r = await p.evaluate(() => { const f = document.getElementById('bb'), d = f.contentDocument; return { q: d.getElementById('q').textContent, ans: d.getElementById('ans').textContent, bar: getComputedStyle(d.querySelector('.bar')).display, blist: getComputedStyle(d.getElementById('blist')).display, ta: document.querySelectorAll('textarea').length, wait: d.getElementById('ansbox').hidden }; });
    const stem = it.stem.replace(/<[^>]*>/g, '').replace(/\s+/g, '').slice(0, 14); const got = r.q.replace(/\s+/g, '');
    n++; if (!(got.startsWith(stem) && r.ans === '' && r.bar === 'none' && r.blist === 'none' && r.ta === it.answers.length)) bad.push(id + ':' + JSON.stringify([got.slice(0, 14), stem, r.ans, r.bar, r.ta, it.answers.length]));
  }
  ok(`全 ${n} 大問：問題の 黒板（答えは 出ない・ボタン なし）と 答え欄の 数が 合う`, bad.length === 0, bad.slice(0, 4));
  ok('エラーなし（全大問）', p.__errs.length === 0, p.__errs.slice(0, 3)); await p.context().close();
  // 2) 通しの 流れ：書く→つぎへ→答え合わせ→採点→記録→再表示
  const q = await mk(); await q.goto(U); await q.evaluate(() => { localStorage.clear(); localStorage.setItem('mathlab-solo-v1', JSON.stringify({ v: 1, profile: { name: 't' }, daily: {} })); }); await q.goto(U);
  await q.click('button[data-a=set][data-n="1"]'); await q.waitForTimeout(800);
  await q.fill('textarea >> nth=0', '18cm'); await q.fill('textarea >> nth=1', 'n+2本'); await q.waitForTimeout(700);
  ok('入力が とちゅう保存される', await q.evaluate(() => JSON.parse(localStorage.getItem('mogi-run-v1')).ans['1-shiki-1|2'] === '18cm'));
  await q.reload(); await q.waitForTimeout(400); ok('再読みこみで「つづきから」が出る', (await q.$('button[data-a=resume]')) !== null);
  await q.click('button[data-a=resume]'); await q.waitForTimeout(800); ok('つづきで、書いた答えが のこっている', (await q.inputValue('textarea >> nth=0')) === '18cm');
  await q.screenshot({ path: out + '/flow-solve.png', fullPage: true });
  for (let i = 0; i < 3; i++) { await q.click('button[data-a=next]'); await q.waitForTimeout(400); }
  ok('4大問めで「答え合わせへ」', (await q.$('button[data-a=finish]')) !== null && (await q.$('button[data-a=next]')) === null);
  await q.waitForTimeout(3500); await q.click('button[data-a=finish]'); await q.waitForTimeout(500);
  const rv = await q.evaluate(() => ({ cards: document.querySelectorAll('.rv').length, q1: document.querySelectorAll('.q1').length, mine: document.querySelector('.mine').textContent, txt: document.querySelector('.cor .a').textContent.slice(0, 20), pctTxt: document.querySelector('.score .big').textContent }));
  ok('答え合わせ：4大問・小問（16個ほど）・あなたの答え・正解', rv.cards === 4 && rv.q1 >= 14 && /18cm/.test(rv.mine), rv);
  await q.screenshot({ path: out + '/flow-review.png', fullPage: true });
  const total = rv.q1; const btns = await q.$$('button[data-a=mark][data-v="1"]'); for (let i = 0; i < btns.length; i++) { await q.click(`.q1 >> nth=${i} >> button.o`); }
  const sc = await q.evaluate(() => ({ big: document.querySelector('.score .big').textContent, msg: (document.querySelector('.msg') || {}).textContent, saved: JSON.parse(localStorage.getItem('mogi-v1')) }));
  ok('全部 ○ → 100%・記録 ずみ', /^100/.test(sc.big) && sc.saved.hist.length === 1 && Object.keys(sc.saved.res).length === 4, { big: sc.big, hist: sc.saved.hist.length, res: Object.keys(sc.saved.res).length });
  await q.click('.q1 >> nth=0 >> button.t'); const sc2 = await q.evaluate(() => document.querySelector('.score .big').textContent); ok('△に かえると 得点が さがり、記録も 更新', !/^100/.test(sc2) && (await q.evaluate(() => JSON.parse(localStorage.getItem('mogi-v1')).hist.length)) === 1, sc2);
  const cred = await q.evaluate(() => ({ sec: JSON.parse(localStorage.getItem('mathlab-solo-v1')).daily, cr: JSON.parse(localStorage.getItem('kotsu-time-credit-v1') || 'null') }));
  const dsec = Object.values(cred.sec).map(x => x.sec)[0]; ok('学習時間（tst）に 秒が 入る（操作から 150秒以内）', dsec >= 2 && cred.cr && cred.cr.s.tst >= 2, { dsec, tst: cred.cr && cred.cr.s });
  await q.click('button[data-a=home]'); await q.waitForTimeout(300);
  ok('もくじに もどると 前回の 得点が 出る', await q.evaluate(() => /前回/.test(document.body.innerText)) && (await q.$('.resume')) === null);
  ok('エラーなし（流れ）', q.__errs.length === 0, q.__errs.slice(0, 3));
  // 3) 「もう一度」「やめる」
  await q.click('button[data-a=one] >> nth=0'); await q.waitForTimeout(500); await q.click('button[data-a=quit]'); ok('やめる → もくじ・つづきなし', (await q.$('.resume')) === null);
  await q.context().close();
  // 4) 学習の記録が ないとき（ログインなし）は 時間を 使わない
  const r2 = await mk(); await r2.goto(U); await r2.evaluate(() => localStorage.clear()); await r2.goto(U); await r2.click('button[data-a=one] >> nth=0'); await r2.waitForTimeout(3500); await r2.mouse.click(100, 100); await r2.waitForTimeout(1500);
  ok('ログインなし：時間の 入れ物を 使わない', await r2.evaluate(() => localStorage.getItem('kotsu-time-credit-v1')) === null); await r2.context().close();
  // 5) スマホの 答え合わせ
  const m = await mk({ width: 390, height: 844 }); await m.goto(U); await m.click('button[data-a=set][data-n="3"]'); await m.waitForTimeout(800); await m.click('button[data-a=finish]'); await m.waitForTimeout(400); await m.screenshot({ path: out + '/sp-review.png', fullPage: true });
  ok('スマホ：横スクロール なし', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)); ok('エラーなし（スマホ）', m.__errs.length === 0, m.__errs.slice(0, 3));
  await b.close(); srv.close(); console.log(fail ? 'FAILS ' + fail : 'ALL PASS'); })();
