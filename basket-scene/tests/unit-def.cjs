// 守り方の帯（画面なし。js/sc-def.js の SC.def.core）・守り方での しぼりこみ（js/sc-scenes.js）・タイムアウトの画面の計算（js/sc-timeout.js の SC.timeout.core）
//   node tests/unit-def.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ctx = vm.createContext({ console });
['js/lib/core.js', 'js/lib/bs-core.js', 'js/lib/taplog.js', 'js/sc-chain.js', 'js/sc-scenes.js', 'js/sc-def.js', 'js/sc-timeout.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));
const { BT, SC } = ctx;
const D = SC.def.core, C = SC.scenes.core, TO = SC.timeout.core;
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('  ok  ', name); } else { fail++; console.log('  FAIL', name, extra !== undefined ? JSON.stringify(extra) : ''); } };
const eq = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { got: a, want: b });
const section = (t) => console.log('\n■ ' + t);
let n = 0;
const E = (t, type, team, no, extra) => Object.assign({ id: 'e' + (++n), t, type, team, no: no == null ? null : no }, extra || {});
const teams = [{ name: 'ミナミ', color: '#2f6fed', roster: [] }, { name: 'ヒガシ', color: '#d93636', roster: [] }];

section('名前の並び・印をそろえる');
{
  eq(D.cleanList([' マンツー ', '2-3', '2-3', '', null, 'とても長い名前の守り方ですよ']), ['マンツー', '2-3', 'とても長い名前の守り方で'], '空白を取る・重なり・空を外す・12文字まで');
  eq(D.cleanList(new Array(14).fill(0).map((_, i) => 'D' + i)).length, 10, '10こまで');
  eq(D.clean({ marks: [{ t: 30, d: '2-3' }, { t: 10, d: 'マンツー' }, { t: 20, d: 'マンツー' }, { t: 'x', d: 'プレス' }, { t: 40, d: '' }] }), { marks: [{ t: 10, d: 'マンツー' }, { t: 30, d: '2-3' }] }, '時刻の順・続けて同じ名前は 1つ・形の合わないものは外す');
  eq(D.clean(null), null, 'なければ null');
  eq(D.clean({ marks: [] }), null, '空なら null');
}

section('時刻の守り方（at・since）と、帯を押す（set）');
{
  const g = { teams, events: [] };
  ok(!D.has(g) && D.at(g, 50) === null, '印がなければ、決めていない（null）');
  eq(D.set(g, 12.34, 'マンツー'), { t: 12.3, d: 'マンツー' }, '0:12 から マンツー（0.1秒に丸める）');
  eq(D.set(g, 60, '2-3'), { t: 60, d: '2-3' }, '1:00 から 2-3');
  eq([D.at(g, 5), D.at(g, 12.3), D.at(g, 59.9), D.at(g, 60), D.at(g, 500)], [null, 'マンツー', 'マンツー', '2-3', '2-3'], 'その時刻の守り方（最初の印より前は 決めていない）');
  eq([D.since(g, 30), D.since(g, 90)], [12.3, 60], 'いまの守り方に した時刻');
  eq(D.set(g, 80, '2-3'), null, 'いまと同じ名前を押しても、印は増えない');
  eq(D.set(g, 60.6, '1-3-1'), { t: 60, d: '1-3-1' }, '1秒より近い所に印があれば、置きかえる（押しまちがえて、すぐ押し直した）');
  eq(g.defense.marks, [{ t: 12.3, d: 'マンツー' }, { t: 60, d: '1-3-1' }], '印は 2つのまま');
  D.set(g, 30, '1-3-1');
  eq(g.defense.marks, [{ t: 12.3, d: 'マンツー' }, { t: 30, d: '1-3-1' }], '前に同じ名前を入れたら、後ろの同じ名前は 1つにまとまる');
  D.set(g, 12.5, '1-3-1');
  eq(g.defense.marks, [{ t: 12.3, d: '1-3-1' }], '置きかえて 続けて同じになったら、まとめる');
  eq(D.set(g, 5, ''), null, '名前がなければ、何もしない');
  eq(D.set(null, 5, 'プレス'), null, '試合がなければ、何もしない');
}

section('守り方ごとの まとめ（table）');
{
  const g = { teams, events: [
    E(0, 'period', null, null, { period: 1 }),
    E(20, 'fg2', 1), E(50, 'fg2', 0, '4'), E(100, 'fg3', 1), E(130, 'ft', 1), E(170, 'fg2', 0, '7'),
    E(200, 'period', null, null, { period: 2 }),
    E(230, 'fg3', 1, '11'), E(260, 'fg2', 1, '11'), E(290, 'fg2', 0, '4'), E(320, 'fg2', 1)
  ], defense: { marks: [{ t: 30, d: 'マンツー' }, { t: 150, d: '2-3' }, { t: 250, d: 'マンツー' }] } };
  const T = D.table(g, 340, { list: ['マンツー', '2-3', '1-3-1'] });
  const row = (d) => T.rows.find((r) => r.d === d);
  eq(T.rows.map((r) => r.d), ['マンツー', '2-3', null], '並びは設定の順（使っていない 1-3-1 は出さない）→ 決めていない は最後');
  eq([row('マンツー').secs, row('2-3').secs, row(null).secs], [210, 100, 30], '時間：マンツー 0:30〜2:30 と 4:10〜5:40（210秒）・2-3 2:30〜4:10・決めていない 0:00〜0:30');
  eq([row('マンツー').lost, row('2-3').lost, row(null).lost], [8, 3, 2], '失点：マンツー 3P+FT+2P+2P = 8・2-3 は 3P・決めていない 2P');
  eq([row('マンツー').scored, row('2-3').scored, row(null).scored], [4, 2, 0], '得点（その守り方の時間の、自分の点）');
  eq([row('マンツー').diff, row('2-3').diff], [-4, -1], '差');
  eq([row('マンツー').perMin, row('2-3').perMin, row(null).perMin], [2.3, 1.8, null], '1分あたりの失点（1分より短い守り方は出さない）');
  eq(row('2-3').n, { fg2: 0, fg3: 1, ft: 0 }, '失点の中身（2点・3点・FT の数）');
  eq(row('マンツー').ids.length, 4, '失点の記録（場面へ）');
  eq([T.cur, T.curSince], ['マンツー', 250], 'いまの守り方と、変えた時刻');
  const P2 = D.table(g, 340, { list: ['マンツー', '2-3'], period: 2 });
  eq(P2.rows.map((r) => [r.d, r.secs, r.lost]), [['マンツー', 90, 4], ['2-3', 50, 3]], 'このピリオド（2Q：3:20 から）だけ');
  const P1 = D.table(g, 340, { list: ['マンツー', '2-3'], period: 1 });
  eq(P1.rows.map((r) => [r.d, r.secs, r.lost]), [['マンツー', 120, 4], ['2-3', 50, 0], [null, 30, 2]], '1Q（0:00〜3:20）だけ');
  const H = D.table(g, 120, { list: [] });
  eq(H.rows.map((r) => [r.d, r.secs, r.lost]), [['マンツー', 90, 3], [null, 30, 2]], 'いまの所（2:00）まで');
  eq(D.table({ teams, events: [] }, 100, {}).rows, [], '印も記録もなければ、空');
}

section('流れ（flow）：いまの連続得点・直近 3分・このピリオド');
{
  const g = { teams, events: [E(0, 'period', null, null, { period: 1 }), E(10, 'fg2', 0, '4'), E(100, 'fg2', 1), E(130, 'fg3', 1), E(200, 'period', null, null, { period: 2 }), E(230, 'ft', 1), E(240, 'fg2', 0), E(250, 'fg3', 1), E(255, 'fg2', 1)] };
  const F = D.flow(g, 260);
  eq(F.run, { team: 1, pts: 5 }, 'いまの連続：相手が 5点（自分の 2点のあと 3P・2P）');
  eq(F.last3, [2, 11], '直近 3分（1:20 から）：自分 2・相手 11（1Q の 1:40 の 2P・2:10 の 3P も入る。ピリオドをまたぐ）');
  eq(F.period, { p: 2, pts: [2, 6] }, 'この 2Q：2−6');
  eq(D.flow(g, 120).run, { team: 1, pts: 2 }, 'いまの所（2:00）までで数える');
  eq(D.flow({ teams, events: [] }, 10).run, { team: null, pts: 0 }, '点がなければ、なし');
}

section('② 場面：守り方で しぼる（defs）');
{
  const g = { teams, events: [E(5, 'fg2', 1), E(40, 'fg2', 1, '11'), E(45, 'fg2', 0, '4'), E(90, 'fg3', 1, '11'), E(95, 'reb', 0, '5')], defense: { marks: [{ t: 30, d: 'マンツー' }, { t: 80, d: '2-3' }] } };
  const ids = (f) => C.list(g, {}, f, 200).map((s) => s.id);
  eq(C.cleanFilter({ defs: ['2-3', null, '2-3'] }).defs, ['2-3', ''], 'cleanFilter：重なりを外す・null は「決めていない」（\'\'）');
  eq(C.cleanFilter({}).defs, null, 'なければ null');
  eq(C.list(g, {}, { defs: ['2-3'] }, 200).map((s) => s.t), [90, 95], '2-3 のときの場面');
  eq(C.list(g, {}, { defs: ['2-3'], tags: ['opp'] }, 200).map((s) => s.t), [90], '2-3 のときの 相手の得点');
  eq(C.list(g, {}, { defs: [''] }, 200).map((s) => s.t), [5], '決めていない（最初の印より前）');
  eq(C.list(g, {}, { defs: ['マンツー', '2-3'], tags: ['opp'] }, 200).map((s) => s.t), [40, 90], 'どちらか');
  eq(C.list(g, {}, null, 200).map((s) => s.def), ['', 'マンツー', 'マンツー', '2-3', '2-3'], '場面に、その時刻の守り方が付く');
  eq(C.list({ teams, events: [E(5, 'fg2', 1)] }, {}, null, 200)[0].def, null, '印のない試合では 付けない');
  const ch = C.chips(g, C.cleanFilter({ tags: ['opp'] }), ['2-3', 'マンツー', 'プレス']);
  eq(ch.defs.map((c) => [c.key, c.n, c.on]), [['2-3', 1, false], ['マンツー', 1, false], ['', 1, false]], 'ボタン：設定の順（使っていない プレスは出さない）・ほかの しぼりこみ（相手の得点）の中での数・決めていない は最後');
  eq(C.chips(g, C.cleanFilter({ defs: ['2-3'] }), []).defs.find((c) => c.key === '2-3').on, true, '入れている守り方は on');
  eq(C.chips({ teams, events: [E(5, 'fg2', 1)] }, C.cleanFilter(null), []).defs, [], '印のない試合では、守り方のボタンは出さない');
  eq(C.describe(g, C.cleanFilter({ defs: ['2-3'], tags: ['opp'] })), '2-3 のときの 相手の得点', '呼び名：「2-3 のときの 相手の得点」');
  eq(C.describe(g, C.cleanFilter({ defs: ['2-3'] })), '2-3 のとき', '呼び名：守り方だけ');
  eq(C.describe(g, C.cleanFilter({ defs: [''], onos: ['11'] })), '守り方を決めていない のときの 相手 #11', '呼び名：決めていない・相手の選手');
  ok(C.pass(g.events[3], C.cleanFilter({ defs: ['マンツー'] })), 'pass：試合を渡さなければ、守り方では しぼらない（これまでの呼び方は そのまま）');
  eq(ids({ defs: ['2-3'] }).length, 2, 'ids');
}

section('タイムアウトの画面：直近の失点・相手の得点者');
{
  const g = { teams, events: [E(5, 'fg2', 1, '11'), E(12, 'fg3', 1, '11'), E(15, 'ft', 1, '7'), E(20, 'fg2', 1), E(25, 'fg2x', 1, '11'), E(30, 'fg2', 0, '4'), E(40, 'fg2', 1, '7'), E(50, 'fg3', 1, '11')] };
  eq(TO.recent(g, 100, 3).map((e) => e.t), [50, 40, 20], '直近の失点：相手のシュート成功（FT は入れない）の新しい順');
  eq(TO.recent(g, 30, 5).map((e) => e.t), [20, 12, 5], 'いまの所（0:30）まで');
  const R = TO.scorers(g, 100);
  eq(R.rows.map((r) => [r.no, r.pts, r.n]), [['11', 8, { fg2: 1, fg3: 2, ft: 0 }], ['7', 3, { fg2: 1, fg3: 0, ft: 1 }]], '得点者：#11 8点（3P×2・2P×1）・#7 3点（点の多い順。外れは入れない）');
  eq(R.none && [R.none.pts, R.none.ids.length], [2, 1], '背番号なしの分');
  eq([R.total, R.kinds.fg3.n, R.kinds.fg3.pts, R.kinds.fg2.n, R.kinds.ft.n], [13, 2, 6, 3, 1], '合計と、2点・3点・FT の数');
  eq(TO.scorers(g, 13).rows.map((r) => [r.no, r.pts]), [['11', 5]], 'いまの所まで');
  eq(TO.scorers({ events: [] }, 10), { rows: [], none: null, total: 0, kinds: { fg2: { n: 0, pts: 0, ids: [] }, fg3: { n: 0, pts: 0, ids: [] }, ft: { n: 0, pts: 0, ids: [] } } }, '記録がなければ、空');
}

console.log(`\n${pass} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
