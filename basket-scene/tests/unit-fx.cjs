// 場面の編集（画面なし。js/sc-fx.js の SC.fx.core）：形をそろえる・足す・直す・消す・速さ・ズーム・できあがりの長さ・読み込み
//   node tests/unit-fx.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ctx = vm.createContext({ console });
ctx.window = ctx;
['js/lib/core.js', 'js/sc-fx.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));
const C = ctx.SC.fx.core;
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('  ok  ', name); } else { fail++; console.log('  FAIL', name, extra !== undefined ? JSON.stringify(extra) : ''); } };
const eq = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { got: a, want: b });
const near = (a, b, name, d) => ok(Math.abs(a - b) <= (d || 1e-6), name, { got: a, want: b });
const section = (t) => console.log('\n■ ' + t);

section('足す・直す・消す');
{
  const g = {};
  const a = C.add(g, { k: 'text', t: 12, dur: 3, text: ' ナイス　 パス ' });
  eq(a, { id: 'x1', k: 'text', t: 12, dur: 3, text: 'ナイス パス', x: 0.5, y: 0.82, c: 0, s: 2 }, '文字：空白をそろえる・はじめは まん中の下・白・中');
  const b = C.add(g, { k: 'slow', t: 10, r: 0.25 });
  eq(g.fx.map((n) => n.id), ['x2', 'x1'], '時刻の順に並ぶ（id は足した順）');
  eq([b.dur, b.r], [2, 0.25], 'スロー：長さを書かなければ 2 秒');
  eq(C.update(g, 'x1', { t: 5, c: 2, k: 'zoom', id: 'x9' }), { id: 'x1', k: 'text', t: 5, dur: 3, text: 'ナイス パス', x: 0.5, y: 0.82, c: 2, s: 2 }, '直す：種類と id は変わらない');
  eq(g.fx.map((n) => n.id), ['x1', 'x2'], '時刻を変えると、並びも変わる');
  eq(C.update(g, 'x1', { text: '   ' }), null, '文字を空にはできない（もとのまま）');
  eq(C.find(g, 'x1').text, 'ナイス パス', '（もとのまま）');
  ok(C.remove(g, 'x1') && !C.remove(g, 'x1') && g.fx.length === 1, '消す・ないものは消せない');
  C.remove(g, 'x2');
  ok(!('fx' in g), '1つもなくなったら、game.fx ごと消える（使っていない試合の形は変わらない）');
  eq(C.add(g, { k: 'stamp', t: 1, st: '👏' }).id, 'x1', 'また足すと x1 から');
}

section('形をそろえる（読み込み・こわれたもの）');
{
  eq(C.clean(null), null, 'なし → null');
  eq(C.clean([{ k: 'evil', t: 1 }, { k: 'text', t: -1, text: 'a' }, { k: 'text', t: 1, text: '' }, { k: 'stamp', t: 1, st: '<img>' }, { k: 'draw', t: 1, strokes: [] }, null, 5]), null, '読めないものは、ぜんぶ捨てる');
  const l = C.clean([{ id: 'x3', k: 'zoom', t: 4, dur: 999, z: 99, x: 5, y: -2 }, { id: 'x3', k: 'slow', t: 2, r: 0 }, { id: '<b>', k: 'text', t: 3, text: 'あ'.repeat(99), c: 9, s: 9 }]);
  eq(l.map((n) => n.id), ['x4', 'x5', 'x3'], '重なった id・おかしな id は、新しい番号に');
  eq([l[2].dur, l[2].z, l[2].x, l[2].y], [30, 4, 1, 0], '長さ・倍・場所は、決まった範囲に');
  eq([l[0].r, l[1].text.length, l[1].c, l[1].s], [0.1, 40, 0, 2], '速さ・文字の長さ・色・大きさも');
  const d = C.clean([{ k: 'draw', t: 1, strokes: [{ tool: 'arrow', color: 'red', pts: [[0.1, 0.2], ['a', 1], [9, 9]] }, { tool: 'gun', pts: [[0, 0]] }] }]);
  eq(d[0].strokes, [{ tool: 'arrow', color: '#facc15', pts: [[0.1, 0.2], [1.05, 1.05]] }], '線：知らない道具・おかしな点は捨てる。色は #rrggbb だけ');
  eq(C.clean(Array.from({ length: 400 }, (_, i) => ({ k: 'stamp', t: i, st: '👍' }))).length, C.MAX, `多すぎるときは ${C.MAX}こまで`);
  const g = {}; C.add(g, { k: 'text', t: 1, text: 'a' }); C.add(g, { k: 'zoom', t: 1.5, z: 2, x: 0.2, y: 0.7 });
  eq(C.clean(JSON.parse(JSON.stringify(g.fx))), g.fx, '保存 → 読み込みで、同じ形');
}

section('いつ出るか・速さ・できあがりの長さ');
{
  const fx = C.clean([{ k: 'slow', t: 10, dur: 2, r: 0.5 }, { k: 'slow', t: 11, dur: 2, r: 0.25 }, { k: 'text', t: 10, dur: 1, text: 'a' }]);
  eq([9.99, 10, 10.99, 11].map((t) => C.activeAt(fx, t, 'text').length), [0, 1, 1, 0], '文字は 10.0〜11.0 秒のあいだ');
  eq([9, 10.5, 11.5, 12.5, 13].map((t) => C.rateAt(fx, t)), [1, 0.5, 0.25, 0.25, 1], '速さ：重なったら、遅いほう');
  near(C.outLen(fx, 5, 20), 15 - 3 + 1 / 0.5 + 2 / 0.25, 'できあがりの長さ：スローの分だけ のびる（15秒 → 22秒）', 0.01);
  near(C.outLen(fx, 12, 14), 1 / 0.25 + 1, '場面が スローの途中から始まるときは、かかる分だけ', 0.01);
  near(C.outLen(null, 5, 20), 15, '編集なしなら、そのままの長さ');
  eq(C.hits(fx, 12, 20).map((n) => n.k), ['slow'], '場面にかかる印（12秒から：2つめのスローだけ）');
  eq(C.hits(fx, 0, 10), [], 'ちょうど終わりから始まる印は、かからない');
}

section('ズーム');
{
  const fx = C.clean([{ k: 'zoom', t: 10, dur: 3, z: 2, x: 0.9, y: 0.5 }]);
  eq(C.viewAt(fx, 9), { z: 1, x: 0.5, y: 0.5 }, 'ズームの前は、そのまま');
  eq(C.viewAt(fx, 11.5), { z: 2, x: 0.75, y: 0.5 }, 'まん中では 2倍。映像の外に出ないように、写す所を寄せる（0.9 → 0.75）');
  eq(C.crop(C.viewAt(fx, 11.5)), { x: 0.5, y: 0.25, w: 0.5, h: 0.5 }, '写す四角は、右半分のまん中');
  const z = [10, 10.1, 10.2, 10.35].map((t) => C.viewAt(fx, t).z);
  ok(z[0] === 1 && z[1] > 1 && z[2] > z[1] && Math.abs(z[3] - 2) < 1e-6, 'はじめの 0.35 秒で、なめらかに大きくなる', z);
  ok(C.viewAt(fx, 12.9).z < 2 && C.viewAt(fx, 13).z === 1, 'おわりも なめらかに もどる');
  for (const x of [0, 0.3, 1]) for (const zz of [1.2, 2, 3]) { const c = C.crop({ z: zz, x, y: x }); if (c.x < -1e-9 || c.y < -1e-9 || c.x + c.w > 1 + 1e-9 || c.y + c.h > 1 + 1e-9) ok(false, '写す四角が はみ出した', { x, zz, c }); }
  ok(true, 'どこを写しても、映像の外は出ない');
}

section('「1本の動画にする」に渡すもの');
{
  eq(ctx.SC.fx.hooks(null), null, '編集がなければ null（もとと同じ書き出し）');
  const H = ctx.SC.fx.hooks(C.clean([{ k: 'zoom', t: 10, dur: 3, z: 2, x: 0.5, y: 0.5 }, { k: 'slow', t: 10, dur: 2, r: 0.5 }]));
  const calls = [];
  const el = { videoWidth: 1920, videoHeight: 1080 };
  const c2 = { drawImage: (...a) => calls.push(a.slice(1)) };
  H.base(c2, 1280, 720, el, 5); H.base(c2, 1280, 720, el, 11.5);
  eq(calls, [[0, 0, 1280, 720], [480, 270, 960, 540, 0, 0, 1280, 720]], 'ズーム中は、もとの映像の まん中半分（960×540）を 全体に広げて描く');
  eq([H.rate(9), H.rate(11), H.len(8, 14)], [1, 0.5, 8], '速さ・長さ（6秒 → 8秒）');
}
console.log(`\n${pass} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
