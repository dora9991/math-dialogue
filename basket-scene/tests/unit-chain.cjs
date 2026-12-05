// つないだ動画の計算（画面なし）：通しの時刻・どの動画か・場面が はみ出せない範囲・選んだ動画の当てはめ・場面の計算
//   node tests/unit-chain.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ctx = vm.createContext({ console });
['js/lib/core.js', 'js/lib/bs-core.js', 'js/lib/taplog.js', 'js/sc-chain.js', 'js/sc-scenes.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));
const { BT, SC } = ctx;
const CH = SC.chain, C = SC.scenes.core;
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('  ok  ', name); } else { fail++; console.log('  FAIL', name, extra !== undefined ? JSON.stringify(extra) : ''); } };
const eq = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { got: a, want: b });
const section = (t) => console.log('\n■ ' + t);
const P = (name, duration, size) => ({ name, size: size || null, duration, w: 1280, h: 720 });

section('形をそろえる');
{
  eq(CH.clean([{ name: 'a.mp4', size: '10', duration: 600.04, w: 1920, h: 1080 }]), [{ name: 'a.mp4', size: 10, duration: 600, w: 1920, h: 1080 }], '長さは 0.1 秒まで・数にそろえる');
  eq(CH.clean([P('a', 10), { name: 'b' }, P('c', 5)]).map((p) => p.name), ['a', 'b'], '長さが分からない動画の後ろは、置けない（切る）');
  eq(CH.clean(null), [], '配列でなければ、空');
  ok(CH.clean(Array.from({ length: 30 }, (_, i) => P('v' + i, 5))).length === CH.MAX, `つなげるのは ${CH.MAX} 本まで`);
  // 前の版の試合（parts なし）は、src から 1本目
  const g = { src: { name: 'old.mp4', size: 99, duration: 120.3, w: 640, h: 360 }, videos: [{ vid: 'file1', file: true, duration: null, name: 'old.mp4' }] };
  eq(CH.ensure(g), [{ name: 'old.mp4', size: 99, duration: 120.3, w: 640, h: 360 }], '前の版の試合：src から 1本目を作る');
  ok(g.parts.length === 1 && g.videos[0].duration === 120.3, 'もとのアプリ用の videos の 1本目も、長さを合わせる');
  const g2 = { src: null };
  eq(CH.ensure(g2), [{ name: '', size: null, duration: null, w: null, h: null }], 'src がなくても、1本目（まだ何も分からない）');
  const g3 = { parts: [P('q1.mp4', 600, 5), P('q2.mp4', 480, 6)], src: { name: 'x' } };
  CH.ensure(g3);
  eq([g3.src.name, g3.src.duration, g3.src.size], ['q1.mp4', 600, 5], 'src は、いつも 1本目と同じ');
}

section('通しの時刻');
{
  const ps = [P('q1', 600), P('q2', 480.1), P('q3', 500)];
  eq(CH.offs(ps), [0, 600, 1080.1, 1580.1], '動画ごとの、はじめの時刻（最後は、ぜんぶの長さ）');
  eq(CH.total(ps), 1580.1, 'ぜんぶの長さ');
  eq(CH.total([P('a', null)]), 0, '長さが分からなければ 0');
  eq(CH.locate(ps, 0), { i: 0, local: 0, off: 0 }, '0 秒は、1本目');
  eq(CH.locate(ps, 599.9).i, 0, '境目の手前は、前の動画');
  eq(CH.locate(ps, 600), { i: 1, local: 0, off: 600 }, '境目ちょうどは、後ろの動画（そのはじめ）');
  ok(CH.locate(ps, 1100).i === 2 && Math.abs(CH.locate(ps, 1100).local - 19.9) < 1e-6, '3本目の中の時刻');
  eq(CH.locate(ps, 9999).i, 2, 'ぜんぶの長さより後ろは、最後の動画');
  eq(CH.locate(ps, -5), { i: 0, local: 0, off: 0 }, 'マイナスは 0');
  eq(CH.locate([P('a', 30)], 12), { i: 0, local: 12, off: 0 }, '動画が 1本なら、そのまま');
  // 0.1 秒きざみの足し算で、ずれない
  const many = Array.from({ length: 10 }, () => P('x', 0.1));
  eq(CH.offs(many)[10], 1, '0.1 秒を 10 本足しても、ちょうど 1（端数が たまらない）');
}

section('場面が はみ出せない範囲');
{
  const g = { parts: [P('q1', 600), P('q2', 480), P('q3', 500)] };
  eq(CH.span(g, 3, 1580), { i: 0, lo: 0, hi: 599.9 }, '1本目：0 〜 次の動画の 0.1 秒手前');
  eq(CH.span(g, 600, 1580), { i: 1, lo: 600, hi: 1079.9 }, '2本目：そのはじめ 〜 次の動画の 0.1 秒手前');
  eq(CH.span(g, 1500, 1580), { i: 2, lo: 1080, hi: 1580 }, '最後の動画：そのはじめ 〜 ぜんぶの長さ');
  eq(CH.span({ parts: [P('a', 120)] }, 50, 120), { i: 0, lo: 0, hi: 120 }, '動画が 1本：0 〜 動画の長さ（前と同じ）');
  ok(CH.span({ parts: [P('a', 120)] }, 50, 0).hi === Infinity && CH.span({}, 50, 0).hi === Infinity, '長さが分からなければ、終わりは切らない');
  eq(CH.span({}, 50, 90), { i: 0, lo: 0, hi: 90 }, 'parts のない試合も、前と同じ');
}

section('選んだ動画の当てはめ');
{
  const ps = [P('q1.mp4', 600, 100), P('q2.mp4', 480, 200), P('q3.mp4', 600.8, 300)];
  eq(CH.match(ps, { name: 'q2.mp4', size: 200 }, null, false), 1, '名前と大きさが同じ → その動画');
  eq(CH.match(ps, { name: 'q2.mp4', size: 999 }, null, false), -1, '名前が同じでも、大きさがちがえば別の動画');
  eq(CH.match(ps, { name: 'q2.mp4', size: null }, null, false), 1, '大きさが分からなければ、名前だけで');
  eq(CH.match(ps, { name: 'IMG_1.MOV', size: 5, duration: 480.9 }, null, false), -1, '名前がちがう：長さでは決めない（byLen なし）');
  eq(CH.match(ps, { name: 'IMG_1.MOV', size: 5, duration: 480.9 }, null, true), 1, '名前がちがう：長さが同じ（1.5 秒まで）動画');
  eq(CH.match(ps, { name: 'IMG_1.MOV', size: 5, duration: 600.5 }, [true, false, false], true), 2, '長さで決めるときは、まだ選んでいない所だけ');
  eq(CH.match(ps, { name: 'IMG_1.MOV', size: 5, duration: 600.5 }, [true, false, true], true), -1, '長さが同じ所が、もう選んであれば、決めない');
  eq(CH.match(ps, { name: 'q1.mp4', size: 100 }, [true, false, false], false), 0, '名前が同じなら、もう選んである所でも（選び直し）');
  eq(CH.match([P('', 600)], { name: '', size: 0, duration: 0 }, null, true), -1, '名前のない動画は、名前では決めない');
  ok(CH.near(ps[0], 601.5) && !CH.near(ps[0], 601.6) && !CH.near(P('a', null), 10), '「同じ長さ」は 1.5 秒まで');
}

section('場面（つないだ動画）');
{
  const PREFS = { win: { lead: 10, lag: 2, by: {} }, reelMax: 24 };
  const g = BT.newGame({ teams: [{ name: 'ミライ', players: [{ no: '7' }, { no: '5' }] }, { name: 'ヒガシ', players: [] }] });
  g.mode = 'video';
  g.parts = [P('q1', 60), P('q2', 40)];
  BT.addEvent(g, { t: 0, type: 'period', period: 1 });
  const a = BT.addEvent(g, { t: 5, type: 'fg2', team: 0, no: '7' });
  const b = BT.addEvent(g, { t: 59.5, type: 'fg2x', team: 0, no: '5' });
  BT.addEvent(g, { t: 60, type: 'period', period: 2 });
  const c = BT.addEvent(g, { t: 63, type: 'fg3', team: 0, no: '5' });
  const d = BT.addEvent(g, { t: 66, type: 'dreb', team: 0, no: '7' });
  const e = BT.addEvent(g, { t: 99, type: 'fg2', team: 1, no: null });
  const W = (ev) => { const w = C.windowOf(g, PREFS, ev, 100); return [w.t0, w.t1, w.part]; };
  eq(W(a), [0, 7, 0], '1本目のはじめの場面：0 から');
  eq(W(b), [49.5, 59.9, 0], '1本目の終わりの場面：次の動画に入らない（0.1 秒手前まで）');
  eq(W(c), [60, 65, 1], '2本目のはじめの場面：2本目のはじめから（前のピリオドの動画には、はみ出さない）');
  eq(W(e), [89, 100, 1], '2本目の終わりの場面：ぜんぶの長さまで');
  const list = C.list(g, PREFS, null, 100);
  eq(list.map((s) => s.part), [0, 0, 1, 1, 1], '場面に、何本目の動画か（part）');
  eq(list.map((s) => s.period), [1, 1, 2, 2, 2], 'ピリオドは、通しの時刻で');
  // 手直し：動画の境目をこえて、のばせない
  ok(!C.canAdjust(g, PREFS, c, 100).s0m && C.canAdjust(g, PREFS, c, 100).s0p, '2本目のはじめの場面：はじめを前へは のばせない（もう 2本目のはじめ）');
  ok(!C.adjust(g, PREFS, c.id, 'd0', -1, 100) && !g.sceneAdj, '前へ動かそうとしても、変わらない');
  ok(!C.canAdjust(g, PREFS, b, 100).s1p && !C.adjust(g, PREFS, b.id, 'd1', 1, 100), '1本目の終わりの場面：おわりを後ろへは のばせない');
  ok(C.adjust(g, PREFS, c.id, 'd1', 2, 100) && C.windowOf(g, PREFS, c, 100).t1 === 67, '動画の中なら、のばせる（おわりを +2 秒）');
  C.resetAdj(g, c.id);
  // 続けて再生：動画をまたいで つながない。同じ動画の中では、前と同じように つなぐ
  const reel = C.reelOf(list, 24);
  eq(reel.map((s) => [s.t0, s.t1, s.ids]), [[0, 7, [a.id]], [49.5, 59.9, [b.id]], [60, 68, [c.id, d.id]], [89, 100, [e.id]]], '続けて再生の区間：2本目の中の重なる場面は 1つに。動画の境目では つながない');
  eq(C.total(list, 24), 7 + 10.4 + 8 + 11, 'ぜんぶの長さ（秒）');
  // 動画が 1本の試合は、前と同じ
  const g1 = JSON.parse(JSON.stringify(g));
  g1.parts = [P('all', 100)];
  eq(C.list(g1, PREFS, null, 100).map((s) => [s.t0, s.t1, s.part]), [[0, 7, 0], [49.5, 61.5, 0], [53, 65, 0], [56, 68, 0], [89, 100, 0]], '動画が 1本なら、境目はない（前と同じ）');
  delete g1.parts;
  eq(C.list(g1, PREFS, null, 100).map((s) => [s.t0, s.t1, s.part]), [[0, 7, 0], [49.5, 61.5, 0], [53, 65, 0], [56, 68, 0], [89, 100, 0]], 'parts のない試合（前の版）も、同じ');
}

console.log(`\n${pass} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
