// どの機体も同じ回数だけ「主役」にして、CPUどうしで戦わせる（Nodeだけで動く）:
//   node test/focus.js [1機あたりの試合数=10] [並列数=4] [種=1]
// sim.js は編成をでたらめにえらぶので、コストの高い機体（SR・UR）の出番が少なく、勝率がぶれやすい。
// こちらは「主役の機体をふくむ編成」対「でたらめな編成」を、どの機体にも同じ回数だけ戦わせる（先手・後手はでたらめ）。
// 機体を足したり数値を変えたりしたあと、強すぎ・弱すぎの機体をさがすのに使う。50体 × 10試合で5分ほど。
const { fork } = require('child_process');
const A = require('./load.js');

if (process.argv[2] === '--worker') {
  const [j, jobs, per, seed] = process.argv.slice(3).map(Number);
  const TEAMS = A.listTeams(A.TEAM_BUDGET - 1000);
  const by = {};
  for (const t of TEAMS) for (const id of t) (by[id] = by[id] || []).push(t);
  const ids = A.UNIT_DEFS.map((d) => d.id), out = [];
  for (let k = j; k < ids.length * per; k += jobs) {
    const rng = A.makeRng(seed + k * 7919);
    const mine = A.pickTeam(by[ids[k % ids.length]], rng), other = A.pickTeam(TEAMS, rng);
    const teams = rng.int(2) ? [other, mine] : [mine, other];
    const map = A.MAPS[(Math.floor(k / ids.length) + k) % A.MAPS.length];
    try {
      const r = A.simulate({ mapId: map.id, teams, seed: seed + k, level: 1 });
      out.push({ teams, w: r.st.winner, turn: r.st.turn });
    } catch (e) { out.push({ error: e.message }); }
  }
  process.send(out, () => process.exit(0));
} else {
  const per = +process.argv[2] || 10, JOBS = Math.max(1, +process.argv[3] || 4), seed = +process.argv[4] || 1, t0 = Date.now();
  const all = [];
  let done = 0;
  for (let j = 0; j < JOBS; j++) {
    const w = fork(__filename, ['--worker', j, JOBS, per, seed]);
    w.on('message', (r) => all.push(...r));
    w.on('exit', () => { if (++done === JOBS) report(all, t0); });
  }
}

function report(all, t0) {
  const games = all.filter((x) => !x.error && x.w >= 0), st = {};
  const add = (k, win) => { const s = st[k] = st[k] || { n: 0, w: 0 }; s.n++; if (win) s.w++; };
  for (const g of games) {
    for (const s of [0, 1]) for (const id of g.teams[s]) add(id, g.w === s);
    if (g.teams[0].length !== g.teams[1].length) for (const s of [0, 1]) add('size' + g.teams[s].length, g.w === s);
  }
  const pc = (s) => (s ? Math.round(100 * s.w / s.n) + '%/' + s.n : '—');
  const sum = (f) => { let n = 0, w = 0; for (const d of A.UNIT_DEFS) if (f(d) && st[d.id]) { n += st[d.id].n; w += st[d.id].w; } return n ? Math.round(100 * w / n) + '%' : '—'; };
  console.log(`${games.length}試合（エラー ${all.filter((x) => x.error).length}）  先手の勝率 ${Math.round(100 * games.filter((g) => g.w === 0).length / games.length)}%  平均 ${(games.reduce((s, g) => s + g.turn, 0) / games.length).toFixed(1)}ターン  ${Math.round((Date.now() - t0) / 1000)}秒`);
  console.log('機体ごとの勝率（その機体が入っていた編成の勝率／出た試合数）');
  for (const t of A.TYPE_ORDER) {
    const list = A.UNIT_DEFS.filter((d) => d.type === t).sort((a, b) => a.cost - b.cost);
    console.log('  ' + A.TYPE_NAME[t] + ' ' + sum((d) => d.type === t) + '： ' + list.map((d) => `${d.name}(${d.rarity}${d.cost}) ${pc(st[d.id])}`).join('  '));
  }
  console.log('レアリティごと: ' + A.RARITY_ORDER.map((r) => r + ' ' + sum((d) => d.rarity === r)).join(' / '));
  console.log('機体数がちがう対戦での勝率: ' + [1, 2, 3, 4].filter((n) => st['size' + n]).map((n) => n + '機編成 ' + pc(st['size' + n])).join(' / '));
  if (all.some((x) => x.error)) { console.log(all.filter((x) => x.error).slice(0, 3)); process.exitCode = 1; }
}
