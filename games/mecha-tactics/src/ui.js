'use strict';
/* ============================================================
   ui.js — 命令パネルの表示・メーター・タイトルなどの画面
   ボタンには data-act を付けておき、押されたら game.js の onAct(act, dataset) に渡す。
   ============================================================ */
const $ = (s) => document.querySelector(s);
const pct = (a, b) => clamp(Math.round((100 * a) / b), 0, 100);
const tagOf = (u) => `<b class="side${u.side}">${TEAM_NAME[u.side].charAt(0)}・${u.isBase ? '基地' : u.name}</b>`;

function say(html) { $('#log').innerHTML = html; }
function setView(html, alert) {
  $('#pv').innerHTML = html;
  $('#panel').classList.toggle('alert', !!alert);
  $('#panel').scrollTop = 0;
}

function weaponNotes(w) {
  const n = [];
  if (!w.afterMove) n.push('移動後×');
  if (w.indirect) n.push('壁ごしOK');
  if (w.blast) n.push('爆風');
  if (w.powHi > POW_HI) n.push('高出力');
  return n.map((t) => `<span class="tag">${t}</span>`).join('');
}
function barsHTML(u) {
  return `<div class="bars">
    <div class="bar hp"><i style="width:${pct(u.hp, u.maxHp)}%"></i><span>HP ${u.hp}/${u.maxHp}</span></div>
    ${u.isBase ? '' : `<div class="bar en"><i style="width:${pct(u.en, u.maxEn)}%"></i><span>EN ${u.en}/${u.maxEn}</span></div>`}
  </div>`;
}
function weaponTableHTML(u, moved) {
  const rows = u.def.weapons.map((w, i) => {
    const s = weaponState(u, w, moved);
    const why = s === 'en' ? '<span class="tag">EN不足</span>' : s === 'move' ? '<span class="tag">移動したので不可</span>' : '';
    return `<tr class="${s === 'ok' ? '' : 'off'}"><td><i class="dot" style="background:${RING_COL[i]}"></i>${w.name}${weaponNotes(w)}${why}</td><td>${w.min}–${w.max}</td><td>${w.pow}</td><td>${w.en[0]}–${w.en[1]}</td></tr>`;
  }).join('');
  return `<table class="wtable"><tr><th>武器（●はリングの色）</th><th>射程</th><th>威力</th><th>EN</th></tr>${rows}</table>`;
}
function unitCardHTML(u, moved) {
  if (u.isBase) {
    return `<div class="card-h">${tagOf(u)}</div>${barsHTML(u)}
      <div class="stats">こわされたら負け。近くの敵には迎撃砲（射程 ${BASE_GUN.max}・威力 ${BASE_GUN.pow}）で撃ち返す。そばにいる味方はフェイズ開始時に回復。</div>`;
  }
  const d = u.def;
  return `<div class="card-h">${tagOf(u)}<small>${d.role}・コスト ${d.cost}</small></div>${barsHTML(u)}
    <div class="stats">移動 ${u.move}${u.fly ? '（飛行）' : ''}・装甲 ${Math.round(u.armor * 100)}%・回避 ${u.mob}・EN回復 +${d.regen}</div>
    ${weaponTableHTML(u, moved)}`;
}
function chipHTML(u) {
  const state = !u.alive ? '撃破された' : u.done ? '行動済み' : u.moved ? '移動済み' : '行動できる';
  return `<button class="chip${u.done ? ' done' : ''}" type="button" data-act="pick" data-uid="${u.uid}"${u.alive ? '' : ' disabled'}>
    <b class="side${u.side}">${u.name}</b>
    <span class="mini hp"><i style="width:${pct(u.hp, u.maxHp)}%"></i></span>
    <span class="mini en"><i style="width:${pct(u.en, u.maxEn)}%"></i></span>
    <small>${state}</small></button>`;
}
// 届かない・使えない理由（届くなら ''）
function whyNot(st, u, w, t, moved) {
  const s = weaponState(u, w, moved);
  if (s === 'en') return 'EN不足';
  if (s === 'move') return '移動後は使えない';
  const h = hitCheck(st, u, w, t, u.x, u.y);
  return h === 'far' ? '届かない（遠い）' : h === 'near' ? '近すぎる' : h === 'wall' ? '壁で射線が通らない' : '';
}

/* ---------- パネルの中身 ---------- */
function viewIdleHTML(st) {
  const mine = st.units.filter((u) => u.side === st.side);
  return `<div class="msg">${TEAM_NAME[st.side]}の番。機体をタップして命令しよう<small>敵をタップすると、その機体の移動範囲と射程が見える</small></div>
    <div class="chips">${mine.map(chipHTML).join('')}</div>`;
}
function viewUnitHTML(u) {
  const hint = u.moved
    ? '攻撃する相手（黄色の印）をタップ。攻撃しないなら「待機」'
    : '光っている範囲をタップして移動。その場から攻撃するなら相手（黄色の印）をタップ';
  return `<div class="hint">${hint}</div>
    <div class="row">
      <button class="btn" type="button" data-act="wait">待機（行動終了）</button>
      ${u.moved && u.canUndo ? '<button class="btn" type="button" data-act="undo">移動をやり直す</button>' : ''}
      <button class="btn" type="button" data-act="back">選択をやめる</button>
    </div>
    ${unitCardHTML(u, u.moved)}`;
}
function viewInspectHTML(st, t, note) {
  const foe = t.side !== viewSide();
  return `<div class="hint">${note || (t.isBase ? '' : foe ? '赤い面＝この敵が次に動ける範囲。リング＝今の位置からの射程' : 'この機体の移動範囲と射程')}</div>
    <div class="row"><button class="btn" type="button" data-act="back">とじる</button></div>
    ${unitCardHTML(t, false)}`;
}
// opts: [{w, i, ok, why, approach:{x,y}|null, fc}]
function viewTargetHTML(u, t, opts) {
  const btns = opts.map((o) => {
    const dot = `<i class="dot" style="background:${RING_COL[o.i]}"></i>`;
    if (!o.ok && !o.approach) return `<button class="wbtn" type="button" disabled><b>${dot}${o.w.name}</b><span></span><em>${o.why}</em></button>`;
    const f = o.fc;
    return `<button class="wbtn${o.approach ? '' : ' go'}" type="button" data-act="fire" data-w="${o.i}">
      <b>${dot}${o.w.name}${o.approach ? '<span class="tag">近づいて攻撃</span>' : ''}</b><span>EN ${f.enLo}〜${f.enHi}</span>
      <em>予想ダメージ ${f.lo}〜${f.hi}（クリティカル ${f.crit}）${o.w.blast ? '・爆風あり' : ''}</em></button>`;
  }).join('');
  return `<div class="msg">ねらう相手：${tagOf(t)}　HP ${t.hp}/${t.maxHp}<small>武器をえらぶと攻撃開始</small></div>
    <div class="wbtns">${btns}</div>
    <div class="row"><button class="btn" type="button" data-act="back">もどる</button></div>`;
}
function viewCpuHTML(st) {
  return `<div class="msg">${TEAM_NAME[st.side]}（CPU）が行動中…<small>攻撃されたら、反撃・防御・回避をえらべる</small></div>
    <div class="chips">${st.units.filter((u) => u.side !== st.side).map(chipHTML).join('')}</div>`;
}
function reactionLabel(r) {
  return r.type === 'counter' ? `反撃（${r.weapon.name}）` : r.type === 'guard' ? '防御' : r.type === 'evade' ? '回避' : 'そのまま受ける';
}

/* 攻撃されたときの対応をえらぶ。Promise<{type:'counter',weapon}|{type:'guard'}|{type:'evade'}> */
let pendingReact = null;
function askReaction(st, att, w, def) {
  return new Promise((resolve) => {
    const fc = forecast(st, att, w, def, null);
    const usable = [], unusable = [];
    def.def.weapons.forEach((cw, i) => {
      const why = whyNot(st, def, cw, att, false);
      if (why) { unusable.push(`${cw.name}（${why}）`); return; }
      const f = forecast(st, def, cw, att, null);
      usable.push(`<button class="wbtn go" type="button" data-act="react" data-r="counter" data-w="${i}"><b><i class="dot" style="background:${RING_COL[i]}"></i>反撃：${cw.name}</b><span>EN ${f.enLo}〜${f.enHi}</span><em>受けたあとでやり返す。予想 ${f.lo}〜${f.hi}</em></button>`);
    });
    const gm = def.def.guardMul || 0.5;
    const ev = meterSpec(st, att, w, def, { type: 'evade' });
    const canEv = def.en >= EVADE_EN;
    // 防御と回避はいつでも見える位置（上）に。反撃は使える武器だけボタンにする
    setView(`<div class="msg">${tagOf(att)}の「${w.name}」がくる！　${tagOf(def)}はどうする？
        <small>受けると 予想ダメージ ${fc.lo}〜${fc.hi}（クリティカル ${fc.crit}）・いまHP ${def.hp}</small></div>
      <div class="duo">
        <button class="wbtn" type="button" data-act="react" data-r="guard"><b>防御</b><span>EN 0</span><em>ダメージ ×${gm}（予想 ${Math.round(fc.lo * gm)}〜${Math.round(fc.hi * gm)}）</em></button>
        <button class="wbtn" type="button" data-act="react" data-r="evade"${canEv ? '' : ' disabled'}><b>回避</b><span>EN ${EVADE_EN}</span><em>${canEv ? `ミスゾーン ${Math.round(ev.missEnd)}%・メーター ${ev.speed.toFixed(1)}倍速` : 'EN不足'}</em></button>
      </div>
      <div class="wbtns">${usable.join('')}</div>
      ${unusable.length ? `<div class="hint">反撃に使えない：${unusable.join('、')}</div>` : ''}`, true);
    Snd.play('alert');
    pendingReact = (ds) => {
      pendingReact = null;
      if (ds.r === 'counter') resolve({ type: 'counter', weapon: def.def.weapons[+ds.w] });
      else resolve({ type: ds.r });
    };
  });
}

/* ---------- メーター ---------- */
function drawMeters(cv, m, spec, w) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, W, H);
  c.textBaseline = 'middle';
  const bh = 24, y1 = 18, y2 = 72;
  const label = (y, left, right, col) => {
    c.font = '700 12px ' + FONT_UI; c.textAlign = 'left'; c.fillStyle = '#a3adc9'; c.fillText(left, 0, y - 10);
    c.textAlign = 'right'; c.fillStyle = col || '#eef1f9'; c.fillText(right, W, y - 10);
  };
  // ① パワーゲージ
  const pOn = m.stage === 'power';
  label(y1, '① パワー（使うEN）', `EN ${enCost(w, m.p)}　威力 ×${powMult(w, m.p).toFixed(2)}`, pOn ? '#ffcf4a' : '#eef1f9');
  c.fillStyle = '#0c101d'; c.fillRect(0, y1, W, bh);
  const gr = c.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, '#3d8bff'); gr.addColorStop(0.55, '#ffcf4a'); gr.addColorStop(1, '#ff5a3c');
  c.fillStyle = gr; c.globalAlpha = pOn ? 1 : 0.75; c.fillRect(0, y1, W * m.p, bh); c.globalAlpha = 1;
  if (spec.cap < 0.985) {   // ENが足りなくて上げられない部分
    const x0 = W * spec.cap;
    c.fillStyle = '#283150'; c.fillRect(x0, y1, W - x0, bh);
    c.strokeStyle = '#3b4568'; c.lineWidth = 1;
    c.save(); c.beginPath(); c.rect(x0, y1, W - x0, bh); c.clip();
    for (let x = x0 - bh; x < W; x += 8) { c.beginPath(); c.moveTo(x, y1 + bh); c.lineTo(x + bh, y1); c.stroke(); }
    c.restore();
    if (W - x0 > 54) { c.font = '700 11px ' + FONT_UI; c.textAlign = 'center'; c.fillStyle = '#a3adc9'; c.fillText('EN不足', (x0 + W) / 2, y1 + bh / 2); }
  }
  c.fillStyle = 'rgba(255,255,255,0.25)';
  for (let k = 1; k < 4; k++) c.fillRect((W * k) / 4, y1, 1, bh);
  c.fillStyle = '#fff'; c.fillRect(clamp(W * m.p - 1.5, 0, W - 3), y1 - 3, 3, bh + 6);
  // ② クリティカルメーター
  const cOn = m.stage === 'crit';
  let right = '', rc = '#eef1f9';
  if (m.res) {
    if (m.res.miss) { right = 'ミス…'; rc = '#ff5d6c'; }
    else if (m.res.crit) { right = `クリティカル！ ×${CRIT_MULT}`; rc = '#ffcf4a'; }
    else right = `命中 ×${m.res.mult.toFixed(2)}`;
  } else if (cOn) { right = '100の手前で止めろ'; rc = '#ffcf4a'; }
  label(y2, '② クリティカル', right, rc);
  const xm = (W * spec.missEnd) / 100, xc = (W * spec.critStart) / 100;
  c.fillStyle = '#4a1a24'; c.fillRect(0, y2, xm, bh);
  c.fillStyle = '#0c101d'; c.fillRect(xm, y2, xc - xm, bh);
  c.fillStyle = '#5c470c'; c.fillRect(xc, y2, W - xc, bh);
  const cv2 = m.c;
  if (m.stage === 'crit' || m.stage === 'done') {
    c.fillStyle = cv2 < spec.missEnd ? '#ff5d6c' : cv2 >= spec.critStart ? '#ffcf4a' : '#5fd68b';
    c.fillRect(0, y2 + 3, (W * cv2) / 100, bh - 6);
  }
  c.font = '700 11px ' + FONT_UI; c.textAlign = 'center';
  if (xm > 30) { c.fillStyle = '#ffb3bb'; c.fillText('ミス', xm / 2, y2 + bh / 2); }
  c.fillStyle = '#ffe9a6'; c.fillText('★', (xc + W) / 2, y2 + bh / 2);
  c.strokeStyle = '#3b4568'; c.lineWidth = 1; c.strokeRect(0.5, y1 + 0.5, W - 1, bh - 1); c.strokeRect(0.5, y2 + 0.5, W - 1, bh - 1);
}

/* メーターを動かして、止めた位置を返す。auto={p,c} を渡すとCPUが止める（見せるだけ）。
   info: { att, w, tgt, reaction, spec, counter }　→ Promise<{p, c}> */
function runMeters(info, auto) {
  return new Promise((resolve) => {
    const spec = info.spec, w = info.w, att = info.att;
    const who = TEAM_NAME[att.side];
    say('');
    setView(`<div class="msg">${info.counter ? '反撃！　' : ''}${tagOf(att)}「${w.name}」→ ${tagOf(info.tgt)}
        <small>相手の対応：${reactionLabel(info.reaction)}</small></div>
      <canvas id="meter"></canvas>
      <button id="stopBtn" class="big" type="button"${auto ? ' disabled' : ''}>${auto ? who + '（CPU）が操作中' : 'ストップ！'}</button>
      <div class="hint">${auto ? '' : who + 'が止める。1回目でパワー、2回目でクリティカル（メーターをタップ／スペースキーでも止まる）'}</div>`, !auto);
    const cv = $('#meter'), btn = $('#stopBtn');
    const now0 = performance.now(), sp = G.speed;
    const m = { stage: 'power', t0: now0 + 380 / sp, t1: 0, p: 0, c: 0, res: null, end: 0 };
    if (spec.cap <= 0.001) { m.stage = 'gap'; m.t1 = now0 + 600 / sp; }
    const autoPT = auto && spec.cap > 0 ? ((auto.p / spec.cap) * (POWER_PERIOD / 2) * 1000) / sp : 0;
    const autoCT = auto ? ((1 + auto.c / 100) * spec.period * 1000) / sp : 0;
    const curP = (now) => {
      const ph = (Math.max(0, now - m.t0) / 1000 / POWER_PERIOD) % 1;
      return (ph < 0.5 ? ph * 2 : 2 - ph * 2) * spec.cap;
    };
    const curC = (now) => ((Math.max(0, now - m.t1) / 1000 / spec.period) % 1) * 100;
    const lockPower = (now, v) => { m.p = v === undefined ? curP(now) : v; m.stage = 'gap'; m.t1 = now + 450 / sp; Snd.play('lock'); };
    const lockCrit = (now, v) => { m.c = v === undefined ? curC(now) : v; m.res = hitResult(spec, m.c); m.stage = 'done'; m.end = now + 560 / sp; Snd.play('lock'); };
    function stop(e) {
      if (e && e.preventDefault) e.preventDefault();
      if (auto) return;
      const now = performance.now();
      if (m.stage === 'power' && now > m.t0 + 80) lockPower(now);
      else if (m.stage === 'crit' && now > m.t1 + 80) lockCrit(now);
    }
    function onKey(e) { if (e.code === 'Space' || e.code === 'Enter') { if (!e.repeat) stop(e); else e.preventDefault(); } }
    function cleanup() { window.removeEventListener('keydown', onKey, true); }
    btn.addEventListener('pointerdown', stop);
    cv.addEventListener('pointerdown', stop);
    window.addEventListener('keydown', onKey, true);
    function frame(now) {
      if (!cv.isConnected) { cleanup(); return; }      // 画面が切りかわった（タイトルにもどった等）
      if (m.stage === 'power') { m.p = curP(now); if (auto && now - m.t0 >= autoPT) lockPower(now, auto.p); }
      else if (m.stage === 'gap') { if (now >= m.t1) m.stage = 'crit'; }
      else if (m.stage === 'crit') { m.c = curC(now); if (auto && now - m.t1 >= autoCT) lockCrit(now, auto.c); }
      else if (now >= m.end) { drawMeters(cv, m, spec, w); cleanup(); resolve({ p: m.p, c: m.c }); return; }
      drawMeters(cv, m, spec, w);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}

/* ---------- 全画面の表示（タイトル・機体えらび・マップえらび・あそびかた・結果） ---------- */
function showScreen(html, dim) {
  const s = $('#screen');
  s.hidden = false; s.className = dim ? 'dim' : ''; s.innerHTML = html; s.scrollTop = 0;
}
function hideScreen() { const s = $('#screen'); s.hidden = true; s.innerHTML = ''; }

function segHTML(act, items, cur) {
  return `<span class="seg">${items.map((t, i) => `<button type="button" data-act="${act}" data-v="${i}" aria-pressed="${i === cur}">${t}</button>`).join('')}</span>`;
}
function showTitle() {
  showScreen(`<div class="scr">
    <p class="eyebrow">マス目のない ロボット戦術ゲーム</p>
    <h1>鋼の間合い</h1>
    <canvas id="heroArt" aria-hidden="true"></canvas>
    <p class="lead">コスト合計 ${TEAM_BUDGET} で機体を編成。敵を全滅させるか、敵の基地をこわせば勝ち。どこにでも動ける戦場で、相手の射程の外から、自分の射程に入れよう。</p>
    <div class="menu">
      <button class="btn primary" type="button" data-act="start" data-mode="cpu">ひとりで（CPUと対戦）</button>
      <button class="btn" type="button" data-act="start" data-mode="pvp">ふたりで（1台を交代で使う）</button>
      <button class="btn" type="button" data-act="help">あそびかた</button>
    </div>
    <div class="opts">
      <span>CPUの強さ ${segHTML('level', AI_LEVELS.map((l) => l.name), G.setup.level)}</span>
      <span>音 ${segHTML('sound', ['OFF', 'ON'], Snd.on ? 1 : 0)}</span>
    </div>
  </div>`);
  drawHero();
}
// タイトルの絵：2機のリングが重なる「間合い」の図
function drawHero() {
  const cv = $('#heroArt');
  if (!cv) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const ax = W * 0.3, bx = W * 0.72, y = H * 0.52, r = Math.min(H * 0.13, 22);
  const ring = (x, rad, col, dash) => { c.strokeStyle = col; c.lineWidth = 2; c.setLineDash(dash || []); c.beginPath(); c.arc(x, y, rad, 0, TAU); c.stroke(); c.fillStyle = col; c.globalAlpha = 0.07; c.fill(); c.globalAlpha = 1; };
  ring(ax, W * 0.4, '#3fe3ff'); ring(ax, r * 3, '#ff9a3c');
  ring(bx, W * 0.3, '#ffbbad', [5, 6]); ring(bx, r * 3, '#ffbbad', [5, 6]);
  c.setLineDash([]);
  drawToken(c, ax, y, r, UNIT_BY_ID.blazer, 0);
  drawToken(c, bx, y, r, UNIT_BY_ID.gunrock, 1);
  c.font = '700 12px ' + FONT_UI; c.textBaseline = 'middle';
  c.textAlign = 'left'; c.fillStyle = '#3fe3ff'; c.fillText('自分の射程（相手に届く）', 12, 16);
  c.textAlign = 'right'; c.fillStyle = '#ffbbad'; c.fillText('相手の射程（こちらに届かない）', W - 12, H - 14);
}

// block: えらべない理由（'' ならえらべる）
function defCardHTML(d, side, order, block) {
  const ws = d.weapons.map((w) => `${w.name} 射程${w.min}–${w.max}／威力${w.pow}`).join('<br>');
  return `<button class="ucard" type="button" data-act="toggleUnit" data-id="${d.id}" aria-pressed="${order > 0}"${block ? ' disabled' : ''}>
    <canvas data-token="${d.id}" data-side="${side}" width="112" height="112"></canvas>
    <b>${d.name}</b><span class="role"><span class="cost">コスト ${d.cost}</span>・${d.role}${block ? `<span class="tag">${block}</span>` : ''}</span>
    <span class="blurb">${d.blurb}</span>
    <span class="nums"><span>HP<b>${d.hp}</b></span><span>EN<b>${d.en}</b></span><span>移動<b>${d.move}</b></span><span>装甲<b>${Math.round(d.armor * 100)}%</b></span><span>回避<b>${d.mob}</b></span></span>
    <span class="wl">${ws}</span>
    ${order > 0 ? `<span class="order">${order}</span>` : ''}
  </button>`;
}
function paintTokens(root) {
  for (const cv of root.querySelectorAll('canvas[data-token]')) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    drawToken(c, cv.width / 2, cv.height / 2 + 4, cv.width * 0.36, UNIT_BY_ID[cv.dataset.token], +cv.dataset.side);
  }
}
function showTeamSelect(side) {
  const picks = G.setup.teams[side], cost = teamCost(picks), left = TEAM_BUDGET - cost;
  const who = G.setup.mode === 'pvp' ? `${TEAM_NAME[side]}（${side + 1}P）` : TEAM_NAME[side];
  const block = (d) => (picks.includes(d.id) ? '' : picks.length >= TEAM_MAX ? TEAM_MAX + '機まで' : d.cost > left ? 'コスト不足' : '');
  showScreen(`<div class="scr">
    <div class="head pin">
      <h2><span class="side${side}">${who}</span>の編成</h2>
      <button class="btn" type="button" data-act="teamBack">もどる</button>
      <button class="btn primary" type="button" data-act="teamOk"${picks.length ? '' : ' disabled'}>決定（${picks.length}機）</button>
      <div class="budget">
        <span>コスト <b>${cost}</b> / ${TEAM_BUDGET}</span>
        <span class="budget-bar"><i style="width:${pct(cost, TEAM_BUDGET)}%"></i></span>
        <span>残り <b>${left}</b></span>
      </div>
    </div>
    <p class="lead">コストの合計が ${TEAM_BUDGET} 以内になるように、1〜${TEAM_MAX}機をえらぶ。高い機体ほど強いが、連れて行ける数が減る。えらんだ順に ①前（中央）②上 ③下 に並ぶ。</p>
    <div class="cards">${UNIT_DEFS.map((d) => defCardHTML(d, side, picks.indexOf(d.id) + 1, block(d))).join('')}</div>
  </div>`);
  paintTokens($('#screen'));
}
function showMapSelect() {
  const s = G.setup;
  const names = (ids) => ids.map((id) => `${UNIT_BY_ID[id].name}（${UNIT_BY_ID[id].cost}）`).join('・');
  const foe = s.mode === 'cpu' ? `<p class="lead">相手（CPU・${AI_LEVELS[s.level].name}）：${names(s.teams[1])}<br>自分：${names(s.teams[0])}</p>` : '';
  showScreen(`<div class="scr">
    <div class="head"><h2>戦場をえらぶ</h2><button class="btn" type="button" data-act="mapBack">もどる</button></div>
    ${foe}
    <div class="cards maps">${MAPS.map((m) => `<button class="mcard" type="button" data-act="map" data-id="${m.id}">
      <canvas data-map="${m.id}" width="480" height="320"></canvas><b>${m.name}</b><span>${m.desc}</span><small>${m.tip}</small></button>`).join('')}</div>
  </div>`);
  for (const cv of $('#screen').querySelectorAll('canvas[data-map]')) {
    const map = MAPS.find((m) => m.id === cv.dataset.map), c = cv.getContext('2d');
    const v = { s: cv.width / WORLD_W, dpr: 1, portrait: false };
    drawTerrain(c, map, v);
    for (let side = 0; side < 2; side++) {
      const b = map.bases[side];
      c.fillStyle = TEAM_COL[side].main; c.strokeStyle = '#0a0e1c'; c.lineWidth = 2;
      c.beginPath(); c.arc(b.x * v.s, b.y * v.s, BASE_R * v.s, 0, TAU); c.fill(); c.stroke();
    }
  }
}
function showHelp() {
  showScreen(`<div class="scr help">
    <div class="head"><h2>あそびかた</h2><button class="btn primary" type="button" data-act="closeHelp">とじる</button></div>
    <h3>勝ち方</h3>
    <ul><li>敵の機体を全滅させる。または、敵の基地をこわす。どちらかで勝ち。</li></ul>
    <h3>編成（コスト制）</h3>
    <ul>
      <li>機体にはコスト（${UNIT_DEFS[0].cost}〜${UNIT_DEFS[UNIT_DEFS.length - 1].cost}）がある。合計 ${TEAM_BUDGET} 以内で、1〜${TEAM_MAX}機をえらぶ。同じ機体は1機だけ。</li>
      <li>高い機体ほど強いが、連れて行ける数が減る。たとえば 7000＋3000 の2機、5000＋3000＋2000 の3機。</li>
    </ul>
    <h3>自分の番</h3>
    <ul>
      <li>自分の機体それぞれ「移動 → 攻撃（または待機）」ができる。順番は自由。</li>
      <li>マス目はない。光っている範囲なら、どこにでも止まれる。敵機と岩は通りぬけられない。</li>
      <li>機体のまわりのリングが武器の射程。<b>リングに相手の体がかかれば攻撃できる。</b>点線の内がわは近すぎて撃てない。</li>
      <li>「移動後×」の武器は、その番に動いていないときだけ使える。</li>
      <li>「敵の間合い」を押すと、次の番に敵の攻撃が届く場所が赤く見える。</li>
    </ul>
    <h3>攻撃はメーターを2回止める</h3>
    <ul>
      <li><b>① パワーゲージ</b>：止めた位置までENを使う。高いほど強いが、ENが減る。</li>
      <li><b>② クリティカルメーター</b>：0→100を速くくり返す。100の手前（★）で止めれば大ダメージ。行きすぎると0にもどり、空っぽで止めるとミス。</li>
    </ul>
    <h3>攻撃されたら</h3>
    <ul>
      <li><b>反撃</b>：攻撃を受けたあと、届く武器でやり返す。</li>
      <li><b>防御</b>：ダメージを半分にする。</li>
      <li><b>回避</b>：EN ${EVADE_EN} を使い、相手のミスゾーンを広げてメーターを速くする。身軽な機体ほど効く。</li>
    </ul>
    <h3>地形</h3>
    <ul>
      <li>岩・建物：通れない。弾も通らない（「壁ごしOK」の武器だけ届く）。</li>
      <li>森：移動が重くなる。中にいると、射撃のダメージが減り、相手はミスしやすい。</li>
      <li>水：歩く機体は入れない。弾は通る。飛行機体はこえられる。</li>
      <li>補給ポイント（EN）：その上で自分の番をむかえると、ENが +${SUPPLY_EN}。</li>
      <li>自軍基地のそば（点線の円）：自分の番のはじめに HP +${BASE_HEAL_HP}・EN +${BASE_HEAL_EN}。</li>
    </ul>
  </div>`);
}
function showMenu() {
  showScreen(`<div class="scr result">
    <h2>メニュー</h2>
    <div class="menu">
      <button class="btn primary" type="button" data-act="closeMenu">ゲームにもどる</button>
      <button class="btn" type="button" data-act="help">あそびかた</button>
      <button class="btn" type="button" data-act="quit">タイトルにもどる（この対戦をやめる）</button>
    </div>
    <div class="opts"><span>音 ${segHTML('sound', ['OFF', 'ON'], Snd.on ? 1 : 0)}</span></div>
  </div>`, true);
}
function showResult(st) {
  const w = st.winner, vsCpu = st.controls[1] === 'cpu';
  const head = vsCpu ? (w === 0 ? '勝利！' : '敗北…') : `${TEAM_NAME[w]}の勝ち！`;
  const why = st.winReason === 'base' ? `${TEAM_NAME[1 - w]}の基地を破壊` : `${TEAM_NAME[1 - w]}を全滅`;
  const left = st.units.filter((u) => u.alive && u.side === w).map((u) => `${u.name}（HP ${u.hp}）`).join('・');
  showScreen(`<div class="scr result">
    <p class="eyebrow">${st.map.name}・${st.turn}ターン</p>
    <h1 class="side${w}">${head}</h1>
    <p class="lead">${TEAM_NAME[w]}が${why}。生きのこり：${left || 'なし'}／基地HP ${st.bases[w].hp}</p>
    <div class="menu">
      <button class="btn primary" type="button" data-act="again">同じ組み合わせでもう一度</button>
      <button class="btn" type="button" data-act="quit">タイトルにもどる</button>
    </div>
  </div>`, true);
}

function showBanner(html) {
  const b = $('#banner');
  b.hidden = true; b.innerHTML = html;
  void b.offsetWidth;          // アニメーションを最初からやり直す
  b.hidden = false;
  return new Promise((r) => setTimeout(() => { b.hidden = true; r(); }, 1150 / G.speed));
}
