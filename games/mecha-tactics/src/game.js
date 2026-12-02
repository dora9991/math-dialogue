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
  danger: false, dangerOv: null,
  setup: { mode: 'cpu', teams: [[], []], mapId: 'wasteland', level: 1 }, pickSide: 0, screen: '',
  rng: makeRng((Date.now() ^ 0x9e3779b9) >>> 0),
  speed: 1,                                      // 演出の速さ（自動テストで早回しするときだけ変える）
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
  $('#turnNo').textContent = 'ターン ' + st.turn + '・' + st.map.name;
  const sn = $('#sideName');
  sn.textContent = TEAM_NAME[st.side] + 'フェイズ' + (isHuman(st.side) ? '' : '（CPU）');
  sn.className = 'side' + st.side;
  const be = $('#btnEnd');
  be.disabled = !canCommand();
  be.textContent = G.endArmed ? 'もう一度で終了' : 'ターン終了';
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

/* ---------- 対戦の流れ ---------- */
function startBattle() {
  const s = G.setup;
  G.battleId++;
  FX.items.length = 0;
  G.st = createBattle({ mapId: s.mapId, teams: s.teams, controls: s.mode === 'pvp' ? ['human', 'human'] : ['human', 'cpu'], level: s.level });
  G.sel = G.reach = G.ghost = G.target = G.targetOpts = G.inspect = G.inspectReach = G.focus = G.phaseEnd = null;
  G.hot = []; G.busy = false; G.endArmed = false; G.dangerOv = null; G.inBattle = true;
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
    for (const e of ev) {
      if (!e.why.length) continue;
      bonus = true;
      const t = [e.hp ? 'HP+' + e.hp : '', e.en ? 'EN+' + e.en : ''].filter(Boolean).join(' ');
      fxText(e.unit.x, e.unit.y, t, '#7fe8c8', 16);
    }
    if (bonus) Snd.play('heal');
    if (human) await aw(humanPhase()); else await cpuPhase();
    if (st.winner >= 0) break;
    endPhase(st);
  }
  updateBar();
  await aw(wait(900));
  const vsCpu = st.controls[1] === 'cpu';
  Snd.play(vsCpu && st.winner === 1 ? 'lose' : 'win');
  G.screen = 'result';
  showResult(st);
}
function humanPhase() {
  return new Promise((resolve) => {
    G.phaseEnd = () => {
      G.phaseEnd = null; G.endArmed = false;
      clearSel(); G.inspect = null; G.inspectReach = null;
      resolve();
    };
    say('');
    refreshView(); updateBar();
  });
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
      await attackSequence(u, a.w, a.t, a.p);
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
  else if (isHuman(tgt.side)) reaction = await aw(askReaction(st, att, w, tgt));
  else reaction = aiReaction(st, tgt, att, w, G.rng);
  payReaction(tgt, reaction);

  const spec = meterSpec(st, att, w, tgt, reaction);
  const info = { att, w, tgt, reaction, spec };
  const m = isHuman(att.side)
    ? await aw(runMeters(info, null))
    : await aw(runMeters(info, aiMeters(st, spec, tgt, reaction, wantP === undefined ? spec.cap : wantP, G.rng)));
  await aw(animShot(att, w, tgt));
  const res = resolveAttack(st, att, w, tgt, m.p, m.c, reaction);
  invalidate();
  await animResult(att, w, tgt, res, reaction);

  if (st.winner < 0 && reaction.type === 'counter' && tgt.hp > 0 && att.alive) {
    const cw = reaction.weapon;
    if (weaponState(tgt, cw, false) === 'ok' && canHit(st, tgt, cw, att)) {
      G.focus = { att: tgt, tgt: att, w: cw };
      const none = { type: 'none' };
      const spec2 = meterSpec(st, tgt, cw, att, none);
      const info2 = { att: tgt, w: cw, tgt: att, reaction: none, spec: spec2, counter: true };
      let m2;
      if (tgt.isBase) { m2 = { p: 0.5, c: 70 }; say(`${tagOf(tgt)}の迎撃砲が撃ち返す！`); await aw(wait(350)); }
      else if (isHuman(tgt.side)) m2 = await aw(runMeters(info2, null));
      else m2 = await aw(runMeters(info2, aiMeters(st, spec2, att, none, spec2.cap * 0.75, G.rng)));
      await aw(animShot(tgt, cw, att));
      const res2 = resolveAttack(st, tgt, cw, att, m2.p, m2.c, none);
      invalidate();
      await animResult(tgt, cw, att, res2, none);
    }
  }
  G.focus = null;
  att.done = true; att.canUndo = false;
  setView('');
  setBusy(false);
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
async function animResult(att, w, tgt, res, reaction) {
  const tx = tgt.x, ty = tgt.y, now = performance.now();
  for (const k of res.killed) if (!k.isBase) k.dying = true;
  const head = `${tagOf(att)}の「${w.name}」→ ${tagOf(tgt)}：`;
  if (res.miss) {
    Snd.play('miss');
    fxText(tx, ty, 'ミス', '#d5dcf0', 22);
    const d = dist(att.x, att.y, tx, ty) || 1, nx = -(ty - att.y) / d, ny = (tx - att.x) / d;
    if (!tgt.isBase) {
      fxAdd(400, (ctx, t) => {
        const e = Math.sin(t * Math.PI);
        tgt.fx = nx * 24 * e; tgt.fy = ny * 24 * e;
        if (t >= 1) { tgt.fx = 0; tgt.fy = 0; }
      });
    }
    say(head + 'ミス！' + (reaction.type === 'evade' ? '（回避成功）' : ''));
  } else {
    Snd.play(res.crit ? 'crit' : reaction.type === 'guard' ? 'guard' : 'hit');
    tgt.flashT = now;
    fxBurst(tx, ty, tgt.r + (res.crit ? 34 : 12), res.crit ? '#ffcf4a' : '#ffffff', res.crit ? 520 : 320);
    fxText(tx, ty, '-' + res.dmg, res.crit ? '#ffcf4a' : '#ffffff', res.crit ? 30 : 22);
    if (res.crit) fxText(tx, ty, 'クリティカル！', '#ffcf4a', 16, 0, 30);
    else if (reaction.type === 'guard') fxText(tx, ty, '防御', '#a9cdff', 15, 0, 26);
    let extra = '';
    if (w.blast) {
      Snd.play('boom');
      fxBurst(tx, ty, w.blast, '#ff9a3c', 560);
      for (const s of res.splash) { s.unit.flashT = now; fxText(s.unit.x, s.unit.y, '-' + s.dmg, '#ffb37a', 18, 140); }
      if (res.splash.length) extra = '／爆風：' + res.splash.map((s) => `${tagOf(s.unit)} ${s.dmg}`).join('、');
    }
    say(head + (res.crit ? '<b style="color:var(--gold)">クリティカル！</b> ' : '') + res.dmg + ' ダメージ' + (reaction.type === 'guard' ? '（防御）' : '') + extra);
  }
  await aw(wait(res.miss ? 640 : 760));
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
}
function selectUnit(u) {
  if (G.sel && G.sel !== u && G.sel.moved) G.sel.canUndo = false;   // ほかの機体に移ったら、移動はもう取り消せない
  G.sel = u; G.target = null; G.inspect = null; G.inspectReach = null; G.ghost = null;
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
  G.inspect = t; G.inspectNote = note || '';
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
// タップした点に止まれないとき、出発点の方向へ少しずつ寄せて、止まれる点をさがす
function snapDest(x, y) {
  const u = G.sel, r = G.reach;
  if (!u || !r) return null;
  const valid = (px, py) => !!r.costAt(px, py) && canStand(G.st, u, px, py);
  if (valid(x, y)) return { x, y };
  const dx = u.x - x, dy = u.y - y, d = Math.hypot(dx, dy);
  if (d < 1) return null;
  for (let k = 4; k <= 56 && k < d; k += 4) {
    const px = x + (dx / d) * k, py = y + (dy / d) * k;
    if (valid(px, py)) return { x: px, y: py };
  }
  return null;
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
function targetOptions(u, t) {
  const st = G.st;
  return u.def.weapons.map((w, i) => {
    const why = whyNot(st, u, w, t, u.moved);
    const o = { w, i, ok: !why, why, approach: null, fc: forecast(st, u, w, t, null) };
    if (why && !u.moved && weaponState(u, w, true) === 'ok') o.approach = findApproach(u, w, t);
    return o;
  });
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
  const u = G.sel, t = G.target, o = G.targetOpts && G.targetOpts[i];
  if (!u || !t || !o || !canCommand()) return;
  if (!o.ok) {
    if (!o.approach || !(await doMove(u, o.approach.x, o.approach.y))) return;
    if (!canHit(G.st, u, o.w, t)) { G.target = null; refreshView(); return; }
  }
  await attackSequence(u, o.w, t);
  clearSel();
  afterUnitDone();
});

function tap(wx, wy) {
  const st = G.st;
  if (!canCommand()) return;
  if (G.endArmed) { G.endArmed = false; updateBar(); }
  const hit = pickAt(wx, wy);
  const sel = G.sel && G.sel.alive && !G.sel.done ? G.sel : null;
  if (hit && !hit.isBase && hit.side === st.side) {           // 自分の機体
    if (hit.done) return inspect(hit);
    if (hit !== sel) selectUnit(hit);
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
      Snd.play('deny');
      return inspect(hit, sel.moved ? 'ここからは届かない（リングに相手の体がかかれば届く）' : 'この番のうちには届かない。まず近づこう');
    }
    return inspect(hit);
  }
  if (hit) return inspect(hit);                               // 自分の基地
  if (G.target) { G.target = null; refreshView(); return; }
  if (sel && !sel.moved) {
    const d = snapDest(wx, wy);
    if (d) moveThenView(sel, d.x, d.y);
    else { Snd.play('deny'); say('そこへは行けない。光っている範囲の中をタップ'); }
    return;
  }
  if (G.inspect) { G.inspect = null; G.inspectReach = null; refreshView(); }
}
function hover(wx, wy) {
  if (!canCommand() || !G.sel || G.sel.moved || G.target) { if (G.ghost) { G.ghost = null; computeHot(); } return; }
  if (pickAt(wx, wy) || wx < 0 || wy < 0 || wx > WORLD_W || wy > WORLD_H) G.ghost = null;
  else {
    const d = snapDest(wx, wy);
    G.ghost = d ? { x: d.x, y: d.y, valid: true } : { x: wx, y: wy, valid: false };
  }
  computeHot();
}
function bindCanvas() {
  const cv = V.cv;
  let down = false;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return s2w(e.clientX - r.left, e.clientY - r.top); };
  cv.addEventListener('pointerdown', (e) => {
    Snd.ensure();
    down = true;
    try { cv.setPointerCapture(e.pointerId); } catch (_) { /* 古いブラウザ */ }
    const p = pos(e); hover(p[0], p[1]);
  });
  cv.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || down) { const p = pos(e); hover(p[0], p[1]); } });
  cv.addEventListener('pointerup', (e) => {
    if (!down) return;
    down = false;
    const p = pos(e);
    if (e.pointerType !== 'mouse') G.ghost = null;
    tap(p[0], p[1]);
  });
  cv.addEventListener('pointercancel', () => { down = false; G.ghost = null; computeHot(); });
  cv.addEventListener('pointerleave', () => { if (!down && G.ghost) { G.ghost = null; computeHot(); } });
}

/* ---------- ボタン（パネル・全画面・上のバー） ---------- */
function saveSettings() {
  try { localStorage.setItem('mecha-tactics', JSON.stringify({ level: G.setup.level, sound: Snd.on })); } catch (e) { /* 保存できなくても遊べる */ }
}
function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem('mecha-tactics') || 'null');
    if (s) { if (s.level >= 0 && s.level <= 2) G.setup.level = s.level | 0; Snd.on = s.sound !== false; }
  } catch (e) { /* 読めなければ初期値 */ }
}
function goTitle() {
  G.battleId++; G.st = null; G.inBattle = false; G.phaseEnd = null; G.busy = false;
  FX.items.length = 0;
  say(''); setView('');
  G.screen = 'title'; showTitle();
}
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
    case 'react': if (pendingReact) { Snd.play('tap'); pendingReact(ds); } return;
    // --- タイトルから対戦開始まで ---
    case 'start': s.mode = ds.mode; s.teams = [[], []]; G.pickSide = 0; G.screen = 'team'; showTeamSelect(0); return;
    case 'toggleUnit': {
      const picks = s.teams[G.pickSide], k = picks.indexOf(ds.id);
      if (k >= 0) picks.splice(k, 1);
      else if (teamProblem(picks.concat([ds.id]))) { Snd.play('deny'); return; }   // コスト超過・機体数オーバー
      else picks.push(ds.id);
      Snd.play('tap');
      const top = $('#screen').scrollTop;
      showTeamSelect(G.pickSide);
      $('#screen').scrollTop = top;
      return;
    }
    case 'teamOk': {
      if (teamProblem(s.teams[G.pickSide])) return;
      if (s.mode === 'pvp' && G.pickSide === 0) { G.pickSide = 1; showTeamSelect(1); return; }
      if (s.mode === 'cpu') {   // CPUの編成はおまかせ：予算をほぼ使い切る編成から1つ。高い機体を前に置く
        const pool = listTeams(TEAM_BUDGET - 1000);
        s.teams[1] = pool[G.rng.int(pool.length)].slice().sort((a, b) => UNIT_BY_ID[b].cost - UNIT_BY_ID[a].cost);
      }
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
    case 'sound':
      Snd.on = ds.v === '1'; saveSettings(); Snd.play('select');
      if (G.screen === 'menu') showMenu(); else showTitle();
      return;
    case 'help': G.helpFrom = G.screen; G.screen = 'help'; showHelp(); return;
    case 'closeHelp':
      if (G.helpFrom === 'menu') { G.screen = 'menu'; showMenu(); } else goTitle();
      return;
    case 'closeMenu': G.screen = ''; hideScreen(); return;
    case 'quit': goTitle(); return;
  }
}
function bindUI() {
  const deleg = (root) => root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (b && root.contains(b) && !b.disabled) onAct(b.dataset.act, b.dataset);
  });
  deleg($('#panel')); deleg($('#screen'));
  $('#btnMenu').addEventListener('click', () => { if (G.inBattle) { G.screen = 'menu'; showMenu(); } });
  $('#btnDanger').addEventListener('click', () => { G.danger = !G.danger; Snd.play('tap'); updateBar(); });
  $('#btnEnd').addEventListener('click', () => {
    if (!canCommand()) return;
    const left = G.st.units.some((u) => u.alive && u.side === G.st.side && !u.done);
    if (left && !G.endArmed) { G.endArmed = true; say('まだ動ける機体がいる。終わるなら、もう一度「ターン終了」'); updateBar(); return; }
    Snd.play('tap');
    G.phaseEnd();
  });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && G.inBattle && $('#screen').hidden) onAct('back', {}); });
}
