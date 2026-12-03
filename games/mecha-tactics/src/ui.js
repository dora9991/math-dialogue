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

function weaponNotes(w) { return weaponTags(w).map((t) => `<span class="tag">${t}</span>`).join(''); }
// 機体にかかっている状態異常の札
function statusTagsHTML(u) {
  if (!u.status) return '';
  return STATUS_ORDER.filter((k) => u.status[k]).map((k) => `<span class="tag st" style="color:${STATUS_COLOR[k]};border-color:${STATUS_COLOR[k]}">${STATUS_NAME[k]}</span>`).join('');
}
// 攻撃の武器についている「とくべつな効果」を、ひとことで（攻撃前の見こみ・対応えらびに出す）
function weaponFxText(st, u, w) {
  const n = [];
  if (w.status) n.push(STATUS_NAME[w.status] + '（' + STATUS_DESC[w.status] + '）');
  if (w.drain) n.push('ENを ' + w.drain + ' 吸う');
  if (w.push) n.push('ふっとばす');
  if (w.pierce) n.push('うしろまで貫通');
  if (w.charge && u && chargeMult(st, u, w) > 1.005) n.push('突進 ×' + chargeMult(st, u, w).toFixed(2));
  return n.join('・');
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
    return `<tr class="${s === 'ok' ? '' : 'off'}"><td><i class="dot" style="background:${RING_COL[i]}"></i>${w.name}${weaponNotes(w)}${why}</td><td>${w.min}–${w.max}</td><td>${isSupport(w) ? (w.effect === 'supply' ? '補給' : '修理') + w.pow : w.pow}</td><td>${w.en[0]}–${w.en[1]}</td></tr>`;
  }).join('');
  return `<table class="wtable"><tr><th>武器（●はリングの色）</th><th>射程</th><th>威力</th><th>EN</th></tr>${rows}</table>`;
}
function unitCardHTML(u, moved) {
  if (u.isBase) {
    return `<div class="card-h">${tagOf(u)}</div>${barsHTML(u)}
      <div class="stats">こわされたら負け。近くの敵には迎撃砲（射程 ${BASE_GUN.max}・威力 ${BASE_GUN.pow}）で撃ち返す。そばにいる味方はフェイズ開始時に回復。</div>`;
  }
  const d = u.def;
  const stt = statusTagsHTML(u);
  return `<div class="card-h">${tagOf(u)}<small><span class="rar rar-${d.rarity}">${d.rarity}</span> ${TYPE_NAME[d.type]}・コスト ${d.cost}</small></div>${barsHTML(u)}
    ${stt ? `<div class="stats">状態：${stt}<small>（この機体の次のフェイズが終わるまで。味方の修理で消える）</small></div>` : ''}
    <div class="stats">移動 ${u.move}${u.fly ? '（飛行）' : ''}・装甲 ${Math.round(u.armor * 100)}%・回避 ${u.mob}・EN回復 +${d.regen}</div>
    ${weaponTableHTML(u, moved)}`;
}
function chipHTML(u) {
  const state = !u.alive ? '撃破された' : u.done ? '行動済み' : u.moved ? '移動済み' : '行動できる';
  return `<button class="chip${u.done ? ' done' : ''}" type="button" data-act="pick" data-uid="${u.uid}"${u.alive ? '' : ' disabled'}>
    <b class="side${u.side}">${u.name}</b>
    <span class="mini hp"><i style="width:${pct(u.hp, u.maxHp)}%"></i></span>
    <span class="mini en"><i style="width:${pct(u.en, u.maxEn)}%"></i></span>
    <small>${state}${u.alive && u.status ? STATUS_ORDER.filter((k) => u.status[k]).map((k) => `<i class="stm" style="background:${STATUS_COLOR[k]}">${STATUS_MARK[k]}</i>`).join('') : ''}</small></button>`;
}
// 届かない・使えない理由（届くなら ''）
function whyNot(st, u, w, t, moved) {
  const s = weaponState(u, w, moved);
  if (s === 'en') return 'EN不足';
  if (s === 'move') return '移動後は使えない';
  const h = hitCheck(st, u, w, t, u.x, u.y);
  if (h !== 'ok') return h === 'far' ? '届かない（遠い）' : h === 'near' ? '近すぎる' : '壁で射線が通らない';
  if (isSupport(w) && supportNeed(w, t) <= 0) return w.effect === 'supply' ? 'ENは満タン' : 'HPは満タン';
  return '';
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
// opts: [{w, i, ok, why, approach:{x,y}|null, fc, fx}]　t が味方なら、修理・補給（fc = {lo, hi, enLo, enHi}）
function viewTargetHTML(u, t, opts) {
  const ally = t.side === u.side;
  const btns = opts.map((o) => {
    const dot = `<i class="dot" style="background:${RING_COL[o.i]}"></i>`;
    if (!o.ok && !o.approach) return `<button class="wbtn" type="button" disabled><b>${dot}${o.w.name}</b><span></span><em>${o.why}</em></button>`;
    const f = o.fc, near = o.approach ? `<span class="tag">近づいて${ally ? '使う' : '攻撃'}</span>` : '';
    if (ally) {
      const what = o.w.effect === 'supply' ? 'EN' : 'HP';
      return `<button class="wbtn${o.approach ? '' : ' go'}" type="button" data-act="fire" data-w="${o.i}">
        <b>${dot}${o.w.name}${near}</b><span>EN ${f.enLo}〜${f.enHi}</span>
        <em>${what} +${f.lo}〜+${f.hi}${o.w.effect === 'repair' ? '・状態異常も消す' : ''}${o.w.blast ? '・まわりの味方にも' : ''}</em></button>`;
    }
    return `<button class="wbtn${o.approach ? '' : ' go'}" type="button" data-act="fire" data-w="${o.i}">
      <b>${dot}${o.w.name}${near}</b><span>EN ${f.enLo}〜${f.enHi}</span>
      <em>予想ダメージ ${f.lo}〜${f.hi}（クリティカル ${f.crit}）${o.w.blast ? '・爆風あり' : ''}${o.fx ? '<br>' + o.fx : ''}</em></button>`;
  }).join('');
  const stt = statusTagsHTML(t);
  return `<div class="msg">${ally ? '助ける味方' : 'ねらう相手'}：${tagOf(t)}　HP ${t.hp}/${t.maxHp}${ally ? '　EN ' + t.en + '/' + t.maxEn : ''}${stt ? '　' + stt : ''}<small>${ally ? 'えらぶと、パワーゲージを止めて量を決める' : '武器をえらぶと攻撃開始'}</small></div>
    <div class="wbtns">${btns}</div>
    <div class="row">${ally && !t.done ? `<button class="btn" type="button" data-act="pick" data-uid="${t.uid}">この機体に切りかえる</button>` : ''}<button class="btn" type="button" data-act="back">もどる</button></div>`;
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
// limit（秒）を渡すと、その時間でえらばなければ「防御」になる（ふたり対戦の時間制限）
function askReaction(st, att, w, def, limit) {
  return new Promise((resolve) => {
    const fc = forecast(st, att, w, def, null);
    const usable = [], unusable = [];
    const pd = w.push ? pushDest(st, att, def, w.push) : null;   // ふっとばされたら、下がった先から届く武器でしか反撃できない
    def.def.weapons.forEach((cw, i) => {
      if (isSupport(cw)) return;
      let why = whyNot(st, def, cw, att, false);
      if (!why && pd && hitCheck(st, def, cw, att, pd.x, pd.y) !== 'ok') why = 'ふっとばされると届かない';
      if (why) { unusable.push(`${cw.name}（${why}）`); return; }
      const f = forecast(st, def, cw, att, null);
      usable.push(`<button class="wbtn go" type="button" data-act="react" data-r="counter" data-w="${i}"><b><i class="dot" style="background:${RING_COL[i]}"></i>反撃：${cw.name}</b><span>EN ${f.enLo}〜${f.enHi}</span><em>受けたあとでやり返す。予想 ${f.lo}〜${f.hi}</em></button>`);
    });
    const gm = def.def.guardMul || 0.5;
    const fxNote = [w.status ? STATUS_NAME[w.status] + '（' + STATUS_DESC[w.status] + '）' : '', w.drain ? 'ENを ' + w.drain + ' 吸われる' : '', w.push ? 'ふっとばされる' : ''].filter(Boolean).join('・');
    // ふっとばしは防御でふんばれる。状態異常・EN吸収は、当たれば防御していてもかかる（ミスさせれば受けない）
    const fxTip = !w.push ? '防御してもかかる。回避でかわせば受けない' : (w.status || w.drain) ? 'ふっとばしだけは防御でふせげる' : '防御すればふっとばされない';
    const ev = meterSpec(st, att, w, def, { type: 'evade' });
    const canEv = def.en >= EVADE_EN;
    // 防御と回避はいつでも見える位置（上）に。反撃は使える武器だけボタンにする
    setView(`<div class="msg">${tagOf(att)}の「${w.name}」がくる！　${tagOf(def)}はどうする？
        <small>受けると 予想ダメージ ${fc.lo}〜${fc.hi}（クリティカル ${fc.crit}）・いまHP ${def.hp}</small>
        ${fxNote ? `<small class="warn">当たると：${fxNote}　→ <b>${fxTip}</b></small>` : ''}</div>
      <div class="duo">
        <button class="wbtn" type="button" data-act="react" data-r="guard"><b>防御</b><span>EN 0</span><em>ダメージ ×${gm}（予想 ${Math.round(fc.lo * gm)}〜${Math.round(fc.hi * gm)}）${w.push ? '・ふっとばされない' : ''}</em></button>
        <button class="wbtn" type="button" data-act="react" data-r="evade"${canEv ? '' : ' disabled'}><b>回避</b><span>EN ${EVADE_EN}</span><em>${canEv ? `ミスゾーン ${Math.round(ev.missEnd)}%・メーター ${ev.speed.toFixed(1)}倍速` : 'EN不足'}</em></button>
      </div>
      <div class="wbtns">${usable.join('')}</div>
      ${unusable.length ? `<div class="hint">反撃に使えない：${unusable.join('、')}</div>` : ''}
      ${limit ? `<div class="hint">えらぶ時間：あと <b id="reactClock">${limit}</b> 秒（切れると「防御」）</div>` : ''}`, true);
    Snd.play('alert');
    let timer = 0;
    if (limit) {
      const t0 = performance.now();
      timer = setInterval(() => {
        const left = Math.ceil(limit - (performance.now() - t0) / 1000), el = document.getElementById('reactClock');
        if (!el) { clearInterval(timer); return; }               // 画面が切りかわった
        el.textContent = Math.max(0, left);
        if (left <= 0 && pendingReact) pendingReact({ r: 'guard' });
      }, 200);
    }
    pendingReact = (ds) => {
      pendingReact = null;
      clearInterval(timer);
      if (ds.r === 'counter') resolve({ type: 'counter', weapon: def.def.weapons[+ds.w] });
      else resolve({ type: ds.r });
    };
  });
}

/* ---------- メーター ---------- */
// sup=true（修理・補給）のときは、パワーゲージだけ
function drawMeters(cv, m, spec, w, sup) {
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
  if (sup) label(y1, 'パワー（使うEN）', `EN ${enCost(w, m.p)}　${w.effect === 'supply' ? 'EN' : 'HP'} +${supportAmount(w, m.p)}`, pOn ? '#ffcf4a' : '#8dffb5');
  else label(y1, '① パワー（使うEN）', `EN ${enCost(w, m.p)}　威力 ×${powMult(w, m.p).toFixed(2)}`, pOn ? '#ffcf4a' : '#eef1f9');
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
  if (sup) {
    c.strokeStyle = '#3b4568'; c.lineWidth = 1; c.strokeRect(0.5, y1 + 0.5, W - 1, bh - 1);
    c.font = '700 12px ' + FONT_UI; c.textAlign = 'center'; c.fillStyle = '#a3adc9';
    c.fillText(m.stage === 'done' ? (w.effect === 'supply' ? 'ENをわたす！' : '修理する！') : '味方への支援は、はずれない（クリティカルメーターなし）', W / 2, y2 + bh / 2);
    return;
  }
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
    const sup = !!info.support;
    setView(`<div class="msg">${info.counter ? '反撃！　' : ''}${tagOf(att)}「${w.name}」→ ${tagOf(info.tgt)}
        <small>${sup ? (w.effect === 'supply' ? '味方にENをわたす' : '味方を修理する') : '相手の対応：' + reactionLabel(info.reaction)}</small></div>
      <canvas id="meter"></canvas>
      <button id="stopBtn" class="big" type="button"${auto ? ' disabled' : ''}>${auto ? who + '（CPU）が操作中' : 'ストップ！'}</button>
      <div class="hint">${auto ? '' : who + (sup ? 'が止める。止めた位置で量が決まる（メーターをタップ／スペースキーでも止まる）' : 'が止める。1回目でパワー、2回目でクリティカル（メーターをタップ／スペースキーでも止まる）') + (info.limit ? `。${info.limit}秒たつと自動で止まる` : '')}</div>`, !auto);
    const cv = $('#meter'), btn = $('#stopBtn');
    const now0 = performance.now(), sp = G.speed;
    const m = { stage: 'power', t0: now0 + 380 / sp, t1: 0, p: 0, c: 0, res: null, end: 0 };
    if (spec.cap <= 0.001) { if (sup) { m.stage = 'done'; m.end = now0 + 600 / sp; } else { m.stage = 'gap'; m.t1 = now0 + 600 / sp; } }
    const autoPT = auto && spec.cap > 0 ? ((auto.p / spec.cap) * (POWER_PERIOD / 2) * 1000) / sp : 0;
    const autoCT = auto ? ((1 + auto.c / 100) * spec.period * 1000) / sp : 0;
    const curP = (now) => {
      const ph = (Math.max(0, now - m.t0) / 1000 / POWER_PERIOD) % 1;
      return (ph < 0.5 ? ph * 2 : 2 - ph * 2) * spec.cap;
    };
    const curC = (now) => ((Math.max(0, now - m.t1) / 1000 / spec.period) % 1) * 100;
    const lockPower = (now, v) => {
      m.p = v === undefined ? curP(now) : v; Snd.play('lock');
      if (sup) { m.stage = 'done'; m.end = now + 420 / sp; } else { m.stage = 'gap'; m.t1 = now + 450 / sp; }
    };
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
      const over = !auto && info.limit ? info.limit * 1000 : Infinity;     // 時間制限：止めないまま時間がたったら、その時の位置で止まる
      if (m.stage === 'power') { m.p = curP(now); if (auto && now - m.t0 >= autoPT) lockPower(now, auto.p); else if (now - m.t0 >= over) lockPower(now); }
      else if (m.stage === 'gap') { if (now >= m.t1) m.stage = 'crit'; }
      else if (m.stage === 'crit') { m.c = curC(now); if (auto && now - m.t1 >= autoCT) lockCrit(now, auto.c); else if (now - m.t1 >= over) lockCrit(now); }
      else if (now >= m.end) { drawMeters(cv, m, spec, w, sup); cleanup(); resolve({ p: m.p, c: m.c }); return; }
      drawMeters(cv, m, spec, w, sup);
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
const rarTag = (d) => `<span class="rar rar-${d.rarity}">${d.rarity}</span>`;
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// コインと手持ちの数（タイトル・ガチャ・格納庫の上に出す）
function walletHTML() {
  const s = G.save;
  return `<div class="budget"><span>コイン <b>${fmt(s.coins)}</b></span><span>機体 <b>${ownedCount(s)}</b> / ${UNIT_DEFS.length}</span></div>`;
}
function saveNoteText() {
  return G.saveCloud ? 'セーブ：この端末と、Claudeのアカウント' : G.saveLocal ? 'セーブ：この端末（このブラウザ）' : 'セーブできない設定のようです。画面を閉じると、機体とコインは消えます';
}
function showTitle() {
  showScreen(`<div class="scr">
    <p class="eyebrow">マス目のない ロボット戦術ゲーム</p>
    <h1>鋼の間合い</h1>
    <canvas id="heroArt" aria-hidden="true"></canvas>
    <p class="lead">ガチャで機体を集め、コスト合計 ${TEAM_BUDGET} で編成。敵を全滅させるか、敵の基地をこわせば勝ち。どこにでも動ける戦場で、相手の射程の外から、自分の射程に入れよう。</p>
    ${walletHTML()}
    <div class="menu">
      <button class="btn primary" type="button" data-act="start" data-mode="cpu">ひとりで（CPUと対戦）</button>
      <button class="btn" type="button" data-act="start" data-mode="pvp">ふたりで（1台を交代で使う）</button>
      <button class="btn" type="button" data-act="gacha">ガチャ（機体を手に入れる）${G.save.coins >= GACHA.price10 ? '<span class="tag">10連が引ける</span>' : ''}</button>
      <button class="btn" type="button" data-act="hangar">格納庫（機体の一覧）</button>
      <button class="btn" type="button" data-act="help">あそびかた</button>
    </div>
    <div class="opts">
      <span>CPUの強さ ${segHTML('level', AI_LEVELS.map((l) => l.name), G.setup.level)}</span>
      <span>ふたり対戦の持ち時間 ${segHTML('clock', CLOCK_CHOICES.map((c) => (c ? c + '秒' : 'なし')), CLOCK_CHOICES.indexOf(G.setup.clock))}</span>
      <span>戦闘シーン ${segHTML('scene', ['OFF', 'ON'], G.setup.scene ? 1 : 0)}</span>
      <span>音 ${segHTML('sound', ['OFF', 'ON'], Snd.on ? 1 : 0)}</span>
    </div>
    <p class="hint">${saveNoteText()}</p>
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

/* 機体カード。act を渡すと押せるカード（編成えらび）、なければ見るだけ（格納庫）。
   o: { side, order（えらんだ順。0=まだ）, block（えらべない理由）, act, count（持っている数） } */
function defCardHTML(d, o) {
  o = o || {};
  const ws = d.weapons.map((w) => `${w.name} 射程${w.min}–${w.max}／${weaponPowLabel(w).replace(' ', '')}${weaponTags(w).map((t) => '（' + t + '）').join('')}`).join('<br>');
  const inner = `<span class="tcard">${cardHTML(d, { mini: true })}</span>
    <b>${d.name}</b><span class="role">${rarTag(d)} ${TYPE_NAME[d.type]}・<span class="cost">コスト ${d.cost}</span>${o.count > 1 ? `<span class="tag">×${o.count}</span>` : ''}${o.block ? `<span class="tag">${o.block}</span>` : ''}</span>
    <span class="blurb">${d.blurb}</span>
    <span class="nums"><span>HP<b>${d.hp}</b></span><span>EN<b>${d.en}</b></span><span>移動<b>${d.move}</b></span><span>装甲<b>${Math.round(d.armor * 100)}%</b></span><span>回避<b>${d.mob}</b></span></span>
    <span class="wl">${ws}</span>
    ${o.order > 0 ? `<span class="order">${o.order}</span>` : ''}`;
  if (!o.act) return `<div class="ucard rarb-${d.rarity}">${inner}</div>`;
  return `<button class="ucard rarb-${d.rarity}" type="button" data-act="${o.act}" data-id="${d.id}" aria-pressed="${o.order > 0}"${o.block ? ' disabled' : ''}>${inner}</button>`;
}
function showTeamSelect(side) {
  const picks = G.setup.teams[side], cost = teamCost(picks), left = TEAM_BUDGET - cost;
  const who = G.setup.mode === 'pvp' ? `${TEAM_NAME[side]}（${side + 1}P）` : TEAM_NAME[side];
  const mine = UNIT_DEFS.filter((d) => G.save.owned[d.id] > 0).sort((a, b) => a.cost - b.cost);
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
    <p class="lead">持っている機体から、コストの合計が ${TEAM_BUDGET} 以内になるように 1〜${TEAM_MAX}機をえらぶ。えらんだ順に ①前 ②上 ③下 ④後ろ に並ぶ。${G.setup.mode === 'cpu' ? 'CPUは、こちらの合計コストに合わせた編成で来る。' : ''}</p>
    <div class="cards">${mine.map((d) => defCardHTML(d, { side, order: picks.indexOf(d.id) + 1, block: block(d), act: 'toggleUnit' })).join('')}</div>
    <p class="hint">持っている機体 ${mine.length} / ${UNIT_DEFS.length}。ほかの機体はガチャで手に入る。</p>
  </div>`);
  paintCards($('#screen'));
}
function showMapSelect() {
  const s = G.setup;
  const names = (ids) => ids.map((id) => `${UNIT_BY_ID[id].name}（${UNIT_BY_ID[id].cost}）`).join('・') + ` ＝ ${teamCost(ids)}`;
  const foe = s.mode === 'cpu' ? `<p class="lead">自分：${names(s.teams[0])}<br>相手（CPU・${AI_LEVELS[s.level].name}）：${names(s.teams[1])}</p>` : '';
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

/* ---------- ガチャ ---------- */
// results: いま引いた結果（なければ null）。replay=true は、カードを見てもどってきたとき（めくる演出なし）
function showGacha(results, replay) {
  const s = G.save, g = GACHA;
  const left = g.pity - s.sinceUR;
  const cards = results ? results.map((r, i) => {
    const d = UNIT_BY_ID[r.id], hi = d.rarity === 'SR' || d.rarity === 'UR';
    return `<button class="pcard rar-${d.rarity}${hi ? ' hi' : ''}" type="button" data-act="unitInfo" data-id="${d.id}" data-from="gacha" style="--i:${i}">
      <span class="flip"><span class="face front">${cardHTML(d, { mini: true })}</span><span class="face back">${cardBackHTML()}</span></span>
      <span class="cap"><b>${d.name}</b>${r.isNew ? '<em class="new">NEW</em>' : `<em>コイン +${r.refund}</em>`}</span>
    </button>`;
  }).join('') : '';
  const got = results ? results.filter((r) => r.isNew).length : 0;
  showScreen(`<div class="scr">
    <div class="head pin">
      <h2>ガチャ</h2>
      <button class="btn" type="button" data-act="toTitle">もどる</button>
      ${walletHTML()}
    </div>
    <div class="gacha-btns">
      <button class="btn primary" type="button" data-act="pull" data-n="10"${s.coins >= g.price10 ? '' : ' disabled'}>10連を引く<small>${fmt(g.price10)} コイン・SR以上が1体確定</small></button>
      <button class="btn" type="button" data-act="pull" data-n="1"${s.coins >= g.price ? '' : ' disabled'}>1回引く<small>${g.price} コイン</small></button>
    </div>
    ${results ? `<p class="msg">${results.length}体 出た。${got ? `新しい機体が ${got}体！` : '今回は、ぜんぶ持っている機体だった。'}<small>カードをタップすると、大きく見られる</small></p>
      <div class="pulls${results.length === 1 ? ' one' : ''}${replay ? ' still' : ''}">${cards}</div>`
      : `<p class="lead">${s.coins >= g.price ? 'コインを使って、新しい機体を手に入れよう。' : 'コインが足りない。対戦すると、勝っても負けてもコインがもらえる。'}</p>`}
    <div class="help">
      <h3>出る割合</h3>
      <ul>
        <li>${RARITY_ORDER.map((r) => `<span class="rar rar-${r}">${r}</span> ${RARITY_NAME[r]} ${g.rates[r]}%`).join('　')}</li>
        <li>あと <b>${left}</b> 回引くまでに、UR が1体は必ず出る。</li>
        <li>同じレアリティの中では、まだ持っていない機体のほうが ${g.newWeight}倍 出やすい。</li>
        <li>もう持っている機体が出たら、コインにかわる（${RARITY_ORDER.map((r) => `${r} ${g.refund[r]}`).join('／')}）。</li>
        <li>コインは対戦でもらえる。CPUに勝つと ${REWARD.win.join('／')}（やさしい／ふつう／つよい）、負けても ${REWARD.lose}、ふたり対戦は ${REWARD.pvp}。</li>
      </ul>
    </div>
  </div>`);
  paintCards($('#screen'));
}

/* ---------- 格納庫（機体カードの一覧。タイプ × レアリティ の表） ---------- */
function showHangar() {
  const s = G.save;
  const cell = (t, r) => {
    const d = UNIT_DEFS.find((x) => x.type === t && x.rarity === r), has = s.owned[d.id] > 0;
    return `<button class="dcell${has ? '' : ' none'}" type="button" data-act="unitInfo" data-id="${d.id}" data-from="hangar">
      ${cardHTML(d, { mini: true, locked: !has })}
      <b>${d.name}</b></button>`;
  };
  showScreen(`<div class="scr">
    <div class="head pin">
      <h2>格納庫</h2>
      <button class="btn" type="button" data-act="toTitle">もどる</button>
      ${walletHTML()}
    </div>
    <p class="hint">カードをタップすると、大きく見られる。暗いカードは、まだ持っていない機体。</p>
    <div class="dex">
      <span></span>${RARITY_ORDER.map((r) => `<span class="dhead"><span class="rar rar-${r}">${r}</span></span>`).join('')}
      ${TYPE_ORDER.map((t) => `<span class="dtype" style="color:${TYPE_COLOR[t]}">${TYPE_NAME[t]}</span>${RARITY_ORDER.map((r) => cell(t, r)).join('')}`).join('')}
    </div>
    <div class="help">
      <h3>タイプ</h3>
      <ul>${TYPE_ORDER.map((t) => `<li><b style="color:${TYPE_COLOR[t]}">${TYPE_NAME[t]}</b>：${TYPE_BLURB[t]}。</li>`).join('')}</ul>
      <h3>レアリティとコスト</h3>
      <ul><li>N＝2000／2500、R＝3000／3500、SR＝4000／5000、UR＝6000／7000。レアなほど強いが、コストが高く、連れて行ける数が減る。</li></ul>
    </div>
    <div class="row">${G.resetArmed
      ? '<button class="btn armed" type="button" data-act="resetDo">本当に消す（機体とコインが最初にもどる）</button><button class="btn" type="button" data-act="resetNo">やめる</button>'
      : '<button class="btn" type="button" data-act="resetAsk">セーブデータを消して、最初からやり直す</button>'}</div>
  </div>`);
  paintCards($('#screen'));
}

/* ---------- 機体カード（1枚を大きく見る） ---------- */
// dir: 前後に送ったときの向き（-1 / 1）。0 は一覧から開いたとき
function showCard(id, dir) {
  const d = UNIT_BY_ID[id], n = G.save.owned[id] || 0, has = n > 0;
  const rows = d.weapons.map((w, i) => `<tr><td><i class="dot" style="background:${RING_COL[i]}"></i>${w.name}${weaponNotes(w)}</td><td>${w.kind === 'melee' ? '格闘' : w.kind === 'support' ? '支援' : '射撃'}</td><td>${w.min}–${w.max}</td><td>${w.pow}</td><td>${w.en[0]}–${w.en[1]}</td></tr>`).join('');
  showScreen(`<div class="scr cardscr">
    <div class="head pin">
      <h2>機体カード</h2>
      <button class="btn" type="button" data-act="cardBack">もどる</button>
    </div>
    <div class="cardstage rar-${d.rarity}${has ? '' : ' locked'}${dir ? (dir > 0 ? ' from-r' : ' from-l') : ' from-0'}">
      <div class="card-pop"><i class="aura"></i><div class="card-tilt" id="bigCard">${cardHTML(d, { locked: !has })}</div></div>
      <div class="cardnav">
        <button class="cnav" type="button" data-act="cardNav" data-dir="-1">‹ 前の機体</button>
        <span>${unitNo(d)} / ${UNIT_DEFS.length}</span>
        <button class="cnav" type="button" data-act="cardNav" data-dir="1">次の機体 ›</button>
      </div>
    </div>
    <p class="hint cardnote" id="unitInfo">${has ? `<b>${d.name}</b>　${RARITY_NAME[d.rarity]}・${TYPE_NAME[d.type]}　持っている数 ×${n}` : `<b>${d.name}</b>　まだ持っていない（ガチャで手に入る）`}<br>カードをなぞると、かたむいて光り方が変わる。</p>
    <div class="spec">
      <table class="wtable"><tr><th>武器（●は戦場のリングの色）</th><th>種類</th><th>射程</th><th>威力</th><th>EN</th></tr>${rows}</table>
      <p class="hint"><b style="color:${TYPE_COLOR[d.type]}">${TYPE_NAME[d.type]}</b>：${TYPE_BLURB[d.type]}。　EN回復 毎ターン +${d.regen}${d.guardMul ? `・防御したときのダメージ ×${d.guardMul}` : ''}</p>
    </div>
  </div>`);
  paintCards($('#screen'));
  bindBigCard();
}

function showHelp() {
  showScreen(`<div class="scr help">
    <div class="head"><h2>あそびかた</h2><button class="btn primary" type="button" data-act="closeHelp">とじる</button></div>
    <h3>勝ち方</h3>
    <ul><li>敵の機体を全滅させる。または、敵の基地をこわす。どちらかで勝ち。</li></ul>
    <h3>機体を集める（ガチャ）</h3>
    <ul>
      <li>最初は3機だけ。対戦でもらえるコインでガチャを引いて、機体をふやす。</li>
      <li>機体は ${TYPE_ORDER.length}タイプ（${TYPE_ORDER.map((t) => TYPE_NAME[t]).join('・')}）× 4レアリティ（N・R・SR・UR）の全${UNIT_DEFS.length}体。</li>
    </ul>
    <h3>編成（コスト制）</h3>
    <ul>
      <li>機体にはコスト（${UNIT_DEFS[0].cost}〜7000）がある。持っている機体から、合計 ${TEAM_BUDGET} 以内で 1〜${TEAM_MAX}機をえらぶ。同じ機体は1機だけ。</li>
      <li>レアな機体ほど強いが、コストが高い。7000＋3000 の2機でも、2500×4 の4機でも戦える。</li>
      <li>CPUは、こちらの合計コストに合わせた編成で来る。機体が少ないうちも、同じくらいの強さの相手になる。</li>
    </ul>
    <h3>自分の番</h3>
    <ul>
      <li>自分の機体それぞれ「移動 → 攻撃（または待機）」ができる。順番は自由。</li>
      <li>ふたり対戦には時間制限がある（タイトルで変えられる）。1フェイズの持ち時間が切れると、そこで交代。対応えらびは ${REACT_LIMIT}秒で「防御」に、メーターは ${METER_LIMIT}秒で自動で止まる。ひとりプレイに時間制限はない。</li>
      <li>マス目はない。光っている範囲なら、どこにでも止まれる。敵機と岩は通りぬけられない。</li>
      <li>指でなぞる（ドラッグする）と、移動先の下見が指についてくる。範囲の外まで行っても、その方向のいちばん外側で止まる。</li>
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
      <li><b>防御</b>：ダメージを半分にする（防御型はもっと減らす）。</li>
      <li><b>回避</b>：EN ${EVADE_EN} を使い、相手のミスゾーンを広げてメーターを速くする。身軽な機体ほど効く。</li>
    </ul>
    <h3>とくべつな武器</h3>
    <ul>
      <li><b>状態異常</b>（妨害型）：当てた相手を <b>足止め</b>（移動半分）・<b>照準妨害</b>（ミスしやすい）・<b>装甲破り</b>（受けるダメージ +${Math.round((EXPOSE_DMG - 1) * 100)}%）にする。相手の次のフェイズが終わるまで続く。先に当てておくと、あとに続く味方が有利。</li>
      <li><b>ふっとばし</b>（突撃型）：当てた相手を向こうへ押しのける。格闘の反撃は届かなくなり、道をふさぐ敵もどかせる。壁・ほかの機体・水ぎわにぶつけると追加ダメージ。</li>
      <li><b>突進</b>（突撃型）：その番に動いた距離が長いほど、威力が上がる（最大 +${Math.round(CHARGE_MAX * 100)}%）。</li>
      <li><b>貫通</b>：射線の上にいる機体を、まとめてつらぬく（2機目からは${Math.round(PIERCE_DMG * 10)}割。味方にも当たる）。</li>
      <li><b>EN吸収</b>：当てた相手のENをへらす。大技や回避を使えなくする。</li>
      <li><b>ふっとばしは、相手が「防御」するとふんばられる。</b>状態異常とEN吸収は、防御されても当たればかかる。どれも、ミスしたときは効かない（受ける側は「回避」が効く）。</li>
      <li><b>修理・補給</b>（支援型）：味方（緑の印）をタップして使う。パワーゲージで量が決まり、はずれない。修理は状態異常も消す。</li>
    </ul>
    <h3>地形</h3>
    <ul>
      <li>岩・建物：通れない。弾も通らない（「壁ごしOK」の武器だけ届く）。</li>
      <li>森：移動が重くなる。中にいると、射撃のダメージが減り、相手はミスしやすい。</li>
      <li>水：歩く機体は入れない。弾は通る。機動型（飛行）はこえられる。</li>
      <li>補給ポイント（EN）：その上で自分の番をむかえると、ENが +${SUPPLY_EN}。</li>
      <li>自軍基地のそば（点線の円）：自分の番のはじめに EN +${BASE_HEAL_EN}。<b>前の自分の番からダメージを受けていなければ</b>、HP +${BASE_HEAL_HP} も回復する（撃たれている間は修理できない）。</li>
    </ul>
  </div>`);
}
function showMenu() {
  showScreen(`<div class="scr result">
    <h2>メニュー</h2>
    <div class="menu">
      <button class="btn primary" type="button" data-act="closeMenu">ゲームにもどる</button>
      <button class="btn" type="button" data-act="help">あそびかた</button>
      <button class="btn" type="button" data-act="quit">タイトルにもどる（この対戦をやめる・コインはもらえない）</button>
    </div>
    <div class="opts">
      <span>戦闘シーン ${segHTML('scene', ['OFF', 'ON'], G.setup.scene ? 1 : 0)}</span>
      <span>音 ${segHTML('sound', ['OFF', 'ON'], Snd.on ? 1 : 0)}</span>
    </div>
  </div>`, true);
}
// reward: { coins, win }（この対戦でもらったコイン）
function showResult(st, reward) {
  const w = st.winner, vsCpu = st.controls[1] === 'cpu';
  const head = vsCpu ? (w === 0 ? '勝利！' : '敗北…') : `${TEAM_NAME[w]}の勝ち！`;
  const why = st.winReason === 'base' ? `${TEAM_NAME[1 - w]}の基地を破壊` : `${TEAM_NAME[1 - w]}を全滅`;
  const left = st.units.filter((u) => u.alive && u.side === w).map((u) => `${u.name}（HP ${u.hp}）`).join('・');
  const can10 = G.save.coins >= GACHA.price10, can1 = G.save.coins >= GACHA.price;
  showScreen(`<div class="scr result">
    <p class="eyebrow">${st.map.name}・${st.turn}ターン</p>
    <h1 class="side${w}">${head}</h1>
    <p class="lead">${TEAM_NAME[w]}が${why}。生きのこり：${left || 'なし'}／基地HP ${st.bases[w].hp}</p>
    ${reward ? `<p class="msg reward">コイン +${reward.coins}　<small>いま ${fmt(G.save.coins)} コイン${can10 ? '（10連が引ける）' : can1 ? '（ガチャが引ける）' : ''}</small></p>` : ''}
    <div class="menu">
      <button class="btn primary" type="button" data-act="again">同じ組み合わせでもう一度</button>
      <button class="btn" type="button" data-act="gacha">ガチャへ</button>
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
