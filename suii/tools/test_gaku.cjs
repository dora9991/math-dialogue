// 使い方: node suii/tools/test_gaku.cjs [写真の出力先]
//  学推対策（suii/mogi.html：紙に解く → 答え合わせ → 解説動画）の 通し確認。
//  もくじ（形ごとの見出し）／問題の紙面（全セット・全大問：数式エラーなし・タイマー）／答え合わせ（○×で点数・通しは ③④⑤の 2題）／
//  解説動画（manifest の 全部が 開いて 最後まで 進む・前後の移動）／学習時間／スマホ幅
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const ROOT = process.env.GAKU_ROOT ? path.resolve(process.env.GAKU_ROOT) : path.resolve(__dirname, '../..');   /* GAKU_ROOT＝公開用の木（gh-pages）で ためすとき */ const out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0].split('#')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
let fail = 0; const ok = (n, c, i) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + n + (i !== undefined ? '  ' + JSON.stringify(i).slice(0, 300) : '')); if (!c) fail++; };
const MAN = JSON.parse(fs.readFileSync(path.join(ROOT, 'suii/video/manifest.json'), 'utf8'));
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${srv.address().port}/suii/mogi.html`; const b = await chromium.launch();
  const mk = async (vp) => { const ctx = await b.newContext({ viewport: vp || { width: 1100, height: 900 } }); const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(m.text())) p.__e.push(m.text().slice(0, 200)); }); p.on('dialog', d => d.accept()); await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); return p; };
  const p = await mk(); await p.goto(U); await p.waitForTimeout(500);
  const sets = await p.evaluate(() => GAKU.sets.map(s => ({ id: s.id, g: s.group, secs: s.sections.map(x => x.no).join(), pts: GAKU.total(s, [1, 2, 3, 4]) })));
  ok('セットが ある・どれも 大問①〜⑤・形（group）つき', sets.length >= 1 && sets.every(s => s.secs === '1,2,3,4,5' && /^[A-D]$/.test(s.g)), sets);
  ok('①②③④ の 配点が 100点', sets.every(s => s.pts === 100), sets.map(s => s.pts));
  ok('もくじ：形ごとの 見出しと セット', (await p.$$('.grp')).length === new Set(sets.map(s => s.g)).size && (await p.$$('.set')).length === sets.length);
  if (out) await p.screenshot({ path: out + '/home.png', fullPage: true });
  // 1) 全セット：問題の紙面（通し・大問ごと）
  for (const s of sets) for (const w of ['all', '1', '2', '3', '4', '5']) {
    await p.goto(`${U}#p/${s.id}/${w}`); await p.waitForTimeout(150);
    const r = await p.evaluate(() => ({ secs: document.querySelectorAll('section.dai').length, qs: document.querySelectorAll('.q').length, texerr: document.querySelectorAll('.texerr').length, errs: GAKU.errors.slice(0, 3), inputs: document.querySelectorAll('input[type=text],textarea').length }));
    if (!(r.secs === (w === 'all' ? 5 : 1) && r.qs > 0 && !r.texerr && !r.errs.length && !r.inputs)) ok(`${s.id} 問題 ${w}：紙面・数式エラーなし・入力らん なし`, false, r);
  }
  ok('全セット：問題の 紙面（通し・大問ごと）が 出る・数式エラーなし・入力らん なし', fail === 0);
  const s0 = sets[0].id;
  await p.goto(`${U}#p/${s0}/all`); await p.waitForTimeout(200);
  ok('通し：③④⑤から 2題の 案内・タイマー 45:00', /2題を 選んで/.test(await p.textContent('.sel')) && (await p.textContent('#timer')) === '45:00');
  await p.evaluate(() => localStorage.setItem('mathlab-solo-v1', JSON.stringify({ v: 1, profile: { name: 't' }, daily: {} })));
  await p.click('#tbtn'); await p.waitForTimeout(3300);
  ok('タイマーが 動く', /^44:5\d$/.test(await p.textContent('#timer')), await p.textContent('#timer'));
  if (out) await p.screenshot({ path: out + '/paper.png', fullPage: false });
  // 2) 答え合わせ：○× と 点数
  await p.click('a[href^="#k/"].pri'); await p.waitForTimeout(300);
  const nQ = await p.evaluate(() => document.querySelectorAll('.mk.o').length);
  ok('答え合わせ：全部の 問に ○× と 答え', nQ > 0 && nQ === await p.evaluate(() => document.querySelectorAll('.cor').length));
  await p.evaluate(() => { document.querySelectorAll('.mk.o').forEach(b => { const k = b.dataset.k; if (!/^[45]-/.test(k)) b.click(); }); });
  await p.waitForTimeout(100);
  ok('①②③ を 全部 ○ → 100点（2題を選んだ ③…）', /^60\/60|^80\/80/.test((await p.textContent('#score .big')).replace(/[^\d/]/g, '').replace('／', '/')) || (await p.textContent('#score .big')).includes('80'), await p.textContent('#score'));
  await p.evaluate(() => { document.querySelectorAll('.mk.o[data-k^="4-"]').forEach(b => b.click()); document.querySelectorAll('.mk.x[data-k="1-1"]').forEach(b => b.click()); });
  await p.waitForTimeout(100);
  const sc = (await p.textContent('#score .big')).replace(/\s/g, '');
  ok('① 問1 を × に・④も ○ → 96／100点', /^96／100点$/.test(sc), sc);
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('gaku-v2')));
  ok('○× と 最高点（全部 ○ の とき 100）が のこる', Object.keys(st.marks[s0] || {}).length > 10 && st.best[s0] === 100, st.best);
  const cr = await p.evaluate(() => JSON.parse(localStorage.getItem('kotsu-time-credit-v1') || 'null'));
  ok('解いていた時間が 学習時間（tst）に', cr && cr.s.tst >= 2, cr && cr.s);
  if (out) await p.screenshot({ path: out + '/check.png', fullPage: false });
  // 3) 解説動画：manifest の 全部
  let nv = 0;
  for (const set of Object.keys(MAN).filter(k => k !== '_v')) for (const k of Object.keys(MAN[set])) {
    if (!sets.find(s => s.id === set)) { ok(`動画 ${set}/${k}：セットの データが ない`, false); continue; }
    await p.goto(`${U}#v/${set}/${k}`); await p.waitForFunction(() => window.__player, null, { timeout: 8000 }).catch(() => {});
    const r = await p.evaluate(() => { const pl = window.__player; if (!pl) return { none: 1 }; const c = pl.count; pl.show(c - 1, false); return { c, ov: !document.getElementById('overlay').hidden, prob: document.getElementById('ov-prob').textContent.length, texerr: document.querySelectorAll('#ov-prob .texerr').length }; });
    if (r.none || !r.ov || r.prob < 5 || r.texerr) ok(`動画 ${set}/${k} が 開く`, false, r); else nv++;
    await p.evaluate(() => { window.__player = null; });
  }
  // 黒板の 画面：問題の紙 → 解説を見る → つぎへ で 進む → 最後は「つぎの問へ」
  await p.goto(`${U}#v/${sets[0].id}/1-1`); await p.waitForFunction(() => window.__player, null, { timeout: 8000 }).catch(() => {});
  const sh0 = await p.evaluate(() => !document.getElementById('ov-sheet').hidden);
  await p.click('#ov-start'); await p.waitForTimeout(200);
  const i0 = await p.evaluate(() => window.__player.index); await p.click('.ck-next'); await p.waitForTimeout(200); const i1 = await p.evaluate(() => window.__player.index);
  ok('黒板の画面：はじめは 問題の紙・「解説を見る」で 黒板・「つぎへ」で 1コマ 進む', sh0 && (await p.evaluate(() => document.getElementById('ov-sheet').hidden)) && i1 === i0 + 1, { sh0, i0, i1 });
  if (out) await p.screenshot({ path: out + '/board.png' });
  await p.evaluate(() => window.__player.show(window.__player.count - 1, false)); await p.waitForTimeout(100);
  ok('最後の コマ：ボタンが「つぎの問へ」・答えの 箱が 出る', /つぎの問へ/.test(await p.textContent('.ck-next')) && !(await p.evaluate(() => document.querySelector('.ck-ans').hidden)));
  await p.click('.ck-next'); await p.waitForTimeout(600);
  ok('「つぎの問へ」で つぎの 解説（1-2）が ひらく', /#v\/[a-z0-9]+\/1-2$/.test(await p.evaluate(() => location.hash)));
  ok(`解説動画：manifest の ${nv}本が 開いて 最後のコマまで 進む`, nv === Object.keys(MAN).filter(k => k !== '_v').reduce((t, s) => t + Object.keys(MAN[s]).length, 0));
  if (out && nv) { await p.screenshot({ path: out + '/video.png' }); }
  await p.click('#ov-close'); await p.waitForTimeout(300);
  ok('動画を とじると 答え合わせに もどる', (await p.evaluate(() => document.getElementById('overlay').hidden)) && /#k\//.test(await p.evaluate(() => location.hash)));
  ok('エラーなし', p.__e.length === 0, p.__e.slice(0, 3)); await p.context().close();
  // 4) スマホ
  const m = await mk({ width: 390, height: 844 }); await m.goto(`${U}#p/${s0}/5`); await m.waitForTimeout(400);
  ok('スマホ：横スクロールなし（問題 ⑤）', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  if (out) await m.screenshot({ path: out + '/sp.png', fullPage: true });
  await m.goto(`${U}#k/${s0}/4`); await m.waitForTimeout(400);
  ok('スマホ：横スクロールなし（答え合わせ ④）', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await m.goto(`${U}#v/${s0}/4-2`); await m.waitForFunction(() => window.__player, null, { timeout: 8000 }).catch(() => {}); await m.click('#ov-start'); await m.waitForTimeout(1500);
  const mb = await m.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return { next: r('.ck-next').height, cap: r('.ck-cap').height, fig: r('.ck-fig').height, bottom: r('.ck-next').bottom <= innerHeight + 1, scrollX: document.documentElement.scrollWidth <= innerWidth + 1 }; });
  ok('スマホ：黒板の画面で ボタンが 大きく（48px 以上）・図が 見える・はみ出しなし', mb.next >= 48 && mb.fig > 150 && mb.bottom && mb.scrollX, mb);
  if (out) await m.screenshot({ path: out + '/sp-board.png' });
  ok('エラーなし（スマホ）', m.__e.length === 0, m.__e.slice(0, 3)); await m.context().close();
  await b.close(); srv.close(); console.log(fail ? 'FAILS ' + fail : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
