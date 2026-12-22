'use strict';
/* ============================================================
   ai.js — CPUの考え方
   ・どこへ動いて、だれを、どの武器で、どれくらいのパワーで攻撃するか（aiPlan）
   ・攻撃されたとき、反撃・防御・回避のどれにするか（aiReaction）
   ・メーターをどこで止めるか（aiMeters）… CPUは指で止めないので、確率で決める
   ============================================================ */
const AI_LEVELS = [
  // miss=ミスしやすさ  evK=回避された時に外す割合（相手の回避1あたり）  crit=クリティカル率
  // caution=敵の間合いをどれだけ嫌うか  noise=判断のぶれ  pJit=パワーゲージのぶれ
  // powMiss=パワー最大で撃ったときに、ミスがどれだけ増えるか（パワーを上げるとメーターが速くなるぶん）
  { name: 'やさしい', miss: 0.15, evK: 0.016, crit: 0.05, caution: 0.12, noise: 16, pJit: 0.2, powMiss: 0.1 },
  { name: 'ふつう', miss: 0.07, evK: 0.012, crit: 0.11, caution: 0.3, noise: 5, pJit: 0.08, powMiss: 0.06 },
  { name: 'つよい', miss: 0.03, evK: 0.009, crit: 0.2, caution: 0.4, noise: 1, pJit: 0.03, powMiss: 0.03 },
];
const AI_TR = 26;   // 危険度を見積もるときの「標準的な機体の大きさ」
const AI_POINT = 8; // 制圧ポイントに立つうれしさ（ターンが進むほど・点で負けているほど大きくなる）

/* 危険度の地図： side 軍から見て、敵が「次のフェイズに攻撃を届かせられる場所」ほど値が大きい。
   値は、届く武器のうち一番強いものの威力（敵ごとに足し合わせる）。
   敵の移動範囲のふちから武器の射程ぶん広げた所が、その敵の「間合い」。
   only(e) を渡すと、それが true の敵だけ数える（「まだ動いていない敵だけ」など） */
function threatField(st, side, only) {
  const N = GW * GH;
  const f = new Float32Array(N);
  for (const e of st.units) {
    if (!e.alive || e.side === side) continue;
    if (only && !only(e)) continue;
    const reach = computeReach(st, e, e.move);
    const g = reach.g, inR = (i) => g[i] <= e.move;
    const bx = [], by = [];
    for (let i = 0; i < N; i++) {
      if (!inR(i)) continue;
      const cx = i % GW, cy = (i / GW) | 0;
      if (cx === 0 || cy === 0 || cx === GW - 1 || cy === GH - 1 || !inR(i - 1) || !inR(i + 1) || !inR(i - GW) || !inR(i + GW)) {
        bx.push((cx + 0.5) * CELL); by.push((cy + 0.5) * CELL);
      }
    }
    const ws = e.def.weapons.filter((w) => !isSupport(w) && e.en >= w.en[0]);
    if (!ws.length) continue;
    let moveMax = 0;
    for (const w of ws) if (w.afterMove && w.max > moveMax) moveMax = w.max;
    for (let i = 0; i < N; i++) {
      const x = ((i % GW) + 0.5) * CELL, y = (((i / GW) | 0) + 0.5) * CELL;
      let dmin = 0;
      if (!inR(i)) {
        let m2 = Infinity;
        for (let k = 0; k < bx.length; k++) {
          const dx = bx[k] - x, dy = by[k] - y, d2 = dx * dx + dy * dy;
          if (d2 < m2) m2 = d2;
        }
        dmin = Math.sqrt(m2);
      }
      let best = 0;
      const dHere = dist(e.x, e.y, x, y) - AI_TR;
      for (const w of ws) {
        if (w.pow <= best) continue;
        let hit;
        if (w.afterMove) hit = dmin - AI_TR <= w.max;
        else hit = dHere >= w.min && dHere <= w.max && (w.indirect || losClear(st.map, e.x, e.y, x, y));
        if (hit) best = w.pow;
      }
      f[i] += best;
    }
  }
  return f;
}

// 攻撃の点数と、使うパワー
function aiScoreAttack(st, u, w, t, fx, fy) {
  const lo = w.en[0], hi = w.en[1];
  const cap = u.en >= hi ? 1 : clamp((u.en - lo) / Math.max(1, hi - lo), 0, 1);
  const dmgAt = (p) => damageOf(st, u, w, t, p, 0.95, null);
  let p = cap;
  if (dmgAt(cap) * 0.85 >= t.hp) {            // 倒せるなら、倒せるぎりぎりより少し上まで
    for (let q = 0; q <= cap + 1e-9; q += 0.1) { if (dmgAt(q) * 0.85 >= t.hp) { p = Math.min(cap, q); break; } }
  } else {                                     // 倒せないなら、ENを少し残す
    const reserve = u.maxEn * 0.22;
    p = clamp((u.en - reserve - lo) / Math.max(1, hi - lo), 0, cap);
    if (t.isBase && t.hp < t.maxHp * 0.4) p = cap;
  }
  const d = dmgAt(p);
  let s = d * (t.isBase ? (t.hp < t.maxHp * 0.5 ? 1.05 : 0.8) : 1);
  if (d >= t.hp) s += t.isBase ? 1000 : 45;
  else s += (1 - (t.hp - d) / t.maxHp) * 12;   // 弱っている相手を優先
  // 反撃されるこわさ
  // ふっとばすと、相手は下がった先から反撃することになる（格闘はたいてい届かなくなる）
  const pd = w.push && !t.isBase ? pushDest(st, u, t, w.push, fx, fy) : null;
  if (d * 0.85 < t.hp) {
    let cd = 0;
    for (const cw of t.def.weapons) {
      if (isSupport(cw) || weaponState(t, cw, false) !== 'ok') continue;
      const ck = hitCheck(st, t, cw, { x: fx, y: fy, r: u.r }, pd ? pd.x : t.x, pd ? pd.y : t.y);
      if (ck !== 'ok') continue;
      cd = Math.max(cd, damageOf(st, t, cw, u, t.isBase ? 0.5 : 0.6, 0.95, null));
    }
    s -= cd * 0.45;
    if (cd >= u.hp) s -= 40;
  }
  s -= enCost(w, p) * 0.1;
  if (w.blast) {
    for (const o of st.units) {
      if (!o.alive || o === t || o === u) continue;
      if (dist(o.x, o.y, t.x, t.y) > w.blast + o.r) continue;
      s += (o.side === u.side ? -0.7 : 0.45) * d;
    }
  }
  if (w.pierce) {
    for (const o of pierceTargets(st, u, w, t, fx, fy)) s += (o.side === u.side ? -0.8 : 0.5) * d * PIERCE_DMG;
  }
  if (!t.isBase && d < t.hp) {                 // とくべつな効果のうれしさ
    if (pd) s += 3 + (pd.blocked ? d * SLAM_DMG : 0);
    if (w.drain) s += Math.min(w.drain, t.en) * 0.35;
    if (w.status && !hasStatus(t, w.status)) {
      if (w.status === 'slow') s += 4 + t.def.move / 50;
      else if (w.status === 'jam') s += 4 + Math.max(...t.def.weapons.map((x) => (isSupport(x) ? 0 : x.pow))) * 0.15;
      else s += 5 + 4 * st.units.filter((o) => o.alive && o.side === u.side && o !== u && !o.done).length;   // 装甲破り：あとに続く味方がいるほど
    }
  }
  // 自分の基地に近づいた敵は、早めにたたく
  const mb = st.bases[u.side];
  if (!t.isBase && dist(t.x, t.y, mb.x, mb.y) < 380) s += 8;
  // 制圧ポイントにいる敵：どかす（倒す・ふっとばして外へ出す）と、相手の点が止まる
  if (!t.isBase && pointAt(st.map, t.x, t.y)) s += 4 + (d >= t.hp ? 6 : pd && !pointAt(st.map, pd.x, pd.y) ? 5 : 0);
  return { score: s, p };
}

// 支援（修理・補給）の点数と、使うパワー
function aiScoreSupport(st, u, w, t) {
  const cap = supportCap(u, w);
  const list = [t];
  if (w.blast) for (const o of st.units) if (o.alive && o.side === u.side && o !== t && o !== u && dist(o.x, o.y, t.x, t.y) <= w.blast + o.r) list.push(o);
  const need = Math.max(...list.map((o) => (w.effect === 'supply' ? o.maxEn - o.en : o.maxHp - o.hp)));
  let p = cap;
  for (let q = 0; q <= cap + 1e-9; q += 0.1) { if (supportAmount(w, q) >= need) { p = Math.min(cap, q); break; } }
  const amt = supportAmount(w, p);
  let s = -enCost(w, p) * 0.1;
  for (const o of list) {
    if (w.effect === 'supply') {
      const give = Math.min(amt, o.maxEn - o.en);
      s += give * (o.en / o.maxEn < 0.4 ? 0.5 : 0.15);
    } else {
      const give = Math.min(amt, o.maxHp - o.hp);
      s += give * 0.95 + (give > 0 && o.hp / o.maxHp < 0.4 ? 8 : 0) + STATUS_ORDER.filter((k) => hasStatus(o, k)).length * 5;
    }
  }
  return { score: s, p };
}

/* 1機ぶんの作戦を立てる。返り値 { unit, x, y, stay, attack:{w,t,p,support?}|null, score, reach }
   attack.support が true なら、t は味方（修理・補給） */
function aiPlan(st, u, rng, threat) {
  const L = AI_LEVELS[st.level] || AI_LEVELS[1];
  const reach = computeReach(st, u, u.move);
  const targets = enemiesOf(st, u.side);
  const myBase = st.bases[u.side];

  // どこへ向かうか：敵機か敵基地までの「道のり」が短くなる方向
  let obj = null;
  for (const t of targets) {
    const f = distField(st, u, t.x, t.y, u.r + t.r + 24);
    const bias = t.isBase ? 90 : 0;
    if (!obj) { obj = f; if (bias) for (let i = 0; i < obj.length; i++) obj[i] += bias; continue; }
    for (let i = 0; i < obj.length; i++) { const v = f[i] + bias; if (v < obj[i]) obj[i] = v; }
  }
  const standoff = u.def.standoff || 0;
  const hpFrac = u.hp / u.maxHp, enFrac = u.en / u.maxEn;
  // 用心深さは、ターンが進むほど下がる（にらみ合いのまま終わらないように）
  const caution = L.caution * (hpFrac < 0.4 ? 1.7 : 1) * clamp(1.15 - st.turn * 0.05, 0.35, 1);

  // ENが少ないときは、敵よりも自軍の補給ポッド（相手の陣地の中にある）へ向かう気持ちが強くなる
  const pods = st.map.supplies.filter((sp) => sp.side === u.side);
  const lowEn = pods.length ? clamp((0.45 - enFrac) / 0.45, 0, 1) : 0;
  let podF = null;
  if (lowEn > 0) {
    for (const sp of pods) {
      const f = distField(st, u, sp.x, sp.y, 10);
      if (!podF) podF = f; else for (let i = 0; i < f.length; i++) if (f[i] < podF[i]) podF[i] = f[i];
    }
  }
  // 制圧ポイント：だれもいなければ取りに行く。味方がもういるなら、2機目はあまりいらない
  const ptVal = AI_POINT * (1 + st.turn / TURN_LIMIT) * (st.score[u.side] <= st.score[1 - u.side] ? 1.3 : 1);
  const ptInfo = st.map.points.map((p) => {
    let ally = 0, foe = 0;
    for (const o of st.units) if (o.alive && o !== u && dist(o.x, o.y, p.x, p.y) <= POINT_R) { if (o.side === u.side) ally++; else foe++; }
    return { p, v: ptVal * (ally ? 0.25 : foe ? 0.6 : 1) };
  });
  // 基地での修理：HPが減っていて、待ちがなければ、もどる値打ちがある
  const fixGain = !u.fixWait && u.hp <= u.maxHp * BASE_HEAL_NEED ? Math.min(u.maxHp - u.hp, Math.round(u.maxHp * BASE_HEAL_FRAC)) : 0;

  const cands = [{ x: u.x, y: u.y, stay: true }];
  const g = reach.g;
  for (let i = 0; i < g.length; i++) {
    if (g[i] > u.move || i === reach.sIdx) continue;
    const cx = i % GW, cy = (i / GW) | 0;
    if ((cx + cy) & 1) continue;
    const x = (cx + 0.5) * CELL, y = (cy + 0.5) * CELL;
    if (canStand(st, u, x, y)) cands.push({ x, y, stay: false });
  }
  for (const sp of pods.concat(st.map.points)) {
    if (reach.costAt(sp.x, sp.y) && canStand(st, u, sp.x, sp.y)) cands.push({ x: sp.x, y: sp.y, stay: false });
  }

  let best = null;
  for (const c of cands) {
    const ci = cellOf(c.x, c.y);
    let s = 0;
    s -= threat[ci] * (1 - u.armor) * caution;
    let od = obj ? obj[ci] : 0;
    if (!isFinite(od)) od = 3000;
    s -= Math.abs(od - standoff) * 0.07 * (1 - lowEn);
    if (podF) s -= (isFinite(podF[ci]) ? podF[ci] : 3000) * 0.07 * lowEn;
    if (!u.fly && inForest(st.map, c.x, c.y)) s += 3;
    if (supplyAt(st.map, c.x, c.y, u.side)) s += (1 - enFrac) * 40;
    for (const q of ptInfo) if (dist(c.x, c.y, q.p.x, q.p.y) <= POINT_R) s += q.v;
    if (fixGain && dist(c.x, c.y, myBase.x, myBase.y) <= BASE_HEAL_R) s += fixGain * (hpFrac < 0.45 ? 0.5 : 0.36);
    let atk = null, as = 0;
    const hx = u.x, hy = u.y;
    u.x = c.x; u.y = c.y;                      // その場所に立ったつもりで点をつける（突進・ふっとばし・貫通は、立つ場所で変わる）
    for (const w of u.def.weapons) {
      if (weaponState(u, w, !c.stay) !== 'ok') continue;
      if (isSupport(w)) {
        for (const t of supportTargets(st, u, w, c.x, c.y)) {
          const r = aiScoreSupport(st, u, w, t);
          if (!atk || r.score > as) { as = r.score; atk = { w, t, p: r.p, support: true }; }
        }
        continue;
      }
      for (const t of targets) {
        if (!canHit(st, u, w, t, c.x, c.y)) continue;
        const r = aiScoreAttack(st, u, w, t, c.x, c.y);
        if (!atk || r.score > as) { as = r.score; atk = { w, t, p: r.p }; }
      }
    }
    u.x = hx; u.y = hy;
    if (atk && as > 0) s += as; else atk = null;
    s += (rng() - 0.5) * L.noise;
    if (!best || s > best.score) best = { unit: u, x: c.x, y: c.y, stay: c.stay, attack: atk, score: s, reach };
  }
  return best;
}

// 攻撃されたときの対応を決める
function aiReaction(st, def, att, w, rng) {
  let choices = counterChoices(st, def, att);
  if (w.push) {                                // ふっとばされたら、下がった先から届く武器でしか反撃できない
    const d = pushDest(st, att, def, w.push);
    choices = choices.filter((c) => hitCheck(st, def, c, att, d.x, d.y) === 'ok');
  }
  const fc = forecast(st, att, w, def, null);
  const expect = (fc.lo + fc.hi) / 2;
  const canEvade = def.en >= EVADE_EN;
  const guardMul = def.def.guardMul || GUARD_DMG;
  let cw = null, cd = 0;
  for (const c of choices) {
    const d = damageOf(st, def, c, att, meterSpec(st, def, c, att, null).cap, 0.95, null);
    if (d > cd) { cd = d; cw = c; }
  }
  const evadeW = canEvade ? def.mob * 1.3 : 0;
  if (fc.hi >= def.hp) {                       // やられそう：生きのこる手を優先
    if (expect * guardMul < def.hp && fc.hi * guardMul < def.hp) {
      return rng() * (40 + evadeW) < 40 ? { type: 'guard' } : { type: 'evade' };
    }
    if (canEvade) return { type: 'evade' };
    if (cw) return { type: 'counter', weapon: cw };
    return { type: 'guard' };
  }
  let wc = cw ? 46 + cd * 0.6 + (cd >= att.hp ? 60 : 0) : 0;
  let wg = 16 + (1 - def.hp / def.maxHp) * 40 + (guardMul < GUARD_DMG ? 10 : 0);
  let we = evadeW * (0.6 + (1 - def.hp / def.maxHp));
  if (!cw) { wg += 14; we *= 1.3; }
  if (w.push) wg += 10;                          // 防御すれば、ふっとばされない
  if (w.status || w.drain) we *= 1.3;            // 状態異常・EN吸収は、かわすしかない
  const r = rng() * (wc + wg + we);
  if (r < wc) return { type: 'counter', weapon: cw };
  if (r < wc + wg) return { type: 'guard' };
  return { type: 'evade' };
}

// CPUがメーターを止める位置（p: 0〜1, c: 0〜100）
function aiMeters(st, spec, tgt, reaction, wantP, rng) {
  const L = AI_LEVELS[st.level] || AI_LEVELS[1];
  const p = clamp(wantP + (rng() * 2 - 1) * L.pJit, 0, spec.cap);
  const ev = !!reaction && reaction.type === 'evade';
  // パワーを上げるほどメーターが速くなる → ミスが増え、クリティカルが減る
  const missP = clamp(L.miss + L.powMiss * p + (ev ? tgt.mob * L.evK : 0) + (spec.cover ? 0.05 : 0) + (spec.jam ? 0.12 : 0), 0, 0.85);
  const critP = L.crit * (ev ? 0.5 : 1) * (1 - 0.35 * p);
  const r = rng();
  let c;
  if (r < missP) c = rng() * spec.missEnd * 0.95;
  else if (r < missP + critP) c = spec.critStart + rng() * (99.5 - spec.critStart);
  else c = lerp(spec.missEnd + (spec.critStart - spec.missEnd) * 0.3, spec.critStart - 0.5, rng());
  return { p, c };
}

/* 回避ステップ：回避に成功したあと、どこへ一歩動くか。返り値 {x,y}｜null（動かない）
   まだ動いていない敵の間合いから出る・森に入る・制圧ポイントや補給ポッドに乗る、を合わせて点をつける */
function aiEvadeStep(st, def, att, reach, rng) {
  const L = AI_LEVELS[st.level] || AI_LEVELS[1];
  const threat = threatField(st, def.side, (e) => !e.done);
  const enFrac = def.en / def.maxEn;
  const fix = !def.fixWait || def.fixWait <= 1;
  const score = (x, y) => {
    const ci = cellOf(x, y);
    let s = -threat[ci] * (1 - def.armor) * 0.5;
    if (!def.fly && inForest(st.map, x, y)) s += 3;
    if (supplyAt(st.map, x, y, def.side)) s += (1 - enFrac) * 40;
    const p = pointAt(st.map, x, y);
    if (p) s += AI_POINT * (1 + st.turn / TURN_LIMIT);
    if (fix && canRepair(st, def, x, y)) s += 10;
    return s;
  };
  const here = score(def.x, def.y);
  let best = null, bs = here + 2 + L.noise * 0.2;   // 少しの差なら動かない
  const g = reach.g;
  for (let i = 0; i < g.length; i++) {
    if (g[i] > reach.max || i === reach.sIdx) continue;
    const x = ((i % GW) + 0.5) * CELL, y = (((i / GW) | 0) + 0.5) * CELL;
    if (!canStand(st, def, x, y)) continue;
    const s = score(x, y) + (rng() - 0.5) * L.noise * 0.3;
    if (s > bs) { bs = s; best = { x, y }; }
  }
  return best;
}
