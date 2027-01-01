// テスト共通：画面なしのルール部分（core / data / geom / rules / meta / ai）を読みこむ
const fs = require('fs'), vm = require('vm'), path = require('path');
const FILES = ['core.js', 'data.js', 'geom.js', 'rules.js', 'meta.js', 'ai.js'];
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
const code = applyOverrides(FILES.map((f) => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n'));
const ctx = vm.createContext({ console });
vm.runInContext(code + `
this.API = { WORLD_W, WORLD_H, CELL, GW, GH, BASE_R, BASE_HP, EVADE_EN, MISS_BASE, CRIT_MULT, STAND_GAP, SUPPLY_R, SUPPLY_FRAC, supplyGain, GUARD_DMG, BASE_HEAL_R, BASE_HEAL_FRAC, BASE_HEAL_WAIT, BASE_HEAL_NEED,
  POINT_R, TURN_LIMIT, PINCER_R, PINCER_DMG, EVADE_STEP, POWER_SPEED, CRIT_PERIOD,
  pointAt, pointHolder, scorePoints, judge, strengthOf, canRepair, pincerAlly, meterSpeedAt, critPeriod, evadeStepOk, evadeReach, aiEvadeStep,
  SLOW_MOVE, JAM_MISS, EXPOSE_DMG, SLAM_DMG, PIERCE_DMG, CHARGE_MAX, STATUS_ORDER, STATUS_NAME,
  UNIT_DEFS, UNIT_BY_ID, MAPS, BASE_GUN, AI_LEVELS, makeRng, dist, clamp, TEAM_BUDGET, TEAM_MAX, teamCost, teamProblem, listTeams, pickTeam,
  TYPE_ORDER, TYPE_NAME, RARITY_ORDER, RARITY_NAME, GACHA, STARTERS, START_COINS, REWARD, newSave, cleanSave, ownedIds, ownedCount, rollRarity, gachaPull, battleReward, cpuTeamFor,
  shapeDist, segHitsShape, losClear, inForest, supplyAt, staticMask, maskAt, computeReach, distField, cellOf,
  createBattle, beginPhase, endPhase, canStand, weaponState, hitCheck, canHit, enemiesOf, counterChoices,
  meterSpec, hitResult, damageOf, damageTo, chargeMult, forecast, resolveAttack, resolveSupport, supportTargets, supportNeed, supportAmount, supportCap, isSupport,
  hasStatus, addStatus, clearStatus, pushDest, pierceTargets, payReaction, baseReaction, checkWinner, powMult, enCost,
  threatField, aiPlan, aiReaction, aiMeters, aiScoreAttack, aiScoreSupport };`, ctx);
module.exports = ctx.API;

/* CPUどうしで1試合を最後まで進める（画面なし）。
   画面つきの本番（game.js）と同じ順番： 作戦 → 移動 → 対応を選ぶ → メーター → 決着 → 反撃 */
module.exports.simulate = function simulate(o) {
  const A = ctx.API;
  const rng = A.makeRng(o.seed || 1);
  const st = A.createBattle({ mapId: o.mapId, teams: o.teams, controls: ['cpu', 'cpu'], level: o.level === undefined ? 1 : o.level });
  const log = { attacks: 0, misses: 0, crits: 0, counters: 0, guards: 0, evades: 0, supports: 0, healed: 0, statuses: 0, pushes: 0, slams: 0, pierced: 0, pincers: 0, steps: 0, repairs: 0, pods: 0 };
  const note = (r) => { log.statuses += r.statusOn.length; if (r.push) { log.pushes++; if (r.push.blocked) log.slams++; } log.pierced += r.splash.filter((s) => s.pierce).length; };
  const exchange = (att, w, tgt, wantP) => {
    const reaction = tgt.isBase ? A.baseReaction(st, tgt, att) : A.aiReaction(st, tgt, att, w, rng);
    A.payReaction(tgt, reaction);
    if (reaction.type === 'guard') log.guards++;
    if (reaction.type === 'evade') log.evades++;
    const spec = A.meterSpec(st, att, w, tgt, reaction);
    const m = A.aiMeters(st, spec, tgt, reaction, wantP, rng);
    const r = A.resolveAttack(st, att, w, tgt, m.p, m.c, reaction);
    log.attacks++; if (r.miss) log.misses++; if (r.crit) log.crits++; if (r.pincer) log.pincers++; note(r);
    if (st.winner >= 0) return;
    if (A.evadeStepOk(r, reaction, tgt)) {       // 回避に成功 → 一歩動ける
      const d = A.aiEvadeStep(st, tgt, att, A.evadeReach(st, tgt), rng);
      if (d) {
        if (!A.canStand(st, tgt, d.x, d.y)) throw new Error('回避ステップで立てない場所を選んだ: ' + tgt.name);
        tgt.x = d.x; tgt.y = d.y; log.steps++;
      }
    }
    if (reaction.type === 'counter' && tgt.hp > 0 && att.alive) {
      const cw = reaction.weapon;
      if (A.weaponState(tgt, cw, false) === 'ok' && A.canHit(st, tgt, cw, att)) {
        const none = { type: 'none' };
        const spec2 = A.meterSpec(st, tgt, cw, att, none);
        const m2 = tgt.isBase ? { p: 0.5, c: 70 } : A.aiMeters(st, spec2, att, none, spec2.cap * 0.7, rng);
        note(A.resolveAttack(st, tgt, cw, att, m2.p, m2.c, none));
        log.counters++;
      }
    }
  };
  const maxTurns = o.maxTurns || 60;
  while (st.winner < 0 && st.turn <= maxTurns) {
    for (const e of A.beginPhase(st)) { if (e.why.includes('修理')) log.repairs++; if (e.why.includes('補給')) log.pods++; }
    for (let n = 0; n < 6 && st.winner < 0; n++) {
      const units = st.units.filter((u) => u.alive && u.side === st.side && !u.done);
      if (!units.length) break;
      const threat = A.threatField(st, st.side);
      let best = null;
      for (const u of units) { const pl = A.aiPlan(st, u, rng, threat); if (!best || pl.score > best.score) best = pl; }
      const u = best.unit;
      if (!best.stay) {
        if (!A.canStand(st, u, best.x, best.y)) throw new Error('CPUが立てない場所を選んだ: ' + u.name);
        if (!best.reach.pathTo(best.x, best.y)) throw new Error('CPUが道のない場所を選んだ: ' + u.name);
        u.x = best.x; u.y = best.y; u.moved = true;
      }
      if (best.attack) {
        if (!A.canHit(st, u, best.attack.w, best.attack.t)) throw new Error('CPUが届かない攻撃を選んだ: ' + u.name);
        if (best.attack.support) { const r = A.resolveSupport(st, u, best.attack.w, best.attack.t, best.attack.p); log.supports++; log.healed += r.heal + r.others.reduce((s, x) => s + x.heal, 0); }
        else exchange(u, best.attack.w, best.attack.t, best.attack.p);
      }
      for (const o of st.units) if (o.alive && !A.canStand(st, o, o.x, o.y)) throw new Error('立てない場所にいる: ' + o.name + ' @' + o.x.toFixed(0) + ',' + o.y.toFixed(0));
      u.done = true;
    }
    if (st.winner < 0) A.endPhase(st);
  }
  return { st, log };
};
