'use strict';
/* ============================================================
   rules.js — 戦いのルール（画面なしで動く。テストはここを直接たたく）
   ============================================================ */

// 編成のコスト合計
function teamCost(ids) { let c = 0; for (const id of ids) c += UNIT_BY_ID[id] ? UNIT_BY_ID[id].cost : 0; return c; }
// 編成が決まりを守っているか： '' ならOK。だめなら理由。
// owned（手持ち。{機体id: 数}）を渡すと、持っていない機体が入っていないかも見る
function teamProblem(ids, owned) {
  if (!ids.length) return '1機はえらぶ';
  if (ids.length > TEAM_MAX) return TEAM_MAX + '機まで';
  if (ids.some((id) => !UNIT_BY_ID[id])) return '知らない機体';
  if (new Set(ids).size !== ids.length) return '同じ機体は1機だけ';
  if (owned && ids.some((id) => !owned[id])) return '持っていない機体';
  if (teamCost(ids) > TEAM_BUDGET) return 'コストの合計が ' + TEAM_BUDGET + ' をこえている';
  return '';
}
// 組める編成をすべて並べる（合計コストが minCost 以上 maxCost 以下のもの）。CPUの編成えらびと、バランス確認に使う
function listTeams(minCost, maxCost) {
  const lo = minCost || 0, hi = Math.min(maxCost === undefined ? TEAM_BUDGET : maxCost, TEAM_BUDGET);
  const out = [], ids = UNIT_DEFS.map((d) => d.id);
  const rec = (start, cur, cost) => {
    if (cur.length && cost >= lo) out.push(cur.slice());
    if (cur.length >= TEAM_MAX) return;
    for (let i = start; i < ids.length; i++) {
      const c = UNIT_BY_ID[ids[i]].cost;
      if (cost + c > hi) continue;
      cur.push(ids[i]); rec(i + 1, cur, cost + c); cur.pop();
    }
  };
  rec(0, [], 0);
  return out;
}
// 編成の一覧から1つえらぶ。まず機体数（1〜4機）を同じ確率でえらび、その中から1つ。
// （ただ1つえらぶと、組み合わせの多い4機編成ばかりになってしまうため）
function pickTeam(pool, rng) {
  const bySize = {};
  for (const t of pool) (bySize[t.length] = bySize[t.length] || []).push(t);
  const sizes = Object.keys(bySize);
  const list = bySize[sizes[rng.int(sizes.length)]];
  return list[rng.int(list.length)].slice();
}

// teams: [[機体id…],[機体id…]]（1〜4機。コストの決まりは teamProblem が見る。ここでは調べない）  controls: ['human'|'cpu', 'human'|'cpu']  level: CPUの強さ 0〜2
function createBattle(o) {
  const map = MAPS.find((m) => m.id === o.mapId) || MAPS[0];
  const st = {
    map, units: [], bases: [], turn: 1, side: 0, winner: -1, winReason: '',
    controls: o.controls || ['human', 'cpu'], level: o.level === undefined ? 1 : o.level,
  };
  for (let s = 0; s < 2; s++) {
    const b = map.bases[s];
    st.bases.push({
      isBase: true, side: s, name: TEAM_NAME[s] + '基地', x: b.x, y: b.y, r: BASE_R,
      hp: BASE_HP, maxHp: BASE_HP, en: 9999, maxEn: 9999, armor: BASE_ARMOR, mob: 0, fly: false, alive: true,
      def: { weapons: [BASE_GUN] },
    });
    o.teams[s].forEach((id, i) => {
      const d = UNIT_BY_ID[id], p = map.spawns[s][i];
      st.units.push({
        uid: s * 10 + i, isBase: false, side: s, def: d, name: d.name, x: p.x, y: p.y, r: d.r,
        hp: d.hp, maxHp: d.hp, en: d.en, maxEn: d.en, move: d.move, armor: d.armor, mob: d.mob, fly: !!d.fly,
        alive: true, done: false, moved: false, ox: p.x, oy: p.y,
      });
    });
  }
  return st;
}

// フェイズの始まり：行動フラグを戻して、ENを回復（補給ポイント・基地のそばはボーナス）
function beginPhase(st) {
  const ev = [];
  const base = st.bases[st.side];
  for (const u of st.units) {
    if (!u.alive || u.side !== st.side) continue;
    u.done = false; u.moved = false; u.ox = u.x; u.oy = u.y;
    let en = u.def.regen, hp = 0;
    const why = [];
    if (supplyAt(st.map, u.x, u.y)) { en += SUPPLY_EN; why.push('補給'); }
    if (dist(u.x, u.y, base.x, base.y) <= BASE_HEAL_R) { hp += BASE_HEAL_HP; en += BASE_HEAL_EN; why.push('基地'); }
    const en0 = u.en, hp0 = u.hp;
    u.en = Math.min(u.maxEn, u.en + en);
    u.hp = Math.min(u.maxHp, u.hp + hp);
    if (u.en > en0 || u.hp > hp0) ev.push({ unit: u, en: u.en - en0, hp: u.hp - hp0, why });
  }
  return ev;
}
function endPhase(st) {
  st.side = 1 - st.side;
  if (st.side === 0) st.turn++;
}

// (x,y) に u が立てるか（地形・ほかの機体・基地と重ならない）
function canStand(st, u, x, y) {
  if (!maskAt(staticMask(st.map, u.r, u.fly), x, y)) return false;
  for (const o of st.units) {
    if (o === u || !o.alive) continue;
    if (dist(x, y, o.x, o.y) < u.r + o.r + STAND_GAP) return false;
  }
  for (const b of st.bases) if (dist(x, y, b.x, b.y) < u.r + b.r + STAND_GAP) return false;
  return true;
}

// 武器が使える状態か： 'ok' | 'en'（EN不足） | 'move'（移動後は使えない）
function weaponState(u, w, moved) {
  if (u.isBase) return 'ok';
  if (u.en < w.en[0]) return 'en';
  if (moved && !w.afterMove) return 'move';
  return 'ok';
}
// (fx,fy) から tgt に届くか： 'ok' | 'near'（近すぎ） | 'far'（遠い） | 'wall'（射線が通らない）
function hitCheck(st, att, w, tgt, fx, fy) {
  const d = dist(fx, fy, tgt.x, tgt.y) - tgt.r;
  if (d > w.max) return 'far';
  if (d < w.min) return 'near';
  if (!w.indirect && !losClear(st.map, fx, fy, tgt.x, tgt.y)) return 'wall';
  return 'ok';
}
function canHit(st, att, w, tgt, fx, fy) {
  return tgt.alive && hitCheck(st, att, w, tgt, fx === undefined ? att.x : fx, fy === undefined ? att.y : fy) === 'ok';
}
function enemiesOf(st, side) {
  const out = st.units.filter((o) => o.alive && o.side !== side);
  out.push(st.bases[1 - side]);
  return out;
}
// 反撃に使える武器（届いて、ENが足りるもの）。反撃は「移動後×」の武器も使える
function counterChoices(st, def, att) {
  return def.def.weapons.filter((w) => weaponState(def, w, false) === 'ok' && canHit(st, def, w, att));
}

function hasCover(st, t) { return !t.isBase && !t.fly && inForest(st.map, t.x, t.y); }
function powMult(w, p) { return POW_LO + ((w.powHi || POW_HI) - POW_LO) * p; }
function enCost(w, p) { return Math.round(w.en[0] + (w.en[1] - w.en[0]) * p); }

/* メーターの形を決める。
   cap      … パワーゲージの上限（ENが足りない分は上げられない）0〜1
   missEnd  … クリティカルメーターがこの値より下ならミス（回避・森でひろがる）
   critStart… この値以上ならクリティカル
   period   … メーターが 0→100 になる秒数（回避されると速くなる） */
function meterSpec(st, att, w, tgt, reaction) {
  const ev = !!reaction && reaction.type === 'evade';
  const cover = w.kind === 'ranged' && hasCover(st, tgt);
  const critStart = 100 - (w.critW || 10);
  let miss = MISS_BASE;
  if (ev) miss += 2 + tgt.mob * 1.5;
  if (cover) miss += COVER_MISS;
  miss = Math.min(miss, critStart - MISS_CAP_GAP);
  const speed = (w.spd || 1) * (ev ? 1 + tgt.mob / 60 : 1);
  let cap = 1;
  if (att.isBase) cap = 0.5;
  else if (att.en < w.en[1]) cap = clamp((att.en - w.en[0]) / Math.max(1, w.en[1] - w.en[0]), 0, 1);
  return { missEnd: miss, critStart, period: CRIT_PERIOD / speed, speed, cap, evade: ev, cover };
}
// クリティカルメーターを c（0〜100）で止めた結果
function hitResult(spec, c) {
  if (c < spec.missEnd) return { miss: true, crit: false, mult: 0 };
  if (c >= spec.critStart) return { miss: false, crit: true, mult: CRIT_MULT };
  return { miss: false, crit: false, mult: HIT_LO + (HIT_HI - HIT_LO) * (c - spec.missEnd) / (spec.critStart - spec.missEnd) };
}
function damageOf(st, att, w, tgt, p, hitMult, reaction) {
  let d = w.pow * powMult(w, p) * hitMult * (1 - tgt.armor);
  if (reaction && reaction.type === 'guard') d *= (tgt.def.guardMul || 0.5);
  if (w.kind === 'ranged' && hasCover(st, tgt)) d *= COVER_DMG;
  return Math.max(1, Math.round(d));
}
// 攻撃する前の見こみ（最小〜最大、クリティカル時）
function forecast(st, att, w, tgt, reaction) {
  const spec = meterSpec(st, att, w, tgt, reaction);
  return {
    lo: damageOf(st, att, w, tgt, 0, HIT_LO, reaction),
    hi: damageOf(st, att, w, tgt, spec.cap, HIT_HI, reaction),
    crit: damageOf(st, att, w, tgt, spec.cap, CRIT_MULT, reaction),
    enLo: w.en[0], enHi: enCost(w, spec.cap), spec,
  };
}

function checkWinner(st, lastSide) {
  if (st.winner >= 0) return;
  const lost = [0, 1].map((s) => {
    if (st.bases[s].hp <= 0) return 'base';
    if (!st.units.some((u) => u.alive && u.side === s)) return 'wipe';
    return '';
  });
  if (!lost[0] && !lost[1]) return;
  let loser;
  if (lost[0] && lost[1]) loser = 1 - lastSide; else loser = lost[0] ? 0 : 1;
  st.winner = 1 - loser;
  st.winReason = lost[loser];
}
function applyDamage(st, t, dmg, out) {
  t.hp = Math.max(0, t.hp - dmg);
  if (t.hp <= 0 && t.alive) {
    if (!t.isBase) t.alive = false;
    out.killed.push(t);
  }
}
// 回避を選んだら、その場でENを払う
function payReaction(def, reaction) {
  if (reaction && reaction.type === 'evade' && !def.isBase) def.en = Math.max(0, def.en - EVADE_EN);
}
/* 攻撃を1回ぶん決着させる。p=パワーゲージ(0〜1) c=クリティカルメーター(0〜100)
   返り値 { miss, crit, dmg, enCost, splash:[{unit,dmg}], killed:[…] } */
function resolveAttack(st, att, w, tgt, p, c, reaction) {
  const spec = meterSpec(st, att, w, tgt, reaction);
  p = clamp(p, 0, spec.cap);
  const cost = att.isBase ? 0 : enCost(w, p);
  if (!att.isBase) att.en = Math.max(0, att.en - cost);
  const h = hitResult(spec, c);
  const out = { miss: h.miss, crit: h.crit, dmg: 0, enCost: cost, splash: [], killed: [] };
  if (!h.miss) {
    out.dmg = damageOf(st, att, w, tgt, p, h.mult, reaction);
    applyDamage(st, tgt, out.dmg, out);
    if (w.blast) {   // 爆風：まわりの機体にも半分のダメージ（味方も巻きこむ）
      for (const o of st.units) {
        if (!o.alive || o === tgt || o === att) continue;
        if (dist(o.x, o.y, tgt.x, tgt.y) > w.blast + o.r) continue;
        const d = Math.max(1, Math.round(w.pow * powMult(w, p) * h.mult * 0.5 * (1 - o.armor)));
        applyDamage(st, o, d, out);
        out.splash.push({ unit: o, dmg: d });
      }
    }
  }
  checkWinner(st, att.side);
  return out;
}
// 基地は自動で反撃する（届くなら）
function baseReaction(st, base, att) {
  return canHit(st, base, BASE_GUN, att) ? { type: 'counter', weapon: BASE_GUN } : { type: 'none' };
}
