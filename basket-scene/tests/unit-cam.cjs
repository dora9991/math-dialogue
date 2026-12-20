// 撮りながら記録の計算（画面なし。js/sc-cam.js の SC.cam.logic）：⏪ 直近の失点・連続失点。撮った動画の見分け（vid）を試合に残すか
//   node tests/unit-cam.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ctx = vm.createContext({ console });
['js/lib/core.js', 'js/sc-chain.js', 'js/sc-cam.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));
const { BT, SC } = ctx;
const L = SC.cam.logic, CH = SC.chain;
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('  ok  ', name); } else { fail++; console.log('  FAIL', name, extra !== undefined ? JSON.stringify(extra) : ''); } };
const eq = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { got: a, want: b });
const section = (t) => console.log('\n■ ' + t);
let n = 0;
const E = (t, type, team, no) => ({ id: 'e' + (++n), t, type, team, no: no == null ? null : no });

section('⏪ 直近の失点（相手のシュート成功の、新しいもの 5本・新しい順）');
{
  const g = { events: [E(0, 'period', null), E(5, 'fg2', 1), E(9, 'fg2', 0, '7'), E(12, 'fg3', 1), E(15, 'ft', 1), E(18, 'fg2x', 1), E(21, 'fg2', 1), E(30, 'fg2', 1), E(26, 'fg3', 1), E(40, 'fg2', 1), E(44, 'fg2', 1)] };
  eq(L.recent(g).map((e) => e.t), [44, 40, 30, 26, 21], '新しい 5本（記録した順ではなく、動画の時刻の順。フリースロー・外れ・自分のチームは入れない）');
  eq(L.recent(g, 2).map((e) => e.t), [44, 40], '本数を決められる');
  eq(L.recent({ events: [] }), [], '記録がなければ、空');
  eq(L.recent(null), [], '試合がなくても、空');
}
section('連続失点（自分のチームが最後に点を取ってから、相手が取った点）');
{
  const g = { events: [E(0, 'period', null), E(5, 'fg2', 1), E(9, 'fg2', 0, '7'), E(12, 'fg3', 1), E(15, 'ft', 1), E(16, 'ftx', 0, '5'), E(18, 'fg2x', 0, '4'), E(21, 'fg2', 1)] };
  const r = L.run(g);
  ok(r.pts === 6, '自分の 2点（0:09）のあと：3 + 1 + 2 = 6点（自分の外れ・FT の外れは、とぎれない）', r);
  eq(r.ids.map((id) => g.events.find((e) => e.id === id).t), [21, 15, 12], '相手の得点の記録（新しい順）');
  g.events.push(E(25, 'ft', 0, '7'));
  ok(L.run(g).pts === 0, '自分のチームが 1点でも取ったら 0');
  g.events.push(E(23, 'fg3', 1));
  ok(L.run(g).pts === 0, '動画の時刻の順で数える（あとから前の所に記録しても）');
  ok(L.run({ events: [E(3, 'fg2', 1), E(6, 'fg3', 1)] }).pts === 5, '試合のはじめから 自分のチームの得点がない：そこまでの相手の点');
  ok(L.RUN_MIN === 6 && L.LOST_N === 5, '6点から出す・5本');
}
section('撮った動画の見分け（vid）を、試合の動画の並びに残す');
{
  eq(CH.cleanPart({ name: 'a_動画1.mp4', duration: 61.23, vid: 'vabc123' }), { name: 'a_動画1.mp4', size: null, duration: 61.2, w: null, h: null, vid: 'vabc123' }, 'vid があれば残す');
  eq(CH.cleanPart({ name: 'b.mp4', duration: 10 }), { name: 'b.mp4', size: null, duration: 10, w: null, h: null }, 'vid がなければ、前と同じ形（vid を足さない）');
  ok(!('vid' in CH.cleanPart({ vid: 5 })) && !('vid' in CH.cleanPart({ vid: '' })), '文字でない・空の vid は入れない');
  const g = { cam: true, parts: [{ name: 'x_動画1.mp4', duration: 30, vid: 'v1' }, { name: 'x_動画2.mp4', duration: null, vid: 'v2' }] };
  CH.ensure(g);
  eq(g.parts.map((p) => p.vid), ['v1', 'v2'], '試合を開き直しても（CH.ensure）、vid は そのまま（録っている途中の 2本目も）');
}
console.log(`\n${pass} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
