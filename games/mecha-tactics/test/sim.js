// CPUどうしの通し対戦（Nodeだけで動く）:  node test/sim.js [試合数]
// ・どのマップでも、例外なく決着がつくか  ・先手／後手、機体ごとの勝率にかたよりがないか を見る
const A = require('./load.js');
const N = +process.argv[2] || 40;
const ids = A.UNIT_DEFS.map((d) => d.id);
const rng = A.makeRng(20261201);
const pick3 = () => { const p = ids.slice(); for (let i = p.length - 1; i > 0; i--) { const j = rng.int(i + 1); [p[i], p[j]] = [p[j], p[i]]; } return p.slice(0, 3); };
let fail = 0;
const unitStat = {}; for (const id of ids) unitStat[id] = { g: 0, w: 0 };
const t0 = Date.now();
for (const m of A.MAPS) {
  const s = { games: 0, p1: 0, p2: 0, draw: 0, turns: 0, base: 0, wipe: 0, att: 0, miss: 0, crit: 0, cnt: 0, grd: 0, evd: 0, maxTurn: 0 };
  for (let k = 0; k < N; k++) {
    const teams = [pick3(), pick3()];
    let r;
    try { r = A.simulate({ mapId: m.id, teams, seed: 1000 + k * 7 + m.seed, level: 1 }); }
    catch (e) { fail++; console.log('  FAIL 例外 ' + m.name + ' ' + JSON.stringify(teams) + ' ' + e.message); continue; }
    const st = r.st;
    s.games++; s.turns += st.turn; s.maxTurn = Math.max(s.maxTurn, st.turn);
    if (st.winner < 0) { s.draw++; continue; }
    if (st.winner === 0) s.p1++; else s.p2++;
    s[st.winReason]++;
    s.att += r.log.attacks; s.miss += r.log.misses; s.crit += r.log.crits; s.cnt += r.log.counters; s.grd += r.log.guards; s.evd += r.log.evades;
    for (let side = 0; side < 2; side++) for (const id of teams[side]) { unitStat[id].g++; if (st.winner === side) unitStat[id].w++; }
  }
  const pc = (a, b) => (b ? Math.round(100 * a / b) : 0) + '%';
  console.log(`${m.name}: ${s.games}試合  先手${pc(s.p1, s.games)} 後手${pc(s.p2, s.games)} 決着つかず${s.draw}  平均${(s.turns / s.games).toFixed(1)}ターン(最長${s.maxTurn})  全滅${s.wipe} 基地${s.base}  1試合の攻撃${(s.att / s.games).toFixed(1)}回 ミス${pc(s.miss, s.att)} クリ${pc(s.crit, s.att)} 反撃${pc(s.cnt, s.att)} 防御${pc(s.grd, s.att)} 回避${pc(s.evd, s.att)}`);
  if (s.draw > s.games * 0.1) { fail++; console.log('  FAIL 決着がつかない試合が多い'); }
}
console.log('機体ごとの勝率: ' + ids.map((id) => `${A.UNIT_BY_ID[id].name} ${Math.round(100 * unitStat[id].w / Math.max(1, unitStat[id].g))}%`).join(' / '));
console.log(`${((Date.now() - t0) / 1000).toFixed(1)}秒`);
process.exit(fail ? 1 : 0);
