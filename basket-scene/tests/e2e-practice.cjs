// 練習のシュート記録（動画なし）の確認：ホーム → 練習の画面 → 場所をえらぶ／コートをタップ → ○× → 集計 → 直す → 人ごと → 保存・開き直し・ファイル
//   node tests/e2e-practice.cjs [dev|built]    SHOTS=フォルダ で画面の写真
const fs = require('fs');
const path = require('path');
const T = require('./helpers.cjs');
const MODE = process.argv[2] || 'dev';
(async () => {
  const { browser, srv, close } = await T.launch(MODE);
  try {
    const mk = (page) => {
      const st = () => page.evaluate(() => { const P = SC.practice.state; return JSON.parse(JSON.stringify({ id: P.game && P.game.id, ev: P.game ? P.game.events : [], no: P.no, mode: P.mode, cell: P.cell, pin: P.pin, court: P.game && P.game.court, title: P.game && P.game.title })); });
      const tile = (id) => page.$eval(`[data-tile="${id}"]`, (e) => e.querySelector('b').textContent + ' ' + e.querySelector('i').textContent).catch(() => null);
      const cellTxt = (id) => page.$eval(`.pr-c[data-cell="${id}"]`, (e) => e.querySelector('.pr-cv').textContent + (e.querySelector('.pr-cp') ? ' ' + e.querySelector('.pr-cp').textContent : ''));
      const key = (k) => page.click(`#prKeys [data-key="${k}"]`);
      const keys = () => page.$$eval('#prKeys [data-key]', (els) => els.map((b) => b.dataset.key));
      const tapCourt = async (x, y) => { const p = await page.evaluate(([a, b]) => BT.shot.client(document.querySelector('#prCourt svg'), a, b), [x, y]); await page.mouse.click(p.x, p.y); };
      const closeSheet = async () => { await page.click('#sheet .x'); await T.sleep(60); };
      const stored = () => page.evaluate(() => (JSON.parse(localStorage.getItem('bscene:games') || '[]')));
      return { st, tile, cellTxt, key, keys, tapCourt, closeSheet, stored };
    };

    /* ================= スマホ（たて） ================= */
    T.section(`${MODE === 'built' ? '1ファイル版' : '開発版'}・スマホ（390×844）：入り口と、はじめの画面`);
    const { ctx, page, errors } = await T.open(browser, srv.url, { width: 390, height: 844 });
    const U = mk(page);
    T.ok(await page.isVisible('#prStart') && (await page.textContent('#prStart')).includes('練習のシュート記録') && (await page.textContent('#prStart')).includes('動画なし'), 'ホーム：「練習のシュート記録」（動画なし）の入り口');
    T.ok(!(await page.$('#prGames')), 'はじめは、練習の一覧なし');
    T.ok(await page.isVisible('#scPick'), '試合の動画を選ぶ入り口は、そのまま');
    await T.shot(page, 'practice-home');
    await page.click('#prStart');
    await page.waitForSelector('#prWork');
    T.ok(await page.evaluate(() => document.body.dataset.view === 'practice' && SC.app.S.view === 'practice' && SC.app.S.game === null), '練習の画面が開く（動画つきの試合は、開いていない）');
    T.ok(!(await page.$('#scStage')) && !(await page.$('.sc-tabs')) && !(await page.$('video')), '動画・タブ（① ② ③）は、ない。集計と記録のボタンだけ');
    T.eq(await page.$$eval('#prTiles [data-tile]', (els) => els.map((e) => e.dataset.tile)), ['fg', 'fg2', 'fg3', 'ft'], '合計：シュート・2P・3P・FT');
    T.eq(await U.tile('fg'), '0/0 —', 'はじめは 0/0');
    T.eq(await U.keys(), ['fg2', 'fg3', 'ft', 'fg2x', 'fg3x', 'ftx'], '記録のボタン：上の段が ○（2P・3P・FT）・下の段が ×');
    T.eq(await page.$$eval('#prG6 .pr-c', (els) => els.map((e) => [e.dataset.cell, e.tagName, e.querySelector('.pr-cn').textContent, e.querySelector('.pr-cv').textContent])),
      [['nL', 'BUTTON', '左コーナー', '–'], ['nC', 'BUTTON', 'ゴール下', '–'], ['nR', 'BUTTON', '右コーナー', '–'], ['fL', 'BUTTON', '左45°', '–'], ['fC', 'BUTTON', 'トップ', '–'], ['fR', 'BUTTON', '右45°', '–']], 'コートに、6つの場所（押せる・呼び名つき）');
    T.ok((await page.getAttribute('[data-prmode="cell"]', 'aria-pressed')) === 'true' && (await page.getAttribute('#prCourt', 'data-mode')) === 'cell', 'はじめは「場所をえらぶ」');
    T.ok((await page.textContent('#prLastText')).includes('まだ記録はありません') && await page.isDisabled('#prUndo') && await page.isDisabled('#prList'), 'まだ記録なし：「取り消す」「一覧」は押せない');
    T.ok(await page.isVisible('#prAddWho') && (await page.$$('#prWho [data-who]')).length === 0, '背番号がなければ、人の切りかえは出ない（「＋ 人ごとに分ける」だけ）');
    T.ok(!(await T.fits(page, '#prKeys')).hscroll && (await T.fits(page, '#prKeys')).inside && (await T.fits(page, '#prCourt')).inside, 'コートと記録のボタンが、1つの画面に入る（横にはみ出さない）');
    T.ok(await page.evaluate(() => { const v = document.querySelector('#prCourt svg').getAttribute('viewBox').split(' ').map(Number); return v[3] < 12 && Math.abs(v[2] - 15.5) < 0.01; }), 'コートの図は、3P の線の少し先まで（下は切る）');
    await T.shot(page, 'practice-empty');

    T.section('場所をえらぶ（6つのマス）→ ○ ×');
    await U.key('fg2');
    let s = await U.st();
    T.ok(s.ev.length === 1 && s.ev[0].type === 'fg2' && s.ev[0].team === 0 && s.ev[0].no === null && s.ev[0].x === undefined, '場所を選ばずに押す：場所なし・番号なしの 2P 成功');
    T.eq([await U.tile('fg'), await U.tile('fg2')], ['1/1 100%', '1/1 100%'], '合計が、すぐ変わる');
    T.ok((await page.textContent('#prLastText')).includes('2P成功') && !(await page.isDisabled('#prUndo')) && (await page.textContent('#prList')).includes('1'), '直前の記録が出る（「取り消す」「一覧 1」）');
    await page.click('.pr-c[data-cell="nL"]');
    s = await U.st();
    T.ok(s.cell === 'nL' && (await page.getAttribute('.pr-c[data-cell="nL"]', 'aria-pressed')) === 'true' && (await page.textContent('#prWhereName')) === '左コーナー', '左コーナーを選ぶ：わくが付く・「場所：左コーナー」');
    for (const k of ['fg2', 'fg2', 'fg2x', 'fg3', 'fg3x']) await U.key(k);
    s = await U.st();
    T.ok(s.ev.length === 6 && s.ev.slice(1).every((e) => e.cell === 'nL') && s.cell === 'nL', '続けて 5本：どれも左コーナー（場所は、選んだまま）');
    T.eq(await U.cellTxt('nL'), '3/5 60%', '左コーナーのマス：3/5・60%');
    T.eq([await U.tile('fg'), await U.tile('fg2'), await U.tile('fg3')], ['4/6 67%', '3/4 75%', '1/2 50%'], '合計：シュート 4/6・2P 3/4・3P 1/2');
    T.ok(await page.$eval('.pr-c[data-cell="nL"]', (e) => e.classList.contains('pr-lv-hi')) && await page.$eval('.pr-c[data-cell="nR"]', (e) => e.classList.contains('pr-zero')), 'マスの色：50% 以上は「よい」の色。打っていないマスは「–」');
    T.ok(await page.evaluate(() => { const g = SC.practice.state.game; const a = g.events[1], b = g.events[4]; return SC.practice.kindAt(a.x, a.y, 'std') === 'fg2' && SC.practice.kindAt(b.x, b.y, 'std') === 'fg3' && SC.practice.cellAt(b.x, b.y, 'std') === 'nL'; }), '同じマスでも、2P は線の内側・3P は線の外の場所として残る');
    T.eq(await page.$$eval('#prCourt .marks > *', (els) => els.length), 0, 'マスで入れたシュートは、図に点を打たない（数字だけ）');
    await T.shot(page, 'practice-cell');
    await page.click('.pr-c[data-cell="nC"]');
    T.ok((await U.st()).cell === 'nC' && await page.isDisabled('#prKeys [data-key="fg3"]') && await page.isDisabled('#prKeys [data-key="fg3x"]') && !(await page.isDisabled('#prKeys [data-key="fg2"]')), 'ゴール下を選ぶと、3P は押せない（2P・FT は押せる）');
    await U.key('fg2x');
    await U.key('ft');
    s = await U.st();
    T.ok(s.ev.length === 8 && s.ev[6].cell === 'nC' && s.ev[7].type === 'ft' && s.ev[7].x === undefined && s.ev[7].cell === undefined, 'ゴール下の 2P 失敗・フリースロー成功（FT に場所は付かない）');
    T.eq([await U.cellTxt('nC'), await U.tile('ft')], ['0/1 0%', '1/1 100%'], 'ゴール下 0/1・FT 1/1');
    T.ok(await page.$eval('.pr-c[data-cell="nC"]', (e) => e.classList.contains('pr-lv-lo')), '30% 未満のマスは「ひくい」の色');
    await page.click('.pr-c[data-cell="nC"]');
    T.ok((await U.st()).cell === null && !(await page.$('#prWhereName')) && !(await page.isDisabled('#prKeys [data-key="fg3"]')), '同じマスをもう一度押すと、場所を外す（3P も、また押せる）');
    await page.click('.pr-c[data-cell="fC"]');
    await page.click('#prNoLoc');
    T.ok((await U.st()).cell === null, '「場所を外す」でも外せる');

    T.section('取り消す・一覧（○× の入れかえ・消す）');
    await page.click('#prUndo');
    s = await U.st();
    T.ok(s.ev.length === 7 && (await U.tile('ft')) === '0/0 —' && (await page.textContent('#prLastText')).includes('2P失敗') && (await page.textContent('#prLastText')).includes('ゴール下'), '「取り消す」：直前の FT が消えて、1つ前（2P 失敗・ゴール下）が出る');
    await page.click('#prList');
    await page.waitForSelector('#prListBody .pr-lrow');
    T.eq(await page.$$eval('#prListBody .pr-lrow', (els) => els.length), 7, '一覧：7件（新しいものが上）');
    T.ok((await page.$eval('#prListBody .pr-lrow', (e) => e.textContent)).includes('2P失敗') && /^\d\d:\d\d/.test(await page.$eval('#prListBody .pr-lrow .pr-lt', (e) => e.textContent)), '行に、時刻・プレー・場所');
    const topId = await page.$eval('#prListBody .pr-lrow', (e) => e.dataset.id);
    await page.click(`#prListBody [data-flip="${topId}"]`);
    s = await U.st();
    T.ok(s.ev[6].type === 'fg2' && s.ev[6].cell === 'nC' && (await page.$eval('#prListBody .pr-lrow', (e) => e.textContent)).includes('2P成功'), '「○ にする」：2P 失敗 → 2P 成功（場所は、そのまま）');
    T.eq(await U.cellTxt('nC'), '1/1 100%', 'うしろの集計も、すぐ変わる');
    await page.click(`#prListBody [data-del="${topId}"]`);
    s = await U.st();
    T.ok(s.ev.length === 6 && (await page.$$eval('#prListBody .pr-lrow', (els) => els.length)) === 6 && (await U.cellTxt('nC')) === '–', '「消す」：その 1本が消える');
    await U.closeSheet();
    T.eq([await U.tile('fg'), await U.tile('fg2'), await U.tile('fg3')], ['4/6 67%', '3/4 75%', '1/2 50%'], '合計は、もとの 4/6');

    T.section('コートをタップ（場所を決めてから ○ ×）');
    await page.click('[data-prmode="tap"]');
    s = await U.st();
    T.ok(s.mode === 'tap' && (await page.getAttribute('#prCourt', 'data-mode')) === 'tap' && await page.evaluate(() => JSON.parse(localStorage.getItem('bscene:prefs')).practice.mode === 'tap'), '「コートをタップ」に切りかえ（次も、これで開く）');
    T.ok((await page.$$eval('#prG6 .pr-c', (els) => els.every((e) => e.tagName === 'DIV'))) && (await page.textContent('#prWhere')).includes('打った所をタップ'), 'マスは押せなくなり（数字だけ）、「打った所をタップしてから ○ ×」');
    await U.tapCourt(0.85, 0.42);
    s = await U.st();
    T.ok(s.pin && Math.abs(s.pin.x - 0.85) < 0.01 && Math.abs(s.pin.y - 0.42) < 0.01 && await page.isVisible('#prPin'), 'コートをタップ：その所に印');
    T.ok((await page.textContent('#prWhere')).includes('右45°') && (await page.textContent('#prWhere')).includes('3P の所'), '「場所：右45°（3P の所）」');
    T.eq(await page.$$eval('#prKeys [data-key]', (els) => els.map((b) => (b.classList.contains('sug') ? 's' : b.classList.contains('dim') ? 'd' : '-')).join('')), 'ds-ds-', '3P の外をタップ：3P のボタンに印・2P は うすく（FT は、そのまま）');
    const pinBox = await page.$eval('#prPin', (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    const want = await page.evaluate(() => BT.shot.client(document.querySelector('#prCourt svg'), SC.practice.state.pin.x, SC.practice.state.pin.y));
    T.ok(Math.abs(pinBox[0] - want.x) < 2 && Math.abs(pinBox[1] - want.y) < 2, '印は、タップした所ちょうど', { pinBox, want });
    await T.shot(page, 'practice-tap-pin');
    await U.key('fg3');
    s = await U.st();
    let e = s.ev[s.ev.length - 1];
    T.ok(e.type === 'fg3' && Math.abs(e.x - 0.85) < 0.01 && Math.abs(e.y - 0.42) < 0.01 && e.cell === undefined && s.pin === null && !(await page.$('#prPin')), '3P ○：タップした場所で記録（印は消える：場所は 1本ごと）');
    T.eq(await U.cellTxt('fR'), '1/1 100%', '右45°のマスに入る');
    await U.tapCourt(0.5, 0.2);
    T.eq(await page.$$eval('#prKeys [data-key]', (els) => els.map((b) => (b.classList.contains('sug') ? 's' : b.classList.contains('dim') ? 'd' : '-')).join('')), 'sd-sd-', 'ゴール下をタップ：2P のボタンに印');
    await U.key('fg2x');
    await U.tapCourt(0.3, 0.3);
    await page.click('#prNoLoc');
    T.ok((await U.st()).pin === null && !(await page.$('#prPin')), '「場所を外す」で、印を消せる');
    await U.key('fg2');
    s = await U.st();
    e = s.ev[s.ev.length - 1];
    T.ok(s.ev.length === 9 && e.type === 'fg2' && e.x === undefined, 'タップせずに押す：場所なしで記録');
    T.ok(await page.$$eval('#prCourt .marks > *', (els) => els.length) >= 4, 'タップで入れたシュートは、図に点（● 入った・× 外れ）');
    T.eq([await U.tile('fg'), await U.tile('fg2'), await U.tile('fg3')], ['6/9 67%', '4/6 67%', '2/3 67%'], '合計：シュート 6/9');
    await T.shot(page, 'practice-tap');
    await U.tapCourt(0.5, 0.2);
    await U.key('ftx');
    T.ok((await U.st()).pin !== null && (await U.tile('ft')) === '0/1 0%', 'FT は、場所の印を使わない（印は残る）');
    await page.click('#prUndo');
    await page.click('[data-prmode="cell"]');
    T.ok((await U.st()).pin === null && (await page.$$eval('#prG6 button.pr-c', (els) => els.length)) === 6, '「場所をえらぶ」に戻すと、またマスが押せる');

    T.section('保存・ホーム・開き直し');
    const id1 = (await U.st()).id;
    T.ok((await U.stored()).some((x) => x.id === id1 && x.practice === true && x.pr && x.pr.fg[0] === 6 && x.pr.fg[1] === 9), '記録するたびに、この端末に保存（一覧用に シュート 6/9）');
    await page.click('#prHome');
    await page.waitForSelector('#prGames');
    T.ok(await page.evaluate(() => document.body.dataset.view === 'home' && SC.app.S.view === 'home'), '🏠 でホームへ');
    T.ok((await page.$$('#prGames .pr-game')).length === 1 && (await page.textContent('#prGames .pr-game')).includes('6/9') && (await page.textContent('#prGames .pr-game')).includes('67%'), 'ホームに「これまでの練習」（シュート 6/9・67%）');
    T.ok(!(await page.$('#scGames')), '「これまでの試合」には、出ない');
    await T.shot(page, 'practice-home-list', true);
    await page.click('#prGames .pr-game');
    await page.waitForSelector('#prWork');
    s = await U.st();
    T.ok(s.id === id1 && s.ev.length === 9 && (await U.tile('fg')) === '6/9 67%' && (await U.cellTxt('nL')) === '3/5 60%', '押すと、集計が そのまま開く（続きから記録できる）');
    T.ok(s.mode === 'cell', '場所の入れ方は、前に使ったほう');
    await page.goBack();
    await page.waitForSelector('#prStart');
    T.ok(await page.evaluate(() => SC.app.S.view === 'home'), 'ブラウザの「戻る」でも、ホームへ');
    await page.click('#prStart');
    await page.waitForSelector('#prResume');
    T.ok((await page.textContent('#sheet')).includes('今日の練習の記録があります'), '同じ日に もう一度：「今日の練習の記録があります」');
    await page.click('#prResume');
    await page.waitForSelector('#prWork');
    T.ok((await U.st()).id === id1 && (await U.st()).ev.length === 9, '「続きから」：同じ練習が開く');
    await page.click('#prHome');
    await page.waitForSelector('#prStart');
    await page.click('#prStart');
    await page.click('#prNew');
    await page.waitForSelector('#prWork');
    const id2 = (await U.st()).id;
    T.ok(id2 !== id1 && (await U.st()).ev.length === 0 && (await U.tile('fg')) === '0/0 —', '「新しく始める」：べつの練習（0本）');
    await page.click('#prHome');
    await page.waitForSelector('#prGames');
    T.ok((await page.$$('#prGames .pr-game')).length === 1 && !(await U.stored()).some((x) => x.id === id2), '1本も記録しなかった練習は、残さない');

    T.section('人ごとに分ける（背番号）');
    await page.click('#prGames .pr-game');
    await page.waitForSelector('#prWork');
    await page.click('#prAddWho');
    await page.waitForSelector('#prSec-who #scNoGrid');
    await page.click('#scNoGrid [data-no="7"]');
    await page.click('#scNoGrid [data-no="5"]');
    await page.fill('[data-pname="7"]', 'たけし');
    await page.dispatchEvent('[data-pname="7"]', 'change');
    await page.fill('#prName', 'シューティング');
    await page.dispatchEvent('#prName', 'change');
    await U.closeSheet();
    T.eq(await page.$$eval('#prWho [data-who]', (els) => els.map((b) => b.textContent)), ['全員', '#5', '#7 たけし'], '上に「全員・#5・#7 たけし」');
    T.ok((await page.textContent('#prTitle')).includes('シューティング'), '練習の名前が、上に出る');
    await page.click('#prWho [data-who="7"]');
    T.ok((await U.st()).no === '7' && (await U.tile('fg')) === '0/0 —' && (await U.cellTxt('nL')) === '–', '#7 を選ぶ：#7 の集計（まだ 0）に変わる');
    await page.click('.pr-c[data-cell="fL"]');
    for (const k of ['fg3', 'fg3', 'fg3x', 'ft']) await U.key(k);
    s = await U.st();
    T.ok(s.ev.slice(-4).every((x) => x.no === '7') && (await U.tile('fg3')) === '2/3 67%' && (await U.cellTxt('fL')) === '2/3 67%' && (await page.textContent('#prLastText')).includes('#7 たけし'), '#7 の記録として入る（3P 2/3・左45°）');
    await page.click('#prWho [data-who="5"]');
    await U.key('fg2');
    T.ok((await U.st()).ev.slice(-1)[0].no === '5' && (await U.st()).cell === 'fL' && (await U.tile('fg')) === '1/1 100%', '#5 に切りかえて記録（場所は、選んだまま）');
    await page.click('#prWho [data-who=""]');
    T.eq([await U.tile('fg'), await U.tile('fg3'), await U.tile('ft')], ['9/13 69%', '4/6 67%', '1/1 100%'], '「全員」：みんなの合計');
    T.eq(await page.$$eval('#prTable tbody tr', (els) => els.map((r) => [r.querySelector('th').textContent, r.querySelectorAll('td')[0].textContent])), [['#5', '1/1 100%'], ['#7 たけし', '2/3 67%'], ['番号なし', '6/9 67%'], ['全員', '9/13 69%']], '人ごとの表（#5・#7・番号なし・全員）');
    await page.click('#prTable tr[data-row="7"]');
    T.ok((await U.st()).no === '7' && (await page.getAttribute('#prWho [data-who="7"]', 'aria-pressed')) === 'true' && (await U.tile('fg')) === '2/3 67%', '表の行を押すと、その人に切りかわる');
    await T.shot(page, 'practice-people', true);
    await page.click('#prWho [data-who=""]');

    T.section('設定：コート・FT・ファイル');
    await page.click('#prSettings');
    await page.click('[data-prcourt="mini"]');
    await page.waitForSelector('[data-prcourt="mini"].on');
    await U.closeSheet();
    T.ok((await U.st()).court === 'mini' && (await page.getAttribute('#prCourt svg', 'data-court')) === 'mini' && !(await page.$('#prCourt .c3')), 'ミニバス：3P の線のないコート');
    T.eq(await U.keys(), ['fg2', 'ft', 'fg2x', 'ftx'], 'ミニバス：3P のボタンは出ない');
    T.ok((await U.tile('fg3')) === '4/6 67%', '前に入れた 3P の記録は、集計に残る');
    await page.click('#prSettings');
    await page.click('[data-prcourt="std"]');
    await page.waitForSelector('[data-prcourt="std"].on');
    await page.uncheck('#prFt');
    await U.closeSheet();
    T.eq(await U.keys(), ['fg2', 'fg3', 'fg2x', 'fg3x'], '「FT も記録する」を外す：FT のボタンが消える');
    T.ok((await U.tile('ft')) === '1/1 100%', '（FT の記録があるので、合計には残す）');
    await page.click('#prSettings');
    await page.check('#prFt');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#prExpJson')]);
    const jsonPath = path.join(T.WORK, 'practice-export.json');
    await dl.saveAs(jsonPath);
    const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    T.ok(dl.suggestedFilename().startsWith('練習_') && dl.suggestedFilename().includes('シューティング') && raw.practice === true && raw.format === 'basket-tap' && raw.events.length === 14 && raw.events.some((x) => x.cell === 'fL'), '記録のファイル（JSON）：練習_日付_名前.json・14本・マスの印つき', dl.suggestedFilename());
    const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('#prExpCsv')]);
    const csvPath = path.join(T.WORK, 'practice-export.csv');
    await dl2.saveAs(csvPath);
    const csv = fs.readFileSync(csvPath, 'utf8');
    T.ok(dl2.suggestedFilename().endsWith('_一覧.csv') && csv.includes('たけし') && csv.includes('3P成功') && csv.includes('場所X'), '記録の一覧（CSV）：人・プレー・場所');
    await page.click('#prDel');
    await page.click('#sheet .btn.danger-fill');
    await page.waitForSelector('#prStart');
    T.ok(!(await page.$('#prGames')) && !(await U.stored()).some((x) => x.id === id1), '「この練習を消す」：一覧から消えて、ホームへ');
    await T.pick(page, '#scImport', jsonPath);
    await page.waitForSelector('#prWork');
    s = await U.st();
    T.ok(s.ev.length === 14 && s.title === 'シューティング' && s.ev.filter((x) => x.cell === 'fL').length === 4 && (await U.tile('fg')) === '9/13 69%' && (await U.cellTxt('nL')) === '3/5 60%', 'ホームの「📂 記録のファイルを開く」で、練習として開き直せる（集計・マスの印も同じ）');
    T.ok(await page.evaluate(() => { const g = SC.practice.state.game; return !!SC.store.loadGame(g.id) && SC.store.games().some((x) => x.id === g.id && x.practice); }), '開いたら、すぐ この端末にも入る（1本も足さずに閉じても、残る）');
    T.eq(await page.$$eval('#prWho [data-who]', (els) => els.map((b) => b.textContent)), ['全員', '#5', '#7 たけし'], '人（背番号・名前）も戻る');
    await page.click('#prHome');
    await page.waitForSelector('#prGames');

    T.section('動画つきの試合と、いっしょに使える');
    const VID = await T.video('g120.mp4', 120);
    await T.pick(page, '#scPick', VID);
    await page.waitForSelector('#scStart');
    T.ok(!(await page.$('#scJoin')), '新しい試合の「前の試合のつづき」に、練習は出ない');
    await page.fill('#scTeamNos', '4-8');
    await page.click('#scStart');
    await T.ready(page);
    await page.click('#scPane-tap [data-type="fg2"]').catch(() => {});
    T.ok(await page.evaluate(() => SC.app.S.view === 'work' && !!SC.app.S.game && !SC.app.S.game.practice), '試合の動画を選ぶと、いつもの作業の画面');
    await page.click('#scHome');
    await page.waitForSelector('#scGames');
    T.ok((await page.$$('#scGames .sc-game')).length === 1 && (await page.$$('#prGames .pr-game')).length === 1, 'ホーム：「これまでの試合」1つ・「これまでの練習」1つ（まざらない）');
    await page.click('#prStart');
    await page.waitForSelector('#prResume');
    await page.click('#prNew');
    await page.waitForSelector('#prWork');
    T.eq(await page.$$eval('#prWho [data-who]', (els) => els.map((b) => b.dataset.who)), ['', '5', '7'], '新しい練習は、前の練習の人（背番号）を引き継ぐ');
    await page.click('.pr-c[data-cell="nR"]');
    await U.key('fg3');
    await page.click('#prHome');
    await page.waitForSelector('#prGames');
    T.ok((await page.$$('#prGames .pr-game')).length === 2 && (await page.$$('#scGames .sc-game')).length === 1, '練習が 2つ・試合は 1つのまま');
    T.ok(errors.length === 0, 'ページのエラーなし', errors);
    await ctx.close();

    /* ================= ほかの画面の大きさ ================= */
    const seed = async (pg, UU) => {
      await pg.click('#prStart');
      await pg.waitForSelector('#prWork');
      await pg.click('#prAddWho');
      await pg.waitForSelector('#scNoGrid');
      for (const n of ['4', '5', '6', '7', '8']) await pg.click(`#scNoGrid [data-no="${n}"]`);
      await UU.closeSheet();
      await pg.click('#prWho [data-who="7"]');
      await pg.click('.pr-c[data-cell="nL"]');
      for (const k of ['fg3', 'fg3x', 'fg2']) await UU.key(k);
      await pg.click('#prWho [data-who="4"]');
      await pg.click('.pr-c[data-cell="fC"]');
      for (const k of ['fg2', 'fg2x', 'fg3x', 'ft']) await UU.key(k);
      await pg.click('#prWho [data-who=""]');
    };
    for (const [name, vp, scheme, wide] of [['小さいスマホ（320×568）', { width: 320, height: 568 }, 'light', false], ['背の低いスマホ（375×553：Safari の上下のバーが出ているとき）', { width: 375, height: 553 }, 'light', false],
      ['スマホ（390×664：Safari の上下のバーが出ているとき）', { width: 390, height: 664 }, 'dark', false], ['スマホの横（844×390）', { width: 844, height: 390 }, 'light', true],
      ['iPad の横（1180×820）・暗い画面', { width: 1180, height: 820 }, 'dark', true], ['iPad のたて（820×1180）', { width: 820, height: 1180 }, 'light', false]]) {
      T.section(name);
      const o = await T.open(browser, srv.url, vp, { scheme });
      const UU = mk(o.page);
      await seed(o.page, UU);
      const box = (sel) => o.page.$eval(sel, (el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; });
      const f = await T.fits(o.page, '#prKeys');
      T.ok(!f.hscroll, '横にはみ出さない', f);
      const court = await box('#prCourt'), keys = await box('#prKeys');
      T.ok(keys.b <= vp.height + 0.5 && keys.t >= 0, '記録のボタンは、はじめから画面の中', keys);
      T.ok(court.w >= 200 && court.h >= 130, 'コートは、押せる大きさ', court);
      if (wide) T.ok(court.r <= keys.l + 1 && court.b <= vp.height + 0.5, '横長：左にコート・右に集計と記録（コートは画面に おさまる）', { court, keys });
      else {
        const far = await box('.pr-c[data-cell="fC"]'), dock = await box('.pr-dock');
        T.ok(far.b <= dock.t + 1 && court.t < dock.t, 'たて長：6つのマスは、下の記録のボタンに かくれない', { far, dock, court });
      }
      const cellOk = await o.page.$$eval('#prG6 .pr-c', (els) => els.every((c) => { const r = c.getBoundingClientRect(), i = c.querySelector('.pr-cin').getBoundingClientRect(); return i.width <= r.width + 0.5 && i.height <= r.height + 0.5 && r.width >= 44 && r.height >= 40; }));
      T.ok(cellOk, 'マスの中の文字が、マスからはみ出さない（マスは、指で押せる大きさ）');
      const kb = await o.page.$$eval('#prKeys .pr-k', (els) => els.map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
      T.ok(kb.every(([w, h]) => w >= 60 && h >= 44), '記録のボタンは、指で押せる大きさ', kb);
      T.eq([await UU.tile('fg'), await UU.cellTxt('nL'), await UU.cellTxt('fC')], ['3/6 50%', '2/3 67%', '1/3 33%'], '集計が出ている');
      await o.page.click('[data-prmode="tap"]');
      await UU.tapCourt(0.15, 0.4);
      const pin = await o.page.$eval('#prPin', (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      const want2 = await o.page.evaluate(() => BT.shot.client(document.querySelector('#prCourt svg'), SC.practice.state.pin.x, SC.practice.state.pin.y));
      T.ok(Math.abs(pin[0] - want2.x) < 2 && Math.abs(pin[1] - want2.y) < 2 && (await o.page.textContent('#prWhere')).includes('左45°'), 'コートをタップ：印が、タップした所に出る', { pin, want2 });
      await T.shot(o.page, 'practice-' + vp.width + 'x' + vp.height + (scheme === 'dark' ? '-dark' : ''), !wide);
      await UU.key('fg3');
      T.ok((await UU.st()).ev.length === 8 && (await UU.cellTxt('fL')) === '1/1 100%', 'そのまま記録できる');
      T.ok(o.errors.length === 0, 'ページのエラーなし', o.errors);
      await o.ctx.close();
    }

    /* ================= 人が多いとき・保存の上限 ================= */
    T.section('人が多いとき（小さいスマホ）：記録しても、画面が勝手に動かない');
    {
      const o = await T.open(browser, srv.url, { width: 320, height: 568 });
      const UU = mk(o.page);
      await o.page.click('#prStart');
      await o.page.waitForSelector('#prWork');
      await o.page.click('#prAddWho');
      await o.page.waitForSelector('#scNoGrid');
      for (let n = 4; n <= 18; n++) await o.page.click(`#scNoGrid [data-no="${n}"]`);
      await UU.closeSheet();
      const who = () => o.page.$eval('#prWho', (el) => ({ sl: Math.round(el.scrollLeft), sw: el.scrollWidth, cw: el.clientWidth }));
      T.ok((await who()).sw > (await who()).cw && !(await T.fits(o.page)).hscroll, '人の並びは、横にすべらせる（画面は、横にはみ出さない）');
      await o.page.$eval('#prWho', (el) => { el.scrollLeft = 400; });
      const sl0 = (await who()).sl;
      await o.page.click('#prWho [data-who="16"]');
      const w1 = await who();
      const vis = await o.page.$eval('#prWho [data-who="16"]', (b) => { const r = b.getBoundingClientRect(), p = b.parentElement.getBoundingClientRect(); return r.left >= p.left - 1 && r.right <= p.right + 1; });
      T.ok(sl0 > 0 && w1.sl > 0 && vis, '後ろのほうの人を選んでも、並びの位置は そのまま（選んだ人が見えている）', { sl0, w1 });
      await o.page.click('.pr-c[data-cell="nR"]');
      await o.page.evaluate(() => window.scrollTo(0, 70));
      await T.sleep(80);
      const y0 = await o.page.evaluate(() => Math.round(window.scrollY));
      for (const k of ['fg3', 'fg3x', 'fg2']) await UU.key(k);
      const y1 = await o.page.evaluate(() => Math.round(window.scrollY));
      T.ok(y0 > 0 && y1 === y0 && (await who()).sl === w1.sl, '少し下にすべらせた所で記録しても、画面も 人の並びも 動かない', { y0, y1 });
      T.ok((await UU.st()).ev.length === 3 && (await UU.st()).ev.every((x) => x.no === '16' && x.cell === 'nR') && (await UU.tile('fg')) === '2/3 67%', '記録は、選んだ人・選んだ場所で入る');
      T.ok((await T.fits(o.page, '#prKeys')).inside, '記録のボタンは、画面の下に はりついたまま');
      T.ok(o.errors.length === 0, 'ページのエラーなし', o.errors);
      await o.ctx.close();
    }
    T.section('保存の上限：練習の記録がふえても、試合の記録を押し出さない');
    {
      const o = await T.open(browser, srv.url, { width: 390, height: 844 });
      const r = await o.page.evaluate(() => {
        const KEEP = SC.store.KEEP, KEEP_PR = SC.store.KEEP_PR, t0 = Date.UTC(2026, 0, 1);
        const count = () => { const l = SC.store.games(); return [l.filter((x) => !x.practice).length, l.filter((x) => x.practice).length]; };
        for (let i = 0; i < KEEP; i++) { const g = BT.newGame({ now: t0 + i * 1000 }); g.mode = 'video'; g.startedAt = t0 + i * 1000; SC.store.saveGame(g); }
        const firstGame = SC.store.games().slice(-1)[0].id;
        const out = { a: count() };
        const ids = [];
        for (let i = 0; i < KEEP_PR + 3; i++) { const p = SC.practice.create(null, { now: t0 + 5000000 + i * 1000 }); SC.practice.record(p, { kind: 'fg2', made: true, now: t0 + 5000000 + i * 1000 + 500 }); SC.store.saveGame(p); ids.push(p.id); }
        out.b = count();
        out.firstGameKept = !!SC.store.loadGame(firstGame);
        out.oldPracticeGone = !SC.store.loadGame(ids[0]) && !SC.store.loadGame(ids[2]) && !!SC.store.loadGame(ids[3]) && !!SC.store.loadGame(ids[ids.length - 1]);
        const g = BT.newGame({ now: t0 + 9000000 }); g.mode = 'video'; g.startedAt = t0 + 9000000; SC.store.saveGame(g);
        out.c = count();
        out.firstGameGone = !SC.store.loadGame(firstGame);
        out.keep = [KEEP, KEEP_PR];
        return out;
      });
      T.eq(r.a, [r.keep[0], 0], `試合を ${r.keep[0]} 保存`);
      T.ok(r.b[0] === r.keep[0] && r.b[1] === r.keep[1] && r.firstGameKept, `練習を ${r.keep[1] + 3} 保存：練習は新しいものから ${r.keep[1]}。試合は ${r.keep[0]} のまま（いちばん古い試合も残る）`, r);
      T.ok(r.oldPracticeGone, '消えるのは、いちばん古い練習から');
      T.ok(r.c[0] === r.keep[0] && r.c[1] === r.keep[1] && r.firstGameGone, '試合が上限をこえたときは、前と同じく、いちばん古い試合から（練習は へらない）', r);
      T.ok(o.errors.length === 0, 'ページのエラーなし', o.errors);
      await o.ctx.close();
    }
    /* ================= 点検で見つかったこと ================= */
    T.section('2度押し・お知らせの場所・キーボードの「いまの場所」');
    {
      const o = await T.open(browser, srv.url, { width: 390, height: 844 }, { prefs: { practice: { mode: 'tap', ft: true } } });
      const UU = mk(o.page);
      await o.page.click('#prStart');
      await o.page.waitForSelector('#prWork');
      await UU.tapCourt(0.85, 0.42);
      await o.page.evaluate(() => { document.querySelector('#prKeys [data-key="fg3x"]').click(); document.querySelector('#prKeys [data-key="fg3x"]').click(); });
      let s2 = await UU.st();
      T.ok(s2.ev.length === 1 && s2.ev[0].type === 'fg3x' && Math.abs(s2.ev[0].x - 0.85) < 0.01, '「コートをタップ」：場所つきで記録した すぐあとの 2度押しは、場所なしの記録を足さない', s2.ev);
      await T.sleep(await o.page.evaluate(() => SC.practice.DOUBLE_MS) + 80);
      await UU.key('fg2');
      s2 = await UU.st();
      T.ok(s2.ev.length === 2 && s2.ev[1].type === 'fg2' && s2.ev[1].x === undefined, '少し間をあけて押せば、場所なしで記録できる');
      await UU.tapCourt(0.5, 0.2);
      await UU.key('fg2');
      await UU.tapCourt(0.3, 0.3);
      await UU.key('fg2x');
      T.eq((await UU.st()).ev.length, 4, 'タップ → ○× を すぐ続けても、1本ずつ入る');
      await UU.key('ft');
      await UU.key('ft');
      T.eq((await UU.st()).ev.filter((x) => x.type === 'ft').length, 2, 'フリースローは、続けて押せる');
      await o.page.click('[data-prmode="cell"]');
      await o.page.click('.pr-c[data-cell="fL"]');
      await o.page.evaluate(() => { document.querySelector('#prKeys [data-key="fg2"]').click(); document.querySelector('#prKeys [data-key="fg2"]').click(); });
      T.eq((await UU.st()).ev.filter((x) => x.cell === 'fL').length, 2, '「場所をえらぶ」：同じ場所から続けて押せば、その数だけ入る');
      /* お知らせ（トースト）は、上：○× のボタンに かぶらない */
      await o.page.evaluate(() => BT.ui.toast('お知らせの確かめ', 'ok', 4000));
      await o.page.waitForSelector('.toast');
      const tb = await o.page.evaluate(() => { const t = document.querySelector('.toast').getBoundingClientRect(), k = document.querySelector('#prWhere').getBoundingClientRect(), b = document.querySelector('.pr-bar').getBoundingClientRect(); return { top: t.top, bottom: t.bottom, dock: k.top, bar: b.bottom }; });
      T.ok(tb.bottom < tb.dock && tb.top >= tb.bar - 1, 'お知らせは、上の帯のすぐ下に出る（○× のボタンを かくさない）', tb);
      await o.page.click('#prKeys [data-key="fg2x"]');
      T.eq((await UU.st()).ev.filter((x) => x.cell === 'fL').length, 3, 'お知らせが出ているあいだも、記録できる');
      /* キーボード：押したあとも、同じボタンに いる */
      await o.page.focus('#prKeys [data-key="fg3"]');
      await o.page.keyboard.press('Enter');
      T.ok((await UU.st()).ev.slice(-1)[0].type === 'fg3' && await o.page.evaluate(() => document.activeElement && document.activeElement.dataset.key === 'fg3'), 'キーボードで 3P ○：記録のあとも、同じボタンに いる');
      await o.page.keyboard.press('Enter');
      T.eq((await UU.st()).ev.filter((x) => x.type === 'fg3').length, 2, 'そのまま もう一度 Enter で、もう1本');
      await o.page.focus('.pr-c[data-cell="nR"]');
      await o.page.keyboard.press('Enter');
      T.ok((await UU.st()).cell === 'nR' && await o.page.evaluate(() => document.activeElement && document.activeElement.dataset.cell === 'nR'), 'マスを選んだあとも、そのマスに いる');
      await o.page.click('.pr-c[data-cell="nC"]');
      T.ok(((await o.page.getAttribute('#prKeys [data-key="fg3"]', 'title')) || '').includes('ゴール下') && ((await o.page.getAttribute('#prKeys [data-key="fg3"]', 'aria-label')) || '').includes('ありません'), 'ゴール下で 3P が押せないわけを、ボタンに書いてある');
      T.ok(((await o.page.getAttribute('#prTitle', 'aria-label')) || '').includes('練習') && ((await o.page.getAttribute('#prTitle', 'aria-label')) || '').includes('本'), '上の名前のボタン：読み上げでも、名前と本数がわかる');
      /* 人ごとの表：キーボードでも選べる */
      await o.page.click('#prAddWho');
      await o.page.waitForSelector('#scNoGrid');
      for (const n of [4, 5]) await o.page.click(`#scNoGrid [data-no="${n}"]`);
      await UU.closeSheet();
      for (const n of [4, 5]) { await o.page.click(`#prWho [data-who="${n}"]`); await UU.key('fg2'); }
      T.eq((await UU.st()).no, '5', '（いまは #5 を選んでいる）');
      await o.page.focus('#prTable tr[data-row="4"]');
      await o.page.keyboard.press('Enter');
      T.ok((await UU.st()).no === '4' && await o.page.evaluate(() => document.activeElement && document.activeElement.dataset.row === '4'), '人ごとの表：Enter で、その人に切りかえ（表の同じ行に いる）');
      T.ok(o.errors.length === 0, 'ページのエラーなし', o.errors);
      await o.ctx.close();
    }
    T.section('0本の練習：自分で人・名前を入れたものは残す／何もしていないものは残さない');
    {
      const o = await T.open(browser, srv.url, { width: 390, height: 844 });
      const UU = mk(o.page);
      await o.page.click('#prStart');
      await o.page.waitForSelector('#prWork');
      await o.page.click('#prHome');
      await o.page.waitForSelector('#prStart');
      T.ok(!(await o.page.$('#prGames')) && (await UU.stored()).length === 0, '何もせずにホームへ：残さない');
      await o.page.click('#prStart');
      await o.page.waitForSelector('#prWork');
      await o.page.click('#prAddWho');
      await o.page.waitForSelector('#scNoGrid');
      for (const n of [4, 5, 6]) await o.page.click(`#scNoGrid [data-no="${n}"]`);
      await o.page.fill('[data-pname="5"]', 'はると');
      await o.page.fill('#prName', '朝練');
      await o.page.goBack();                                          // 小窓を「戻る」で閉じる（名前の入力に いるまま）
      await o.page.waitForSelector('#sheet', { state: 'hidden' }).catch(() => {});
      await T.sleep(120);
      const st0 = await UU.st();
      T.ok(await o.page.isVisible('#prWork') && st0.title === '朝練' && (await o.page.textContent('#prTitle')).includes('朝練') && (await o.page.textContent('#prWho')).includes('はると'), '名前を打って、そのまま「戻る」で小窓を閉じても、名前は入っている', st0);
      await o.page.click('#prHome');
      await o.page.waitForSelector('#prGames');
      const kept = await UU.stored();
      T.ok(kept.length === 1 && kept[0].practice && kept[0].title === '朝練' && (await o.page.textContent('#prGames')).includes('朝練'), '人と名前を入れた練習は、0本でも残る', kept);
      await o.page.click('#prStart');
      await o.page.waitForSelector('#prNew');
      await o.page.click('#prNew');
      await o.page.waitForSelector('#prWork');
      T.eq(await o.page.$$eval('#prWho [data-who]', (els) => els.map((b) => b.dataset.who)), ['', '4', '5', '6'], '次の練習に、入れた人が そのまま出る');
      await o.page.click('#prHome');
      await o.page.waitForSelector('#prGames');
      T.eq((await UU.stored()).length, 1, '人を引きついだだけで 何もしていない練習は、残さない');
      await o.page.click('#prGames .pr-game');
      await o.page.waitForSelector('#prWork');
      await o.page.click('#prHome');
      await o.page.waitForSelector('#prGames');
      T.eq((await UU.stored()).length, 1, '残した練習は、開いて戻っても 消えない');
      T.ok(o.errors.length === 0, 'ページのエラーなし', o.errors);
      await o.ctx.close();
    }
    T.section('保存場所がいっぱいのとき：試合の記録を消さない・古い練習を消すのは 1度だけ・画面に出したままにする');
    {
      const o = await T.open(browser, srv.url, { width: 390, height: 844 });
      const UU = mk(o.page);
      const r = await o.page.evaluate(() => {
        const t0 = Date.UTC(2026, 0, 1);
        const count = () => { const l = SC.store.games(); return [l.filter((x) => !x.practice).length, l.filter((x) => x.practice).length]; };
        for (let i = 0; i < 3; i++) { const g = BT.newGame({ now: t0 + i * 1000 }); g.mode = 'video'; g.startedAt = t0 + i * 1000; SC.store.saveGame(g); }
        const ids = [];
        for (let i = 0; i < 8; i++) { const p = SC.practice.create(null, { now: t0 + 5000000 + i * 1000 }); SC.practice.record(p, { kind: 'fg2', made: true, now: t0 + 5000000 + i * 1000 + 500 }); SC.store.saveGame(p); ids.push(p.id); }
        const out = { a: count() };
        /* ここから、新しい記録は 入らない（「いっぱい」のまね）。window.__full を false にすると、また入る */
        const set = Storage.prototype.setItem;
        window.__full = true;
        Storage.prototype.setItem = function (k, v) { if (window.__full && String(k).indexOf('bscene:game:') === 0) { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; } return set.call(this, k, v); };
        const p = SC.practice.create(null, { now: t0 + 9000000 });
        SC.practice.record(p, { kind: 'fg2', made: true, now: t0 + 9000500 });
        out.ok1 = SC.store.saveGame(p); out.b = count();
        out.ok2 = SC.store.saveGame(p); out.c = count();
        out.ok3 = SC.store.saveGame(p); out.d = count();
        out.ghost = SC.store.games().some((x) => x.id === p.id);
        out.oldest = !SC.store.loadGame(ids[0]) && !SC.store.loadGame(ids[4]) && !!SC.store.loadGame(ids[5]);
        window.__full = false;
        out.ok4 = SC.store.saveGame(p); out.e = count();
        out.listed = SC.store.games().some((x) => x.id === p.id);
        return out;
      });
      T.eq(r.a, [3, 8], '試合 3・練習 8 を保存');
      T.ok(r.ok1 === false && r.b[0] === 3 && r.b[1] === 3 && r.oldest, '練習が入らないとき：古い練習を 5つ消して、もう一度（試合は 3 のまま）', r);
      T.ok(r.ok2 === false && r.ok3 === false && r.c[0] === 3 && r.c[1] === 3 && r.d[0] === 3 && r.d[1] === 3, 'それでも入らなければ、そのあとは 何も消さない（押すたびに 消えていかない）', r);
      T.ok(!r.ghost, '1度も入らなかった練習は、一覧に出さない（開けない行を作らない）');
      T.ok(r.ok4 === true && r.listed && r.e[0] === 3 && r.e[1] === 4, 'また入るようになったら、ふつうに保存して 一覧に出る', r);
      /* 画面：入らないあいだは、上の帯に出したまま。入ったら消える */
      await o.page.reload();
      await o.page.waitForSelector('#prStart');
      await o.page.evaluate(() => {
        const set = Storage.prototype.setItem;
        window.__full = true;
        Storage.prototype.setItem = function (k, v) { if (window.__full && String(k).indexOf('bscene:game:') === 0) { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; } return set.call(this, k, v); };
      });
      const before = await o.page.evaluate(() => SC.store.games().filter((x) => !x.practice).length);
      await o.page.click('#prStart');
      await o.page.waitForSelector('#prNew, #prWork');
      if (await o.page.$('#prNew')) { await o.page.click('#prNew'); await o.page.waitForSelector('#prWork'); }
      await UU.key('fg2');
      await UU.key('fg2x');
      await UU.key('fg3');
      T.ok(await o.page.isVisible('#prUnsaved') && (await o.page.textContent('#prUnsaved')).includes('保存できていません') && (await o.page.$$('.toast.err')).length === 1, '入らないとき：お知らせ 1回 ＋ 上の帯に「保存できていません」を出したまま');
      T.ok((await UU.st()).ev.length === 3 && (await UU.tile('fg')) === '2/3 67%', '記録と集計は、そのまま続けられる（書き出しもできる）');
      T.eq(await o.page.evaluate(() => SC.store.games().filter((x) => !x.practice).length), before, '試合の記録は、1つも へらない');
      await o.page.evaluate(() => { window.__full = false; });
      await UU.key('fg2');
      T.ok(!(await o.page.$('#prUnsaved')) && await o.page.evaluate(() => { const g = SC.practice.state.game; const s = SC.store.loadGame(g.id); return !!s && s.events.length === 4; }), 'また入るようになったら、次の 1本で 全部が保存されて、表示も消える');
      T.ok(o.errors.length === 0, 'ページのエラーなし', o.errors);
      await o.ctx.close();
    }
  } catch (e) { T.failed(e); }
  await close();
  T.done();
})();
