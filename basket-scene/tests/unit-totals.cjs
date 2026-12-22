// これまでの分析とプリント（画面なし。js/sc-totals.js の SC.totals.core）：のびた所・次のめあて・チームのよい所と次の練習・おたより・守り方
//   node tests/unit-totals.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ctx = vm.createContext({ console });
ctx.window = ctx;
['js/lib/core.js', 'js/lib/agg.js', 'js/sc-def.js', 'js/sc-totals.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));
const { BT, SC } = ctx, A = BT.agg, C = SC.totals.core;
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('  ok  ', name); } else { fail++; console.log('  FAIL', name, extra !== undefined ? JSON.stringify(extra) : ''); } };
const eq = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { got: a, want: b });
const section = (t) => console.log('\n■ ' + t);
/* k 日目の試合。ev：[[type, team, no, こ数, ピリオド]] */
function game(k, ev, more) {
  const g = BT.newGame({ id: 'g' + k, now: Date.parse('2026-12-01T01:00:00Z') + k * 86400000, tz: 540, teams: [{ name: 'ミライ', color: '#2563eb', players: [{ no: '4', name: 'ゆうと' }, { no: '7', name: 'たけし' }] }, { name: 'あいて' + k, color: '#d93636', players: [] }] });
  g.startedAt = Date.parse('2026-12-01T01:00:00Z') + k * 86400000;
  [1, 2, 3, 4].forEach((p) => BT.addEvent(g, { t: (p - 1) * 600, type: 'period', period: p }));
  ev.forEach(([type, team, no, n, p], j) => { for (let i = 0; i < n; i++) BT.addEvent(g, { t: ((p || 1) - 1) * 600 + 5 + i * 3 + j, type, team, no }); });
  return Object.assign(g, more || {});
}
const use = (gs, o) => { const u = C.entries(gs, 'ミライ', o || {}); return { used: u, R: A.compute(u), S: A.shots(u, {}) }; };

section('のびた所（はじめの半分 → 新しい半分）');
{
  const gs = [0, 1, 2, 3].map((k) => game(k, [['fg2', 0, '7', k < 2 ? 2 : 4], ['fg2x', 0, '7', k < 2 ? 6 : 3], ['ast', 0, '7', k < 2 ? 1 : 3], ['tov', 0, '7', k < 2 ? 4 : 1], ['dreb', 0, '7', 2]]));
  const { used, R } = use(gs), list = C.playerGames(used, '7');
  eq(list.map((g) => g.id), ['g0', 'g1', 'g2', 'g3'], '試合ごと：古い順');
  const gr = C.grown(list);
  eq(gr.map((g) => g.k).sort(), ['ast', 'fg', 'pts', 'to'], '得点・アシスト・成功率が上がり、ターンオーバーが へった（変わらないリバウンドは 入らない）');
  eq(gr.find((g) => g.k === 'pts').text, '得点が ふえた（1試合 4.0点 → 8.0点）', '言葉');
  eq(gr.find((g) => g.k === 'fg').text, 'シュート成功率が 上がった（25% → 57%）', '成功率（本数が 両方に 8本以上あるとき）');
  eq(gr.find((g) => g.k === 'to').text, 'ボールを失うことが へった（1試合 4.0回 → 1.0回）', 'へった方がよいもの');
  eq(C.grown(list.slice(0, 3)), [], '3試合までは、くらべない');
  eq(C.grown(list.slice().reverse()), [], '下がったものは、出さない');
  const p = R.players.find((x) => x.no === '7');
  ok(C.nextGoal(p, list).text !== C.nextGoal(p, list.slice(0, 2)).text && /まわりを/.test(C.nextGoal(p, list.slice(0, 2)).text), '次のめあては、新しい試合の数から（もう直った ターンオーバーは 言わない）', C.nextGoal(p, list));
  const N = C.playerNotes(p, list, R);
  ok(N.good.length === 3 && N.half === 2, '選手の紙：よかった所は 3つまで', N);
  const one = use([gs[0]]), q = one.R.players[0], n1 = C.playerNotes(q, C.playerGames(one.used, '7'), one.R);
  ok(n1.good.length === 2 && n1.good.every((t) => /チームを 助けた/.test(t)) && n1.half === 0, '1試合だけ：チームを助けたこと', n1);
  ok(!/番|位|いちばん/.test(JSON.stringify([N, n1])), '順位・ほかの選手との くらべは 出さない');
}

section('チームのふり返り');
{
  const gs = [0, 1, 2, 3].map((k) => game(k, [['fg2', 0, '7', 6, 1], ['fg2', 0, '4', 2, 3], ['fg2', 1, null, 2, 1], ['fg2', 1, null, 8, 3], ['tov', 0, '7', 10, 2], ['ft', 0, '4', 1, 4], ['ftx', 0, '4', 3, 4]], { defense: { marks: [{ t: 0, d: 'マンツー' }, { t: 1200, d: '2-3' }, { t: 1800, d: 'マンツー' }] }, parts: [{ name: 'a', duration: 2400 }] }));
  const { used, R, S } = use(gs), D = C.defRows(used), N = C.teamNotes(R, S, D);
  eq(C.periodRows(R).map((p) => [p.label, p.diff]), [['1Q', 8], ['2Q', 0], ['3Q', -12], ['4Q', 1]], 'ピリオドごとの差（平均）');
  eq(D.map((d) => [d.d, d.perMin]), [['マンツー', 0.1], ['2-3', 1.6]], '守り方ごと：4試合を合わせた 1分あたりの失点（少ない順）');
  ok(N.good.some((g) => /^1Q に強い/.test(g.text)) && N.good.some((g) => /「マンツー」のとき 失点が少ない/.test(g.text)), 'よい所', N.good);
  ok(/^3Q で はなされやすい/.test(N.next[0].text) && N.next.some((g) => /ボールを失うことが 多い（1試合 10\.0回）/.test(g.text)) && N.next.some((g) => /フリースロー（4\/16・25%）/.test(g.text)), '次の練習で（多い順に 3つまで）', N.next);
  ok(N.next.length <= 3 && N.next.every((g) => g.idea), 'どれも、練習の例つき');
  eq(C.teamNotes(A.compute([]), null, []), { good: [], next: [] }, '試合がなければ 空');
  const plain = use([game(9, [['mark', null, null, 1]])]);
  ok(C.teamNotes(plain.R, plain.S, []).good.length === 1, '数が少なくても、よい所は 1つ出す');
}

section('保護者へのおたより');
{
  const gs = [0, 1, 2, 3].map((k) => game(k, [['fg2', 0, '7', 2], ['fg2', 0, '4', 1], ['fg3', 0, '5', 1], ['fg2x', 0, '4', 9], ['tov', 0, '7', k < 2 ? 9 : 2], ['ast', 0, '4', 2], ['foul', 0, '7', 4], ['fg2', 1, null, 9]]));
  const t = C.parentNotes(use(gs).R).join('／');
  ok(/3人が 得点を決めました/.test(t) && /アシスト）が 8本/.test(t), 'チームの よかった所', t);
  ok(!/失|外れ|ファウル|たけし|ゆうと|#\d/.test(t), '失敗の数・選手の名前と番号は 入らない', t);
}

section('使う試合');
{
  const a = game(1, [['fg2', 0, '7', 1]]), b = game(2, [['fg2', 0, '7', 1]], { practice: true }), c = game(3, [['fg2', 0, '7', 1]], { demo: true }), d = game(4, []);
  eq(use([a, b, c, d]).used.map((x) => x.game.id), ['g1'], '練習の記録・見本の試合・記録のない試合は 入れない');
}
console.log(`\n${pass} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
