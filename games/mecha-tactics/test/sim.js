// CPUどうしの通し対戦（Nodeだけで動く）:  node test/sim.js [試合数=200] [並列数=4]
// コスト制のバランス確認用。予算をほぼ使い切る編成（合計 9000 以上）どうしを、でたらめな組み合わせで戦わせて、
//   ・どのマップでも例外なく決着がつくか
//   ・編成ごと／機体ごと／機体数（2機編成と3機編成）ごとの勝率にかたよりがないか  を見る。
const { fork } = require('child_process');
const A = require('./load.js');
const TEAMS = A.listTeams(A.TEAM_BUDGET - 1000);
const key = (t) => t.join('+');

function playShare(first, count, step, baseSeed) {
  const out = [];
  for (let k = first; k < count; k += step) {
    const rng = A.makeRng(baseSeed + k * 7919);
    const ta = TEAMS[rng.int(TEAMS.length)];
    let tb = TEAMS[rng.int(TEAMS.length)];
    if (tb === ta) tb = TEAMS[(TEAMS.indexOf(ta) + 1 + rng.int(TEAMS.length - 1)) % TEAMS.length];
    const map = A.MAPS[k % A.MAPS.length];
    const rec = { map: map.id, a: key(ta), b: key(tb) };
    try {
      const r = A.simulate({ mapId: map.id, teams: [ta, tb], seed: baseSeed + k, level: 1 });
      rec.winner = r.st.winner; rec.reason = r.st.winReason; rec.turn = r.st.turn; rec.log = r.log;
    } catch (e) { rec.error = e.message; }
    out.push(rec);
  }
  return out;
}

if (process.argv[2] === '--worker') {
  const [first, count, step, seed] = process.argv.slice(3).map(Number);
  process.send(playShare(first, count, step, seed), () => process.exit(0));
} else {
  const N = +process.argv[2] || 200, JOBS = Math.max(1, +process.argv[3] || 4), SEED = +process.argv[4] || 20261201;
  const t0 = Date.now();
  const all = [];
  let done = 0;
  for (let j = 0; j < JOBS; j++) {
    const w = fork(__filename, ['--worker', j, N, JOBS, SEED]);
    w.on('message', (recs) => { all.push(...recs); });
    w.on('exit', () => { if (++done === JOBS) report(all, t0); });
  }
}

function report(all, t0) {
  let fail = 0;
  const pc = (a, b) => (b ? Math.round((100 * a) / b) : 0) + '%';
  const errs = all.filter((r) => r.error);
  for (const r of errs) { fail++; console.log('  FAIL 例外 ' + r.map + ' ' + r.a + ' vs ' + r.b + ' : ' + r.error); }
  const games = all.filter((r) => !r.error);
  // マップごと
  for (const m of A.MAPS) {
    const g = games.filter((r) => r.map === m.id), dec = g.filter((r) => r.winner >= 0);
    const sum = (f) => dec.reduce((s, r) => s + f(r), 0);
    const att = sum((r) => r.log.attacks);
    console.log(`${m.name}: ${g.length}試合  先手${pc(dec.filter((r) => r.winner === 0).length, g.length)} 後手${pc(dec.filter((r) => r.winner === 1).length, g.length)} 決着つかず${g.length - dec.length}`
      + `  平均${(g.reduce((s, r) => s + r.turn, 0) / Math.max(1, g.length)).toFixed(1)}ターン(最長${Math.max(0, ...g.map((r) => r.turn))})`
      + `  全滅${dec.filter((r) => r.reason === 'wipe').length} 基地${dec.filter((r) => r.reason === 'base').length}`
      + `  ミス${pc(sum((r) => r.log.misses), att)} クリ${pc(sum((r) => r.log.crits), att)} 反撃${pc(sum((r) => r.log.counters), att)} 防御${pc(sum((r) => r.log.guards), att)} 回避${pc(sum((r) => r.log.evades), att)}`);
    if (g.length - dec.length > g.length * 0.1) { fail++; console.log('  FAIL 決着がつかない試合が多い'); }
  }
  // 編成・機体・機体数ごと
  const team = {}, unit = {}, size = {};
  const add = (o, k, win) => { if (!o[k]) o[k] = { g: 0, w: 0 }; o[k].g++; if (win) o[k].w++; };
  for (const r of games) {
    if (r.winner < 0) continue;
    [r.a, r.b].forEach((t, side) => {
      const ids = t.split('+'), win = r.winner === side;
      add(team, t, win);
      for (const id of ids) add(unit, id, win);
      if (r.a.split('+').length !== r.b.split('+').length) add(size, ids.length + '機編成', win);   // 機体数がちがう対戦だけ数える
    });
  }
  console.log('\n編成ごとの勝率（コスト・試合数）');
  for (const t of Object.keys(team).sort((x, y) => team[y].w / team[y].g - team[x].w / team[x].g)) {
    const ids = t.split('+');
    console.log(`  ${pc(team[t].w, team[t].g).padStart(4)}  ${String(A.teamCost(ids)).padStart(5)}  ${String(team[t].g).padStart(3)}試合  ${ids.map((id) => A.UNIT_BY_ID[id].name).join('＋')}`);
  }
  console.log('機体ごとの勝率: ' + A.UNIT_DEFS.map((d) => `${d.name}(${d.cost}) ${unit[d.id] ? pc(unit[d.id].w, unit[d.id].g) : '-'}`).join(' / '));
  console.log('機体数がちがう対戦での勝率: ' + Object.keys(size).sort().map((k) => `${k} ${pc(size[k].w, size[k].g)}（${size[k].g}試合）`).join(' / '));
  console.log(`${games.length}試合・${((Date.now() - t0) / 1000).toFixed(0)}秒`);
  process.exit(fail ? 1 : 0);
}
