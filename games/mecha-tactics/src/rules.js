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
    score: [0, 0],                              // 制圧ポイントでかせいだ点
    controls: o.controls || ['human', 'cpu'], level: o.level === undefined ? 1 : o.level,
  };
  for (let s = 0; s < 2; s++) {
    const b = map.bases[s];
    st.bases.push({
      isBase: true, side: s, name: TEAM_NAME[s] + '基地', x: b.x, y: b.y, r: BASE_R,
      hp: BASE_HP, maxHp: BASE_HP, en: 9999, maxEn: 9999, armor: BASE_ARMOR, mob: 0, fly: false, alive: true, status: {},
      def: { weapons: [BASE_GUN] },
    });
    o.teams[s].forEach((id, i) => {
      const d = UNIT_BY_ID[id], p = map.spawns[s][i];
      st.units.push({
        uid: s * 10 + i, isBase: false, side: s, def: d, name: d.name, x: p.x, y: p.y, r: d.r,
        hp: d.hp, maxHp: d.hp, en: d.en, maxEn: d.en, move: d.move, armor: d.armor, mob: d.mob, fly: !!d.fly,
        alive: true, done: false, moved: false, ox: p.x, oy: p.y, status: {},
        fixWait: 0,                             // 基地で修理してもらえるまで、あと何回自分の番を待つか
      });
    });
  }
  return st;
}

// 補給ポッドで回復するEN
function supplyGain(u) { return Math.round(u.maxEn * SUPPLY_FRAC); }
/* フェイズの始まり：
   ・制圧ポイント … 自軍だけが中にいれば 1点（相手の番のあいだ、守りきったということ）
   ・行動フラグを戻して、ENを回復。自軍の補給ポッドの上ならボーナス
   ・自軍基地のそばで、HPが BASE_HEAL_NEED 以下なら修理（最大HPの BASE_HEAL_FRAC）。一度修理すると BASE_HEAL_WAIT 回は修理なし
   返り値 [{unit,en,hp,why}]。点が入った制圧ポイントは .points に入る */
function beginPhase(st) {
  const ev = [];
  ev.points = scorePoints(st, st.side);
  const base = st.bases[st.side];
  for (const u of st.units) {
    if (!u.alive || u.side !== st.side) continue;
    u.done = false; u.moved = false; u.ox = u.x; u.oy = u.y;
    let en = u.def.regen, hp = 0;
    const why = [];
    if (supplyAt(st.map, u.x, u.y, u.side)) { en += supplyGain(u); why.push('補給'); }
    if (u.fixWait > 0) u.fixWait--;
    else if (canRepair(st, u)) { hp = Math.round(u.maxHp * BASE_HEAL_FRAC); u.fixWait = BASE_HEAL_WAIT; why.push('修理'); }
    u.hurt = false;
    const en0 = u.en, hp0 = u.hp;
    u.en = Math.min(u.maxEn, u.en + en);
    u.hp = Math.min(u.maxHp, u.hp + hp);
    if (u.en > en0 || u.hp > hp0) ev.push({ unit: u, en: u.en - en0, hp: u.hp - hp0, why });
  }
  return ev;
}
// いまの場所で次の自分の番をむかえたら、基地で修理してもらえるか（待ち回数は別に見る）
function canRepair(st, u, x, y) {
  const b = st.bases[u.side];
  if (u.hp > u.maxHp * BASE_HEAL_NEED) return false;
  if (BASE_HEAL_HURT && u.hurt) return false;
  return dist(x === undefined ? u.x : x, y === undefined ? u.y : y, b.x, b.y) <= BASE_HEAL_R;
}
// 制圧ポイントを、どちらが押さえているか： 0｜1｜-1（だれもいない・両軍がいる）
function pointHolder(st, p) {
  let a = false, b = false;
  for (const u of st.units) {
    if (!u.alive || dist(u.x, u.y, p.x, p.y) > POINT_R) continue;
    if (u.side === 0) a = true; else b = true;
  }
  return a === b ? -1 : a ? 0 : 1;
}
function scorePoints(st, side) {
  const got = [];
  for (const p of st.map.points) if (pointHolder(st, p) === side) { st.score[side]++; got.push(p); }
  return got;
}
function endPhase(st) {
  for (const u of st.units) {                 // 状態異常は「かけられた側のフェイズが終わるたびに」1つ減る
    if (!u.alive || u.side !== st.side) continue;
    let changed = false;
    for (const k of STATUS_ORDER) if (u.status[k] && --u.status[k] <= 0) { delete u.status[k]; changed = true; }
    if (changed) refreshStatus(u);
  }
  st.side = 1 - st.side;
  if (st.side === 0) {
    if (st.turn >= TURN_LIMIT) { judge(st); return; }   // 最後のターンが終わった → 判定
    st.turn++;
  }
}
/* 判定：ターン上限まで決着がつかなかったとき。
   1) 制圧ポイントの点が多いほう  2) 同じなら「のこり戦力」（機体のHPの割合＋基地のHPの割合）が多いほう  3) それも同じなら先攻（青軍） */
function strengthOf(st, side) {
  let hp = 0, max = 0;
  for (const u of st.units) if (u.side === side) { max += u.maxHp; if (u.alive) hp += u.hp; }
  return hp / Math.max(1, max) + st.bases[side].hp / st.bases[side].maxHp;
}
function judge(st) {
  if (st.winner >= 0) return;
  scorePoints(st, 0);                          // 後攻（赤）は最後の番のはじめにも数えている。先攻にも同じ回数だけ機会を
  const a = st.score[0], b = st.score[1], sa = strengthOf(st, 0), sb = strengthOf(st, 1);
  st.winner = a !== b ? (a > b ? 0 : 1) : sa >= sb ? 0 : 1;
  st.winReason = a !== b ? 'points' : 'strength';
  st.judge = { score: [a, b], strength: [sa, sb] };
}

/* ---------- 状態異常 ----------
   u.status = { slow|jam|expose: のこり回数 }。「かけられた側の次のフェイズが終わるまで」続く。
   （自分のフェイズ中に反撃でかけられたら、そのフェイズと、もう1回ぶん） */
function hasStatus(u, k) { return !!(u.status && u.status[k]); }
function refreshStatus(u) { if (!u.isBase) u.move = Math.round(u.def.move * (hasStatus(u, 'slow') ? SLOW_MOVE : 1)); }
function addStatus(st, u, k) {
  if (u.isBase || !u.alive) return false;
  u.status[k] = st.side === u.side ? 2 : 1;
  refreshStatus(u);
  return true;
}
function clearStatus(u) {
  const had = STATUS_ORDER.filter((k) => hasStatus(u, k));
  u.status = {};
  refreshStatus(u);
  return had;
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
  if (w.kind === 'support' && (tgt.isBase || tgt === att || tgt.side !== att.side)) return false;   // 支援は味方の機体にだけ
  return tgt.alive && hitCheck(st, att, w, tgt, fx === undefined ? att.x : fx, fy === undefined ? att.y : fy) === 'ok';
}
function isSupport(w) { return w.kind === 'support'; }
// 支援の武器が届く味方（なおす所・わたす所がある相手だけ）
function supportTargets(st, u, w, fx, fy) {
  return st.units.filter((o) => o.alive && o.side === u.side && o !== u && canHit(st, u, w, o, fx, fy) && supportNeed(w, o) > 0);
}
// その味方に、どれだけ効くか（HPの減り・ENの減り）
function supportNeed(w, o) {
  if (w.effect === 'supply') return o.maxEn - o.en;
  return (o.maxHp - o.hp) + (STATUS_ORDER.some((k) => hasStatus(o, k)) ? 1 : 0);
}
function enemiesOf(st, side) {
  const out = st.units.filter((o) => o.alive && o.side !== side);
  out.push(st.bases[1 - side]);
  return out;
}
// 反撃に使える武器（届いて、ENが足りるもの）。反撃は「移動後×」の武器も使える
function counterChoices(st, def, att) {
  return def.def.weapons.filter((w) => !isSupport(w) && weaponState(def, w, false) === 'ok' && canHit(st, def, w, att));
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
  const jam = hasStatus(att, 'jam');
  if (jam) miss += JAM_MISS;
  miss = Math.min(miss, critStart - MISS_CAP_GAP);
  const speed = (w.spd || 1) * (ev ? 1 + tgt.mob / 60 : 1);
  let cap = 1;
  if (att.isBase) cap = 0.5;
  else if (att.en < w.en[1]) cap = clamp((att.en - w.en[0]) / Math.max(1, w.en[1] - w.en[0]), 0, 1);
  return { missEnd: miss, critStart, period: CRIT_PERIOD / speed, speed, cap, evade: ev, cover, jam };
}
// パワーを上げるほど、クリティカルメーターは速くなる（p: 0〜1。最大で 1+POWER_SPEED 倍）
function meterSpeedAt(p) { return 1 + POWER_SPEED * clamp(p, 0, 1); }
function critPeriod(spec, p) { return spec.period / meterSpeedAt(p); }
// クリティカルメーターを c（0〜100）で止めた結果
function hitResult(spec, c) {
  if (c < spec.missEnd) return { miss: true, crit: false, mult: 0 };
  if (c >= spec.critStart) return { miss: false, crit: true, mult: CRIT_MULT };
  return { miss: false, crit: false, mult: HIT_LO + (HIT_HI - HIT_LO) * (c - spec.missEnd) / (spec.critStart - spec.missEnd) };
}
// 突進：このフェイズに動いた距離（まっすぐ測る）ぶんの威力アップ。自分のフェイズの攻撃だけ（反撃にはつかない）
function chargeMult(st, att, w) {
  if (!w.charge || att.isBase || att.side !== st.side) return 1;
  return 1 + Math.min(CHARGE_MAX, w.charge * dist(att.ox, att.oy, att.x, att.y) / 100);
}
/* 挟み撃ち：相手（tgt）をはさんで、攻める機体（att）の反対がわに、近くの味方がいるか。いれば、その味方を返す。
   「反対がわ」＝相手から見て、att と味方のなす角が120度以上。味方は相手の体から PINCER_R 以内。
   自分の番の攻撃だけ（反撃・基地の迎撃にはつかない）。基地をねらうときもつかない */
function pincerAlly(st, att, tgt) {
  if (att.isBase || tgt.isBase || att.side !== st.side || att.side === tgt.side) return null;
  const ax = att.x - tgt.x, ay = att.y - tgt.y, al = Math.hypot(ax, ay);
  if (al < 1e-6) return null;
  for (const o of st.units) {
    if (!o.alive || o === att || o.side !== att.side) continue;
    const bx = o.x - tgt.x, by = o.y - tgt.y, bl = Math.hypot(bx, by);
    if (bl < 1e-6 || bl - tgt.r > PINCER_R) continue;
    if ((ax * bx + ay * by) / (al * bl) <= PINCER_COS) return o;
  }
  return null;
}
// 装甲などを引くまえの威力に、相手ごとの事情（装甲・防御・森・装甲破り）をかける。frac は爆風・貫通の割合
function damageTo(st, att, w, tgt, p, hitMult, reaction, frac) {
  let d = w.pow * powMult(w, p) * hitMult * chargeMult(st, att, w) * (frac === undefined ? 1 : frac) * (1 - tgt.armor);
  if (reaction && reaction.type === 'guard') d *= (tgt.def.guardMul || GUARD_DMG);
  if (w.kind === 'ranged' && hasCover(st, tgt)) d *= COVER_DMG;
  if (hasStatus(tgt, 'expose')) d *= EXPOSE_DMG;
  if ((frac === undefined || frac === 1) && pincerAlly(st, att, tgt)) d *= PINCER_DMG;   // ねらった相手だけ（爆風・貫通のまきぞえにはつかない）
  if (att.side !== st.side) d *= COUNTER_MULT;   // 相手のフェイズに撃つ＝反撃（基地の迎撃もふくむ）
  return Math.max(1, Math.round(d));
}
function damageOf(st, att, w, tgt, p, hitMult, reaction) { return damageTo(st, att, w, tgt, p, hitMult, reaction, 1); }
// 攻撃する前の見こみ（最小〜最大、クリティカル時）
function forecast(st, att, w, tgt, reaction) {
  const spec = meterSpec(st, att, w, tgt, reaction);
  return {
    lo: damageOf(st, att, w, tgt, 0, HIT_LO, reaction),
    hi: damageOf(st, att, w, tgt, spec.cap, HIT_HI, reaction),
    crit: damageOf(st, att, w, tgt, spec.cap, CRIT_MULT, reaction),
    enLo: w.en[0], enHi: enCost(w, spec.cap), spec, pincer: !!pincerAlly(st, att, tgt),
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
  if (!t.isBase && dmg > 0) t.hurt = true;        // 撃たれた機体は、次の自分の番に基地で修理できない
  if (t.hp <= 0 && t.alive) {
    if (!t.isBase) t.alive = false;
    out.killed.push(t);
  }
}
/* 回避ステップ：回避に成功した（＝回避をえらんで、相手がミスした）機体は、その場で一歩だけ動ける。
   動ける範囲は、ふつうの移動と同じ決まり（地形・ほかの機体）で、距離だけ EVADE_STEP。足止め中は半分 */
function evadeStepOk(res, reaction, tgt) { return !!res.miss && !!reaction && reaction.type === 'evade' && !tgt.isBase && tgt.alive; }
function evadeReach(st, def) { return computeReach(st, def, EVADE_STEP * (hasStatus(def, 'slow') ? SLOW_MOVE : 1)); }
// 回避を選んだら、その場でENを払う
function payReaction(def, reaction) {
  if (reaction && reaction.type === 'evade' && !def.isBase) def.en = Math.max(0, def.en - EVADE_EN);
}
/* ふっとばし：att から見て向こうがわへ、tgt を最大 push だけ下げる。立てなくなる手前で止まる。
   返り値 { x, y, moved, blocked }（blocked＝壁・機体・水ぎわ・戦場のはしに当たって、最後まで下がれなかった） */
function pushDest(st, att, tgt, push, fx, fy) {
  const ax = fx === undefined ? att.x : fx, ay = fy === undefined ? att.y : fy;
  let dx = tgt.x - ax, dy = tgt.y - ay;
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) { dx = 1; dy = 0; } else { dx /= d; dy /= d; }
  let x = tgt.x, y = tgt.y, moved = 0, blocked = false;
  while (moved < push - 1e-9) {
    const step = Math.min(PUSH_STEP, push - moved);
    const nx = x + dx * step, ny = y + dy * step;
    if (!canStand(st, tgt, nx, ny)) { blocked = true; break; }
    x = nx; y = ny; moved += step;
  }
  return { x, y, moved, blocked };
}
// 貫通：att から tgt の向きにのびる射線（武器の射程いっぱいまで。岩で止まる）にかかる、ほかの機体
function pierceTargets(st, att, w, tgt, fx, fy) {
  const ax = fx === undefined ? att.x : fx, ay = fy === undefined ? att.y : fy;
  let dx = tgt.x - ax, dy = tgt.y - ay;
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) return [];
  dx /= d; dy /= d;
  let len = Math.max(d, w.max + tgt.r);
  for (let t = 8; t <= len; t += 8) {          // 岩にぶつかる所までで切る
    if (!losClear(st.map, ax, ay, ax + dx * t, ay + dy * t)) { len = t - 8; break; }
  }
  const out = [];
  for (const o of st.units) {
    if (!o.alive || o === att || o === tgt) continue;
    const t = clamp((o.x - ax) * dx + (o.y - ay) * dy, 0, len);
    if (dist(o.x, o.y, ax + dx * t, ay + dy * t) <= o.r + PIERCE_W) out.push(o);
  }
  return out;
}
function pierceEnd(st, att, w, tgt) {          // 絵を描くための、射線の終点
  let dx = tgt.x - att.x, dy = tgt.y - att.y;
  const d = Math.hypot(dx, dy) || 1;
  dx /= d; dy /= d;
  let len = Math.max(d, w.max + tgt.r);
  for (let t = 8; t <= len; t += 8) if (!losClear(st.map, att.x, att.y, att.x + dx * t, att.y + dy * t)) { len = t - 8; break; }
  return { x: att.x + dx * len, y: att.y + dy * len };
}

/* 攻撃を1回ぶん決着させる。p=パワーゲージ(0〜1) c=クリティカルメーター(0〜100)
   返り値 { miss, crit, dmg, enCost, pincer（挟み撃ちだったか）, splash:[{unit,dmg,pierce?}], killed:[…],
            status（かけた状態異常）, statusOn:[かかった機体], drain（へらしたEN）, push:{fromX,fromY,x,y,moved,blocked,slam}|null }
   ふっとばしは、相手が防御したときは効かない（ふんばる）。状態異常・EN吸収は、当たれば防御していてもかかる */
function resolveAttack(st, att, w, tgt, p, c, reaction) {
  const spec = meterSpec(st, att, w, tgt, reaction);
  p = clamp(p, 0, spec.cap);
  const cost = att.isBase ? 0 : enCost(w, p);
  if (!att.isBase) att.en = Math.max(0, att.en - cost);
  const h = hitResult(spec, c);
  const out = { miss: h.miss, crit: h.crit, dmg: 0, enCost: cost, pincer: false, splash: [], killed: [], status: null, statusOn: [], drain: 0, push: null };
  if (!h.miss) {
    out.pincer = !!pincerAlly(st, att, tgt);
    const guarded = !!reaction && reaction.type === 'guard';
    out.dmg = damageOf(st, att, w, tgt, p, h.mult, reaction);
    const side = [];                            // まきぞえ（爆風・貫通）。ふっとばす前の位置で決める
    if (w.blast) {   // 爆風：まわりの機体にも半分のダメージ（味方も巻きこむ）
      for (const o of st.units) {
        if (!o.alive || o === tgt || o === att) continue;
        if (dist(o.x, o.y, tgt.x, tgt.y) > w.blast + o.r) continue;
        side.push({ unit: o, dmg: damageTo(st, att, w, o, p, h.mult, null, 0.5) });
      }
    }
    if (w.pierce) for (const o of pierceTargets(st, att, w, tgt)) side.push({ unit: o, dmg: damageTo(st, att, w, o, p, h.mult, null, PIERCE_DMG), pierce: true });
    applyDamage(st, tgt, out.dmg, out);
    if (!tgt.isBase && tgt.hp > 0) {
      if (w.push && !guarded) {
        const d = pushDest(st, att, tgt, w.push);
        out.push = { fromX: tgt.x, fromY: tgt.y, x: d.x, y: d.y, moved: d.moved, blocked: d.blocked, slam: 0 };
        tgt.x = d.x; tgt.y = d.y;
        if (d.blocked) { out.push.slam = Math.max(1, Math.round(out.dmg * SLAM_DMG)); applyDamage(st, tgt, out.push.slam, out); }
      }
      if (w.drain) { out.drain = Math.min(tgt.en, w.drain); tgt.en -= out.drain; }
      if (w.status && tgt.hp > 0 && addStatus(st, tgt, w.status)) { out.status = w.status; out.statusOn.push(tgt); }
    }
    for (const s of side) {
      applyDamage(st, s.unit, s.dmg, out);
      out.splash.push(s);
      if (w.status && s.unit.alive && addStatus(st, s.unit, w.status)) { out.status = w.status; out.statusOn.push(s.unit); }
    }
  }
  checkWinner(st, att.side);
  return out;
}
/* 支援（修理・補給）を1回ぶん。p=パワーゲージ(0〜1)。ミスはない。
   返り値 { support:true, effect, amount（1機あたりの量）, heal, supply, enCost, cleared:[消えた状態異常], others:[{unit,heal,supply,cleared}] }
   heal・supply は、目標の機体で実際にふえた量 */
function supportAmount(w, p) { return Math.max(1, Math.round(w.pow * powMult(w, p))); }
function supportCap(u, w) { return u.en >= w.en[1] ? 1 : clamp((u.en - w.en[0]) / Math.max(1, w.en[1] - w.en[0]), 0, 1); }
function resolveSupport(st, att, w, tgt, p) {
  p = clamp(p, 0, supportCap(att, w));
  const cost = enCost(w, p), amount = supportAmount(w, p);
  const give = (o) => {
    const r = { unit: o, heal: 0, supply: 0, cleared: [] };
    if (w.effect === 'supply') { r.supply = Math.min(amount, o.maxEn - o.en); o.en += r.supply; }
    else { r.heal = Math.min(amount, o.maxHp - o.hp); o.hp += r.heal; r.cleared = clearStatus(o); }
    return r;
  };
  const list = [tgt];
  if (w.blast) for (const o of st.units) if (o.alive && o.side === att.side && o !== tgt && dist(o.x, o.y, tgt.x, tgt.y) <= w.blast + o.r) list.push(o);
  att.en = Math.max(0, att.en - cost);          // 先に払う（補給で自分にもどるENと、ごっちゃにしない）
  const res = list.map(give);
  const main = res[0];
  return { support: true, effect: w.effect, amount, heal: main.heal, supply: main.supply, enCost: cost, cleared: main.cleared, others: res.slice(1) };
}
// 基地は自動で反撃する（届くなら）
function baseReaction(st, base, att) {
  return canHit(st, base, BASE_GUN, att) ? { type: 'counter', weapon: BASE_GUN } : { type: 'none' };
}
