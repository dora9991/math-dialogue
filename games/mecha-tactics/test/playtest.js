#!/usr/bin/env node
/* ============================================================
   playtest.js — 「メカ・タクティクス」のテストプレイ集計
   CPUどうしをたくさん戦わせて、「駆け引きが本当に効いているか」を数字で見る。

   使い方（games/mecha-tactics で）:
     node test/playtest.js metrics  [試合数=400]  … 基準（CPU「ふつう」どうし）の細かい数字
     node test/playtest.js policies [試合数=120]  … 方針くらべ（各方針 vs 基準CPU。先手・後手を入れかえて同じ数ずつ）
     node test/playtest.js logs                   … 代表3試合の、読める実況ログ
     node test/playtest.js selfcheck              … この中の「作戦の写し」が本物の aiPlan と同じ答えを出すか
   オプション:
     --out DIR    結果の置き場所（既定: 環境変数 PLAYTEST_OUT、なければ OSの一時フォルダ/mecha-playtest）
     --jobs N     同時に走らせる数（既定 4。4より多くはしない）
     --seed S     乱数の種（既定 20261203）
     --only a,b   policies で、えらんだ方針だけ走らせる（キー名は下の POLICIES）
   出てくるファイル:
     metrics.json / metrics-report.txt    policies.json / policies-report.txt    log-1-….txt 〜 log-3-….txt

   src/ は読むだけで書きかえない（test/load.js と同じく vm で読みこむ）。
   方針のちがいは、このファイルの中の「試合を進める係」でつける：
     ・作戦（どこへ動いてだれを撃つか） … 本物の aiPlan、または下の myPlan（aiPlan の写しに手を入れたもの）
     ・対応（反撃・防御・回避）        … 本物の aiReaction、または決め打ち
     ・パワーゲージ                    … 本物のまま、またはいつも最大／最小
     ・メーターの腕                    … aiMeters を呼ぶ時だけ st.level を変える
   ============================================================ */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os');
const { fork } = require('child_process');

// ---------- ルール部分を読みこむ ----------
const FILES = ['core.js', 'data.js', 'geom.js', 'rules.js', 'meta.js', 'ai.js'];
const NAMES = ['WORLD_W', 'WORLD_H', 'CELL', 'GW', 'GH', 'BASE_HEAL_R', 'SUPPLY_FRAC', 'EVADE_EN', 'STAND_GAP', 'TEAM_BUDGET',
  'UNIT_DEFS', 'UNIT_BY_ID', 'MAPS', 'BASE_GUN', 'AI_LEVELS', 'TYPE_ORDER', 'TYPE_NAME', 'RARITY_NAME', 'TEAM_NAME',
  'makeRng', 'dist', 'clamp', 'teamCost', 'listTeams', 'pickTeam', 'losClear', 'inForest', 'supplyAt', 'computeReach', 'distField', 'cellOf',
  'createBattle', 'beginPhase', 'endPhase', 'canStand', 'weaponState', 'hitCheck', 'canHit', 'enemiesOf', 'counterChoices',
  'meterSpec', 'hitResult', 'damageOf', 'forecast', 'resolveAttack', 'payReaction', 'baseReaction', 'powMult', 'enCost',
  'threatField', 'aiPlan', 'aiScoreAttack', 'aiReaction', 'aiMeters',
  'resolveSupport', 'supportTargets', 'aiScoreSupport', 'isSupport', 'hasStatus', 'STATUS_ORDER', 'STATUS_NAME',
  'BASE_HEAL_NEED', 'BASE_HEAL_FRAC', 'POINT_R', 'TURN_LIMIT', 'AI_POINT', 'pointAt', 'pointHolder', 'canRepair', 'evadeStepOk', 'evadeReach', 'aiEvadeStep',
  'refreshStatus', 'scorePoints', 'strengthOf'];
// 環境変数 MT_SET="COUNTER_MULT=0.8,REGEN_MULT=0.7" で、core.js の定数をその場だけ書きかえて試せる（src は変えない）
function applyOverrides(code) {
  for (const kv of (process.env.MT_SET || '').split(',').filter(Boolean)) {
    const [k, v] = kv.split('=');
    const re = new RegExp('\\b' + k + ' = [-\\d.]+');
    if (!re.test(code)) throw new Error('MT_SET: ' + k + ' という定数が見つからない');
    code = code.replace(re, k + ' = ' + v);
  }
  return code;
}
const code = applyOverrides(FILES.filter((f) => fs.existsSync(path.join(__dirname, '..', 'src', f)))
  .map((f) => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n'));
const ctx = vm.createContext({ console });
vm.runInContext(code + '\nthis.API = {' + NAMES.map((n) => `${n}: (typeof ${n} === 'undefined' ? undefined : ${n})`).join(',') + '};', ctx);
const A = ctx.API;
const { GW, GH, CELL } = A;

// 用心深さだけを変えたCPU（ほかは「ふつう」と同じ）。AI_LEVELS の後ろに足す（テストの中だけ）
const LV_BASE = 1;
const ALT = +(process.env.MT_ALT || 0);      // 実験：交互行動（0 = 本番と同じ、自分のフェイズに全機）
const LV_CHARGE = A.AI_LEVELS.push(Object.assign({}, A.AI_LEVELS[1], { name: '突撃', caution: 0 })) - 1;
const LV_CAREFUL = A.AI_LEVELS.push(Object.assign({}, A.AI_LEVELS[1], { name: '慎重', caution: A.AI_LEVELS[1].caution * 3 })) - 1;
// 作戦の判断だけ「やさしい」「つよい」にしたもの（メーターの腕は別に決める）
const LV_PLAN0 = 0, LV_PLAN2 = 2;
const TURTLE_R = 350;

// ---------- 方針 ----------
function P(key, name, o) {
  return Object.assign({ key, name, plan: 'ai', planLevel: LV_BASE, meterLevel: LV_BASE, react: 'ai', power: 'ai' }, o || {});
}
const BASE = P('base', '基準（ふつうCPU）');
const POLICIES = [
  P('control', '基準どうし（対照）'),
  P('react-guard', '対応：いつも防御', { react: 'guard' }),
  P('react-evade', '対応：いつも回避（ENなければ防御）', { react: 'evade' }),
  P('react-counter', '対応：いつも反撃（できなければ防御）', { react: 'counter' }),
  P('power-max', 'パワー：いつも最大', { power: 'max' }),
  P('power-min', 'パワー：いつも最小', { power: 'min' }),
  P('meter-0', 'メーターの腕だけ「やさしい」', { meterLevel: 0 }),
  P('meter-2', 'メーターの腕だけ「つよい」', { meterLevel: 2 }),
  P('move-charge', '動き：突撃（用心0）', { planLevel: LV_CHARGE }),
  P('move-careful', '動き：慎重（用心3倍）', { planLevel: LV_CAREFUL }),
  P('move-kite', '動き：引き撃ち', { plan: 'kite' }),
  P('move-turtle', '動き：亀（基地から350以内）', { plan: 'turtle' }),
  P('move-baserush', '動き：基地ねらい', { plan: 'baserush' }),
  P('move-focus', '動き：集中攻撃（HP最小の敵）', { plan: 'focus' }),
  P('plan-0', '作戦の判断だけ「やさしい」', { planLevel: LV_PLAN0 }),
  P('plan-2', '作戦の判断だけ「つよい」', { planLevel: LV_PLAN2 }),
];
const POL_BY_KEY = {}; for (const p of POLICIES) POL_BY_KEY[p.key] = p; POL_BY_KEY.base = BASE;

/* aiPlan の写し。mode:
   copy     … 本物と同じ（selfcheck 用）
   kite     … 引き撃ち：攻撃できる場所のうち、敵機からいちばん遠い所（攻撃の点数が最良から大きく落ちない範囲で）。
              攻撃できないなら、敵の間合い（危険度）がいちばん低い所へ。その中では目標に近い所
   turtle   … 亀：自軍基地から TURTLE_R より外へは出ない
   baserush … 基地ねらい：向かう先は敵基地だけ。基地への攻撃は点数 +80
   focus    … 集中攻撃：HPがいちばん少ない敵機だけを目標にして向かう。その敵への攻撃は点数 +30 */
function myPlan(st, u, rng, threat, mode) {
  const L = A.AI_LEVELS[st.level] || A.AI_LEVELS[1];
  const reach = A.computeReach(st, u, u.move);
  const targets = A.enemiesOf(st, u.side);
  const myBase = st.bases[u.side];
  let objT = targets, focusT = null;
  if (mode === 'baserush') objT = targets.filter((t) => t.isBase);
  if (mode === 'focus') {
    for (const t of targets) if (!t.isBase && (!focusT || t.hp < focusT.hp)) focusT = t;
    if (focusT) objT = [focusT];
  }
  let obj = null;
  for (const t of objT) {
    const f = A.distField(st, u, t.x, t.y, u.r + t.r + 24);
    const bias = t.isBase && mode !== 'baserush' ? 90 : 0;
    if (!obj) { obj = f; if (bias) for (let i = 0; i < obj.length; i++) obj[i] += bias; continue; }
    for (let i = 0; i < obj.length; i++) { const v = f[i] + bias; if (v < obj[i]) obj[i] = v; }
  }
  const standoff = u.def.standoff || 0;
  const hpFrac = u.hp / u.maxHp, enFrac = u.en / u.maxEn;
  const caution = L.caution * (hpFrac < 0.4 ? 1.7 : 1) * A.clamp(1.15 - st.turn * 0.05, 0.35, 1);
  const pods = st.map.supplies.filter((sp) => sp.side === u.side);
  const lowEn = pods.length ? A.clamp((0.45 - enFrac) / 0.45, 0, 1) : 0;
  let podF = null;
  if (lowEn > 0) {
    for (const sp of pods) {
      const f = A.distField(st, u, sp.x, sp.y, 10);
      if (!podF) podF = f; else for (let i = 0; i < f.length; i++) if (f[i] < podF[i]) podF[i] = f[i];
    }
  }
  const ptVal = A.AI_POINT * (1 + st.turn / A.TURN_LIMIT) * (st.score[u.side] <= st.score[1 - u.side] ? 1.3 : 1);
  const ptInfo = st.map.points.map((p) => {
    let ally = 0, foe = 0;
    for (const o of st.units) if (o.alive && o !== u && A.dist(o.x, o.y, p.x, p.y) <= A.POINT_R) { if (o.side === u.side) ally++; else foe++; }
    return { p, v: ptVal * (ally ? 0.25 : foe ? 0.6 : 1) };
  });
  const fixGain = !u.fixWait && u.hp <= u.maxHp * A.BASE_HEAL_NEED ? Math.min(u.maxHp - u.hp, Math.round(u.maxHp * A.BASE_HEAL_FRAC)) : 0;

  const cands = [{ x: u.x, y: u.y, stay: true }];
  const g = reach.g;
  for (let i = 0; i < g.length; i++) {
    if (g[i] > u.move || i === reach.sIdx) continue;
    const cx = i % GW, cy = (i / GW) | 0;
    if ((cx + cy) & 1) continue;
    const x = (cx + 0.5) * CELL, y = (cy + 0.5) * CELL;
    if (A.canStand(st, u, x, y)) cands.push({ x, y, stay: false });
  }
  for (const sp of pods.concat(st.map.points)) {
    if (reach.costAt(sp.x, sp.y) && A.canStand(st, u, sp.x, sp.y)) cands.push({ x: sp.x, y: sp.y, stay: false });
  }
  const foes = targets.filter((t) => !t.isBase);
  let best = null;
  const list = mode === 'kite' ? [] : null;
  for (const c of cands) {
    if (mode === 'turtle' && !c.stay && A.dist(c.x, c.y, myBase.x, myBase.y) > TURTLE_R) continue;
    const ci = A.cellOf(c.x, c.y);
    let s = 0;
    const th = threat[ci] * (1 - u.armor);
    s -= th * caution;
    let od = obj ? obj[ci] : 0;
    if (!isFinite(od)) od = 3000;
    s -= Math.abs(od - standoff) * 0.07 * (1 - lowEn);
    if (podF) s -= (isFinite(podF[ci]) ? podF[ci] : 3000) * 0.07 * lowEn;
    if (!u.fly && A.inForest(st.map, c.x, c.y)) s += 3;
    if (A.supplyAt(st.map, c.x, c.y, u.side)) s += (1 - enFrac) * 40;
    for (const q of ptInfo) if (A.dist(c.x, c.y, q.p.x, q.p.y) <= A.POINT_R) s += q.v;
    if (fixGain && A.dist(c.x, c.y, myBase.x, myBase.y) <= A.BASE_HEAL_R) s += fixGain * (hpFrac < 0.45 ? 0.5 : 0.36);
    let atk = null, as = 0;
    const hx = u.x, hy = u.y;
    u.x = c.x; u.y = c.y;                      // 本物と同じく、その場所に立ったつもりで点をつける
    for (const w of u.def.weapons) {
      if (A.weaponState(u, w, !c.stay) !== 'ok') continue;
      if (A.isSupport(w)) {
        for (const t of A.supportTargets(st, u, w, c.x, c.y)) {
          const r = A.aiScoreSupport(st, u, w, t);
          if (!atk || r.score > as) { as = r.score; atk = { w, t, p: r.p, support: true }; }
        }
        continue;
      }
      for (const t of targets) {
        if (!A.canHit(st, u, w, t, c.x, c.y)) continue;
        const r = A.aiScoreAttack(st, u, w, t, c.x, c.y);
        let sc = r.score;
        if (mode === 'baserush' && t.isBase) sc += 80;
        if (mode === 'focus' && t === focusT) sc += 30;
        if (!atk || sc > as) { as = sc; atk = { w, t, p: r.p }; }
      }
    }
    u.x = hx; u.y = hy;
    if (atk && as > 0) s += as; else atk = null;
    s += (rng() - 0.5) * L.noise;
    const e = { unit: u, x: c.x, y: c.y, stay: c.stay, attack: atk, score: s, reach };
    if (list) {
      let dn = Infinity;
      for (const f of foes) { const d = A.dist(c.x, c.y, f.x, f.y); if (d < dn) dn = d; }
      e._as = as; e._th = th; e._dn = dn; list.push(e);
    }
    if (!best || s > best.score) best = e;
  }
  if (list) {
    const withAtk = list.filter((e) => e.attack);
    let pick = null;
    if (withAtk.length) {
      let top = -Infinity;
      for (const e of withAtk) if (e._as > top) top = e._as;
      const floor = top - Math.max(8, Math.abs(top) * 0.25);
      for (const e of withAtk) {
        if (e._as < floor) continue;
        if (!pick || e._dn > pick._dn + 1e-6 || (Math.abs(e._dn - pick._dn) <= 1e-6 && e.score > pick.score)) pick = e;
      }
    } else {
      for (const e of list) {
        if (!pick || e._th < pick._th - 0.01 || (Math.abs(e._th - pick._th) <= 0.01 && e.score > pick.score)) pick = e;
      }
    }
    best = pick;
  }
  return best;
}

function planFor(st, u, rng, threat, pol) {
  st.level = pol.planLevel;
  const pl = pol.plan === 'ai' ? A.aiPlan(st, u, rng, threat) : myPlan(st, u, rng, threat, pol.plan);
  st.level = LV_BASE;
  return pl;
}
function reactFor(st, def, att, w, rng, pol) {
  if (def.isBase) return A.baseReaction(st, def, att);
  if (pol.react === 'guard') return { type: 'guard' };
  if (pol.react === 'evade') return def.en >= A.EVADE_EN ? { type: 'evade' } : { type: 'guard' };
  if (pol.react === 'counter') {
    let cw = null, cd = 0;
    for (const c of A.counterChoices(st, def, att)) {
      const d = A.damageOf(st, def, c, att, A.meterSpec(st, def, c, att, null).cap, 0.95, null);
      if (d > cd) { cd = d; cw = c; }
    }
    return cw ? { type: 'counter', weapon: cw } : { type: 'guard' };
  }
  return A.aiReaction(st, def, att, w, rng);
}
function metersFor(st, spec, tgt, reaction, wantP, rng, pol) {
  st.level = pol.meterLevel;
  const m = A.aiMeters(st, spec, tgt, reaction, wantP, rng);
  st.level = LV_BASE;
  if (pol.power === 'max') m.p = spec.cap;
  if (pol.power === 'min') m.p = 0;
  return m;
}

// ---------- 数える入れ物 ----------
function inc(o, key, v) {
  const ks = key.split('.');
  let p = o;
  for (let i = 0; i < ks.length - 1; i++) p = p[ks[i]] || (p[ks[i]] = {});
  const k = ks[ks.length - 1];
  p[k] = (p[k] || 0) + (v === undefined ? 1 : v);
}
function merge(a, b) {
  for (const k in b) {
    if (typeof b[k] === 'number') a[k] = (a[k] || 0) + b[k];
    else a[k] = merge(a[k] || {}, b[k]);
  }
  return a;
}
const weaponCat = (w) => (w.kind === 'melee' ? 'melee' : w.afterMove ? 'rangedMove' : 'heavy');
const CAT_NAME = { melee: '格闘', rangedMove: '射撃（移動後も撃てる）', heavy: '重火器（移動後は撃てない）' };
const sideName = (s) => (A.TEAM_NAME ? A.TEAM_NAME[s] : s ? '赤軍' : '青軍');
const tag = (u) => (u.isBase ? u.name : sideName(u.side)[0] + u.name);
const typeOf = (u) => (u.isBase ? 'base' : u.def.type);
const R0 = (v) => Math.round(v);
function hpFracOf(st, s) {
  let hp = 0, mx = 0;
  for (const u of st.units) if (u.side === s) { mx += u.maxHp; if (u.alive) hp += u.hp; }
  return mx ? hp / mx : 0;
}
function nearestFoe(st, u, x, y) {
  let best = null, bd = Infinity;
  for (const o of st.units) {
    if (!o.alive || o.side === u.side) continue;
    const d = A.dist(x, y, o.x, o.y);
    if (d < bd) { bd = d; best = o; }
  }
  return { unit: best, d: bd };
}
// 敵の体で道をふさがれた分：敵機がいなければ行けたのに、いまは行けない「立てる場所」の数
function blockedInfo(st, u, realReach) {
  const free = A.computeReach({ map: st.map, units: st.units.filter((o) => o.side === u.side), bases: st.bases }, u, u.move);
  const gF = free.g, gR = realReach.g;
  const foes = A.enemiesOf(st, u.side);
  const ws = u.def.weapons.filter((w) => A.weaponState(u, w, true) === 'ok');
  let lost = 0, freeN = 0, atkLost = false;
  for (let i = 0; i < gF.length; i++) {
    if (gF[i] > u.move) continue;
    const cx = i % GW, cy = (i / GW) | 0;
    if ((cx + cy) & 1) continue;
    freeN++;
    if (gR[i] <= u.move) continue;
    const x = (cx + 0.5) * CELL, y = (cy + 0.5) * CELL;
    if (!A.canStand(st, u, x, y)) continue;
    lost++;
    if (!atkLost) for (const w of ws) { for (const t of foes) if (A.canHit(st, u, w, t, x, y)) { atkLost = true; break; } if (atkLost) break; }
  }
  return { lost, freeN, atkLost };
}

// いま行ける範囲（その場もふくむ）に、だれかを攻撃できる場所が1つでもあるか
function anyAttackSpot(st, u, reach) {
  const foes = A.enemiesOf(st, u.side);
  for (const w of u.def.weapons) if (A.weaponState(u, w, false) === 'ok') for (const t of foes) if (A.canHit(st, u, w, t)) return true;
  const ws = u.def.weapons.filter((w) => A.weaponState(u, w, true) === 'ok');
  if (!ws.length) return false;
  const g = reach.g;
  for (let i = 0; i < g.length; i++) {
    if (g[i] > u.move) continue;
    const cx = i % GW, cy = (i / GW) | 0;
    if ((cx + cy) & 1) continue;
    const x = (cx + 0.5) * CELL, y = (cy + 0.5) * CELL;
    if (!A.canStand(st, u, x, y)) continue;
    for (const w of ws) for (const t of foes) if (A.canHit(st, u, w, t, x, y)) return true;
  }
  return false;
}

/* ---------- 1試合を進める ----------
   o: { mapId, teams, seed, pol:[方針0,方針1], M: 数える入れ物(なくてもよい), log: 行の配列(なくてもよい), maxTurns }
   画面つきの本番（game.js）や test/load.js と同じ順番： 作戦 → 移動 → 対応 → メーター → 決着 → 反撃 */
function playGame(o) {
  const rng = A.makeRng(o.seed || 1);
  const st = A.createBattle({ mapId: o.mapId, teams: o.teams, controls: ['cpu', 'cpu'], level: LV_BASE });
  const pol = o.pol || [BASE, BASE];
  const M = o.M || null, log = o.log || null;
  const G = {   // この試合のまとめ
    attacks: 0, firstAtk: -1, firstKill: -1, leadChanges: 0, lastLead: 0, minDiff: 0, maxDiff: 0, baseDmg: [0, 0], supply: 0, baseHeal: 0, pincers: 0, steps: 0, stepChances: 0, pointTurns: [0, 0],
    leadAt: {}, recv: [{ n: 0, dmg: 0, miss: 0, cDmg: 0 }, { n: 0, dmg: 0, miss: 0, cDmg: 0 }], act: [0, 0], atk: [0, 0],
  };
  const noteLead = () => {
    const d = hpFracOf(st, 0) - hpFracOf(st, 1);
    if (d < G.minDiff) G.minDiff = d;
    if (d > G.maxDiff) G.maxDiff = d;
    const lead = d > 0.03 ? 1 : d < -0.03 ? -1 : 0;
    if (lead && G.lastLead && lead !== G.lastLead) G.leadChanges++;
    if (lead) G.lastLead = lead;
  };
  const noteKills = (r, bySide, how) => {
    for (const k of r.killed) {
      if (k.isBase) continue;
      if (G.firstKill < 0) G.firstKill = 1 - k.side;
      if (M) { inc(M, 'kill.' + how); if (k.side === bySide) inc(M, 'kill.friendly'); }
    }
  };
  const statusLine = () => [0, 1].map((s) => sideName(s) + ': ' + st.units.filter((u) => u.side === s)
    .map((u) => (u.alive ? `${u.name} HP${u.hp}/${u.maxHp} EN${u.en}/${u.maxEn}` : `${u.name} ×`)).join('、') + `／基地HP${st.bases[s].hp}`).join('　｜　');

  // とくべつな効果（状態異常・EN吸収・ふっとばし・貫通・突進）を数える
  const noteFx = (att, w, r) => {
    if (!M) return;
    if (w.status || w.drain || w.push) { inc(M, 'fx.tries'); if (r.miss) inc(M, 'fx.missed'); else if (!r.statusOn.length && !r.drain && !r.push) inc(M, 'fx.blocked'); }
    for (const o of r.statusOn) inc(M, 'fx.status.' + r.status);
    if (r.drain) { inc(M, 'fx.drain.n'); inc(M, 'fx.drain.en', r.drain); }
    if (r.push) { inc(M, 'fx.push.n'); inc(M, 'fx.push.dist', r.push.moved); if (r.push.blocked) { inc(M, 'fx.slam.n'); inc(M, 'fx.slam.dmg', r.push.slam); } }
    if (w.pierce && !r.miss) { inc(M, 'fx.pierce.shots'); for (const x of r.splash) if (x.pierce) inc(M, x.unit.side === att.side ? 'fx.pierce.friendly' : 'fx.pierce.enemy'); }
    if (w.charge && !r.miss && att.side === st.side) { inc(M, 'fx.charge.n'); inc(M, 'fx.charge.mult', 1 + Math.min(0.45, w.charge * A.dist(att.ox, att.oy, att.x, att.y) / 100)); }
  };
  const fxText = (r) => (r.status && r.statusOn.length ? `｜${A.STATUS_NAME[r.status]}${r.statusOn.length > 1 ? '×' + r.statusOn.length : ''}` : '')
    + (r.drain ? `｜EN吸収 ${r.drain}` : '') + (r.push ? `｜ふっとばし ${R0(r.push.moved)}${r.push.blocked ? '（ぶつけて +' + r.push.slam + '）' : ''}` : '');
  // 修理・補給
  const support = (u, a, line) => {
    const hp0 = a.t.hp, en0 = a.t.en, enU = u.en;
    const r = A.resolveSupport(st, u, a.w, a.t, a.p);
    const healed = r.heal + r.others.reduce((x, y) => x + y.heal, 0), given = r.supply + r.others.reduce((x, y) => x + y.supply, 0);
    G.sup = (G.sup || 0) + 1;
    if (M) {
      inc(M, 'sup.n'); inc(M, 'sup.' + r.effect); inc(M, 'sup.heal', healed); inc(M, 'sup.supply', given); inc(M, 'sup.en', r.enCost);
      inc(M, 'sup.cleared', r.cleared.length + r.others.reduce((x, y) => x + y.cleared.length, 0));
    }
    if (line) line.push(`${a.w.name}（${r.effect === 'supply' ? '補給' : '修理'}）▶ ${tag(a.t)}｜${r.effect === 'supply' ? `EN${en0}→${a.t.en}` : `HP${hp0}→${a.t.hp}`}`
      + (r.cleared.length ? '｜状態異常を消した' : '') + (r.others.length ? `｜まわりの${r.others.length}機も` : '') + `｜自分EN${enU}→${u.en}`);
  };

  const exchange = (att, w, tgt, wantP, line) => {
    const pa = pol[att.side], pd = pol[tgt.side];
    const reaction = reactFor(st, tgt, att, w, rng, pd);
    const fc0 = A.forecast(st, att, w, tgt, null);
    const fcMid = (fc0.lo + fc0.hi) / 2;
    const hp0 = tgt.hp, enA0 = att.en, enD0 = tgt.en;
    const evadeOk = tgt.isBase || tgt.en >= A.EVADE_EN;
    A.payReaction(tgt, reaction);
    const spec = A.meterSpec(st, att, w, tgt, reaction);
    const m = metersFor(st, spec, tgt, reaction, wantP, rng, pa);
    const pUsed = A.clamp(m.p, 0, spec.cap);
    const r = A.resolveAttack(st, att, w, tgt, m.p, m.c, reaction);
    G.attacks++; G.atk[att.side]++;
    if (r.pincer) { G.pincers++; if (M) inc(M, 'atk.pincer'); }
    if (M && !tgt.isBase && fc0.pincer) inc(M, 'atk.pincerTry');
    if (G.firstAtk < 0) G.firstAtk = att.side;
    noteKills(r, att.side, r.killed.includes(tgt) ? 'direct' : 'splash');
    const cat = weaponCat(w), rt = reaction.type;
    if (tgt.isBase) G.baseDmg[tgt.side] += r.dmg;
    else { const rv = G.recv[tgt.side]; rv.n++; rv.dmg += r.dmg; if (r.miss) rv.miss++; }
    if (M) {
      inc(M, 'atk.n'); inc(M, `atk.cat.${cat}.n`); inc(M, `atk.cat.${cat}.dmg`, r.dmg);
      if (r.miss) { inc(M, 'atk.miss'); inc(M, `atk.cat.${cat}.miss`); }
      if (r.crit) { inc(M, 'atk.crit'); inc(M, `atk.cat.${cat}.crit`); }
      inc(M, `atk.byType.${typeOf(att)}.n`); inc(M, `atk.byType.${typeOf(att)}.dmg`, r.dmg); inc(M, `atk.byType.${typeOf(att)}.${cat}`);
      if (spec.cap < 0.999) inc(M, 'atk.capLimited');
      inc(M, 'pow.n'); inc(M, 'pow.sum', pUsed); inc(M, 'pow.hist.' + Math.min(9, Math.floor(pUsed * 10)));
      inc(M, 'pow.en', r.enCost);
      for (const s of r.splash) inc(M, s.unit.side === att.side ? 'splash.friendly' : 'splash.enemy', s.dmg);
      noteFx(att, w, r);
      if (tgt.isBase) {
        inc(M, 'base.atk.n'); inc(M, 'base.atk.dmg', r.dmg); inc(M, `base.atk.byType.${typeOf(att)}`);
      } else {
        const k = `react.${rt}`;
        inc(M, k + '.n'); inc(M, k + '.dmg', r.dmg); inc(M, k + '.fc', fcMid); inc(M, k + '.ratio', r.dmg / fcMid);
        if (r.miss) inc(M, k + '.miss');
        if (r.crit) inc(M, k + '.crit');
        if (!tgt.alive) inc(M, k + '.killed');
        if (fc0.hi >= hp0) { inc(M, k + '.lethalN'); if (!tgt.alive) inc(M, k + '.lethalKilled'); }
        if (!evadeOk) inc(M, 'react.noEvadeEn');
        const kt = `reactByType.${typeOf(tgt)}.${rt}`;
        inc(M, kt + '.n'); inc(M, kt + '.dmg', r.dmg); inc(M, kt + '.fc', fcMid); if (r.miss) inc(M, kt + '.miss');
        inc(M, 'ok.totalDmg', r.dmg);
        if (!tgt.alive) {
          inc(M, 'ok.kills'); inc(M, 'ok.excess', r.dmg - hp0); inc(M, 'ok.killDmg', r.dmg);
          if (r.dmg >= hp0 * 1.5) inc(M, 'ok.big');
          if (r.dmg >= hp0 * 2) inc(M, 'ok.huge');
        }
      }
    }
    if (log) {
      const rName = rt === 'counter' ? `反撃（${reaction.weapon.name}）` : rt === 'guard' ? '防御' : rt === 'evade' ? `回避（EN${enD0}→${tgt.en}）` : 'なし';
      const res = r.miss ? 'ミス' : `${r.crit ? 'クリティカル ' : '命中 '}${r.dmg}ダメージ`;
      line.push(`${w.name}（${CAT_NAME[cat].slice(0, 2)}）▶ ${tag(tgt)}`
        + `｜相手の対応：${rName}`
        + `｜パワー${R0(pUsed * 100)}%${spec.cap < 0.999 ? `（EN不足で上限${R0(spec.cap * 100)}%）` : ''} クリ値${R0(m.c)}（ミス<${R0(spec.missEnd)}・クリ≧${spec.critStart}）`
        + `→ ${res}［対応なしの見こみ ${fc0.lo}〜${fc0.hi}］`
        + `｜${tag(tgt)} HP${hp0}→${tgt.hp}${tgt.isBase || tgt.alive ? '' : ' 撃墜'}｜自分EN${enA0}→${att.en}`
        + (r.pincer ? '｜挟み撃ち' : '')
        + (r.splash.length ? '｜まきぞえ：' + r.splash.map((s) => `${tag(s.unit)} −${s.dmg}${s.unit.alive ? '' : ' 撃墜'}`).join('、') : '') + fxText(r));
    }
    if (st.winner >= 0) return;
    if (A.evadeStepOk(r, reaction, tgt)) {       // 回避に成功 → 一歩動ける
      G.stepChances++;
      const x0 = tgt.x, y0 = tgt.y;
      const d = A.aiEvadeStep(st, tgt, att, A.evadeReach(st, tgt), rng);
      if (d) {
        if (!A.canStand(st, tgt, d.x, d.y)) throw new Error('回避ステップで立てない場所を選んだ: ' + tgt.name);
        tgt.x = d.x; tgt.y = d.y; G.steps++;
        if (log) line.push(`\n      ↳ 回避ステップ：${tag(tgt)} (${R0(x0)},${R0(y0)})→(${R0(d.x)},${R0(d.y)})`);
      }
    }
    if (rt === 'counter' && tgt.hp > 0 && att.alive) {
      const cw = reaction.weapon;
      if (A.weaponState(tgt, cw, false) === 'ok' && A.canHit(st, tgt, cw, att)) {
        const none = { type: 'none' };
        const spec2 = A.meterSpec(st, tgt, cw, att, none);
        const m2 = tgt.isBase ? { p: 0.5, c: 70 } : metersFor(st, spec2, att, none, spec2.cap * 0.7, rng, pd);
        const hpA0 = att.hp, enT0 = tgt.en;
        const r2 = A.resolveAttack(st, tgt, cw, att, m2.p, m2.c, none);
        noteKills(r2, tgt.side, 'counter');
        if (M) noteFx(tgt, cw, r2);
        if (!tgt.isBase) G.recv[tgt.side].cDmg += r2.dmg;
        if (M) {
          if (tgt.isBase) { inc(M, 'base.counter.n'); inc(M, 'base.counter.dmg', r2.dmg); if (!att.alive) inc(M, 'base.counter.kill'); } else {
            inc(M, 'react.counter.cDone'); inc(M, 'react.counter.cDmg', r2.dmg);
            if (r2.miss) inc(M, 'react.counter.cMiss');
            if (!att.alive) inc(M, 'react.counter.cKill');
            inc(M, `reactByType.${typeOf(tgt)}.counter.cDone`); inc(M, `reactByType.${typeOf(tgt)}.counter.cDmg`, r2.dmg);
          }
        }
        if (log) {
          line.push(`\n      ↳ 反撃：${tag(tgt)} ${cw.name}｜パワー${R0(A.clamp(m2.p, 0, spec2.cap) * 100)}% クリ値${R0(m2.c)}`
            + `→ ${r2.miss ? 'ミス' : (r2.crit ? 'クリティカル ' : '命中 ') + r2.dmg + 'ダメージ'}｜${tag(att)} HP${hpA0}→${att.hp}${att.alive ? '' : ' 撃墜'}`
            + (tgt.isBase ? '' : `｜${tag(tgt)} EN${enT0}→${tgt.en}`) + fxText(r2));
        }
      } else if (M && !tgt.isBase) inc(M, 'react.counter.cLost');   // 反撃を選んだが、撃てなくなった
    } else if (M && rt === 'counter' && !tgt.isBase) inc(M, 'react.counter.cDead');   // 反撃を選んだが、先にやられた
  };

  const maxTurns = o.maxTurns || 60;
  if (log) log.push('はじまり　' + statusLine());
  let tb = 1;
  // 番のはじめ（EN回復・修理・補給・制圧の点）。ふつうは自分のフェイズのはじめ。交互行動の実験では、ラウンドのはじめに両軍ぶん
  const phaseStart = () => {
    const ev = A.beginPhase(st);
    tb = Math.min(st.turn, 20);
    for (const e of ev) {
      if (e.why.includes('補給')) G.supply++;
      if (e.why.includes('修理')) G.baseHeal++;
    }
    G.pointTurns[st.side] += ev.points.length;
    if (log && ev.points.length) log.push(`  制圧：${sideName(st.side)} +${ev.points.length}（青${st.score[0]}−赤${st.score[1]}）`);
    if (M) {
      for (const u of st.units) {
        if (!u.alive || u.side !== st.side) continue;
        inc(M, `enTurn.${tb}.sum`, u.en / u.maxEn); inc(M, `enTurn.${tb}.n`);
        inc(M, `enType.${u.def.type}.sum`, u.en / u.maxEn); inc(M, `enType.${u.def.type}.n`);
      }
    }
    if (log) {
      log.push(`\n── ターン${st.turn} ${sideName(st.side)}の番 ──　${statusLine()}`);
      const hs = ev.filter((e) => e.why.length).map((e) => `${e.unit.name}${e.hp ? ' HP+' + e.hp : ''}${e.en ? ' EN+' + e.en : ''}（${e.why.join('・')}）`);
      if (hs.length) log.push('  回復：' + hs.join('、'));
    }
  };
  // いまの番（st.side）の、まだ動いていない機体から1機えらんで行動させる。動かした機体を返す（いなければ null）
  const activate = () => {
      const units = st.units.filter((u) => u.alive && u.side === st.side && !u.done);
      if (!units.length) return null;
      const threat = A.threatField(st, st.side);
      let best = null;
      for (const u of units) { const pl = planFor(st, u, rng, threat, pol[st.side]); if (!best || pl.score > best.score) best = pl; }
      const u = best.unit;
      const x0 = u.x, y0 = u.y, nf0 = nearestFoe(st, u, u.x, u.y);
      G.act[u.side]++;
      if (M) {
        const kind = best.attack ? (best.attack.support ? 'support' : best.stay ? 'stayAtk' : 'moveAtk') : best.stay ? 'stayOnly' : 'moveOnly';
        inc(M, 'act.n'); inc(M, 'act.' + kind); inc(M, `actByTurn.${tb}.n`); inc(M, `actByTurn.${tb}.${kind}`);
        inc(M, `actByType.${u.def.type}.n`); inc(M, `actByType.${u.def.type}.${kind}`);
        let strong = u.def.weapons[0];
        for (const w of u.def.weapons) if (!A.isSupport(w) && (A.isSupport(strong) || w.pow > strong.pow)) strong = w;
        if (u.en < strong.en[0]) inc(M, 'en.strongNoEn');
        if (u.en < strong.en[1]) inc(M, 'en.strongNotFull');
        if (u.def.weapons.every((w) => u.en < w.en[0])) inc(M, 'en.allNoEn');
        if (u.en < A.EVADE_EN) inc(M, 'en.noEvade');
        if (!u.fly) {
          const b = blockedInfo(st, u, best.reach);
          inc(M, 'block.acts'); inc(M, 'block.freeCells', b.freeN); inc(M, 'block.lostCells', b.lost);
          if (b.lost > 0) inc(M, 'block.any');
          if (b.freeN && b.lost / b.freeN >= 0.1) inc(M, 'block.big');
          if (b.atkLost) {
            inc(M, 'block.atkLost');
            if (!best.attack) {
              inc(M, 'block.atkLostNoAtk');
              if (!anyAttackSpot(st, u, best.reach)) inc(M, 'block.atkDenied');   // ふさがれたせいで、攻撃できる場所が1つもなかった
            }
          }
        }
      }
      if (!best.stay) {
        if (!A.canStand(st, u, best.x, best.y)) throw new Error('立てない場所を選んだ: ' + u.name);
        u.x = best.x; u.y = best.y; u.moved = true;
      }
      const line = [];
      if (log) {
        const nf1 = nearestFoe(st, u, u.x, u.y);
        const mv = best.stay ? `(${R0(x0)},${R0(y0)}) で動かず` : `(${R0(x0)},${R0(y0)})→(${R0(u.x)},${R0(u.y)}) 移動${R0(A.dist(x0, y0, u.x, u.y))}`;
        const where = (!u.fly && A.inForest(st.map, u.x, u.y) ? '［森］' : '') + (A.supplyAt(st.map, u.x, u.y, u.side) ? '［補給ポッド］' : '') + (A.pointAt(st.map, u.x, u.y) ? '［制圧ポイント］' : '')
          + (A.dist(u.x, u.y, st.bases[u.side].x, st.bases[u.side].y) <= A.BASE_HEAL_R ? '［基地のそば］' : '');
        line.push(`  ${tag(u)}（${A.TYPE_NAME[u.def.type]}${u.def.rarity}）${mv}${where}`
          + (nf0.unit ? `｜最寄りの敵 ${nf0.unit.name}まで ${R0(nf0.d)}→${R0(nf1.d)}` : '') + '｜');
      }
      if (best.attack && best.attack.support) support(u, best.attack, log ? line : null);
      else if (best.attack) exchange(u, best.attack.w, best.attack.t, best.attack.p, line);
      else if (log) line.push(`攻撃なし（HP${u.hp}/${u.maxHp} EN${u.en}/${u.maxEn}）`);
      if (log) log.push(line.join(''));
      u.done = true;
      if (M && u.alive) {
        inc(M, 'end.n');
        if (!u.fly) inc(M, 'end.ground');
        if (!u.fly && A.inForest(st.map, u.x, u.y)) inc(M, 'end.forest');
        if (A.supplyAt(st.map, u.x, u.y, u.side)) inc(M, 'end.supply');
        if (A.pointAt(st.map, u.x, u.y)) inc(M, 'end.point');
        if (A.dist(u.x, u.y, st.bases[u.side].x, st.bases[u.side].y) <= A.BASE_HEAL_R) inc(M, 'end.baseHeal');
      }
      noteLead();
      return u;
  };
  const noteLeadAt = () => {
    if (![2, 4, 6, 8].includes(st.turn)) return;
    const d = hpFracOf(st, 0) - hpFracOf(st, 1);
    G.leadAt[st.turn] = d > 0.03 ? 0 : d < -0.03 ? 1 : -1;
  };
  if (!ALT) {
    // 本番と同じ：自分のフェイズに全機を動かしてから、相手のフェイズへ
    while (st.winner < 0 && st.turn <= maxTurns) {
      phaseStart();
      for (let n = 0; n < 6 && st.winner < 0; n++) if (!activate()) break;
      if (st.winner < 0) {
        if (st.side === 1) noteLeadAt();
        A.endPhase(st);
      }
    }
  } else {
    /* 実験「交互行動」（MT_ALT=1：毎ラウンド青から／2：ラウンドごとに先手を入れかえる）
       ラウンドのはじめに両軍のEN回復・修理・制圧の点 → 青1機・赤1機・青1機…と1機ずつ交互に動かす（機数が多い側は、最後にのこりを続けて動かす）
       → 全機が動いたらラウンド終了。状態異常は「かけられた機体が、自分の行動を終えたとき」に1つ減る。 */
    const tick = (u) => { for (const k of A.STATUS_ORDER) if (u.status[k] && --u.status[k] <= 0) { delete u.status[k]; A.refreshStatus(u); } };
    while (st.winner < 0 && st.turn <= maxTurns) {
      const first = ALT === 2 ? (st.turn - 1) % 2 : 0;
      for (const sd of [first, 1 - first]) { st.side = sd; phaseStart(); }
      let sd = first, pass = 0;
      while (st.winner < 0 && pass < 2) {
        st.side = sd;
        const u = activate();
        if (u) { pass = 0; if (u.alive) tick(u); } else pass++;
        sd = 1 - sd;
      }
      if (st.winner >= 0) break;
      noteLeadAt();
      if (st.turn >= A.TURN_LIMIT) {              // 判定（制圧の点 → のこり戦力）。両軍とも、最後にもう一度だけ点を数える
        A.scorePoints(st, 0); A.scorePoints(st, 1);
        const sc = st.score, sa = A.strengthOf(st, 0), sb = A.strengthOf(st, 1);
        st.winner = sc[0] !== sc[1] ? (sc[0] > sc[1] ? 0 : 1) : sa >= sb ? 0 : 1;
        st.winReason = sc[0] !== sc[1] ? 'points' : 'strength';
        break;
      }
      st.turn++;
    }
  }
  if (log) {
    log.push(`\n■ 決着：${st.winner < 0 ? '時間切れ（引き分け）' : sideName(st.winner) + 'の勝ち（' + ({ base: '基地破壊', wipe: '全滅', points: '判定：制圧の点', strength: '判定：のこり戦力' })[st.winReason] + '）'}／制圧 青${st.score[0]}−赤${st.score[1]}／ターン${st.turn}／攻撃${G.attacks}回`);
    log.push('  おわり　' + statusLine());
  }
  return { st, G };
}

// ---------- 試合の組み合わせ（種から決まる） ----------
let POOL = null;
const pool = () => POOL || (POOL = A.listTeams(9000));
function setupFor(seed, k) {
  const rng = A.makeRng((seed + k * 1000003) >>> 0);
  return { mapId: A.MAPS[k % A.MAPS.length].id, a: A.pickTeam(pool(), rng), b: A.pickTeam(pool(), rng), s1: rng.int(1e9) + 1, s2: rng.int(1e9) + 1 };
}

// metrics の1人ぶん
function runMetricsShare(job) {
  const M = {}, games = [];
  for (let i = job.first; i < job.n; i += job.step) {
    const su = setupFor(job.seed, i);
    const teams = [su.a, su.b];
    const { st, G } = playGame({ mapId: su.mapId, teams, seed: su.s1, M });
    const w = st.winner, turns = st.turn;
    inc(M, 'games.n'); inc(M, 'games.turns', turns); inc(M, 'games.turnHist.' + Math.min(turns, 25)); inc(M, 'games.attacks', G.attacks);
    inc(M, w < 0 ? 'games.draw' : 'games.win' + w);
    if (w >= 0) inc(M, 'games.reason.' + st.winReason);
    inc(M, `map.${su.mapId}.n`); inc(M, `map.${su.mapId}.turns`, turns); if (w >= 0) inc(M, `map.${su.mapId}.win${w}`);
    if (w >= 0) inc(M, `map.${su.mapId}.reason.${st.winReason}`);
    inc(M, 'games.supply', G.supply); inc(M, 'games.baseHeal', G.baseHeal);
    inc(M, 'games.pincers', G.pincers); inc(M, 'games.steps', G.steps); inc(M, 'games.stepChances', G.stepChances);
    inc(M, 'games.points', st.score[0] + st.score[1]); if (st.score[0] + st.score[1] > 0) inc(M, 'games.withPoints');
    if (G.supply) inc(M, 'games.withSupply');
    if (G.firstAtk >= 0 && w >= 0) { inc(M, 'flow.firstAtk.n'); inc(M, 'flow.firstAtk.side' + G.firstAtk); if (G.firstAtk === w) inc(M, 'flow.firstAtk.wins'); }
    if (G.firstKill >= 0 && w >= 0) { inc(M, 'flow.firstKill.n'); inc(M, 'flow.firstKill.side' + G.firstKill); if (G.firstKill === w) inc(M, 'flow.firstKill.wins'); }
    inc(M, 'flow.leadChanges', G.leadChanges); inc(M, 'flow.leadHist.' + Math.min(G.leadChanges, 6));
    let deficit = 0;
    if (w >= 0) {
      deficit = w === 0 ? Math.max(0, -G.minDiff) : Math.max(0, G.maxDiff);
      inc(M, 'flow.deficit.n'); inc(M, 'flow.deficit.sum', deficit);
      if (deficit >= 0.1) inc(M, 'flow.deficit.ge10');
      if (deficit >= 0.2) inc(M, 'flow.deficit.ge20');
      if (deficit >= 0.3) inc(M, 'flow.deficit.ge30');
      for (const t in G.leadAt) {
        inc(M, `flow.leadAt.${t}.n`);
        if (G.leadAt[t] < 0) inc(M, `flow.leadAt.${t}.even`); else { inc(M, `flow.leadAt.${t}.led`); if (G.leadAt[t] === w) inc(M, `flow.leadAt.${t}.leaderWins`); }
      }
    }
    const bd = G.baseDmg[0] + G.baseDmg[1];
    if (bd > 0) inc(M, 'base.gamesDamaged');
    inc(M, 'base.dmgTotal', bd);
    const sz = `${su.a.length}v${su.b.length}`;
    inc(M, `size.${sz}.n`); if (w === 0) inc(M, `size.${sz}.w0`); if (w === 1) inc(M, `size.${sz}.w1`);
    for (let s = 0; s < 2; s++) {
      const k = 'teamSize.' + teams[s].length;
      inc(M, k + '.n'); if (w === s) inc(M, k + '.wins');
    }
    games.push({ i, map: su.mapId, teams, winner: w, reason: st.winReason, turns, attacks: G.attacks, firstAtk: G.firstAtk, firstKill: G.firstKill,
      leadChanges: G.leadChanges, deficit: +deficit.toFixed(3), baseDmg: G.baseDmg, supply: G.supply });
  }
  return { M, games };
}
// policies の1人ぶん（1つの方針）
function runPolicyShare(job) {
  const pol = POL_BY_KEY[job.pol];
  const S = {};
  const pairs = Math.ceil(job.n / 2);
  for (let k = job.first; k < pairs; k += job.step) {
    const su = setupFor(job.seed, k);
    for (let g = 0; g < 2; g++) {
      const ps = g;   // 方針の側（0=先手, 1=後手）。方針の編成はいつも su.a
      const teams = ps === 0 ? [su.a, su.b] : [su.b, su.a];
      const { st, G } = playGame({ mapId: su.mapId, teams, seed: g ? su.s2 : su.s1, pol: ps === 0 ? [pol, BASE] : [BASE, pol] });
      const w = st.winner, side = ps === 0 ? 'first' : 'second';
      inc(S, 'n'); inc(S, 'turns', st.turn); inc(S, side + '.n'); inc(S, `map.${su.mapId}.n`);
      if (w < 0) inc(S, 'draws');
      else if (w === ps) { inc(S, 'wins'); inc(S, side + '.wins'); inc(S, `map.${su.mapId}.wins`); inc(S, 'winBy.' + st.winReason); } else inc(S, 'lossBy.' + st.winReason);
      const me = G.recv[ps], op = G.recv[1 - ps];
      inc(S, 'me.recvN', me.n); inc(S, 'me.recvDmg', me.dmg); inc(S, 'me.recvMiss', me.miss); inc(S, 'me.cDmg', me.cDmg);
      inc(S, 'op.recvN', op.n); inc(S, 'op.recvDmg', op.dmg); inc(S, 'op.recvMiss', op.miss); inc(S, 'op.cDmg', op.cDmg);
      inc(S, 'me.atk', G.atk[ps]); inc(S, 'op.atk', G.atk[1 - ps]);
      inc(S, 'me.baseDmgDealt', G.baseDmg[1 - ps]); inc(S, 'op.baseDmgDealt', G.baseDmg[ps]);
    }
  }
  return { S };
}

function runParallel(jobs) {
  return Promise.all(jobs.map((job) => new Promise((resolve, reject) => {
    const w = fork(__filename, ['--worker', JSON.stringify(job)]);
    let got = null;
    w.on('message', (m) => { got = m; });
    w.on('error', reject);
    w.on('exit', (c) => (got ? resolve(got) : reject(new Error('worker が結果を返さずに終わった (code ' + c + ')'))));
  })));
}

// ---------- 表にする ----------
const pct = (a, b, d) => (b ? (100 * (a || 0) / b).toFixed(d === undefined ? 1 : d) + '%' : '—');
const avg = (a, b, d) => (b ? ((a || 0) / b).toFixed(d === undefined ? 2 : d) : '—');
const err = (n) => (n ? '±' + (100 * Math.sqrt(0.25 / n)).toFixed(1) + '%' : '');
const pad = (s, n) => { s = String(s); let w = 0; for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1; return s + ' '.repeat(Math.max(0, n - w)); };

function metricsReport(M, meta) {
  const L = [];
  const g = M.games, N = g.n;
  const dec = N - (g.draw || 0);
  L.push(`「メカ・タクティクス」基準の数字（CPU「ふつう」どうし／コスト9000以上の編成／4マップ均等）　試合数 ${N}　種 ${meta.seed}`);
  L.push(`誤差のめやす（勝率など割合）: ${err(N)}（${N}試合）`);
  L.push('');
  L.push('■ A. 試合の長さ');
  L.push(`  平均ターン ${avg(g.turns, N)}　1試合あたり攻撃 ${avg(g.attacks, N, 1)}回　行動 ${avg(M.act.n, N, 1)}回　ターン上限（${A.TURN_LIMIT}）まで行って判定 ${pct(((g.reason || {}).points || 0) + ((g.reason || {}).strength || 0), N)}`);
  const th = g.turnHist || {};
  const band = (lo, hi) => { let c = 0; for (const k in th) if (+k >= lo && +k <= hi) c += th[k]; return c; };
  L.push(`  ターン数の分布: 〜6: ${pct(band(0, 6), N)}　7〜9: ${pct(band(7, 9), N)}　10〜12: ${pct(band(10, 12), N)}　13〜16: ${pct(band(13, 16), N)}　17〜: ${pct(band(17, 99), N)}`);
  L.push(`  勝ち方: 全滅 ${pct((g.reason || {}).wipe, dec)}　基地破壊 ${pct((g.reason || {}).base, dec)}　判定（制圧の点） ${pct((g.reason || {}).points, dec)}　判定（のこり戦力） ${pct((g.reason || {}).strength, dec)}（決着 ${dec}試合）`);
  L.push(`  制圧ポイント: 1試合あたり 合計 ${avg(g.points, N)}点（1点でも入った試合 ${pct(g.withPoints, N)}）　挟み撃ち: 1試合あたり ${avg(g.pincers, N)}回（攻撃の ${pct(g.pincers, g.attacks)}）　回避ステップ: 機会 ${avg(g.stepChances, N)}回・動いた ${avg(g.steps, N)}回`);
  L.push('');
  L.push('■ B. 行動の中身（1機の1回の行動＝1件）');
  const a = M.act;
  L.push(`  行動 ${a.n}件: 移動して攻撃 ${pct(a.moveAtk, a.n)}　その場で攻撃 ${pct(a.stayAtk, a.n)}　修理・補給 ${pct(a.support, a.n)}　移動だけ ${pct(a.moveOnly, a.n)}　何もしない ${pct(a.stayOnly, a.n)}`);
  L.push('  ターン別「攻撃しなかった行動」の割合（かっこ内は行動の件数）:');
  let row = '   ';
  for (let t = 1; t <= 20; t++) {
    const b = (M.actByTurn || {})[t]; if (!b) continue;
    row += ` T${t}${t === 20 ? '+' : ''}: ${pct((b.moveOnly || 0) + (b.stayOnly || 0), b.n, 0)}(${b.n})`;
    if (t % 7 === 0) { L.push(row); row = '   '; }
  }
  if (row.trim()) L.push(row);
  L.push('  タイプ別（行動のうち攻撃した割合）: ' + A.TYPE_ORDER.map((t) => { const b = (M.actByType || {})[t] || {}; return `${A.TYPE_NAME[t]} ${pct((b.moveAtk || 0) + (b.stayAtk || 0), b.n, 0)}`; }).join('　'));
  L.push('');
  L.push('■ C. 武器の種類（攻撃 ' + M.atk.n + '回。反撃はふくまない）');
  L.push('  ' + pad('種類', 30) + pad('回数の割合', 12) + pad('ダメージの割合', 16) + pad('平均ダメージ', 14) + pad('ミス率', 9) + 'クリティカル率');
  let dmgAll = 0; for (const c in M.atk.cat) dmgAll += M.atk.cat[c].dmg || 0;
  for (const c of ['melee', 'rangedMove', 'heavy']) {
    const b = M.atk.cat[c] || {};
    L.push('  ' + pad(CAT_NAME[c], 30) + pad(pct(b.n, M.atk.n), 12) + pad(pct(b.dmg, dmgAll), 16) + pad(avg(b.dmg, b.n, 1), 14) + pad(pct(b.miss, b.n), 9) + pct(b.crit, b.n));
  }
  L.push(`  全体: ミス ${pct(M.atk.miss, M.atk.n)}　クリティカル ${pct(M.atk.crit, M.atk.n)}　基地への攻撃 ${pct((M.base.atk || {}).n, M.atk.n)}`);
  L.push('  タイプ別の武器えらび: ' + A.TYPE_ORDER.map((t) => { const b = (M.atk.byType || {})[t] || {}; return `${A.TYPE_NAME[t]}（格闘${pct(b.melee, b.n, 0)}/射撃${pct(b.rangedMove, b.n, 0)}/重火器${pct(b.heavy, b.n, 0)}・平均${avg(b.dmg, b.n, 1)}）`; }).join(' '));
  L.push('');
  L.push('■ D. 攻撃された側の対応（機体が攻撃された回数。基地はのぞく）');
  const rs = M.react; const rn = (rs.counter.n || 0) + (rs.guard.n || 0) + (rs.evade.n || 0);
  L.push('  ' + pad('対応', 8) + pad('回数', 8) + pad('割合', 9) + pad('平均被ダメ', 12) + pad('見こみ中央', 12) + pad('被ダメ÷見こみ', 16) + pad('ミスさせた', 12) + pad('撃墜された', 12) + '「やられそう」な時の割合→その時の撃墜率');
  for (const t of ['counter', 'guard', 'evade']) {
    const b = rs[t] || {};
    L.push('  ' + pad({ counter: '反撃', guard: '防御', evade: '回避' }[t], 8) + pad(b.n || 0, 8) + pad(pct(b.n, rn), 9) + pad(avg(b.dmg, b.n, 1), 12) + pad(avg(b.fc, b.n, 1), 12)
      + pad(avg(b.dmg, b.fc, 2), 16) + pad(pct(b.miss, b.n), 12) + pad(pct(b.killed, b.n), 12) + `${pct(b.lethalN, b.n)} → ${pct(b.lethalKilled, b.lethalN)}`);
  }
  const c = rs.counter;
  L.push(`  反撃: 選んだ ${c.n}回のうち、実際に撃てた ${pct(c.cDone, c.n)}（先にやられた ${pct(c.cDead, c.n)}・撃てなくなった ${pct(c.cLost, c.n)}）`
    + `　撃てた時の平均ダメージ ${avg(c.cDmg, c.cDone, 1)}（ミス ${pct(c.cMiss, c.cDone)}・反撃で撃墜 ${pct(c.cKill, c.cDone)}）　選んだ1回あたりの返しダメージ ${avg(c.cDmg, c.n, 1)}`);
  L.push(`  回避に必要なENが足りなかった（攻撃された時）: ${pct(rs.noEvadeEn, rn)}`);
  L.push('  タイプ別（割合：反撃/防御/回避 ｜ 被ダメ÷見こみ：反撃/防御/回避 ｜ 回避でミスさせた率 ｜ 反撃1回あたり返し）:');
  for (const t of A.TYPE_ORDER) {
    const b = (M.reactByType || {})[t]; if (!b) continue;
    const q = (k) => b[k] || {};
    const n = (q('counter').n || 0) + (q('guard').n || 0) + (q('evade').n || 0);
    L.push(`    ${pad(A.TYPE_NAME[t], 8)} ${pad(n + '回', 8)} ${pct(q('counter').n, n, 0)}/${pct(q('guard').n, n, 0)}/${pct(q('evade').n, n, 0)} ｜ `
      + `${avg(q('counter').dmg, q('counter').fc)}/${avg(q('guard').dmg, q('guard').fc)}/${avg(q('evade').dmg, q('evade').fc)} ｜ ${pct(q('evade').miss, q('evade').n)} ｜ ${avg(q('counter').cDmg, q('counter').n, 1)}`);
  }
  L.push('');
  L.push('■ E. エネルギー（EN）');
  row = '  番のはじめの平均EN割合:';
  for (let t = 1; t <= 20; t++) { const b = (M.enTurn || {})[t]; if (b) row += ` T${t}${t === 20 ? '+' : ''}:${pct(b.sum, b.n, 0)}`; }
  L.push(row);
  L.push('  タイプ別の平均EN割合: ' + A.TYPE_ORDER.map((t) => { const b = (M.enType || {})[t] || {}; return `${A.TYPE_NAME[t]} ${pct(b.sum, b.n, 0)}`; }).join('　'));
  const e = M.en || {};
  L.push(`  行動 ${a.n}件のうち: いちばん強い武器がEN不足で使えない ${pct(e.strongNoEn, a.n)}　いちばん強い武器をフルパワーで撃てない ${pct(e.strongNotFull, a.n)}　どの武器もEN不足 ${pct(e.allNoEn, a.n)}　回避のENもない ${pct(e.noEvade, a.n)}`);
  L.push(`  攻撃 ${M.atk.n}回のうち: EN不足でパワーの上限が下がっていた ${pct(M.atk.capLimited, M.atk.n)}　平均パワー ${pct(M.pow.sum, M.pow.n, 0)}　1回の平均EN ${avg(M.pow.en, M.pow.n, 1)}`);
  row = '  パワーゲージの分布:';
  for (let i = 0; i < 10; i++) row += ` ${i * 10}〜:${pct((M.pow.hist || {})[i], M.pow.n, 0)}`;
  L.push(row);
  L.push('');
  L.push('■ F. 地形');
  const en = M.end;
  L.push(`  行動を終えた場所（${en.n}件）: 森の中 ${pct(en.forest, en.n)}（飛ばない機体だけだと ${pct(en.forest, en.ground)}）　自軍の補給ポッドの上 ${pct(en.supply, en.n)}　制圧ポイントの中 ${pct(en.point, en.n)}　自軍基地の修理圏 ${pct(en.baseHeal, en.n)}`);
  L.push(`  1試合あたり: 補給でENをもらった ${avg(g.supply, N)}回（1回でも使った試合 ${pct(g.withSupply, N)}）　基地で修理 ${avg(g.baseHeal, N)}回`);
  const bl = M.block || {};
  L.push(`  敵の体でふさがれた（飛ばない機体の行動 ${bl.acts}件）: 行ける場所が少しでも減った ${pct(bl.any, bl.acts)}　1割以上減った ${pct(bl.big, bl.acts)}　平均で減った割合 ${pct(bl.lostCells, bl.freeCells)}`);
  L.push(`    ふさがれた場所からなら攻撃できた ${pct(bl.atkLost, bl.acts)}（${bl.atkLost || 0}件・1試合あたり ${avg(bl.atkLost, N)}件）　そのうち実際は攻撃せずに終わった ${bl.atkLostNoAtk || 0}件（1試合あたり ${avg(bl.atkLostNoAtk, N)}件）`);
  L.push(`    ふさがれたせいで「攻撃できる場所が1つもなかった」（敵がどいていれば攻撃できた）: ${bl.atkDenied || 0}件（1試合あたり ${avg(bl.atkDenied, N)}件）`);
  L.push('');
  L.push('■ G. 試合の流れ');
  const f = M.flow;
  L.push(`  先に攻撃した側の勝率 ${pct(f.firstAtk.wins, f.firstAtk.n)}（${f.firstAtk.n}試合。先に攻撃したのは先手 ${pct(f.firstAtk.side0, f.firstAtk.n)}）`);
  L.push(`  先に1機落とした側の勝率 ${pct(f.firstKill.wins, f.firstKill.n)}（${f.firstKill.n}試合。先に落としたのは先手 ${pct(f.firstKill.side0, f.firstKill.n)}）`);
  row = `  HP割合のリードが入れかわった回数: 平均 ${avg(f.leadChanges, N)}回　分布`;
  for (let i = 0; i <= 6; i++) row += ` ${i}${i === 6 ? '+' : ''}回:${pct((f.leadHist || {})[i], N, 0)}`;
  L.push(row);
  L.push(`  勝った側がいちばん負けていた時の差（HP割合）: 平均 ${pct(f.deficit.sum, f.deficit.n)}ポイント　10ポイント以上から逆転 ${pct(f.deficit.ge10, f.deficit.n)}　20以上 ${pct(f.deficit.ge20, f.deficit.n)}　30以上 ${pct(f.deficit.ge30, f.deficit.n)}`);
  for (const t of [2, 4, 6, 8]) {
    const b = (f.leadAt || {})[t]; if (!b) continue;
    L.push(`  ターン${t}の終わりにリードしていた側の勝率 ${pct(b.leaderWins, b.led)}（リードあり ${b.led || 0}試合・ほぼ互角 ${b.even || 0}試合）`);
  }
  L.push('');
  L.push('■ H. 基地');
  const ba = M.base;
  L.push(`  基地にダメージが入った試合 ${pct(ba.gamesDamaged, N)}　基地破壊で決着 ${pct((g.reason || {}).base, dec)}　基地への攻撃 1試合あたり ${avg((ba.atk || {}).n, N)}回（平均 ${avg((ba.atk || {}).dmg, (ba.atk || {}).n, 1)}ダメージ）`);
  L.push('  基地を攻撃したタイプ: ' + A.TYPE_ORDER.map((t) => `${A.TYPE_NAME[t]} ${pct(((ba.atk || {}).byType || {})[t], (ba.atk || {}).n, 0)}`).join('　'));
  L.push(`  基地の自動反撃: ${(ba.counter || {}).n || 0}回　平均 ${avg((ba.counter || {}).dmg, (ba.counter || {}).n, 1)}ダメージ　それで撃墜 ${(ba.counter || {}).kill || 0}機`);
  L.push('');
  L.push('■ I. 先手・後手（マップ別）');
  for (const m of A.MAPS) {
    const b = M.map[m.id]; if (!b) continue;
    const d = (b.win0 || 0) + (b.win1 || 0);
    L.push(`  ${pad(m.name, 18)} ${pad(b.n + '試合', 9)} 先手の勝率 ${pad(pct(b.win0, d), 7)} 後手 ${pad(pct(b.win1, d), 7)} ${err(d)}　平均ターン ${avg(b.turns, b.n, 1)}　基地破壊 ${pct((b.reason || {}).base, d)}`);
  }
  L.push(`  全体: 先手 ${pct(g.win0, dec)}　後手 ${pct(g.win1, dec)} ${err(dec)}`);
  L.push('');
  L.push('■ J. オーバーキル（機体への攻撃。反撃はふくまない）');
  const ok = M.ok || {};
  L.push(`  撃墜 ${ok.kills || 0}回: とどめの一撃のうち余ったダメージ ${pct(ok.excess, ok.killDmg)}　全ダメージのうち余り ${pct(ok.excess, ok.totalDmg)}　残りHPの1.5倍以上でとどめ ${pct(ok.big, ok.kills)}　2倍以上 ${pct(ok.huge, ok.kills)}`);
  const k = M.kill || {};
  L.push(`  撃墜の内訳: ふつうの攻撃 ${k.direct || 0}　反撃 ${k.counter || 0}　爆風 ${k.splash || 0}（うち味方を落とした ${k.friendly || 0}）　爆風ダメージ 敵へ ${(M.splash || {}).enemy || 0}／味方へ ${(M.splash || {}).friendly || 0}`);
  L.push('');
  L.push('■ L. 新しい仕組み（支援・妨害・突撃）');
  {
    const f = M.fx || {}, sp = M.sup || {}, g = Math.max(1, N);
    const stt = f.status || {};
    L.push(`  修理・補給: 1試合あたり ${avg(sp.n, g)}回（修理 ${sp.repair || 0}・補給 ${(sp.n || 0) - (sp.repair || 0)}）　1回の平均: なおしたHP ${avg(sp.heal, sp.repair, 1)}／使ったEN ${avg(sp.en, sp.n, 1)}　消した状態異常 ${sp.cleared || 0}`);
    L.push(`  とくべつな効果つきの攻撃 ${f.tries || 0}回: ミスで不発 ${pct(f.missed, f.tries)}　防御でふせがれた・相手が倒れた ${pct(f.blocked, f.tries)}`);
    L.push(`  状態異常（1試合あたり）: ${A.STATUS_ORDER.map((k) => `${A.STATUS_NAME[k]} ${avg(stt[k], g)}`).join('　')}　EN吸収 ${avg((f.drain || {}).n, g)}回（平均 ${avg((f.drain || {}).en, (f.drain || {}).n, 1)}）`);
    L.push(`  ふっとばし: 1試合あたり ${avg((f.push || {}).n, g)}回（平均 ${avg((f.push || {}).dist, (f.push || {}).n, 0)} さがる）　うち壁・機体・水ぎわにぶつけた ${pct((f.slam || {}).n, (f.push || {}).n)}（追加 平均 ${avg((f.slam || {}).dmg, (f.slam || {}).n, 1)}）`);
    L.push(`  貫通: 当たった ${((f.pierce || {}).shots) || 0}発のうち、まきぞえ 敵 ${((f.pierce || {}).enemy) || 0}機／味方 ${((f.pierce || {}).friendly) || 0}機`);
    L.push(`  突進: ${((f.charge || {}).n) || 0}回　平均の威力アップ ×${avg((f.charge || {}).mult, (f.charge || {}).n, 2)}`);
  }
  L.push('');
  L.push('■ K. 機数');
  L.push('  機数別の勝率: ' + Object.keys(M.teamSize || {}).sort().map((s) => `${s}機 ${pct(M.teamSize[s].wins, M.teamSize[s].n)}（${M.teamSize[s].n}）`).join('　'));
  L.push('  組み合わせ（先手の機数v後手の機数：先手の勝率）: ' + Object.keys(M.size || {}).sort().map((s) => `${s}: ${pct(M.size[s].w0, (M.size[s].w0 || 0) + (M.size[s].w1 || 0), 0)}（${M.size[s].n}）`).join('　'));
  return L.join('\n');
}
function policyRow(p, S) {
  const n = S.n, wins = (S.wins || 0) + (S.draws || 0) / 2;
  const F = S.first || {}, Sd = S.second || {};
  return '  ' + pad(p.name, 36) + pad('基準CPU', 9) + pad(n, 6) + pad(pct(wins, n) + ' ' + err(n), 16) + pad(avg(S.turns, n, 1), 8)
    + pad(pct(F.wins, F.n, 0) + '/' + pct(Sd.wins, Sd.n, 0), 12) + pad(pct((S.winBy || {}).base, S.wins, 0), 9)
    + pad(avg(S.me.recvDmg, S.me.recvN, 1) + '/' + avg(S.op.recvDmg, S.op.recvN, 1), 14) + pad(avg(S.me.atk, n, 1) + '/' + avg(S.op.atk, n, 1), 12) + (S.draws || 0);
}
const POLICY_HEAD = '  ' + pad('方針', 36) + pad('相手', 9) + pad('試合', 6) + pad('勝率（誤差）', 16) + pad('平均T', 8) + pad('先手/後手', 12)
  + pad('基地勝ち', 9) + pad('被ダメ 自/相', 14) + pad('攻撃 自/相', 12) + '引分';

// ---------- 実況ログ ----------
function teamCard(ids) {
  return ids.map((id) => {
    const d = A.UNIT_BY_ID[id];
    return `    ${d.name}（${A.TYPE_NAME[d.type]}・${d.rarity}・コスト${d.cost}）HP${d.hp} EN${d.en}(+${d.regen}) 移動${d.move} 装甲${R0(d.armor * 100)}% 回避${d.mob}${d.fly ? ' 飛行' : ''}\n`
      + d.weapons.map((w) => `        ${w.name}: ${w.kind === 'melee' ? '格闘' : '射撃'} 射程${w.min}〜${w.max} 威力${w.pow} EN${w.en[0]}〜${w.en[1]}${w.afterMove ? '' : ' 移動後×'}${w.indirect ? ' 壁ごし' : ''}${w.blast ? ' 爆風' + w.blast : ''}`).join('\n');
  }).join('\n');
}
function runLogs(outDir, seed) {
  const types = (t) => t.map((id) => A.UNIT_BY_ID[id].type);
  const wants = [
    { file: 'log-1-2機vs3機-荒野.txt', mapId: 'wasteland', title: '① 2機 vs 3機', ok: (a, b) => a.length === 2 && b.length === 3 },
    { file: 'log-2-4機vs2機-峡谷.txt', mapId: 'canyon', title: '② 4機 vs 2機', ok: (a, b) => a.length === 4 && b.length === 2 },
    { file: 'log-3-砲撃と機動-大河.txt', mapId: 'river', title: '③ 砲撃型・機動型をふくむ', ok: (a, b) => a.length === 3 && b.length === 3 && types(a).includes('arty') && types(b).includes('mobile') && types(a).includes('guard') },
    { file: 'log-4-支援と妨害と突撃-廃都市.txt', mapId: 'city', title: '④ 支援型・妨害型・突撃型をふくむ', ok: (a, b) => a.length >= 3 && b.length >= 3 && types(a).includes('support') && types(a).includes('assault') && types(b).includes('jammer') },
  ];
  const out = [];
  wants.forEach((wn, wi) => {
    const rng = A.makeRng(seed + 31 * (wi + 1));
    let a, b;
    for (let i = 0; i < 20000; i++) { a = A.pickTeam(pool(), rng); b = A.pickTeam(pool(), rng); if (wn.ok(a, b)) break; }
    const mapId = A.MAPS.some((m) => m.id === wn.mapId) ? wn.mapId : A.MAPS[wi % A.MAPS.length].id;
    const log = [];
    const { st } = playGame({ mapId, teams: [a, b], seed: rng.int(1e9) + 1, log });
    const map = st.map;
    const head = [`${wn.title}　マップ：${map.name}　（CPU「ふつう」どうし。青軍が先手）`,
      `  青軍（先手）コスト${A.teamCost(a)}:\n${teamCard(a)}`, `  赤軍（後手）コスト${A.teamCost(b)}:\n${teamCard(b)}`,
      `  基地: 青(${map.bases[0].x},${map.bases[0].y}) 赤(${map.bases[1].x},${map.bases[1].y}) HP${st.bases[0].maxHp}　補給ポイント: ${map.supplies.map((s) => `(${s.x},${s.y})`).join(' ')}`,
      '  読み方: 1行＝1機の1回の行動。「最寄りの敵まで A→B」は動く前→動いた後の中心どうしの距離。', ''];
    const file = path.join(outDir, wn.file);
    fs.writeFileSync(file, head.concat(log).join('\n') + '\n');
    out.push(file);
  });
  return out;
}

// ---------- 入口 ----------
function parseArgs(argv) {
  const o = { mode: argv[0] || 'metrics', n: 0, out: process.env.PLAYTEST_OUT || path.join(os.tmpdir(), 'mecha-playtest'), jobs: 4, seed: 20261203, only: null };
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out') o.out = argv[++i];
    else if (a === '--jobs') o.jobs = Math.max(1, Math.min(4, +argv[++i] || 4));
    else if (a === '--seed') o.seed = +argv[++i] || o.seed;
    else if (a === '--only') o.only = argv[++i].split(',');
    else if (/^\d+$/.test(a)) o.n = +a;
  }
  return o;
}
async function main() {
  const o = parseArgs(process.argv.slice(2));
  fs.mkdirSync(o.out, { recursive: true });
  const t0 = Date.now();
  if (o.mode === 'metrics') {
    const n = o.n || 400;
    const parts = await runParallel(Array.from({ length: o.jobs }, (_, j) => ({ mode: 'metrics', first: j, step: o.jobs, n, seed: o.seed })));
    const M = {}; let games = [];
    for (const p of parts) { merge(M, p.M); games = games.concat(p.games); }
    games.sort((x, y) => x.i - y.i);
    const rep = metricsReport(M, { seed: o.seed });
    fs.writeFileSync(path.join(o.out, 'metrics.json'), JSON.stringify({ seed: o.seed, n, totals: M, games }));
    fs.writeFileSync(path.join(o.out, 'metrics-report.txt'), rep + '\n');
    console.log(rep);
    console.log(`\n（${((Date.now() - t0) / 1000).toFixed(0)}秒）　${path.join(o.out, 'metrics.json')}　${path.join(o.out, 'metrics-report.txt')}`);
  } else if (o.mode === 'policies') {
    const n = o.n || 120;
    const list = POLICIES.filter((p) => !o.only || o.only.includes(p.key));
    const lines = [`方針くらべ（各方針 vs 基準CPU「ふつう」。同じ編成・同じマップで先手と後手を入れかえて2試合ずつ）　種 ${o.seed}`,
      '  勝率は引き分けを0.5勝として数える。誤差は ±√(0.25/n)。「被ダメ」は攻撃を1回受けるごとの平均ダメージ、「攻撃」は1試合あたりの攻撃回数。', POLICY_HEAD];
    console.log(lines.join('\n'));
    const all = {};
    const file = path.join(o.out, 'policies.json');
    if (o.only && fs.existsSync(file)) { try { Object.assign(all, JSON.parse(fs.readFileSync(file, 'utf8')).results); } catch (e) { /* 読めなければ作り直す */ } }
    for (const p of list) {
      const parts = await runParallel(Array.from({ length: o.jobs }, (_, j) => ({ mode: 'policy', pol: p.key, first: j, step: o.jobs, n, seed: o.seed })));
      const S = {};
      for (const q of parts) merge(S, q.S);
      all[p.key] = { key: p.key, name: p.name, policy: p, stats: S };
      const r = policyRow(p, S);
      lines.push(r); console.log(r);
      fs.writeFileSync(file, JSON.stringify({ seed: o.seed, n, results: all }));
    }
    fs.writeFileSync(path.join(o.out, 'policies-report.txt'), lines.join('\n') + '\n');
    console.log(`\n（${((Date.now() - t0) / 1000).toFixed(0)}秒）　${file}　${path.join(o.out, 'policies-report.txt')}`);
  } else if (o.mode === 'logs') {
    for (const f of runLogs(o.out, o.seed)) console.log(f);
  } else if (o.mode === 'selfcheck') {
    // myPlan('copy') が本物の aiPlan と同じ答えになるか（同じ乱数で）
    let checked = 0, diff = 0;
    for (let k = 0; k < 6; k++) {
      const su = setupFor(o.seed, k);
      const st = A.createBattle({ mapId: su.mapId, teams: [su.a, su.b], controls: ['cpu', 'cpu'], level: 1 });
      const rng = A.makeRng(su.s1);
      for (let turn = 0; turn < 5 && st.winner < 0; turn++) {
        A.beginPhase(st);
        const threat = A.threatField(st, st.side);
        for (const u of st.units.filter((x) => x.alive && x.side === st.side)) {
          const s = rng.int(1e9) + 1;
          const p1 = A.aiPlan(st, u, A.makeRng(s), threat), p2 = myPlan(st, u, A.makeRng(s), threat, 'copy');
          checked++;
          if (p1.x !== p2.x || p1.y !== p2.y || p1.score !== p2.score || !!p1.attack !== !!p2.attack || (p1.attack && (p1.attack.w !== p2.attack.w || p1.attack.t !== p2.attack.t || p1.attack.p !== p2.attack.p))) diff++;
          if (!p1.stay) { u.x = p1.x; u.y = p1.y; }
        }
        A.endPhase(st);
      }
    }
    console.log(`作戦の写し: ${checked}件を比べて、ちがい ${diff}件`);
    if (diff) process.exit(1);
  } else {
    console.log('使い方: node test/playtest.js [metrics|policies|logs|selfcheck] [試合数] [--out DIR] [--jobs N] [--seed S] [--only キー,キー]');
    console.log('方針のキー: ' + POLICIES.map((p) => p.key).join(', '));
  }
}

if (process.argv[2] === '--worker') {
  const job = JSON.parse(process.argv[3]);
  const res = job.mode === 'metrics' ? runMetricsShare(job) : runPolicyShare(job);
  process.send(res, () => process.exit(0));
} else {
  main().catch((e) => { console.error(e); process.exit(1); });
}
