'use strict';
/* ============================================================
   game.js — 進行役（フェイズの流れ・タップ操作・攻撃のやりとり）
   ルールそのものは rules.js、CPUの判断は ai.js。ここは「順番に呼ぶ」だけ。
   ============================================================ */
const G = {
  st: null, battleId: 0, inBattle: false,
  sel: null, reach: null, ghost: null,           // 選択中の機体・その移動範囲・移動先の下見
  target: null, targetOpts: null,                // ねらっている相手と、武器ごとの可否
  inspect: null, inspectReach: null, inspectNote: '',
  hot: [], focus: null, busy: false, phaseEnd: null, endArmed: false,
  squad: false,                                  // 自軍の一覧（左上の表示をタップでひらく）を出しているか
  detail: null,                                  // えらんだ機体のパネルを「くわしく」開いているか（null＝画面の向きにまかせる）
  step: null,                                    // 回避ステップをえらんでいる間だけ { unit, reach, ghost, done(行き先|null) }
  danger: false, dangerOv: null,
  setup: { mode: 'cpu', teams: [[], []], mapId: 'wasteland', level: 1, clock: 90, scene: true }, pickSide: 0, screen: '',
  clock: null,                                   // ふたり対戦の持ち時間（{ left: 残りミリ秒, … }）。使わないときは null
  rng: makeRng((Date.now() ^ 0x9e3779b9) >>> 0),
  save: null, saveLocal: true, saveCloud: false,  // 手持ちの機体とコイン／端末に保存できるか／アカウント側にも保存できているか
  cardId: null, cardFrom: 'hangar', lastPull: null, resetArmed: false,
  speed: 1,                                      // 演出の速さ（自動テストで早回しするときだけ変える）
  climax: false, musicAt: 0,                     // この対戦が終盤に入ったか（曲が変わる）／曲を最後に確かめた時刻
};
const CANCEL = { cancel: true };                 // 対戦を途中でやめたとき、進行中の処理を止める合図
const isHuman = (side) => G.st.controls[side] === 'human';
const wait = (ms) => new Promise((r) => setTimeout(r, ms / G.speed));
// 待っている間に対戦が打ち切られていたら、そこで止める
function aw(p) {
  const id = G.battleId;
  return Promise.resolve(p).then((v) => { if (id !== G.battleId) throw CANCEL; return v; });
}
function guard(fn) {
  return (...a) => {
    const p = fn(...a);
    if (p && p.catch) p.catch((e) => { if (e !== CANCEL) console.error(e); });
    return p;
  };
}
// 画面を見ている側（CPUの番のときは人間側）
function viewSide() {
  const st = G.st;
  if (st.controls[st.side] === 'human') return st.side;
  return st.controls[0] === 'human' ? 0 : 1;
}
function setBusy(b) { G.busy = b; updateBar(); }
function invalidate() { G.dangerOv = null; computeHot(); }
function dangerOverlay() {
  if (!G.dangerOv) {
    // うすい赤＝敵のだれかの攻撃が届く／こい赤＝強い攻撃や、複数の敵の攻撃が届く
    const f = threatField(G.st, viewSide());
    G.dangerOv = blobOverlay([
      { test: (i) => f[i] > 0, rgb: '#ff3c2d', alpha: 0.17 },
      { test: (i) => f[i] >= 45, rgb: '#ff3c2d', alpha: 0.15 },
      { test: (i) => f[i] >= 90, rgb: '#ff281e', alpha: 0.17 },
    ]);
  }
  return G.dangerOv;
}
function canCommand() {
  const st = G.st;
  return !!st && st.winner < 0 && !G.busy && isHuman(st.side) && !!G.phaseEnd;
}

function updateBar() {
  const st = G.st;
  if (!st) return;
  $('#turnNo').textContent = 'ターン ' + st.turn + '/' + TURN_LIMIT;
  $('#score').innerHTML = `<svg viewBox="0 0 11 12" aria-label="制圧の点"><path d="M1 0h1.6v12H1zM3.2 0.6 10.6 3.4 3.2 6.2z"/></svg><b class="side0">${st.score[0]}</b>−<b class="side1">${st.score[1]}</b>`;
  const sn = $('#sideName');
  sn.textContent = TEAM_NAME[st.side] + 'フェイズ' + (isHuman(st.side) ? '' : '（CPU）');
  sn.className = 'side' + st.side;
  const be = $('#btnEnd');
  const left = st.units.filter((u) => u.alive && u.side === st.side && !u.done).length;
  be.hidden = !isHuman(st.side) || st.winner >= 0 || !canCommand();      // 相手（CPU）の番や、演出の間は出さない
  be.disabled = !canCommand();
  be.innerHTML = G.endArmed ? 'もう一度で終了' : 'ターン終了' + (left ? `<small>のこり ${left}機</small>` : '');
  be.classList.toggle('armed', !!G.endArmed);
  $('#btnDanger').setAttribute('aria-pressed', G.danger ? 'true' : 'false');
}
function refreshView() {
  const st = G.st;
  if (!st || G.busy) return;
  if (!isHuman(st.side)) { setView(viewCpuHTML(st)); return; }
  if (G.target && G.sel) setView(viewTargetHTML(G.sel, G.target, G.targetOpts));
  else if (G.inspect) setView(viewInspectHTML(st, G.inspect, G.inspectNote));
  else if (G.sel) setView(viewUnitHTML(G.sel));
  else setView(viewIdleHTML(st));
}

/* ---------- 曲（BGM） ----------
   いまの画面と対戦のようすから「流したい曲」を決めて、Bgm にわたす。
   画面が変わる所のあちこちで呼ぶかわりに、毎コマの中で、ときどき確かめている（musicTick） */
function isClimax(st) {
  if (st.turn > TURN_LIMIT - CLIMAX_TURNS) return true;
  if (st.bases.some((b) => b.hp <= b.maxHp * CLIMAX_BASE)) return true;
  return [0, 1].some((side) => {
    const mine = st.units.filter((u) => u.side === side);
    return mine.length >= 2 && mine.filter((u) => u.alive).length <= 1;
  });
}
function musicWanted() {
  const st = G.st;
  if (G.screen === 'result' && st) return st.controls[1] === 'cpu' && st.winner === 1 ? BGM.lose : BGM.win;
  if (G.inBattle && st) {
    if (!G.climax && isClimax(st)) G.climax = true;    // 一度入ったら、その対戦が終わるまで終盤の曲のまま
    return G.climax ? BGM.climax : BGM.map[st.map.id] || BGM.climax;
  }
  if (G.screen === 'gacha' || G.screen === 'hangar' || G.screen === 'card') return BGM.menu;
  return BGM.title;
}
function musicTick(now) {
  if (now - G.musicAt < 300) return;
  G.musicAt = now;
  Bgm.duck(!!BS.el && !BS.el.hidden);                  // 戦闘シーンのあいだは、曲を少し下げる
  Bgm.set(musicWanted());
}

/* ---------- 対戦の流れ ---------- */
function startBattle() {
  const s = G.setup;
  G.battleId++; G.climax = false;
  FX.items.length = 0;
  G.st = createBattle({ mapId: s.mapId, teams: s.teams, controls: s.mode === 'pvp' ? ['human', 'human'] : ['human', 'cpu'], level: s.level });
  scenePreload(G.st.map.id);                           // 戦闘シーンの背景を、先に読みこんでおく
  G.sel = G.reach = G.ghost = G.target = G.targetOpts = G.inspect = G.inspectReach = G.focus = G.phaseEnd = null;
  G.hot = []; G.busy = false; G.endArmed = false; G.dangerOv = null; G.inBattle = true; G.step = null; G.squad = false;
  hideScreen(); G.screen = '';
  fitView();
  say(''); setView('');
  updateBar();
  guard(battleLoop)();
}
async function battleLoop() {
  const st = G.st;
  await aw(wait(150));
  while (st.winner < 0) {
    const ev = beginPhase(st);
    invalidate(); updateBar();
    const human = isHuman(st.side), pvp = st.controls[1] === 'human';
    if (!human) setView(viewCpuHTML(st)); else setView('');
    Snd.play('phase');
    const sub = pvp ? `${st.side + 1}Pの番` : human ? 'あなたの番' : 'CPUの番';
    await aw(showBanner(`<span class="side${st.side}">${TEAM_NAME[st.side]}フェイズ</span><small>ターン ${st.turn}・${sub}</small>`));
    let bonus = false;
    for (const p of ev.points) {                 // 制圧ポイントを守りきった → 1点
      bonus = true;
      fxText(p.x, p.y, '制圧 +1', TEAM_COL[st.side].light, 22, 0, 18);
      fxBurst(p.x, p.y, POINT_R, TEAM_COL[st.side].main, 520);
    }
    if (ev.points.length) say(`${TEAM_NAME[st.side]}が制圧ポイントを押さえている：+${ev.points.length}点（青 ${st.score[0]}−赤 ${st.score[1]}）`);
    for (const e of ev) {
      if (!e.why.length) continue;
      bonus = true;
      const t = [e.hp ? '修理 HP+' + e.hp : '', e.why.includes('補給') ? '補給 EN+' + e.en : ''].filter(Boolean).join(' ');
      fxText(e.unit.x, e.unit.y, t, '#7fe8c8', 16);
    }
    if (bonus) Snd.play('heal');
    if (st.turn === TURN_LIMIT && st.side === 0) say(`最後のターン。決着がつかなければ判定（いまの制圧の点：青 ${st.score[0]}−赤 ${st.score[1]}）`);
    if (human) await aw(humanPhase()); else await cpuPhase();
    if (st.winner >= 0) break;
    endPhase(st);
    if (st.winner >= 0) {                        // ターン上限 → 判定
      updateBar(); setView('');
      Snd.play('phase');
      await aw(showBanner(`<span>判定</span><small>制圧の点　青 ${st.score[0]}−赤 ${st.score[1]}</small>`));
    }
  }
  updateBar();
  await aw(wait(900));
  const vsCpu = st.controls[1] === 'cpu';
  Snd.play(vsCpu && st.winner === 1 ? 'lose' : 'win');
  const reward = battleReward(G.save, st);       // 勝っても負けてもコインがもらえる
  storeSave();
  G.screen = 'result';
  showResult(st, reward);
}
function humanPhase() {
  return new Promise((resolve) => {
    G.phaseEnd = () => {
      G.phaseEnd = null; G.endArmed = false; G.clock = null;
      clearSel(); G.inspect = null; G.inspectReach = null;
      resolve();
    };
    G.clock = clockOn() ? { left: G.setup.clock * 1000, last: 0, shown: -1 } : null;
    if (G.st.turn === 1) say('機体をタップして命令しよう（左上をタップすると、自軍の一覧）');
    refreshView(); updateBar();
  });
}
/* ---------- ふたり対戦の時間制限 ----------
   持ち時間が減るのは「命令できる間」だけ（演出・相手の対応えらび・メーターの間は止まる。メニューを開いている間も止まる）。
   0になったら、その時点でフェイズ終了。ひとりプレイ（CPU戦）には付けない。 */
function clockOn() { return !!G.st && G.st.controls[1] === 'human' && G.setup.clock > 0; }
function clockTick(now) {
  const el = document.getElementById('clock');
  if (!el) return;
  const c = G.clock;
  if (!c || !G.st || G.st.winner >= 0) { if (!el.hidden) el.hidden = true; return; }
  const run = canCommand() && $('#screen').hidden;
  if (run && c.last) c.left -= Math.min(1000, now - c.last);    // 画面を閉じていた間のぶんは、まとめて引かない
  c.last = run ? now : 0;
  const s = Math.max(0, Math.ceil(c.left / 1000));
  if (s !== c.shown) {
    c.shown = s;
    el.hidden = false;
    el.textContent = '残り ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    el.classList.toggle('low', s <= 10);
    if (run && s <= 10 && s > 0) Snd.play('tick');
  }
  if (run && c.left <= 0) {                                      // 時間切れ：動かしていない機体があっても、ここで交代
    G.clock = null;
    Snd.play('deny');
    showBanner('<span>時間切れ</span><small>フェイズ終了</small>');
    if (G.phaseEnd) G.phaseEnd();
  }
}
async function cpuPhase() {
  const st = G.st;
  for (let n = 0; n < 6 && st.winner < 0; n++) {
    const units = st.units.filter((u) => u.alive && u.side === st.side && !u.done);
    if (!units.length) break;
    await aw(wait(260));
    const threat = threatField(st, st.side);
    let best = null;
    for (const u of units) {
      const pl = aiPlan(st, u, G.rng, threat);
      if (!best || pl.score > best.score) best = pl;
    }
    const u = best.unit;
    G.sel = u; G.reach = null;
    await aw(wait(380));
    if (!best.stay && canStand(st, u, best.x, best.y)) {
      const path = best.reach.pathTo(best.x, best.y);
      if (path) {
        u.x = best.x; u.y = best.y; u.moved = true;
        invalidate(); Snd.play('move');
        await aw(fxMove(u, path));
      }
    }
    const a = best.attack;
    if (a && a.t.alive && weaponState(u, a.w, u.moved) === 'ok' && canHit(st, u, a.w, a.t)) {
      if (a.support) await supportSequence(u, a.w, a.t, a.p);
      else await attackSequence(u, a.w, a.t, a.p);
    }
    u.done = true; G.sel = null;
    setView(viewCpuHTML(st));
    await aw(wait(260));
  }
}

/* ---------- 攻撃のやりとり（人間もCPUも同じ流れ） ----------
   1) 守る側が対応をえらぶ（反撃／防御／回避）  2) 攻める側がメーターを止める
   3) 決着  4) 反撃なら、守る側がメーターを止めてやり返す */
async function attackSequence(att, w, tgt, wantP) {
  const st = G.st;
  setBusy(true);
  G.ghost = null; G.hot = []; G.target = null; G.inspect = null; G.inspectReach = null;
  G.focus = { att, tgt, w };
  let reaction;
  if (tgt.isBase) reaction = baseReaction(st, tgt, att);
  else if (isHuman(tgt.side)) reaction = await aw(askReaction(st, att, w, tgt, clockOn() ? REACT_LIMIT : 0));
  else reaction = aiReaction(st, tgt, att, w, G.rng);
  payReaction(tgt, reaction);

  const spec = meterSpec(st, att, w, tgt, reaction);
  const info = { att, w, tgt, reaction, spec, limit: clockOn() ? METER_LIMIT : 0 };
  const m = isHuman(att.side)
    ? await aw(runMeters(info, null))
    : await aw(runMeters(info, aiMeters(st, spec, tgt, reaction, wantP === undefined ? spec.cap : wantP, G.rng)));
  const res = await showAttack(att, w, tgt, m, reaction, false);

  if (st.winner < 0 && reaction.type === 'counter' && tgt.hp > 0 && att.alive) {
    const cw = reaction.weapon;
    if (counterReady(st, att, tgt, reaction)) {
      G.focus = { att: tgt, tgt: att, w: cw };
      const none = { type: 'none' };
      const spec2 = meterSpec(st, tgt, cw, att, none);
      const info2 = { att: tgt, w: cw, tgt: att, reaction: none, spec: spec2, counter: true, limit: clockOn() ? METER_LIMIT : 0 };
      let m2;
      if (tgt.isBase) { m2 = { p: 0.5, c: 70 }; say(`${tagOf(tgt)}の迎撃砲が撃ち返す！`); await aw(wait(350)); }
      else if (isHuman(tgt.side)) m2 = await aw(runMeters(info2, null));
      else m2 = await aw(runMeters(info2, aiMeters(st, spec2, att, none, spec2.cap * 0.75, G.rng)));
      await showAttack(tgt, cw, att, m2, none, true);
    }
  }
  endBattleScene();
  G.focus = null;
  if (st.winner < 0 && evadeStepOk(res, reaction, tgt)) await evadeStep(tgt, att);   // 回避に成功 → 一歩動ける
  att.done = true; att.canUndo = false;
  setView('');
  setBusy(false);
}

/* ---------- 回避ステップ：回避に成功した機体が、その場で一歩だけ動く ---------- */
async function evadeStep(def, att) {
  const st = G.st, reach = evadeReach(st, def);
  let d;
  if (isHuman(def.side)) d = await aw(askStep(def, reach, clockOn() ? REACT_LIMIT : 0));
  else { await aw(wait(220)); d = aiEvadeStep(st, def, att, reach, G.rng); }
  if (!d || !canStand(st, def, d.x, d.y)) return;
  const path = reach.pathTo(d.x, d.y);
  if (!path) return;
  def.x = d.x; def.y = d.y;
  invalidate(); Snd.play('move');
  say(`${tagOf(def)}は、かわして一歩動いた`);
  await aw(fxMove(def, path));
}
// 人間がえらぶ：光っている範囲をタップ（またはドラッグ）で移動。「そのまま」なら動かない。limit（秒）で時間切れ＝動かない
function askStep(def, reach, limit) {
  return new Promise((resolve) => {
    let timer = 0;
    const done = (d) => {
      if (!G.step) return;
      G.step = null; clearInterval(timer);
      setView('');
      resolve(d);
    };
    G.step = { unit: def, reach, ghost: null, done };
    setView(`<div class="msg">回避成功！　${tagOf(def)}は一歩動ける<small>光っている範囲をタップ（またはドラッグ）。動かないなら「そのまま」</small></div>
      <div class="row"><button class="btn primary" type="button" data-act="stepSkip">そのまま</button></div>
      ${limit ? `<div class="hint">えらぶ時間：あと <b id="stepClock">${limit}</b> 秒（切れると、動かない）</div>` : ''}`, true);
    Snd.play('select');
    if (limit) {
      const t0 = performance.now();
      timer = setInterval(() => {
        const left = Math.ceil(limit - (performance.now() - t0) / 1000), el = document.getElementById('stepClock');
        if (!el) { clearInterval(timer); return; }
        el.textContent = Math.max(0, left);
        if (left <= 0) done(null);
      }, 200);
    }
  });
}

/* ---------- 支援（修理・補給）：パワーゲージだけ止めて、味方にとどける ---------- */
async function supportSequence(att, w, tgt, wantP) {
  const st = G.st;
  setBusy(true);
  G.ghost = null; G.hot = []; G.target = null; G.inspect = null; G.inspectReach = null;
  G.focus = { att, tgt, w };
  const spec = { cap: supportCap(att, w), missEnd: 0, critStart: 100, period: 1 };
  const info = { att, w, tgt, reaction: { type: 'none' }, spec, support: true, limit: clockOn() ? METER_LIMIT : 0 };
  const m = isHuman(att.side) ? await aw(runMeters(info, null)) : await aw(runMeters(info, { p: Math.min(spec.cap, wantP === undefined ? spec.cap : wantP), c: 50 }));
  const before = { attHp: att.hp, attEn: att.en, tgtHp: tgt.hp, tgtEn: tgt.en };
  const res = resolveSupport(st, att, w, tgt, m.p);
  invalidate();
  if (G.setup.scene) { setView(''); await aw(playBattleScene({ att, tgt, w, res, reaction: { type: 'none' }, before, isCounter: false, hold: false })); }
  endBattleScene();
  const supply = w.effect === 'supply', col = supply ? '#7fe6ff' : '#8dffb5', now = performance.now();
  if (!G.setup.scene) Snd.play('heal');
  const show = (r, delay) => {
    r.unit.flashT = now;
    fxText(r.unit.x, r.unit.y, supply ? 'EN +' + r.supply : '+' + r.heal, col, 20, delay);
    if (r.cleared && r.cleared.length) fxText(r.unit.x, r.unit.y, '状態回復', '#ffffff', 13, delay, 24);
  };
  show({ unit: tgt, heal: res.heal, supply: res.supply, cleared: res.cleared }, 0);
  res.others.forEach((r, i) => show(r, 120 + i * 80));
  if (w.blast) fxBurst(tgt.x, tgt.y, w.blast, col, 520);
  say(`${tagOf(att)}の「${w.name}」→ ${tagOf(tgt)}：${supply ? 'EN +' + res.supply : 'HP +' + res.heal}${res.cleared.length ? '・状態異常を消した' : ''}${res.others.length ? '（まわりの ' + res.others.length + '機にも）' : ''}`);
  await aw(wait(G.setup.scene ? 420 : 760));
  G.focus = null;
  att.done = true; att.canUndo = false;
  setView('');
  setBusy(false);
}

// 反撃の武器が、いま届くか（届くなら、戦闘シーンを開いたまま反撃へ続ける）
function counterReady(st, att, tgt, reaction) {
  return st.winner < 0 && reaction.type === 'counter' && tgt.hp > 0 && att.alive
    && weaponState(tgt, reaction.weapon, false) === 'ok' && canHit(st, tgt, reaction.weapon, att);
}
/* 1回ぶんの攻撃：結果を決めて、見せる。
   戦闘シーンON … 解決 → 戦闘シーン（battle.js）→ 戦場では記録と、撃破・爆風だけ
   戦闘シーンOFF … 戦場の上で撃つ → 解決 → 戦場の上で結果 */
async function showAttack(att, w, tgt, m, reaction, isCounter) {
  const scene = G.setup.scene;
  const before = { attHp: att.hp, attEn: att.en, tgtHp: tgt.hp, tgtEn: tgt.en };
  if (scene) setView('');                        // 戦闘シーンの間は、パネルをしまう
  if (!scene) await aw(animShot(att, w, tgt));
  const res = resolveAttack(G.st, att, w, tgt, m.p, m.c, reaction);
  if (res.push) { tgt.fx = res.push.fromX - tgt.x; tgt.fy = res.push.fromY - tgt.y; }   // すべらせて見せるまで、元の位置に描いておく
  invalidate();
  if (scene) {
    for (const k of res.killed) if (!k.isBase) k.dying = true;       // 爆発を見せるまで、戦場に残しておく
    const hold = !isCounter && counterReady(G.st, att, tgt, reaction);
    await aw(playBattleScene({ att, tgt, w, res, reaction, before, isCounter, hold }));
  }
  await animResult(att, w, tgt, res, reaction, scene);
  return res;
}

function animShot(att, w, tgt) {
  const d = dist(att.x, att.y, tgt.x, tgt.y);
  const col = TEAM_COL[att.side].light;
  if (w.kind === 'melee') {
    Snd.play('slash');
    const k = Math.min(0.55, 46 / Math.max(1, d)), dx = (tgt.x - att.x) * k, dy = (tgt.y - att.y) * k;
    fxAdd(380, (ctx, t) => {
      const e = t < 0.4 ? t / 0.4 : 1 - (t - 0.4) / 0.6;
      att.fx = dx * e; att.fy = dy * e;
      if (t >= 1) { att.fx = 0; att.fy = 0; }
    });
    fxAdd(240, (ctx, t) => {
      const a = w2s(att.x, att.y), b = w2s(tgt.x, tgt.y), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 6 * (1 - t) + 1.5; ctx.globalAlpha = 1 - t * 0.5;
      ctx.beginPath(); ctx.arc(b[0], b[1], (tgt.r + 10) * V.s, ang - 1.1 + t * 1.6, ang - 0.2 + t * 1.6); ctx.stroke();
    }, 130);
    return wait(270);
  }
  if (w.indirect) {   // 山なりのミサイル
    Snd.play('missile');
    return fxAdd(640, (ctx, t) => {
      const a = w2s(att.x, att.y), b = w2s(tgt.x, tgt.y), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 - len * 0.45;
      for (let i = 0; i < 5; i++) {
        const q = Math.max(0, t - i * 0.035), u = 1 - q;
        const x = u * u * a[0] + 2 * u * q * cx + q * q * b[0], y = u * u * a[1] + 2 * u * q * cy + q * q * b[1];
        ctx.globalAlpha = 1 - i * 0.18; ctx.fillStyle = i ? '#ffb37a' : '#fff';
        ctx.beginPath(); ctx.arc(x, y, Math.max(2, (7 - i) * Math.max(0.6, V.s)), 0, TAU); ctx.fill();
      }
    });
  }
  Snd.play('shot');
  return fxAdd(clamp(d / 1.5, 130, 340), (ctx, t) => {
    const a = w2s(att.x, att.y), b = w2s(tgt.x, tgt.y);
    const t0 = Math.max(0, t - 0.3);
    ctx.lineCap = 'round';
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(3, 9 * V.s); ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.moveTo(lerp(a[0], b[0], t0), lerp(a[1], b[1], t0)); ctx.lineTo(lerp(a[0], b[0], t), lerp(a[1], b[1], t)); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.5, 4 * V.s); ctx.globalAlpha = 1; ctx.stroke();
  });
}
// quiet=true：命中・ミスの見せ場は戦闘シーンで済んでいる。戦場では記録（ログ）と、撃破・爆風の巻きこみだけ
async function animResult(att, w, tgt, res, reaction, quiet) {
  const tx = tgt.x, ty = tgt.y, now = performance.now();
  for (const k of res.killed) if (!k.isBase) k.dying = true;
  const head = `${tagOf(att)}の「${w.name}」→ ${tagOf(tgt)}：`;
  const splash = !res.miss ? res.splash : [];                 // 爆風・貫通のまきぞえ
  const push = !res.miss ? res.push : null;
  if (quiet && (splash.length || res.killed.length || push)) endBattleScene();   // 戦場で見せるものがあるときは、シーンを閉じてから
  if (res.miss) {
    if (!quiet) Snd.play('miss');
    if (!quiet) fxText(tx, ty, 'ミス', '#d5dcf0', 22);
    const d = dist(att.x, att.y, tx, ty) || 1, nx = -(ty - att.y) / d, ny = (tx - att.x) / d;
    if (!tgt.isBase && !quiet) {
      fxAdd(400, (ctx, t) => {
        const e = Math.sin(t * Math.PI);
        tgt.fx = nx * 24 * e; tgt.fy = ny * 24 * e;
        if (t >= 1) { tgt.fx = 0; tgt.fy = 0; }
      });
    }
    say(head + 'ミス！' + (reaction.type === 'evade' ? '（回避成功）' : ''));
  } else {
    if (!quiet) {
      Snd.play(res.crit ? 'crit' : reaction.type === 'guard' ? 'guard' : 'hit');
      tgt.flashT = now;
      fxBurst(tx, ty, tgt.r + (res.crit ? 34 : 12), res.crit ? '#ffcf4a' : '#ffffff', res.crit ? 520 : 320);
      fxText(tx, ty, '-' + res.dmg, res.crit ? '#ffcf4a' : '#ffffff', res.crit ? 30 : 22);
      if (res.crit) fxText(tx, ty, 'クリティカル！', '#ffcf4a', 16, 0, 30);
      else if (reaction.type === 'guard') fxText(tx, ty, '防御', '#a9cdff', 15, 0, 26);
    }
    let extra = '';
    // とくべつな効果：ふっとばし（コマをすべらせる）・状態異常・EN吸収
    if (push) {
      const dx = push.fromX - tgt.x, dy = push.fromY - tgt.y;
      if (!quiet) Snd.play('sc_dash');
      fxAdd(300, (ctx, t) => { const e = 1 - (1 - t) * (1 - t); tgt.fx = dx * (1 - e); tgt.fy = dy * (1 - e); if (t >= 1) { tgt.fx = 0; tgt.fy = 0; } });
      if (push.blocked) { fxBurst(tgt.x, tgt.y, tgt.r + 16, '#ffcf4a', 360, 260); fxText(tgt.x, tgt.y, '激突 -' + push.slam, '#ffcf4a', 17, 260, 26); Snd.play('hit'); }
      extra += push.blocked ? `・ふっとばして激突（さらに ${push.slam}）` : '・ふっとばした';
    }
    if (res.status && res.statusOn.length) {
      for (const o of res.statusOn) fxText(o.x, o.y, STATUS_NAME[res.status], STATUS_COLOR[res.status], 15, push ? 320 : 120, push && push.blocked ? 44 : 28);
      extra += `・<b style="color:${STATUS_COLOR[res.status]}">${STATUS_NAME[res.status]}</b>${res.statusOn.length > 1 ? '×' + res.statusOn.length : ''}`;
    }
    if (res.drain) { fxText(tgt.x, tgt.y, 'EN -' + res.drain, '#7fe6ff', 15, 160, 40); extra += `・EN -${res.drain}`; }
    if (w.pierce && (!quiet || splash.length)) {
      const e = pierceEnd(G.st, att, w, { x: tx, y: ty, r: tgt.r });
      fxAdd(260, (ctx, t) => {
        const a = w2s(att.x, att.y), b = w2s(e.x, e.y);
        ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = 1 - t; ctx.lineWidth = Math.max(2, 6 * V.s);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.globalAlpha = 1;
      });
      for (const s of splash) { s.unit.flashT = now; fxText(s.unit.x, s.unit.y, '-' + s.dmg, '#ffb37a', 18, 100); }
      if (splash.length) extra += '・貫通：' + splash.map((s) => `${tagOf(s.unit)} ${s.dmg}`).join('、');
    }
    if (w.blast && (!quiet || splash.length)) {
      Snd.play('boom');
      fxBurst(tx, ty, w.blast, '#ff9a3c', 560);
      for (const s of res.splash) { s.unit.flashT = now; fxText(s.unit.x, s.unit.y, '-' + s.dmg, '#ffb37a', 18, 140); }
      if (res.splash.length) extra = '／爆風：' + res.splash.map((s) => `${tagOf(s.unit)} ${s.dmg}`).join('、');
    }
    if (res.pincer) {
      if (!quiet) fxText(tx, ty, '挟み撃ち！', '#ffcf4a', 15, 60, res.crit ? 52 : 44);
      extra = `・<b style="color:var(--gold)">挟み撃ち ×${PINCER_DMG}</b>` + extra;
    }
    say(head + (res.crit ? '<b style="color:var(--gold)">クリティカル！</b> ' : '') + res.dmg + ' ダメージ' + (reaction.type === 'guard' ? '（防御）' : '') + extra);
  }
  if (!quiet) await aw(wait(res.miss ? 640 : 760));
  else if (splash.length || push) await aw(wait(520));
  for (const k of res.killed) {
    k.dying = false;
    Snd.play('boom');
    fxBurst(k.x, k.y, k.r * 2.6, '#ff7a3c', 720);
    fxBurst(k.x, k.y, k.r * 1.5, '#fff2b0', 460);
    fxText(k.x, k.y, k.isBase ? '基地 破壊！' : '撃破！', '#ff9a5c', 22);
    say(`${tagOf(k)}${k.isBase ? 'が破壊された！' : 'を撃破！'}`);
  }
  if (res.killed.length) await aw(wait(800));
}

/* ---------- 人間の操作 ---------- */
function computeHot() {
  G.hot = [];
  const st = G.st, u = G.sel;
  if (!st || !u || !u.alive || u.done || !canCommand()) return;
  const gh = G.ghost && G.ghost.valid ? G.ghost : null;
  const x = gh ? gh.x : u.x, y = gh ? gh.y : u.y, moved = gh ? true : u.moved;
  for (const t of enemiesOf(st, u.side)) {
    if (u.def.weapons.some((w) => weaponState(u, w, moved) === 'ok' && canHit(st, u, w, t, x, y))) G.hot.push(t);
  }
  for (const w of u.def.weapons) {                        // 修理・補給できる味方
    if (!isSupport(w) || weaponState(u, w, moved) !== 'ok') continue;
    for (const t of supportTargets(st, u, w, x, y)) if (!G.hot.includes(t)) G.hot.push(t);
  }
}
function selectUnit(u) {
  if (G.sel && G.sel !== u && G.sel.moved) G.sel.canUndo = false;   // ほかの機体に移ったら、移動はもう取り消せない
  G.sel = u; G.target = null; G.inspect = null; G.inspectReach = null; G.ghost = null; G.squad = false;
  G.reach = u.moved ? null : computeReach(G.st, u, u.move);
  computeHot();
  Snd.play('select');
  refreshView();
}
function clearSel() {
  if (G.sel && G.sel.moved) G.sel.canUndo = false;
  G.sel = null; G.reach = null; G.ghost = null; G.target = null; G.hot = [];
}
function inspect(t, note) {
  G.inspect = t; G.inspectNote = note || ''; G.squad = false;
  G.inspectReach = t.isBase ? null : computeReach(G.st, t, t.move);
  G.target = null;
  Snd.play('tap');
  refreshView();
}
// タップした点に機体かあるか（小さい画面でも押しやすいよう、少し広めに判定）
function pickAt(wx, wy) {
  const st = G.st, tol = Math.max(5, 9 / V.s);
  let best = null, bd = Infinity;
  for (const u of st.units) {
    if (!u.alive) continue;
    const d = dist(wx, wy, u.x, u.y);
    if (d <= u.r + tol && d < bd) { bd = d; best = u; }
  }
  if (best) return best;
  for (const b of st.bases) if (dist(wx, wy, b.x, b.y) <= b.r + 3) return b;
  return null;
}
/* 移動先を決める。(x,y) にそのまま止まれるなら、そこ。
   移動範囲の外（や、岩・水・機体の上）なら、機体から (x,y) へ向かう線の上で「行けるいちばん遠い点」にする。
   → 指やマウスが範囲の外に出ても、その方向のいちばん外側に移動先がついてくる。 */
function snapDest(x, y) {
  const u = G.sel, r = G.reach;
  if (!u || !r) return null;
  return snapTo(u, r, x, y, u.move);
}
// u が、移動範囲 r（まっすぐ進める上限 maxMove）の中で (x,y) の方向へ動くときの止まる点
function snapTo(u, r, x, y, maxMove) {
  const valid = (px, py) => !!r.costAt(px, py) && canStand(G.st, u, px, py);
  if (valid(x, y)) return { x, y };
  const dx = x - u.x, dy = y - u.y, d = Math.hypot(dx, dy);
  if (d < 1) return null;
  const ex = dx / d, ey = dy / d;
  let t = Math.min(d, maxMove + 4);           // まっすぐの距離が移動力をこえる所へは、どうやっても行けない
  for (; t >= 8; t -= 4) if (valid(u.x + ex * t, u.y + ey * t)) break;
  if (t < 8) return null;
  for (let k = 1; k <= 3 && t + 1 <= d; k++) {  // 4px刻みで見つけたあと、1pxずつ外へつめる
    if (!valid(u.x + ex * (t + 1), u.y + ey * (t + 1))) break;
    t += 1;
  }
  return { x: u.x + ex * t, y: u.y + ey * t };
}
// 武器 w が相手 t に届く場所のうち、いちばん少ない移動で行ける点
function findApproach(u, w, t) {
  const st = G.st, r = G.reach;
  if (!r) return null;
  const g = r.g;
  let best = null, bc = Infinity;
  for (let i = 0; i < g.length; i++) {
    if (g[i] >= bc || g[i] > u.move || i === r.sIdx) continue;
    const x = ((i % GW) + 0.5) * CELL, y = (((i / GW) | 0) + 0.5) * CELL;
    if (hitCheck(st, u, w, t, x, y) !== 'ok' || !canStand(st, u, x, y)) continue;
    bc = g[i]; best = { x, y };
  }
  return best;
}
// 相手 t に使える武器の一覧。t が味方なら、修理・補給の武器だけ（fc は量の見こみ）
function targetOptions(u, t) {
  const st = G.st, ally = t.side === u.side;
  const out = [];
  u.def.weapons.forEach((w, i) => {
    if (isSupport(w) !== ally) return;
    const why = whyNot(st, u, w, t, u.moved);
    const o = { w, i, ok: !why, why, approach: null, fc: null, fx: '' };
    const full = ally && supportNeed(w, t) <= 0;
    if (why && !full && !u.moved && weaponState(u, w, true) === 'ok') o.approach = findApproach(u, w, t);
    // 近づいて使うときは、近づいた先に立ったつもりで見こみを出す（突進は、動いた距離で変わる）
    const hx = u.x, hy = u.y;
    if (o.approach) { u.x = o.approach.x; u.y = o.approach.y; }
    if (ally) { const cap = supportCap(u, w); o.fc = { lo: supportAmount(w, 0), hi: supportAmount(w, cap), enLo: w.en[0], enHi: enCost(w, cap) }; }
    else { o.fc = forecast(st, u, w, t, null); o.fx = t.isBase ? '' : weaponFxText(st, u, w); }
    u.x = hx; u.y = hy;
    out.push(o);
  });
  return out;
}
async function doMove(u, x, y) {
  const path = G.reach && G.reach.pathTo(x, y);
  if (!path) return false;
  setBusy(true);
  G.ghost = null; G.hot = [];
  u.x = x; u.y = y; u.moved = true; u.canUndo = true;
  G.reach = null; G.dangerOv = null;
  Snd.play('move');
  await aw(fxMove(u, path));
  setBusy(false);
  computeHot();
  return true;
}
function afterUnitDone() {
  const st = G.st;
  invalidate();
  if (st.winner >= 0) { if (G.phaseEnd) G.phaseEnd(); return; }
  refreshView(); updateBar();
  if (!st.units.some((u) => u.alive && u.side === st.side && !u.done)) {
    const end = G.phaseEnd;
    setTimeout(() => { if (end && G.phaseEnd === end && !G.busy) end(); }, 700);
  }
}
const moveThenView = guard(async (u, x, y) => { if (await doMove(u, x, y)) refreshView(); });
const fire = guard(async (i) => {
  const u = G.sel, t = G.target, o = G.targetOpts && G.targetOpts.find((x) => x.i === i);
  if (!u || !t || !o || !canCommand()) return;
  if (!o.ok) {
    if (!o.approach || !(await doMove(u, o.approach.x, o.approach.y))) return;
    if (!canHit(G.st, u, o.w, t)) { G.target = null; refreshView(); return; }
  }
  if (isSupport(o.w)) await supportSequence(u, o.w, t);
  else await attackSequence(u, o.w, t);
  clearSel();
  afterUnitDone();
});

function tap(wx, wy) {
  const st = G.st;
  if (G.step) {                                               // 回避ステップの行き先をえらんでいる
    const s = G.step, d = snapTo(s.unit, s.reach, wx, wy, s.reach.max);
    if (d) s.done(d); else Snd.play('deny');
    return;
  }
  if (!canCommand()) return;
  if (G.endArmed) { G.endArmed = false; updateBar(); }
  const hit = pickAt(wx, wy);
  const sel = G.sel && G.sel.alive && !G.sel.done ? G.sel : null;
  if (hit && !hit.isBase && hit.side === st.side) {           // 自分の機体
    if (sel && hit !== sel) {                                 // 支援型をえらんでいて、助けられる味方をタップ → 修理・補給
      const opts = targetOptions(sel, hit);
      if (opts.some((o) => o.ok || o.approach)) {
        G.target = hit; G.targetOpts = opts; G.ghost = null; G.inspect = null; G.inspectReach = null;
        Snd.play('tap');
        refreshView();
        return;
      }
    }
    if (hit.done) return G.inspect === hit ? onAct('art', { id: hit.def.id }) : inspect(hit);
    if (hit !== sel) selectUnit(hit);
    else if (!G.target) onAct('art', { id: hit.def.id });     // えらんでいる機体をもう一度タップ → 一枚絵
    return;
  }
  if (hit && hit.side !== st.side) {                          // 敵の機体・敵の基地
    if (sel) {
      const opts = targetOptions(sel, hit);
      if (opts.some((o) => o.ok || o.approach)) {
        G.target = hit; G.targetOpts = opts; G.ghost = null; G.inspect = null; G.inspectReach = null;
        Snd.play('tap');
        refreshView();
        return;
      }
      if (G.inspect === hit && !hit.isBase) return onAct('art', { id: hit.def.id });
      Snd.play('deny');
      return inspect(hit, sel.moved ? 'ここからは届かない（リングに相手の体がかかれば届く）' : 'この番のうちには届かない。まず近づこう');
    }
    return G.inspect === hit && !hit.isBase ? onAct('art', { id: hit.def.id }) : inspect(hit);   // 見ている敵をもう一度タップ → 一枚絵
  }
  if (hit) return inspect(hit);                               // 自分の基地
  if (G.target) { G.target = null; refreshView(); return; }
  if (sel && !sel.moved) {
    const d = snapDest(wx, wy);
    if (d) moveThenView(sel, d.x, d.y);
    else { Snd.play('deny'); say('その方向には進めない'); }
    return;
  }
  if (G.inspect) { G.inspect = null; G.inspectReach = null; refreshView(); }
}
// 移動先の下見（半透明のコマ）を、指・マウスの位置に合わせて置く。
// dragging=true（押したまま動かしている）のあいだは、機体の上を通っても下見を消さない
function hover(wx, wy, dragging) {
  if (G.step) { const s = G.step; s.ghost = snapTo(s.unit, s.reach, wx, wy, s.reach.max); return; }
  if (!canCommand() || !G.sel || G.sel.moved || G.target) { if (G.ghost) { G.ghost = null; computeHot(); } return; }
  if (!dragging && pickAt(wx, wy)) G.ghost = null;
  else {
    const d = snapDest(wx, wy);
    G.ghost = d ? { x: d.x, y: d.y, valid: true } : { x: wx, y: wy, valid: false };
  }
  computeHot();
}
function bindCanvas() {
  const cv = V.cv;
  let down = null;                      // 押した位置（画面の座標）。押していなければ null
  let dragging = false;                 // 押したまま、はっきり動かしたか
  const pos = (e) => { const r = cv.getBoundingClientRect(); return s2w(e.clientX - r.left, e.clientY - r.top); };
  cv.addEventListener('pointerdown', (e) => {
    Snd.ensure();
    down = { x: e.clientX, y: e.clientY }; dragging = false;
    try { cv.setPointerCapture(e.pointerId); } catch (_) { /* 古いブラウザ */ }
    const p = pos(e); hover(p[0], p[1], false);
  });
  cv.addEventListener('pointermove', (e) => {
    if (down && !dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) dragging = true;
    if (e.pointerType === 'mouse' || down) { const p = pos(e); hover(p[0], p[1], dragging); }
  });
  cv.addEventListener('pointerup', (e) => {
    if (!down) return;
    const wasDrag = dragging, g = G.ghost;
    down = null; dragging = false;
    const p = pos(e);
    if (e.pointerType !== 'mouse') G.ghost = null;
    // ドラッグで指を離した：下見の位置（範囲の外なら、その方向のいちばん外側）へ動く
    if (wasDrag && g && g.valid && canCommand() && G.sel && !G.sel.moved) { moveThenView(G.sel, g.x, g.y); return; }
    tap(p[0], p[1]);
  });
  cv.addEventListener('pointercancel', () => { down = null; dragging = false; G.ghost = null; if (G.step) G.step.ghost = null; computeHot(); });
  cv.addEventListener('pointerleave', () => { if (!down && G.step) G.step.ghost = null; if (!down && G.ghost) { G.ghost = null; computeHot(); } });
}

/* ---------- セーブ（手持ちの機体とコイン） ----------
   まず端末（ブラウザ）に保存する。Claude の画面で開いていて、アカウントごとの保存先が使えるときは、
   そこにも同じものを書く（別の端末で開いても続きから遊べる）。使えなければ、端末の保存だけで動く。 */
const SAVE_KEY = 'mecha-tactics-save';
const Cloud = { ref: null, writing: false, dirty: false, loadedT: 0 };   // loadedT: 開いたときに端末にあったセーブの時刻
function loadSave() {
  let s = null;
  try { s = cleanSave(JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')); } catch (e) { s = null; }
  G.save = s || newSave();
  Cloud.loadedT = G.save.t;
  try { localStorage.setItem(SAVE_KEY + '-test', '1'); localStorage.removeItem(SAVE_KEY + '-test'); G.saveLocal = true; } catch (e) { G.saveLocal = false; }
}
function writeLocal() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.save)); G.saveLocal = true; } catch (e) { G.saveLocal = false; }
}
function storeSave() { G.save.t = Date.now(); writeLocal(); cloudPush(); }
// アカウント側へ書く。1度に1回だけ（書いている間に変わったら、終わってからもう1回）
function cloudPush() {
  if (!Cloud.ref) return;
  if (Cloud.writing) { Cloud.dirty = true; return; }
  Cloud.writing = true; Cloud.dirty = false;
  let p;
  try { p = Cloud.ref.set(JSON.parse(JSON.stringify(G.save))); } catch (e) { p = Promise.reject(e); }
  Promise.resolve(p).then(() => { G.saveCloud = true; }, () => { G.saveCloud = false; })
    .then(() => { Cloud.writing = false; if (Cloud.dirty) cloudPush(); });
}
async function cloudInit() {
  try {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    const got = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    const db = got[0], user = got[1];
    if (!db || !user) return;
    const uid = await user.id();
    if (!uid) return;
    const ref = db.doc('data/users/' + uid + '/save');     // 見ている人ごとの、ほかの人からは見えない場所
    const snap = await ref.get();
    const remote = snap.exists ? cleanSave(snap.data()) : null;
    Cloud.ref = ref; G.saveCloud = true;
    // アカウント側に、この端末がまだ知らない続きがある → そちらを使う
    // （開いてから読みこみが終わるまでの数秒に、この端末でした操作より、ほかの端末で進めたぶんを優先する）
    if (remote && remote.t > Cloud.loadedT) {
      G.save = remote; writeLocal();
      const own = G.save.owned;
      G.setup.teams = G.setup.teams.map((t) => t.filter((id) => own[id] > 0));
    } else if (G.save.t > 0 && (!remote || G.save.t > remote.t)) cloudPush();
    refreshMetaScreen();
  } catch (e) { /* アカウント側が使えなくても、端末の保存で遊べる */ }
}
// 手持ちやコインが出ている画面を描き直す
function refreshMetaScreen() {
  if (G.screen === 'title') showTitle();
  else if (G.screen === 'gacha') showGacha(null);
  else if (G.screen === 'hangar') showHangar();
  else if (G.screen === 'card') showCard(G.cardId, 0);
  else if (G.screen === 'team') showTeamSelect(G.pickSide);
}

/* ---------- ボタン（パネル・全画面・上のバー） ---------- */
function saveSettings() {
  try { localStorage.setItem('mecha-tactics', JSON.stringify({ level: G.setup.level, sound: Snd.on, music: Bgm.level, teams: G.setup.teams, clock: G.setup.clock, scene: G.setup.scene })); } catch (e) { /* 保存できなくても遊べる */ }
}
function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem('mecha-tactics') || 'null');
    if (s) {
      if (s.level >= 0 && s.level <= 2) G.setup.level = s.level | 0;
      if (CLOCK_CHOICES.includes(s.clock)) G.setup.clock = s.clock;
      Snd.on = s.sound !== false;
      if (s.music === 0 || s.music === 1 || s.music === 2) Bgm.level = s.music;
      G.setup.scene = s.scene !== false;
      if (Array.isArray(s.teams) && s.teams.length === 2 && s.teams.every((t) => Array.isArray(t) && t.every((id) => typeof id === 'string'))) G.setup.teams = s.teams;
    }
  } catch (e) { /* 読めなければ初期値 */ }
}
function leaveBattle() {
  G.battleId++; G.st = null; G.inBattle = false; G.phaseEnd = null; G.busy = false; G.clock = null; G.step = null;
  FX.items.length = 0;
  say(''); setView('');
}
function goTitle() { leaveBattle(); G.screen = 'title'; showTitle(); }
// 画面を描き直しても、スクロール位置はそのまま
function redraw(fn) { const sc = $('#screen'), top = sc.scrollTop; fn(); sc.scrollTop = top; }
function onAct(act, ds) {
  Snd.ensure();
  const st = G.st, s = G.setup;
  switch (act) {
    // --- 対戦中のパネル ---
    case 'pick': {
      if (!canCommand()) return;
      const u = st.units.find((x) => x.uid === +ds.uid);
      if (!u || !u.alive) return;
      if (u.side === st.side && !u.done) selectUnit(u); else inspect(u);
      return;
    }
    case 'wait': {
      if (!canCommand() || !G.sel) return;
      G.sel.done = true; G.sel.canUndo = false;
      Snd.play('tap');
      clearSel(); afterUnitDone();
      return;
    }
    case 'undo': {
      const u = G.sel;
      if (!canCommand() || !u || !u.moved || !u.canUndo) return;
      u.x = u.ox; u.y = u.oy; u.moved = false; u.canUndo = false;
      G.target = null; G.reach = computeReach(st, u, u.move);
      invalidate(); Snd.play('tap'); refreshView();
      return;
    }
    case 'back': {
      if (!canCommand()) return;
      if (G.target) G.target = null;
      else if (G.inspect) { G.inspect = null; G.inspectReach = null; }
      else clearSel();
      computeHot(); refreshView();
      return;
    }
    case 'fire': fire(+ds.w); return;
    case 'squad': G.squad = !G.squad; Snd.play('tap'); refreshView(); return;
    case 'detail': G.detail = !detailOn(); Snd.play('tap'); refreshView(); return;
    case 'art':                                        // 機体の一枚絵をひらく（対戦中。パネルの絵・えらんでいるコマをもう一度タップ）
      if (!G.inBattle || !UNIT_BY_ID[ds.id] || !$('#screen').hidden) return;
      G.screen = 'art'; G.artAt = performance.now(); Snd.play('select'); showArt(ds.id);
      return;
    case 'artClose':
      // コマをタップしてひらいた直後は、同じタップの「クリック」がこの画面に届くことがある（スマホ）。それでは閉じない
      if (G.screen === 'art' && performance.now() - (G.artAt || 0) > 350) { G.screen = ''; hideScreen(); }
      return;
    case 'react': if (pendingReact) { Snd.play('tap'); pendingReact(ds); } return;
    case 'stepSkip': if (G.step) { Snd.play('tap'); G.step.done(null); } return;
    // --- タイトルから対戦開始まで ---
    case 'start':
      s.mode = ds.mode;
      // 前に使った編成が、いまも組めるなら最初からえらんでおく
      s.teams = [0, 1].map((i) => (teamProblem(s.teams[i] || [], G.save.owned) ? [] : s.teams[i]));
      G.pickSide = 0; G.screen = 'team'; showTeamSelect(0);
      return;
    case 'toggleUnit': {
      const picks = s.teams[G.pickSide], k = picks.indexOf(ds.id);
      if (k >= 0) picks.splice(k, 1);
      else if (teamProblem(picks.concat([ds.id]), G.save.owned)) { Snd.play('deny'); return; }   // コスト超過・機体数オーバー・未入手
      else picks.push(ds.id);
      Snd.play('tap');
      redraw(() => showTeamSelect(G.pickSide));
      return;
    }
    case 'teamOk': {
      if (teamProblem(s.teams[G.pickSide], G.save.owned)) return;
      if (s.mode === 'pvp' && G.pickSide === 0) { G.pickSide = 1; showTeamSelect(1); return; }
      const mine = s.mode === 'cpu' ? [s.teams[0], []] : s.teams;
      if (s.mode === 'cpu') s.teams[1] = [];
      saveSettings();                                   // 次に遊ぶとき、同じ編成から始められるように
      if (s.mode === 'cpu') s.teams[1] = cpuTeamFor(teamCost(mine[0]), G.rng);   // CPUは、こちらの合計コストに合わせた編成
      G.screen = 'map'; showMapSelect();
      return;
    }
    case 'teamBack':
      if (s.mode === 'pvp' && G.pickSide === 1) { G.pickSide = 0; showTeamSelect(0); } else goTitle();
      return;
    case 'mapBack': G.screen = 'team'; showTeamSelect(G.pickSide); return;
    case 'map': s.mapId = ds.id; startBattle(); return;
    case 'again': startBattle(); return;
    case 'level': s.level = +ds.v; saveSettings(); showTitle(); return;
    case 'clock': s.clock = CLOCK_CHOICES[+ds.v] || 0; saveSettings(); showTitle(); return;
    case 'sound':
      Snd.on = ds.v === '1'; saveSettings(); Snd.play('select');
      if (G.screen === 'menu') showMenu(); else showTitle();
      return;
    case 'music':
      Bgm.setLevel(clamp(+ds.v | 0, 0, 2)); saveSettings(); Snd.play('select');
      if (G.screen === 'menu') showMenu(); else showTitle();
      return;
    case 'scene':
      s.scene = ds.v === '1'; saveSettings(); Snd.play('select');
      if (G.screen === 'menu') showMenu(); else showTitle();
      return;
    case 'help': G.helpFrom = G.screen; G.screen = 'help'; showHelp(); return;
    case 'closeHelp':
      if (G.helpFrom === 'menu') { G.screen = 'menu'; showMenu(); } else goTitle();
      return;
    case 'closeMenu': G.screen = ''; hideScreen(); return;
    case 'quit': goTitle(); return;
    case 'toTitle': goTitle(); return;
    // --- ガチャ・格納庫 ---
    case 'gacha': leaveBattle(); G.screen = 'gacha'; G.lastPull = null; showGacha(null); return;
    case 'pull': {
      const res = gachaPull(G.save, +ds.n, G.rng);
      if (!res) { Snd.play('deny'); return; }
      storeSave();
      G.screen = 'gacha'; G.lastPull = res.results; showGacha(res.results);
      const top = res.results.reduce((m, r) => Math.max(m, RARITY_ORDER.indexOf(r.rarity)), 0);
      Snd.play('pull');
      setTimeout(() => { if (G.screen === 'gacha') Snd.play(top === 3 ? 'ultra' : top === 2 ? 'rare' : 'select'); }, 450 + res.results.length * 150);
      return;
    }
    case 'hangar': leaveBattle(); G.screen = 'hangar'; G.resetArmed = false; showHangar(); return;
    case 'unitInfo': {                                 // カードを1枚、大きく開く（格納庫から／ガチャの結果から）
      G.cardFrom = ds.from === 'gacha' ? 'gacha' : 'hangar';
      G.backScroll = $('#screen').scrollTop;
      G.cardId = ds.id; G.screen = 'card';
      const r = UNIT_BY_ID[ds.id].rarity, has = G.save.owned[ds.id] > 0;
      Snd.play(has && r === 'UR' ? 'ultra' : has && r === 'SR' ? 'rare' : 'select');
      showCard(ds.id, 0);
      return;
    }
    case 'cardNav': {                                  // 図鑑の番号順に、前・次のカードへ
      const i = UNITS_SHELF.findIndex((d) => d.id === G.cardId), n = UNITS_SHELF.length, dir = +ds.dir;
      G.cardId = UNITS_SHELF[(i + dir + n) % n].id;
      Snd.play('tap');
      showCard(G.cardId, dir);
      return;
    }
    case 'cardBack':
      if (G.cardFrom === 'gacha') { G.screen = 'gacha'; showGacha(G.lastPull, true); }
      else { G.screen = 'hangar'; showHangar(); }
      $('#screen').scrollTop = G.backScroll || 0;
      return;
    case 'resetAsk': G.resetArmed = true; redraw(() => showHangar()); return;
    case 'resetNo': G.resetArmed = false; redraw(() => showHangar()); return;
    case 'resetDo':
      G.save = newSave(); G.setup.teams = [[], []]; G.resetArmed = false; G.lastPull = null;
      storeSave(); saveSettings();
      showHangar();
      return;
  }
}
function bindUI() {
  const deleg = (root) => root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (b && root.contains(b) && !b.disabled) onAct(b.dataset.act, b.dataset);
  });
  deleg($('#panel')); deleg($('#screen'));
  $('#btnMenu').addEventListener('click', () => { if (G.inBattle) { G.screen = 'menu'; showMenu(); } });
  $('#turnInfo').addEventListener('click', () => { if (G.inBattle && !G.busy) onAct('squad', {}); });
  $('#btnDanger').addEventListener('click', () => { G.danger = !G.danger; Snd.play('tap'); updateBar(); });
  $('#btnEnd').addEventListener('click', () => {
    if (!canCommand()) return;
    const left = G.st.units.some((u) => u.alive && u.side === G.st.side && !u.done);
    if (left && !G.endArmed) { G.endArmed = true; say('まだ動ける機体がいる。終わるなら、もう一度「ターン終了」'); updateBar(); return; }
    Snd.play('tap');
    G.phaseEnd();
  });
  // 画面にさわったら、音を出せるようにして、その場面の曲を流しはじめる（さわる前は、ブラウザが音を出させてくれない）
  const wake = () => { Snd.ensure(); Bgm.sync(); };
  for (const ev of ['pointerup', 'click', 'keydown']) window.addEventListener(ev, wake, { passive: true });
  // ほかのタブ・ほかのアプリに切りかえたら、曲も効果音も止める。もどったら続きから
  document.addEventListener('visibilitychange', () => {
    const ac = Snd.ac;
    if (!ac) return;
    try { (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); } catch (e) { /* 止められなくても続ける */ }
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && G.screen === 'art') { onAct('artClose', {}); return; }
    if (e.key === 'Escape' && G.inBattle && $('#screen').hidden) onAct('back', {});
    if (G.screen === 'card') {                         // カードの画面：左右キーで送る、Escでもどる
      if (e.key === 'ArrowLeft') onAct('cardNav', { dir: '-1' });
      else if (e.key === 'ArrowRight') onAct('cardNav', { dir: '1' });
      else if (e.key === 'Escape') onAct('cardBack', {});
    }
  });
}
