// モチベーションビデオ（画面なし。js/sc-motiv.js の SC.motiv.core・js/sc-tune.js の楽譜）：場面の候補・おまかせ・1本の流れ・設定の形
//   node tests/unit-motiv.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ctx = vm.createContext({ console });
ctx.window = ctx;
['js/lib/core.js', 'js/sc-fx.js', 'js/sc-tune.js', 'js/sc-motiv.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));
const { BT, SC } = ctx, C = SC.motiv.core;
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('  ok  ', name); } else { fail++; console.log('  FAIL', name, extra !== undefined ? JSON.stringify(extra) : ''); } };
const eq = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { got: a, want: b });
const section = (t) => console.log('\n■ ' + t);
function game(id, list) {
  const g = BT.newGame({ id, now: Date.parse('2026-12-22T01:00:00Z'), tz: 540, teams: [{ name: 'ミライ', color: '#2563eb', players: [{ no: '4', name: 'ゆうと' }, { no: '7', name: 'たけし' }] }, { name: 'ヒガシ', color: '#d93636', players: [] }] });
  list.forEach(([t, type, team, no]) => BT.addEvent(g, { t, type, team, no }));
  return g;
}

section('場面の候補');
const g = game('g1', [[10, 'fg2', 0, '7'], [20, 'fg3', 0, '4'], [21, 'ast', 0, '5'], [30, 'fg2', 1, null], [35, 'fg2x', 0, '7'], [40, 'tov', 0, '7'], [50, 'stl', 0, '7'], [60, 'mark', null, null], [70, 'fg2', 0, '7'], [80, 'fg2', 0, '7'], [90, 'blk', 0, '8'], [1, 'fg2', 0, '4'], [119.5, 'ft', 0, null]]);
{
  const l = C.cands(g, 'hot', 0, 120);
  eq(l.map((c) => c.type), ['fg2', 'fg2', 'fg3', 'ast', 'stl', 'mark', 'fg2', 'fg2', 'blk', 'ft'], '自分のいいプレーと ★ だけ（相手の得点・失敗・ミスは入れない）・時刻の順');
  eq([l[0].t0, l[0].t1, l[9].t1], [0, 2.3, 120], '動画の はじめ・おわりを はみ出さない');
  eq([l[1].t0, l[1].t1], [7, 11.3], '熱い：前 3 秒・後 1.3 秒');
  eq([l[2].who, l[2].what, l[5].who, l[5].what], ['#4 ゆうと', '3P成功', '', '★'], '名前と プレー');
  eq(C.cands(g, 'hot', 100, 120)[1].t0, 107, 'つないだ動画の 2試合目：その試合のはじめの分だけ 後ろに');
  const g2 = JSON.parse(JSON.stringify(g)); g2.sceneOff = { e1: true };
  eq(C.cands(g2, 'hot', 0, 120).length, 9, '② 場面で外した場面は、候補に入れない');
}

section('おまかせ');
{
  const l = C.cands(g, 'hot', 0, 120);
  const a = C.auto(l, 5, null);
  eq(a.length, 5, '5こ');
  ok(a.every((c, i) => i === 0 || a[i - 1].t1 <= c.t0), '重ならない・時刻の順（アシストと、その得点は どちらか 1つ）', a.map((c) => [c.type, c.t0, c.t1]));
  ok(new Set(a.map((c) => c.no)).size >= 4, 'いろいろな選手が出る（#7 ばかりに ならない）', a.map((c) => c.no));
  ok(a.some((c) => c.type === 'mark') && a.some((c) => c.type === 'fg3'), '★ と 3P は 先に選ぶ');
  eq(C.auto(l, 5, '7').map((c) => c.no), ['7', '7', '7', '7'], '選手をえらぶと、その選手だけ（あるだけ）');
  eq(C.auto([], 5, null), [], '候補がなければ 空');
}

section('設定の形');
{
  const c = C.clean(null, g);
  eq([c.theme, c.len, c.who, c.open, c.sub, c.words[0], c.end, c.slow, c.names, c.sound, c.tune], ['hot', 30, null, 'ミライ', 'vs ヒガシ', '一本に、こだわれ。', '次も、勝ちにいこう。', true, true, true, 'auto'], 'はじめから できている（チーム名・相手・言葉・全部オン）');
  const d = C.clean({ theme: 'x', len: 5, who: '<script>', open: '  あ  い ', words: ['', 'い'.repeat(99)], end: '', ids: [1, 'g1:e1'], slow: false }, g);
  eq([d.theme, d.len, d.who, d.open, d.words[0], d.words[1].length, d.words[2], d.end, d.ids, d.slow], ['hot', 30, '<scr', 'あ い', '', 24, '最後まで、走りきれ。', '', ['g1:e1'], false], 'おかしな値は もとに・空にした言葉は 空のまま');
  eq(C.clean(JSON.parse(JSON.stringify(d)), g), d, '保存 → 読み込みで、同じ形');
}

section('1本の流れ');
{
  const l = C.cands(g, 'hot', 0, 120), cfg = C.clean(null, g);
  const P = C.plan(cfg, l, []);
  eq([P.segs[0].kind, P.segs[0].text, P.segs[P.segs.length - 1].kind], ['open', 'ミライ', 'end'], 'はじめの言葉 → … → おわりの言葉');
  eq(P.segs.filter((s) => s.kind === 'word').length, 1, '30秒：あいだの言葉は 1つ');
  ok(Math.abs(P.secs - 30) < 4, `30秒くらい（${P.secs}秒）`);
  const i = P.segs.findIndex((s) => s.kind === 'word');
  ok(P.segs[i - 1].k === 'clip' && P.segs[i + 1].k === 'clip', '言葉は 場面と場面のあいだ');
  const c = P.segs.find((s) => s.k === 'clip' && s.c.type !== 'mark' && s.c.t > 5);
  ok(Math.abs(c.dur - (4.3 + 1.4)) < 0.05, 'スローの分だけ 長い（4.3秒 → 5.7秒）', c.dur);
  ok(SC.fx.core.rateAt(P.fx, c.c.t - 0.5) === 0.5 && SC.fx.core.rateAt(P.fx, c.t0 + 0.5) === 1, '決まる所の 1.1 秒前から スロー');
  eq(C.plan(Object.assign({}, cfg, { slow: false }), l, []).fx, null, 'スローを切ると、かからない');
  const m = C.plan(Object.assign({}, cfg, { ids: ['g1:e2', 'g1:e7'] }), l, [{ k: 'text', t: 20, dur: 1, text: 'ここ' }, { k: 'text', t: 100, dur: 1, text: '外' }]);
  eq([m.clips.map((x) => x.id), m.fx.filter((n) => n.k === 'text').length], [['e2', 'e7'], 1], '自分で選んだ場面だけ・場面の編集は その場面にかかるものだけ');
  const z = C.plan(Object.assign({}, cfg, { open: '', sub: '', words: ['', '', ''], end: '' }), l, []);
  ok(z.segs.every((s) => s.k === 'clip'), '言葉を ぜんぶ空にすると、場面だけ');
  eq(C.plan(Object.assign({}, cfg, { len: 90 }), l, []).segs.filter((s) => s.kind === 'word').length, 3, '90秒：あいだの言葉は 3つ');
  eq(C.plan(cfg, [], []).clips.length, 0, '場面がなければ 0');
}

section('内蔵の曲（楽譜）');
SC.tune.kinds.forEach((k) => { const n = SC.tune.notes(k); ok(n.ev.length > 60 && n.ev.every((e) => e.t >= 0 && e.t < n.len && e.d > 0 && isFinite(e.f) && e.g > 0 && e.g <= 1), `${C.THEMES[k].l}：${n.bpm} BPM・${n.len.toFixed(1)} 秒のくり返し・${n.ev.length} 音`); });
console.log(`\n${pass} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
