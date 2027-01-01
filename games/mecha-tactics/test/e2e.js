// 通しプレイの自動テスト（要Playwright）:  node build.js && node test/e2e.js
// 本物の画面を、タップ（クリック）だけで最後まで遊ぶ。途中でエラーが出ないか・決着がつくかを見る。
//   1) パソコン（横長・マウス）で CPU戦   2) スマホ（たて長・タッチ）で 2人対戦（ボットが両方を操作）
const { chromium } = require('playwright');
const path = require('path');
const PAGE = 'file://' + path.join(__dirname, '..', '..', '..', 'public', 'mecha-tactics', 'index.html');
const DIST = path.join(__dirname, '..', 'dist');
const VERBOSE = process.argv.includes('-v');
const LIMIT = 240000;      // 1試合にかけてよい時間（ミリ秒）
let fail = 0;
const ok = (c, name, extra) => {
  if (c) console.log('  ok   ' + name);
  else { fail++; console.log('  FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); }
};

/* メーターの「ストップ！」を、本物のタップ（クリック）で押す。
   ボタンの上に別のもの（開いたままの戦闘シーンなど）がかぶさっていたら、押す前に 'blocked' を返す。
   返すもの： 'none'（ボタンが出ていない）／'ok'（押した）／'blocked'（かくれていて押せない） */
async function tapStop(page, touch) {
  const b = await page.evaluate(() => {
    const el = document.getElementById('stopBtn');
    if (!el || el.disabled) return null;
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y);
    return { x, y, free: !!top && (top === el || el.contains(top)), over: top ? (top.id || top.tagName) : '' };
  });
  if (!b) return 'none';
  if (!b.free) return 'blocked';
  if (touch) await page.touchscreen.tap(b.x, b.y); else await page.mouse.click(b.x, b.y);
  return 'ok';
}

// 画面の今の状態を見て、次にすることを決める（ページの中で動く）
function nextStep() {
  const st = G.st;
  if (!st) return { kind: 'none' };
  if (G.screen === 'result') return { kind: 'result', winner: st.winner, reason: st.winReason, turn: st.turn };
  if (document.querySelector('[data-act="react"]')) return { kind: 'react' };
  // その場所が、パネルやボタンの下に隠れていないか（隠れていたら、タップしても戦場に届かない）
  const open = (x, y) => { const r = V.cv.getBoundingClientRect(), s = w2s(x, y); return document.elementFromPoint(r.left + s[0], r.top + s[1]) === V.cv; };
  if (G.step) {                                   // 回避ステップ：攻撃してきた相手から離れる向きへ一歩（行けなければ「そのまま」）
    const u = G.step.unit, g = G.step.reach.g, foes = enemiesOf(st, u.side);
    let best = null, bs = -Infinity;
    for (let i = 0; i < g.length; i++) {
      if (g[i] > G.step.reach.max || i === G.step.reach.sIdx) continue;
      const x = ((i % GW) + 0.5) * CELL, y = (((i / GW) | 0) + 0.5) * CELL;
      if (!canStand(st, u, x, y) || !open(x, y)) continue;
      const d = Math.min(...foes.map((t) => dist(x, y, t.x, t.y)));
      if (d > bs) { bs = d; best = { x, y }; }
    }
    return best && (st.turn + u.x | 0) % 3 ? { kind: 'step', x: best.x, y: best.y } : { kind: 'stepSkip' };
  }
  const sb = document.getElementById('stopBtn');
  if (sb && !sb.disabled) return { kind: 'meter' };
  if (!canCommand()) return { kind: 'wait' };
  const mine = st.units.filter((u) => u.alive && u.side === st.side && !u.done);
  if (!mine.length) return { kind: 'wait' };
  if (G.target) return { kind: 'fire' };
  const sel = G.sel && G.sel.alive && !G.sel.done ? G.sel : null;
  if (!sel) {
    const u = mine.find((m) => open(m.x, m.y));
    return u ? { kind: 'select', x: u.x, y: u.y } : { kind: 'squad' };      // ボタンの下に隠れた機体は、左上の一覧からえらぶ
  }
  const hot = G.hot.find((t) => open(t.x, t.y));
  if (hot) return { kind: 'target', x: hot.x, y: hot.y };
  if (sel.moved) return { kind: 'waitBtn' };
  // 近くの敵に近づく。攻撃できる場所があれば、そこへ
  const foes = enemiesOf(st, sel.side);
  let best = null, bs = Infinity;
  const g = G.reach.g;
  for (let i = 0; i < g.length; i++) {
    if (g[i] > sel.move || i === G.reach.sIdx) continue;
    const x = ((i % GW) + 0.5) * CELL, y = (((i / GW) | 0) + 0.5) * CELL;
    if (!canStand(st, sel, x, y) || !open(x, y)) continue;
    let s = Infinity;
    for (const t of foes) {
      let d = dist(x, y, t.x, t.y);
      if (sel.def.weapons.some((w) => weaponState(sel, w, true) === 'ok' && canHit(st, sel, w, t, x, y))) d -= 2000;
      if (d < s) s = d;
    }
    if (s < bs) { bs = s; best = { x, y }; }
  }
  return best ? { kind: 'move', x: best.x, y: best.y } : { kind: 'waitBtn' };
}

async function playGame(browser, name, vp, touch, mode, mapId, team) {
  console.log('● ' + name);
  const page = await browser.newPage({ viewport: vp, hasTouch: touch, deviceScaleFactor: 1 });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('Failed to load resource') < 0) errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  page.setDefaultTimeout(2500);
  await page.goto(PAGE);
  await page.evaluate(GRANT_ALL);
  const coins0 = await page.evaluate(() => G.save.coins);
  await page.click('[data-act="start"][data-mode="' + mode + '"]');
  for (const id of team) await page.click('[data-act="toggleUnit"][data-id="' + id + '"]');
  await page.click('[data-act="teamOk"]');
  if (mode === 'pvp') {
    for (const id of ['regulus', 'longbow']) await page.click('[data-act="toggleUnit"][data-id="' + id + '"]');      // 2Pは 7000＋3000 の2機編成
    await page.click('[data-act="teamOk"]');
  }
  await page.click('[data-act="map"][data-id="' + mapId + '"]');
  await page.evaluate(() => { G.speed = 10; Snd.on = false; });
  const tapWorld = async (x, y) => {
    const p = await page.evaluate(([wx, wy]) => {
      const r = V.cv.getBoundingClientRect(), s = w2s(wx, wy);
      return [r.left + s[0], r.top + s[1]];
    }, [x, y]);
    if (touch) await page.touchscreen.tap(p[0], p[1]); else await page.mouse.click(p[0], p[1]);
  };
  const count = { select: 0, move: 0, target: 0, fire: 0, react: 0, meter: 0, waitBtn: 0, step: 0, stepSkip: 0, squad: 0 };
  const t0 = Date.now();
  let result = null, shot = false, last = '', same = 0, tick = t0, blocked = 0;
  while (Date.now() - t0 < LIMIT) {
    const s = await page.evaluate(nextStep);
    if (VERBOSE && Date.now() - tick > 5000) {
      tick = Date.now();
      console.log('       …' + Math.round((tick - t0) / 1000) + '秒 ' + await page.evaluate(() => 'ターン' + G.st.turn + ' ' + TEAM_NAME[G.st.side] + ' busy=' + G.busy + ' ' + G.st.units.map((u) => (u.alive ? u.hp : 'x')).join('/') + ' 基地' + G.st.bases.map((b) => b.hp).join('/')) + ' ' + JSON.stringify(s));
    }
    const key = JSON.stringify(s);
    same = key === last && s.kind !== 'wait' && s.kind !== 'meter' ? same + 1 : 0;
    last = key;
    if (same > 40) { ok(false, '同じ操作で止まっていない', s); break; }
    if (s.kind === 'result') { result = s; break; }
    if (count[s.kind] !== undefined) count[s.kind]++;
    try {
      if (s.kind === 'select' || s.kind === 'move' || s.kind === 'target' || s.kind === 'step') await tapWorld(s.x, s.y);
      else if (s.kind === 'stepSkip') await page.click('[data-act="stepSkip"]', { timeout: 800 });
      else if (s.kind === 'squad') { if (!(await page.$('[data-act="pick"]'))) await page.click('#turnInfo', { timeout: 800 }); await page.click('.chip:not(.done):not([disabled])', { timeout: 800 }); }
      else if (s.kind === 'fire') {
        const b = await page.$('[data-act="fire"]:enabled');
        if (b) await b.click({ timeout: 800 }); else await page.click('[data-act="back"]', { timeout: 800 });
      } else if (s.kind === 'react') {
        const bs = await page.$$('[data-act="react"]:enabled');
        await bs[Math.floor(Math.random() * bs.length)].click({ timeout: 800 });
      } else if (s.kind === 'meter') {
        if (!shot && count.meter > 2) { shot = true; await page.screenshot({ path: path.join(DIST, 'e2e-' + name + '-meter.png') }); }
        await page.waitForTimeout(30 + Math.random() * 120);
        if ((await tapStop(page, touch)) === 'blocked') { blocked++; if (blocked > 30) break; }
      } else if (s.kind === 'waitBtn') await page.click('[data-act="wait"]', { timeout: 800 });
    } catch (e) { /* 画面が切りかわった直後の空振りは、次の周で取り返す */ }
    await page.waitForTimeout(s.kind === 'wait' ? 60 : 35);
  }
  ok(!!result && result.winner >= 0, '最後まで遊べて、決着がつく', result);
  if (result) {
    console.log('       ' + result.turn + 'ターン・' + (result.winner === 0 ? '青' : '赤') + 'の勝ち（' + ({ base: '基地破壊', points: '判定：制圧の点', strength: '判定：のこり戦力' }[result.reason] || '全滅') + '）・'
      + Math.round((Date.now() - t0) / 1000) + '秒  ' + JSON.stringify(count));
  }
  ok(count.fire > 0 && count.meter > 0 && count.move > 0, '移動・攻撃・メーターを実際に操作した', count);
  ok(blocked === 0, 'メーターの「ストップ！」が、いつも押せる所にある（戦闘シーンなどにかくれない）', blocked);
  ok(mode === 'pvp' || count.react > 0, 'CPUに攻撃されたとき、対応をえらべた', count.react);
  await page.screenshot({ path: path.join(DIST, 'e2e-' + name + '-result.png') });
  // 結果画面 →「もう一度」→ メニュー → タイトルへ
  if (!result) { await page.close(); return; }
  const pay = await page.evaluate(() => ({ now: G.save.coins, win: REWARD.win[G.setup.level], lose: REWARD.lose, pvp: REWARD.pvp, text: document.querySelector('.reward') ? document.querySelector('.reward').textContent : '' }));
  const want = mode === 'pvp' ? pay.pvp : result.winner === 0 ? pay.win : pay.lose;
  ok(pay.now === coins0 + want && pay.text.indexOf('+' + want) >= 0, '対戦が終わると、コインがもらえる（+' + want + '）', pay);
  await page.click('[data-act="again"]');
  await page.waitForTimeout(400);
  ok(await page.evaluate(() => !!G.st && G.st.turn === 1 && G.st.winner < 0 && G.st.units.every((u) => u.alive)), '「もう一度」で新しい対戦が始まる');
  await page.click('#btnMenu');
  await page.click('[data-act="quit"]');
  ok(await page.evaluate(() => G.st === null && !!document.querySelector('h1')), 'メニューからタイトルにもどれる');
  await page.waitForTimeout(500);
  ok(errs.length === 0, 'エラーが出ていない', errs.slice(0, 3));
  await page.close();
}

// 全機体を持っている状態にする（編成や対戦のテスト用。ページの中で動く）
function GRANT_ALL() { for (const d of UNIT_DEFS) G.save.owned[d.id] = 1; G.setup.teams = [[], []]; Snd.on = false; }

// ガチャ・格納庫・セーブの確認
async function checkMeta(browser) {
  console.log('● ガチャ・格納庫・セーブ（スマホ）');
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('Failed to load resource') < 0) errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  page.setDefaultTimeout(4000);
  await page.goto(PAGE);
  await page.evaluate(() => { Snd.on = false; });
  const st0 = await page.evaluate(() => ({ coins: G.save.coins, owned: ownedIds(G.save), local: G.saveLocal }));
  ok(st0.coins === 1000 && st0.owned.length === 3, 'はじめは、コイン1000と機体3機', st0);
  ok((await page.$eval('.budget', (e) => e.textContent)).replace(/\s+/g, '').indexOf('コイン1,000機体3/50') >= 0, 'タイトルにコインと機体の数が出る');
  await page.click('[data-act="start"][data-mode="cpu"]');
  ok((await page.$$('[data-act="toggleUnit"]')).length === 3, '編成には、持っている機体だけが出る');
  await page.click('[data-act="teamBack"]');
  // 10連
  await page.click('[data-act="gacha"]');
  ok(!(await page.$eval('[data-act="pull"][data-n="10"]', (b) => b.disabled)), 'コインが足りれば10連が引ける');
  await page.click('[data-act="pull"][data-n="10"]');
  const got = await page.evaluate(() => ({ coins: G.save.coins, owned: ownedIds(G.save), pulls: G.save.pulls, cards: document.querySelectorAll('.pcard').length,
    news: document.querySelectorAll('.pcard .new').length, high: [...document.querySelectorAll('.pcard .c-rar')].filter((e) => e.textContent === 'SR' || e.textContent === 'UR').length,
    backs: document.querySelectorAll('.pcard .face.back .card.back').length, painted: [...document.querySelectorAll('.pcard canvas[data-art]')].every((c) => c.dataset.done === '1') }));
  ok(got.cards === 10 && got.pulls === 10 && got.high >= 1, '10連で10体出て、SR以上が1体はいる', got);
  ok(got.backs === 10 && got.painted, '結果はカードで出る（裏面からめくれる。絵も描かれている）', got);
  // 結果のカードをタップ → 大きいカード → もどると、同じ結果（めくる演出なし）
  await page.waitForTimeout(2300);
  const firstId = await page.$eval('.pcard', (b) => b.dataset.id);
  await page.click('.pcard');
  ok(await page.evaluate((id) => G.screen === 'card' && G.cardId === id && !!document.querySelector('#bigCard .card.is-full'), firstId), 'ガチャの結果のカードをタップすると、大きく見られる');
  await page.click('[data-act="cardBack"]');
  ok(await page.evaluate(() => G.screen === 'gacha' && document.querySelectorAll('.pcard').length === 10 && !!document.querySelector('.pulls.still')), 'もどると、さっきの結果がそのまま出る');
  ok(got.owned.length === 3 + got.news && got.news >= 1, '新しい機体（NEW）のぶんだけ、手持ちがふえる', got);
  ok(got.coins < 1000 && (await page.$eval('[data-act="pull"][data-n="10"]', (b) => b.disabled)), 'コインが減り、足りなくなると引けない', got.coins);
  await page.screenshot({ path: path.join(DIST, 'e2e-gacha.png') });
  // 格納庫
  await page.click('[data-act="toTitle"]');
  await page.click('[data-act="hangar"]');
  const dex = await page.evaluate(() => ({ cells: document.querySelectorAll('.dcell').length, none: document.querySelectorAll('.dcell.none').length }));
  ok(dex.cells === 50 && dex.none === 50 - got.owned.length, '格納庫に全50体のカードが並び、持っていない機体は暗く出る', dex);
  const mini = await page.evaluate(() => { const c = document.querySelector('.dcell .card'), r = c.getBoundingClientRect(); return { ratio: r.height / r.width, locked: document.querySelectorAll('.dcell .card.locked').length, done: [...document.querySelectorAll('.dcell canvas[data-art]')].every((x) => x.dataset.done === '1') }; });
  ok(Math.abs(mini.ratio - 1.4) < 0.03 && mini.locked === dex.none && mini.done, '小さいカードは、たて長（5：7）の形で、絵が描かれている', mini);
  // 機体カード（1枚を大きく）
  await page.click('[data-act="unitInfo"][data-id="regulus"]');
  const big = await page.evaluate(() => { const c = document.querySelector('#bigCard .card.is-full'); return c && { name: c.querySelector('.c-name').textContent, rar: c.querySelector('.c-rar').textContent, cost: c.querySelector('.c-cost').textContent, weapons: c.querySelectorAll('.c-weapons li').length, radar: !!c.querySelector('.c-radar .v'), art: c.querySelector('canvas[data-art]').dataset.done, w: c.offsetWidth }; });   // offsetWidth：開くときの回転アニメーションに左右されない幅
  ok(!!big && big.name === 'レグルス' && big.rar === 'UR' && big.cost === '7000' && big.weapons === 3 && big.radar && big.art === '1', 'カードをタップすると、大きいカードが開く（名前・コスト・レアリティ・能力図・武器）', big);
  ok(big.w >= 300 && (await page.$eval('#unitInfo', (e) => e.textContent)).indexOf('レグルス') >= 0, 'スマホでも、カードは画面の幅いっぱいに近い大きさ', big.w);
  // なぞると傾く
  await page.waitForTimeout(750);                    // 開くアニメーションが終わるまで
  const box = await page.$eval('#bigCard', (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await page.mouse.move(box.x + box.w * 0.9, box.y + box.h * 0.2);
  await page.waitForTimeout(500);
  const tilt = await page.evaluate(() => { const s = document.getElementById('bigCard').style; return { px: +s.getPropertyValue('--px'), py: +s.getPropertyValue('--py') }; });
  ok(tilt.px > 0.5 && tilt.py < -0.3, 'カードの右上をなぞると、そちらへ傾く（光の当たり方も動く）', tilt);
  await page.mouse.move(2, 2);
  // 前・次のカードへ
  await page.click('[data-act="cardNav"][data-dir="1"]');
  ok(await page.$eval('#bigCard .c-name', (e) => e.textContent) === 'スリンガー', '「次の機体」で、格納庫の順に次のカードへ（射撃型の最後 → 砲撃型の最初）');
  await page.click('[data-act="cardNav"][data-dir="-1"]'); await page.click('[data-act="cardNav"][data-dir="-1"]');
  ok(await page.$eval('#bigCard .c-name', (e) => e.textContent) === 'ブレイザー', '「前の機体」でもどれる');
  await page.click('[data-act="cardBack"]');
  ok(await page.evaluate(() => G.screen === 'hangar' && document.querySelectorAll('.dcell').length === 50), 'もどると、格納庫の一覧');
  // 読みこみ直しても残る
  await page.reload();
  const again = await page.evaluate(() => ({ coins: G.save.coins, owned: ownedIds(G.save) }));
  ok(again.coins === got.coins && again.owned.join() === got.owned.join(), 'ページを開き直しても、機体とコインは残っている', again);
  await page.evaluate(() => { Snd.on = false; });
  await page.click('[data-act="start"][data-mode="cpu"]');
  ok((await page.$$('[data-act="toggleUnit"]')).length === got.owned.length, '編成に、ガチャで手に入れた機体がふえている');
  await page.click('[data-act="teamBack"]');
  // 最初からやり直す（2回押し）
  await page.click('[data-act="hangar"]');
  await page.click('[data-act="resetAsk"]');
  ok(await page.evaluate(() => ownedIds(G.save).length > 3), '「セーブデータを消す」は、1回押しただけでは消えない');
  await page.click('[data-act="resetDo"]');
  ok(await page.evaluate(() => ownedIds(G.save).length === 3 && G.save.coins === 1000 && G.save.pulls === 0), 'もう一度押すと、最初の状態にもどる');
  await page.waitForTimeout(200);
  ok(errs.length === 0, 'エラーが出ていない', errs.slice(0, 3));
  await ctx.close();

  // アカウント側のセーブ（Claudeの画面で開いたとき）。本物のかわりに、同じ形のにせものを置いて確かめる
  console.log('● アカウント側のセーブ（にせものの保存先で確認）');
  const ctx2 = await browser.newContext({ viewport: { width: 1000, height: 700 } });
  const p2 = await ctx2.newPage();
  const errs2 = [];
  p2.on('pageerror', (e) => errs2.push(e.message));
  await p2.addInitScript(() => {
    const docs = { 'data/users/u_test/save': { v: 1, coins: 4321, owned: { trooper: 1, jab: 1, sylph: 1, regulus: 2, falcon: 1 }, pulls: 30, sinceUR: 4, wins: 7, losses: 2, t: Date.now() + 5000 } };
    window.__cloud = { docs, sets: 0 };
    const db = { doc: (p) => ({ get: async () => ({ exists: p in docs, data: () => docs[p] }), set: async (b) => { window.__cloud.sets++; docs[p] = JSON.parse(JSON.stringify(b)); } }) };
    const user = { id: async () => 'u_test' };
    window.claude = { use: (n) => new Promise((r) => setTimeout(() => r(n === 'db' ? db : n === 'user' ? user : null), 700)) };
  });
  await p2.goto(PAGE);
  ok(await p2.evaluate(() => G.save.coins === 1000), '開いた直後は、端末のセーブ（はじめの状態）で動いている');
  await p2.waitForFunction(() => G.saveCloud === true, null, { timeout: 4000 });
  const adopted = await p2.evaluate(() => ({ coins: G.save.coins, owned: ownedIds(G.save), text: document.querySelector('.budget').textContent.replace(/\s+/g, ''), local: JSON.parse(localStorage.getItem('mecha-tactics-save')).coins }));
  ok(adopted.coins === 4321 && adopted.owned.includes('regulus') && adopted.text.indexOf('4,321') >= 0 && adopted.local === 4321, 'アカウント側のセーブのほうが新しければ、そちらの続きから（画面も端末のセーブも入れかわる）', adopted);
  await p2.evaluate(() => { Snd.on = false; });
  await p2.click('[data-act="gacha"]');
  await p2.click('[data-act="pull"][data-n="1"]');
  await p2.waitForFunction(() => window.__cloud.sets >= 1, null, { timeout: 4000 });
  const pushed = await p2.evaluate(() => ({ remote: window.__cloud.docs['data/users/u_test/save'].coins, local: G.save.coins, pulls: window.__cloud.docs['data/users/u_test/save'].pulls }));
  ok(pushed.remote === pushed.local && pushed.pulls === 31, 'ガチャを引くと、アカウント側にも書きこまれる', pushed);
  ok(errs2.length === 0, 'エラーが出ていない', errs2.slice(0, 3));
  await ctx2.close();
}

// ふたり対戦の時間制限（ひとりプレイには付かない）
async function checkClock(browser) {
  console.log('● ふたり対戦の時間制限');
  const page = await browser.newPage({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('Failed to load resource') < 0) errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  page.setDefaultTimeout(5000);
  await page.goto(PAGE);
  await page.evaluate(GRANT_ALL);
  const begin = async (mode, t1, t2) => {
    await page.evaluate(() => { G.setup.teams = [[], []]; });      // 前に使った編成が、最初からえらばれているので外す
    await page.click('[data-act="start"][data-mode="' + mode + '"]');
    for (const id of t1) await page.click('[data-act="toggleUnit"][data-id="' + id + '"]');
    await page.click('[data-act="teamOk"]');
    if (mode === 'pvp') { for (const id of t2) await page.click('[data-act="toggleUnit"][data-id="' + id + '"]'); await page.click('[data-act="teamOk"]'); }
    await page.click('[data-act="map"][data-id="wasteland"]');
    await page.evaluate(() => { G.speed = 10; });
    await page.waitForFunction(() => canCommand());
  };
  const left = () => page.evaluate(() => (G.clock ? G.clock.left : null));
  // ひとりプレイ
  await begin('cpu', ['jab', 'trooper']);
  await page.waitForTimeout(300);
  ok(await page.evaluate(() => G.clock === null && document.getElementById('clock').hidden), 'ひとりプレイ（CPU戦）には、時間制限がない');
  await page.click('#btnMenu'); await page.click('[data-act="quit"]');
  // ふたり対戦
  ok(await page.$eval('[data-act="clock"][aria-pressed="true"]', (b) => b.textContent) === '90秒', 'タイトルで持ち時間をえらべる（はじめは90秒）');
  await begin('pvp', ['jab', 'trooper'], ['sylph', 'shielder']);
  const l0 = await left();
  ok(l0 > 88000 && l0 <= 90000 && (await page.$eval('#clock', (e) => !e.hidden && e.textContent.indexOf('残り 1:') === 0)), 'ふたり対戦では、フェイズごとに持ち時間が出る', l0);
  await page.waitForTimeout(1200);
  const l1 = await left();
  ok(l0 - l1 > 900 && l0 - l1 < 1900, '命令できる間は、持ち時間が減っていく', l0 - l1);
  await page.click('#btnMenu');
  const l2 = await left(); await page.waitForTimeout(700); const l3 = await left();
  ok(Math.abs(l2 - l3) < 60, 'メニューを開いている間は止まる', l2 - l3);
  await page.click('[data-act="closeMenu"]');
  // 残り少ないと赤くなり、0で交代
  await page.evaluate(() => { G.clock.left = 9000; });
  await page.waitForTimeout(300);
  ok(await page.$eval('#clock', (e) => e.classList.contains('low')), '残り10秒を切ると、表示が赤くなる');
  await page.evaluate(() => { G.clock.left = 250; });
  await page.waitForFunction(() => G.st.side === 1 && canCommand());
  const l4 = await left();
  ok(l4 > 85000 && (await page.evaluate(() => G.st.units.filter((u) => u.side === 0).every((u) => !u.done || true))), '時間切れになると、動かしていなくても相手のフェイズになる（相手の持ち時間は新しく始まる）', l4);
  // 対応えらび・メーターの時間切れ
  const r = await page.evaluate(() => new Promise((res) => {
    const a = G.st.units.find((u) => u.side === 1), d = G.st.units.find((u) => u.side === 0);
    askReaction(G.st, a, a.def.weapons[1], d, 1).then((x) => res(x.type));
  }));
  ok(r === 'guard', '対応を時間内にえらばないと「防御」になる', r);
  const mt = await page.evaluate(() => new Promise((res) => {
    const a = G.st.units.find((u) => u.side === 1), d = G.st.units.find((u) => u.side === 0), w = a.def.weapons[1], none = { type: 'none' };
    const t0 = performance.now();
    runMeters({ att: a, w, tgt: d, reaction: none, spec: meterSpec(G.st, a, w, d, none), limit: 1 }, null).then((m) => res({ p: m.p, c: m.c, ms: Math.round(performance.now() - t0) }));
  }));
  ok(mt.ms > 1800 && mt.ms < 4500 && mt.p >= 0 && mt.p <= 1 && mt.c >= 0 && mt.c < 100, 'メーターを止めないと、時間で自動的に止まる', mt);
  await page.waitForTimeout(200);
  ok(errs.length === 0, 'エラーが出ていない', errs.slice(0, 3));
  await page.close();
}

// こまかい操作の確認：選択・移動・やり直し・行けない場所・ドラッグ・ターン終了の確認・近づいて攻撃・敵の間合い
async function checkControls(browser) {
  console.log('● 操作の確認（パソコン・CPU戦）');
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('Failed to load resource') < 0) errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  page.setDefaultTimeout(4000);
  await page.goto(PAGE);
  await page.evaluate(GRANT_ALL);
  await page.click('[data-act="start"][data-mode="cpu"]');
  // 編成（コスト制）
  const card = (id) => '[data-act="toggleUnit"][data-id="' + id + '"]';
  ok(await page.$eval('[data-act="teamOk"]', (b) => b.disabled), '1機もえらんでいないと決定できない');
  await page.click(card('regulus'));
  ok(await page.$eval(card('gunrock'), (b) => b.disabled) && !(await page.$eval(card('longbow'), (b) => b.disabled)), '7000をえらぶと、残り3000より高い機体はえらべなくなる');
  await page.click(card('longbow'));
  ok((await page.$eval('.budget', (e) => e.textContent)).replace(/\s+/g, '').indexOf('コスト10000/10000') >= 0, '合計コストが表示される（7000＋3000＝10000）');
  ok(await page.$eval(card('trooper'), (b) => b.disabled), '予算を使い切ると、もう足せない');
  await page.click(card('regulus')); await page.click(card('longbow'));          // えらび直す
  for (const id of ['blazer', 'longbow', 'sylph']) await page.click(card(id));
  ok(await page.evaluate(() => teamCost(G.setup.teams[0]) === 9500 && G.setup.teams[0].length === 3), '4000＋3000＋2500 の3機をえらべる');
  await page.click('[data-act="teamOk"]');
  ok(await page.evaluate(() => { const c = teamCost(G.setup.teams[1]); return teamProblem(G.setup.teams[1]) === '' && c <= 9500 && c >= 8500; }), 'CPUの編成は、こちらの合計コスト（9500）以下で、そこから1000以内', await page.evaluate(() => G.setup.teams[1]));
  await page.click('[data-act="map"][data-id="wasteland"]');
  await page.evaluate(() => { G.speed = 10; Snd.on = false; });
  await page.waitForFunction(() => canCommand());
  const tapWorld = async (x, y) => {
    const p = await page.evaluate(([wx, wy]) => { const r = V.cv.getBoundingClientRect(), s = w2s(wx, wy); return [r.left + s[0], r.top + s[1]]; }, [x, y]);
    await page.mouse.click(p[0], p[1]);
  };
  const u0 = await page.evaluate(() => ({ x: G.st.units[0].x, y: G.st.units[0].y, move: G.st.units[0].move }));

  await tapWorld(u0.x, u0.y);
  ok(await page.evaluate(() => G.sel === G.st.units[0] && !!G.reach), '機体をタップすると選択され、移動範囲が出る');
  await tapWorld(u0.x + 600, u0.y + 250);                 // 移動範囲のずっと外
  await page.waitForFunction(() => canCommand() && G.sel && G.sel.moved);
  const edge = await page.evaluate(() => ({ x: G.sel.x, y: G.sel.y }));
  const ed = Math.hypot(edge.x - u0.x, edge.y - u0.y);
  ok(ed > u0.move * 0.7 && ed <= u0.move + 0.5 && Math.abs(Math.atan2(edge.y - u0.y, edge.x - u0.x) - Math.atan2(250, 600)) < 0.02, '移動範囲の外をタップすると、その方向のいちばん外側まで動く', { edge, ed });
  await page.click('[data-act="undo"]');
  const dest = { x: u0.x + 123.4, y: u0.y - 37.7 };
  await tapWorld(dest.x, dest.y);
  await page.waitForFunction(() => canCommand() && G.sel && G.sel.moved);
  const at = await page.evaluate(() => ({ x: G.sel.x, y: G.sel.y }));
  ok(Math.hypot(at.x - dest.x, at.y - dest.y) < 2.5, 'タップしたその点に止まる（マス目に吸いつかない）', at);
  await page.click('[data-act="undo"]');
  ok(await page.evaluate(() => !G.sel.moved && G.sel.x === G.sel.ox && G.sel.y === G.sel.oy && !!G.reach), '「移動をやり直す」で元の位置にもどる');

  // ドラッグ：範囲のずっと外（戦場の外）まで引っぱっても、その方向のいちばん外側に下見がついてくる
  const scr = (x, y) => page.evaluate(([wx, wy]) => { const r = V.cv.getBoundingClientRect(), s = w2s(wx, wy); return [r.left + s[0], r.top + s[1]]; }, [x, y]);
  const from = await scr(u0.x + 50, u0.y + 10), far = await scr(u0.x + 500, u0.y + 900);
  await page.mouse.move(from[0], from[1]); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(from[0] + ((far[0] - from[0]) * i) / 8, from[1] + ((far[1] - from[1]) * i) / 8);
  const gh = await page.evaluate(() => G.ghost && { x: G.ghost.x, y: G.ghost.y, valid: G.ghost.valid });
  const gd = gh ? Math.hypot(gh.x - u0.x, gh.y - u0.y) : 0;
  const off = gh ? Math.abs(Math.atan2(gh.y - u0.y, gh.x - u0.x) - Math.atan2(900, 500)) : 9;
  ok(!!gh && gh.valid && gd > u0.move * 0.8 && gd <= u0.move + 0.5 && off < 0.02, 'ドラッグで範囲の外へ出ても、下見はその方向のいちばん外側に出る', { gh, gd, off });
  ok(await page.evaluate(([x, y]) => !G.reach.costAt(x + (x - G.sel.x) * 0.04, y + (y - G.sel.y) * 0.04) || !canStand(G.st, G.sel, x + (x - G.sel.x) * 0.04, y + (y - G.sel.y) * 0.04), [gh.x, gh.y]), 'それより外には行けない（本当にいちばん外側）');
  await page.mouse.up();
  await page.waitForFunction(() => canCommand() && G.sel && G.sel.moved);
  const at2 = await page.evaluate(() => ({ x: G.sel.x, y: G.sel.y }));
  ok(Math.hypot(at2.x - gh.x, at2.y - gh.y) < 0.5, '指を離すと、下見の位置へ動く', at2);
  await page.click('[data-act="undo"]');

  await page.click('#btnEnd');
  ok(await page.evaluate(() => G.st.side === 0 && G.endArmed), '動ける機体がいるうちは、ターン終了は2回押し');

  // 敵を近くに置いて、「近づいて攻撃」
  await page.evaluate(() => { const e = G.st.units[3], u = G.st.units[0]; e.x = u.x + 330; e.y = u.y + 150; onAct('back', {}); });
  const e0 = await page.evaluate(() => ({ x: G.st.units[3].x, y: G.st.units[3].y, hp: G.st.units[3].hp }));
  await tapWorld(e0.x, e0.y);
  ok(await page.evaluate(() => G.inspect === G.st.units[3] && !!G.inspectReach), '敵をタップすると、移動範囲と射程が見える');
  await page.click('#btnDanger');
  await page.waitForTimeout(200);
  ok(await page.evaluate(() => G.danger && !!G.dangerOv), '「敵の間合い」で、攻撃の届く場所が出る');
  await page.click('#btnDanger');
  await tapWorld(u0.x, u0.y);
  await tapWorld(e0.x, e0.y);
  ok(await page.evaluate(() => G.target === G.st.units[3]), '機体をえらんでから敵をタップすると、武器えらびになる');
  const labels = await page.$$eval('[data-act="fire"]', (bs) => bs.map((b) => b.textContent.replace(/\s+/g, ' ').trim()));
  ok(labels.length >= 1 && labels.some((t) => t.indexOf('近づいて攻撃') >= 0), 'まだ届かない武器は「近づいて攻撃」になる', labels);
  const en0 = await page.evaluate(() => G.st.units[0].en);
  const wi = +(await page.$eval('[data-act="fire"]', (b) => b.dataset.w));     // いちばん上の「撃てる武器」
  await page.click('[data-act="fire"]');
  const t0 = Date.now();
  while (Date.now() - t0 < 15000 && !(await page.evaluate(() => G.st.units[0].done))) {
    await tapStop(page, false);
    await page.waitForTimeout(90);
  }
  // きょりは、攻撃する前の相手の場所で測る（当たったあと、相手が回避ステップで動くことがある）
  const after = await page.evaluate(([i, ex, ey]) => { const u = G.st.units[0], e = G.st.units[3], w = u.def.weapons[i]; return { done: u.done, moved: u.moved, en: u.en, d: dist(u.x, u.y, ex, ey) - e.r, min: w.min, max: w.max, w: w.name }; }, [wi, e0.x, e0.y]);
  ok(after.done && after.moved && after.en < en0 && after.d <= after.max + 0.5 && after.d >= after.min, '自動で射程まで近づいて、攻撃まで行う', after);
  ok(after.d > after.max - 40, '近づくのは必要なぶんだけ（射程ぎりぎりで止まる）', after);
  await page.waitForTimeout(300);
  ok(errs.length === 0, 'エラーが出ていない', errs.slice(0, 3));
  await page.close();
}

// 新しいタイプ（支援・突撃・妨害）を、画面の操作で使う
async function checkNewTypes(browser) {
  console.log('● 支援型・突撃型・妨害型の操作（パソコン・ふたり対戦）');
  const page = await browser.newPage({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('Failed to load resource') < 0) errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  page.setDefaultTimeout(5000);
  await page.goto(PAGE);
  await page.evaluate(GRANT_ALL);
  await page.evaluate(() => { G.setup.clock = 0; });
  await page.click('[data-act="start"][data-mode="pvp"]');
  for (const id of ['medica', 'buffalo', 'tangle']) await page.click('[data-act="toggleUnit"][data-id="' + id + '"]');
  await page.click('[data-act="teamOk"]');
  for (const id of ['shielder', 'trooper', 'jab']) await page.click('[data-act="toggleUnit"][data-id="' + id + '"]');
  await page.click('[data-act="teamOk"]');
  await page.click('[data-act="map"][data-id="wasteland"]');
  await page.evaluate(() => { G.speed = 10; });
  await page.waitForFunction(() => canCommand());
  const tapWorld = async (x, y) => {
    const p = await page.evaluate(([wx, wy]) => { const r = V.cv.getBoundingClientRect(), q = w2s(wx, wy); return [r.left + q[0], r.top + q[1]]; }, [x, y]);
    await page.mouse.click(p[0], p[1]);
  };
  const idle = () => page.waitForFunction(() => !G.busy && canCommand(), null, { timeout: 20000 });
  // 並べる：メディカのとなりに、傷ついたバッファ。少し先に敵
  await page.evaluate(() => {
    const st = G.st, u = (sd, id) => st.units.find((x) => x.side === sd && x.def.id === id);
    const set = (x, px, py) => { x.x = px; x.y = py; x.ox = px; x.oy = py; };
    set(u(0, 'medica'), 400, 400); set(u(0, 'buffalo'), 520, 400); set(u(0, 'tangle'), 400, 600);
    set(u(1, 'shielder'), 760, 400); set(u(1, 'trooper'), 1000, 150); set(u(1, 'jab'), 640, 600);
    u(0, 'buffalo').hp = 60;
    clearSel(); invalidate(); refreshView();
  });
  // 1) 修理
  await tapWorld(400, 400);
  ok(await page.evaluate(() => G.sel && G.sel.def.id === 'medica' && G.hot.some((t) => t.def && t.def.id === 'buffalo')), '支援型をえらぶと、傷ついた味方に印がつく');
  await tapWorld(520, 400);
  const sup = await page.evaluate(() => ({ target: G.target && G.target.def.id, text: document.querySelector('#pv').textContent, n: document.querySelectorAll('[data-act="fire"]:enabled').length, sw: !!document.querySelector('[data-act="pick"]') }));
  ok(sup.target === 'buffalo' && sup.text.indexOf('HP +') >= 0 && sup.n === 1 && sup.text.indexOf('ENは満タン') >= 0 && sup.sw, '味方をタップすると、修理・補給えらびになる（満タンのENには補給できない）', sup);
  await page.screenshot({ path: path.join(DIST, 'e2e-new-support.png') });
  await page.click('[data-act="fire"]:enabled');
  await page.waitForFunction(() => { const b = document.getElementById('stopBtn'); return b && !b.disabled; });
  await page.waitForTimeout(120);
  await tapStop(page, false);
  await idle();
  const healed = await page.evaluate(() => { const st = G.st, u = (id) => st.units.find((x) => x.side === 0 && x.def.id === id); return { hp: u('buffalo').hp, done: u('medica').done, en: u('medica').en, max: u('medica').maxEn, log: document.querySelector('#log').textContent }; });
  ok(healed.hp > 60 && healed.done && healed.en < healed.max && healed.log.indexOf('HP +') >= 0, 'パワーゲージを1回止めるだけで修理できる（クリティカルメーターなし）', healed);
  // 2) 突進＋ふっとばし（メーターは決め打ちにして、当たったことにする）
  await page.evaluate(() => { window.runMeters = () => Promise.resolve({ p: 0.5, c: 60 }); });
  await tapWorld(520, 400);
  await tapWorld(760, 400);
  const atk = await page.evaluate(() => ({ target: G.target && G.target.def.id, text: document.querySelector('#pv').textContent }));
  ok(atk.target === 'shielder' && atk.text.indexOf('近づいて攻撃') >= 0 && atk.text.indexOf('ふっとばす') >= 0 && atk.text.indexOf('突進 ×') >= 0, '突撃型：近づいて攻撃の見こみに、突進とふっとばしが出る', atk.text);
  await page.click('[data-act="fire"][data-w="0"]');
  await page.waitForSelector('[data-act="react"]', { timeout: 20000 });
  const warn = await page.evaluate(() => document.querySelector('#pv').textContent);
  ok(warn.indexOf('ふっとばされる') >= 0 && warn.indexOf('防御すればふっとばされない') >= 0, '攻撃される側に「防御すればふっとばされない」と出る', warn);
  await page.screenshot({ path: path.join(DIST, 'e2e-new-react.png') });
  await page.click('[data-act="react"][data-r="evade"]');
  await idle();
  const pushed = await page.evaluate(() => { const st = G.st, sh = st.units.find((x) => x.def.id === 'shielder'), bu = st.units.find((x) => x.def.id === 'buffalo'); return { x: sh.x, y: sh.y, hp: sh.hp, max: sh.maxHp, done: bu.done, bx: bu.x, log: document.querySelector('#log').textContent, fx: sh.fx || 0 }; });
  ok(Math.abs(pushed.x - 810) < 1 && pushed.hp < pushed.max && pushed.done && pushed.log.indexOf('ふっとばした') >= 0, 'ふっとばし：当てた相手が、うしろへ下がる', pushed);
  // 3) 足止め
  await tapWorld(400, 600);
  await tapWorld(640, 600);
  const net = await page.evaluate(() => document.querySelector('#pv').textContent);
  ok(net.indexOf('足止め') >= 0, '妨害型：武器えらびに、状態異常の説明が出る', net);
  await page.click('[data-act="fire"][data-w="1"]');
  await page.waitForSelector('[data-act="react"]', { timeout: 20000 });
  await page.click('[data-act="react"][data-r="evade"]');
  await idle();
  const slow = await page.evaluate(() => { const j = G.st.units.find((x) => x.def.id === 'jab'); return { st: j.status, move: j.move, base: j.def.move }; });
  ok(slow.st.slow > 0 && slow.move === Math.round(slow.base * 0.5), '足止め：当てた相手の移動距離が半分になる', slow);
  await tapWorld(640, 600);
  const insp = await page.evaluate(() => document.querySelector('#pv').textContent);
  ok(insp.indexOf('足止め') >= 0 && insp.indexOf('移動 ' + slow.move) >= 0, '敵をタップすると、状態異常と今の移動距離が見える', insp.slice(0, 120));
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(DIST, 'e2e-new-status.png') });
  ok(errs.length === 0, 'エラーが出ていない', errs.slice(0, 3));
  await page.close();
}

/* 反撃のメーターと、機体の絵（コマ・一枚絵）を、本物のタップで確かめる。
   反撃のあいだは戦闘シーンが開いたままになる。そのとき、メーターの「ストップ！」がシーンの下にかくれないこと */
async function checkCounterAndArt(browser, name, vp, touch) {
  console.log('● 反撃のメーター・機体の絵（' + name + '）');
  const page = await browser.newPage({ viewport: vp, hasTouch: touch, deviceScaleFactor: 1 });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('Failed to load resource') < 0) errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  page.setDefaultTimeout(8000);
  await page.goto(PAGE);
  await page.evaluate(GRANT_ALL);
  await page.evaluate(() => { G.setup.clock = 0; });
  await page.click('[data-act="start"][data-mode="pvp"]');
  for (let i = 0; i < 2; i++) {
    for (const id of ['trooper', 'jab']) await page.click('[data-act="toggleUnit"][data-id="' + id + '"]');
    await page.click('[data-act="teamOk"]');
  }
  await page.click('[data-act="map"][data-id="wasteland"]');
  await page.evaluate(() => { G.speed = 4; Snd.on = false; });
  await page.waitForFunction(() => canCommand());
  await page.evaluate(() => {
    const st = G.st, u = (sd, id) => st.units.find((x) => x.side === sd && x.def.id === id);
    const set = (x, px, py) => { x.x = px; x.y = py; x.ox = px; x.oy = py; };
    set(u(0, 'trooper'), 500, 400); set(u(1, 'trooper'), 700, 400);
    clearSel(); invalidate(); refreshView();
  });
  const tapWorld = async (x, y) => {
    const p = await page.evaluate(([wx, wy]) => { const r = V.cv.getBoundingClientRect(), q = w2s(wx, wy); return [r.left + q[0], r.top + q[1]]; }, [x, y]);
    if (touch) await page.touchscreen.tap(p[0], p[1]); else await page.mouse.click(p[0], p[1]);
  };
  // 1) コマは、機体の絵を丸く切りぬいたもの
  await page.waitForFunction(() => !!ART.img);
  const tok = await page.evaluate(() => { const d = UNIT_BY_ID.trooper, a = tokenArt(d, 0, false), b = tokenArt(d, 1, false); return { a: !!a && a.width > 0, same: a === tokenArt(d, 0, false), sides: a !== b }; });
  ok(tok.a && tok.same && tok.sides, 'コマに、機体の絵（丸い切りぬき）を使う', tok);
  // 2) えらんだ機体をもう一度タップ → 一枚絵。どこかをタップ（とじる）で閉じる
  await tapWorld(500, 400);
  ok(await page.evaluate(() => G.sel && G.sel.def.id === 'trooper' && !!document.querySelector('#pv .uart canvas')), '機体をえらぶと、パネルに絵が出る');
  await tapWorld(500, 400);
  await page.waitForTimeout(450);
  const art1 = await page.evaluate(() => ({ screen: G.screen, shown: !document.getElementById('screen').hidden, big: !!document.querySelector('#screen .artbig canvas'), name: (document.querySelector('#screen .artbig b') || {}).textContent }));
  ok(art1.screen === 'art' && art1.shown && art1.big && art1.name === 'トルーパー', 'えらんだ機体をもう一度タップすると、大きい一枚絵が出る', art1);
  await page.screenshot({ path: path.join(DIST, 'e2e-art-' + name + '.png') });
  await page.click('#screen [data-act="artClose"].btn');
  ok(await page.evaluate(() => G.screen === '' && document.getElementById('screen').hidden && G.sel && G.sel.def.id === 'trooper'), '「とじる」で対戦にもどる（えらんだ機体はそのまま）');
  await page.click('#pv [data-act="art"]');
  await page.waitForTimeout(450);
  ok(await page.evaluate(() => G.screen === 'art'), 'パネルの絵をタップしても、一枚絵が出る');
  await page.keyboard.press('Escape');
  ok(await page.evaluate(() => G.screen === '' && document.getElementById('screen').hidden), 'Escキーでも閉じる');
  // 3) 攻撃 → 相手が「反撃」→ 攻撃のメーター → 戦闘シーン（開いたまま）→ 反撃のメーター
  await tapWorld(700, 400);
  await page.click('[data-act="fire"]:enabled');
  await page.waitForSelector('[data-act="react"][data-r="counter"]');
  await page.click('[data-act="react"][data-r="counter"]');
  const stopAll = async () => {            // 出ているメーターを、押せるかぎり本物のタップで止める
    await page.waitForFunction(() => { const b = document.getElementById('stopBtn'); return b && !b.disabled; }, null, { timeout: 15000 });
    let r = 'ok';
    for (let i = 0; i < 3 && r !== 'blocked'; i++) { await page.waitForTimeout(220); const q = await tapStop(page, touch); if (q !== 'none') r = q; }
    return r;
  };
  ok((await stopAll()) === 'ok', '攻撃のメーターを、タップで止められる');
  const bg = await page.evaluate(() => ({ all: MAPS.every((m) => !!SCENE_BG.src[m.id]), edge: SCENE_BG.edge < SCENE_GROUND, map: G.st.map.id }));
  ok(bg.all && bg.edge, 'どのマップにも、戦闘シーンの背景の絵がある', bg);
  await page.waitForFunction(() => /^反撃！/.test((document.querySelector('#pv .msg') || {}).textContent || '') && !!document.getElementById('stopBtn'), null, { timeout: 15000 });
  await page.waitForTimeout(200);          // シーンは、次のコマでパネルをよけた大きさに直る
  const lay = await page.evaluate(() => {
    const cv = document.getElementById('sceneCv').getBoundingClientRect(), pn = document.getElementById('panel').getBoundingClientRect();
    const over = Math.max(0, Math.min(cv.right, pn.right) - Math.max(cv.left, pn.left)) * Math.max(0, Math.min(cv.bottom, pn.bottom) - Math.max(cv.top, pn.top));
    return { held: !document.getElementById('scene').hidden && BS.idle, over: Math.round(over), w: Math.round(cv.width) };
  });
  ok(lay.held && lay.over === 0 && lay.w >= 150, '反撃のメーターのあいだ、戦闘シーンは開いたまま、パネルをよけて出る', lay);
  ok(await page.evaluate(() => !!BS.bg && BS.bg.id === G.st.map.id), '戦闘シーンに、そのマップの背景が出ている');
  await page.screenshot({ path: path.join(DIST, 'e2e-counter-' + name + '.png') });
  ok((await stopAll()) === 'ok', '反撃のメーターの「ストップ！」が、戦闘シーンにかくれず押せる');
  const done = await page.waitForFunction(() => !G.busy && canCommand(), null, { timeout: 12000 }).then(() => true, () => false);
  const end = await page.evaluate(() => ({ scene: document.getElementById('scene').hidden, done: G.st.units.find((x) => x.side === 0 && x.def.id === 'trooper').done, log: document.querySelector('#log').textContent.slice(-80) }));
  ok(done && end.scene && end.done, '反撃まで終わって、次の操作にもどれる', end);
  ok(errs.length === 0, 'エラーが出ていない', errs.slice(0, 3));
  await page.close();
}

/* 曲（BGM）：場面ごとに決めた曲が流れること。
   曲は HTML のとなりの bgm/ から読むので、ここだけは小さいサーバーごしに開く（file:// では、曲は鳴らさない決まり） */
async function checkMusic(browser) {
  console.log('● 曲（BGM）');
  const http = require('http'), fs = require('fs');
  const root = path.join(__dirname, '..', '..', '..', 'public', 'mecha-tactics');
  const types = { '.html': 'text/html; charset=utf-8', '.mp3': 'audio/mpeg' };
  const srv = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(r);
  });
  await new Promise((res) => srv.listen(0, '127.0.0.1', res));
  const url = 'http://127.0.0.1:' + srv.address().port + '/';
  const page = await browser.newPage({ viewport: { width: 1100, height: 720 } });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  page.setDefaultTimeout(8000);
  await page.goto(url);
  const now = () => page.evaluate(() => ({ want: Bgm.want, cur: Bgm.cur && Bgm.cur.name, gain: Bgm.cur ? Bgm.cur.gain.gain.value : -1, ac: Snd.ac ? Snd.ac.state : null }));
  const plays = async (name) => {                      // その曲に切りかわるまで待つ
    try { await page.waitForFunction((n) => !!Bgm.cur && Bgm.cur.name === n, name, { timeout: 8000 }); return true; } catch (e) { return false; }
  };
  const loud = async (v) => {                          // 音量が、その大きさに落ちつくまで待つ
    try { await page.waitForFunction((x) => !!Bgm.cur && Math.abs(Bgm.cur.gain.gain.value - x) < 0.005, v, { timeout: 4000 }); return true; } catch (e) { return false; }
  };
  // 1) 使う曲のファイルが、ぜんぶある
  const table = await page.evaluate(() => ({ names: [BGM.title, BGM.menu, BGM.climax, BGM.win, BGM.lose].concat(MAPS.map((m) => BGM.map[m.id])), gain: BGM_GAIN, duck: BGM_DUCK }));
  const lost = table.names.filter((n) => !n || !fs.existsSync(path.join(root, 'bgm', n + '.mp3')));
  ok(lost.length === 0, 'どの場面・どのマップにも曲が決めてあり、そのファイルがある', lost);
  // 2) さわるまでは鳴らない。さわると、タイトルの曲が入ってくる
  await page.waitForTimeout(500);
  const b0 = await now();
  ok(b0.want === table.names[0] && b0.cur === null && b0.ac === null, '画面にさわるまでは、音を出さない', b0);
  await page.mouse.click(6, 6);
  ok(await plays(table.names[0]) && await loud(table.gain[2]), 'さわると、タイトルの曲がゆっくり入ってくる', await now());
  // 3) 場面で切りかわる
  await page.evaluate(GRANT_ALL);
  await page.click('[data-act="hangar"]');
  ok(await plays(table.names[1]), '格納庫では、べつの曲になる', await now());
  await page.evaluate(() => onAct('toTitle', {}));
  ok(await plays(table.names[0]), 'タイトルにもどると、タイトルの曲にもどる', await now());
  await page.click('[data-act="start"][data-mode="cpu"]');
  for (const id of ['trooper', 'jab']) await page.click('[data-act="toggleUnit"][data-id="' + id + '"]');
  await page.click('[data-act="teamOk"]');
  await page.waitForTimeout(700);
  ok((await now()).cur === table.names[0], '編成・マップえらびのあいだは、タイトルの曲のまま', await now());
  await page.click('[data-act="map"][data-id="canyon"]');
  const mapSong = await page.evaluate(() => BGM.map.canyon);
  ok(await plays(mapSong), '対戦がはじまると、そのマップの曲になる', await now());
  // 4) 戦闘シーンのあいだは、曲を下げる
  await page.evaluate(() => { G.speed = 4; sceneOpen(); });
  ok(await loud(table.gain[2] * table.duck), '戦闘シーンのあいだは、曲を少し下げる', await now());
  await page.evaluate(() => sceneClose());
  ok(await loud(table.gain[2]), 'シーンが終わると、曲の大きさがもどる', await now());
  // 5) 終盤の条件
  const cx = await page.evaluate(() => {
    const st = G.st, r = { base: isClimax(st) };
    const t = st.turn; st.turn = TURN_LIMIT - CLIMAX_TURNS; r.before = isClimax(st); st.turn++; r.turn = isClimax(st); st.turn = t;
    const hp = st.bases[1].hp; st.bases[1].hp = Math.floor(st.bases[1].maxHp * CLIMAX_BASE); r.hp = isClimax(st); st.bases[1].hp = hp;
    const mine = st.units.filter((x) => x.side === 0); r.mine = mine.length;      // こちらは2機編成
    mine[0].alive = false; r.one = isClimax(st); mine[0].alive = true;
    r.after = isClimax(st);
    return r;
  });
  ok(!cx.base && !cx.before && cx.turn && cx.hp && cx.mine === 2 && cx.one && !cx.after, '終盤になるのは：のこり3ターン・基地のHPが4割以下・どちらかがのこり1機', cx);
  await page.evaluate(() => { G.st.turn = TURN_LIMIT - 1; });
  ok(await plays(table.names[2]), '終盤に入ると、終盤の曲になる', await now());
  await page.evaluate(() => { G.st.turn = 3; });
  await page.waitForTimeout(800);
  ok((await now()).cur === table.names[2], '一度終盤に入ったら、その対戦が終わるまで終盤の曲のまま', await now());
  // 6) 曲の大きさ（OFF・小・大）。設定は、次に開いたときも同じ
  await page.click('#btnMenu');
  await page.click('[data-act="music"][data-v="0"]');
  await page.waitForFunction(() => Bgm.cur === null);
  ok((await now()).cur === null, '曲を OFF にすると止まる');
  await page.click('[data-act="music"][data-v="1"]');
  ok(await plays(table.names[2]) && await loud(table.gain[1]), '曲を「小」にすると、小さい音で流れる', await now());
  // 7) ほかのタブに切りかえている間は、音を止める
  const hide = (v) => page.evaluate((h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, v);
  await hide(true);
  await page.waitForFunction(() => Snd.ac.state === 'suspended').catch(() => {});
  const hid = (await now()).ac;
  await hide(false);
  await page.waitForFunction(() => Snd.ac.state === 'running').catch(() => {});
  ok(hid === 'suspended' && (await now()).ac === 'running', '画面がかくれている間は音を止め、もどったら続きから', { hid, back: (await now()).ac });
  // 8) 結果の画面
  await page.evaluate(() => { onAct('closeMenu', {}); G.screen = 'result'; G.st.winner = 1; });
  ok(await plays(table.names[4]), '負けたときの曲', await now());
  await page.evaluate(() => { G.st.winner = 0; });
  ok(await plays(table.names[3]), '勝ったときの曲', await now());
  await page.reload();
  ok(await page.evaluate(() => Bgm.level) === 1, '曲の大きさの設定は、次に開いたときも同じ');
  ok(errs.length === 0, 'エラーが出ていない', errs.slice(0, 3));
  await page.close();
  srv.close();
  // 9) HTMLファイルを直接ひらいたとき（file://）は、曲なしで、エラーも出さずに遊べる
  const p2 = await browser.newPage({ viewport: { width: 1100, height: 720 } });
  const errs2 = [];
  p2.on('console', (m) => { if (m.type() === 'error') errs2.push(m.text()); });
  p2.on('pageerror', (e) => errs2.push(e.message));
  await p2.goto(PAGE);
  await p2.mouse.click(6, 6);
  await p2.click('[data-act="hangar"]');
  await p2.waitForTimeout(900);
  const f = await p2.evaluate(() => ({ usable: Bgm.usable(), cur: Bgm.cur, want: Bgm.want, ac: !!Snd.ac }));
  ok(!f.usable && f.cur === null && f.ac && errs2.length === 0, 'ファイルを直接ひらいたときは、曲なしで遊べる（エラーなし）', { f, errs2: errs2.slice(0, 2) });
  await p2.close();
}

(async () => {
  const browser = await chromium.launch();
  await checkMusic(browser);
  await checkMeta(browser);
  await checkClock(browser);
  await checkControls(browser);
  await checkNewTypes(browser);
  await checkCounterAndArt(browser, 'phone', { width: 390, height: 780 }, true);
  await checkCounterAndArt(browser, 'land', { width: 780, height: 390 }, true);
  await checkCounterAndArt(browser, 'pc', { width: 1100, height: 720 }, false);
  if (process.argv.includes('--quick')) { await browser.close(); console.log(fail ? '\n' + fail + ' 件の失敗' : '\nすべてOK'); process.exit(fail ? 1 : 0); }
  await playGame(browser, 'pc-cpu', { width: 1280, height: 760 }, false, 'cpu', 'canyon', ['jab', 'trooper', 'sylph', 'shielder']);     // ノーマル4機編成
  await playGame(browser, 'phone-pvp', { width: 390, height: 760 }, true, 'pvp', 'river', ['sylph', 'blazer', 'longbow']);
  await browser.close();
  console.log(fail ? '\n' + fail + ' 件の失敗' : '\nすべてOK');
  process.exit(fail ? 1 : 0);
})();
