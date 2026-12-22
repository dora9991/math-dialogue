// この端末に残す動画（画面なし。js/sc-keep.js の SC.keep.logic）・場面集（js/sc-reels.js の SC.reels.core）・試合の一覧の場面集（js/sc-store.js）
//   node tests/unit-keep.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const mem = {};
const localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const ctx = vm.createContext({ console, localStorage });
ctx.window = ctx;
['js/lib/core.js', 'js/lib/bs-core.js', 'js/lib/taplog.js', 'js/sc-chain.js', 'js/sc-store.js', 'js/sc-scenes.js', 'js/sc-def.js', 'js/sc-keep.js', 'js/sc-reels.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));
const { BT, SC } = ctx;
const L = SC.keep.logic, R = SC.reels.core;
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('  ok  ', name); } else { fail++; console.log('  FAIL', name, extra !== undefined ? JSON.stringify(extra) : ''); } };
const eq = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { got: a, want: b });
const section = (t) => console.log('\n■ ' + t);
const MB = 1024 * 1024;

section('切れはしの数・空きの見積もり');
{
  eq(L.CHUNK, 8 * MB, '切れはしは 8MB');
  eq([L.count(0), L.count(1), L.count(8 * MB), L.count(8 * MB + 1), L.count(4000 * MB)], [1, 1, 1, 2, 500], '切れはしの数（4GB の動画で 500）');
  eq(L.count(10, 4), 3, '大きさを変えたとき（テスト用）');
  eq(L.need(1000 * MB, 0), 1000 * MB + L.MARGIN, 'はじめから：動画の大きさ ＋ 余り 200MB');
  eq(L.need(1000 * MB, 100), 200 * MB + L.MARGIN, '途中から：まだ写していない分 ＋ 余り');
  eq(L.need(10 * MB, 5), L.MARGIN, '写し終えていれば、余りだけ');
}

section('どの動画か（試合の動画の 名前・大きさ・何本目か）');
{
  const rec = { kind: 'file', n: 1, name: 'game.mp4', bytes: 5000, status: 'done' };
  ok(L.match(rec, { name: 'game.mp4', size: 5000 }, 0), '名前・大きさ・何本目かが同じ');
  ok(L.match(rec, { name: 'game.mp4', size: null }, 0), '試合に大きさがなければ、名前と何本目かで');
  ok(!L.match(rec, { name: 'game.mp4', size: 4999 }, 0), '大きさがちがえば、ちがう動画');
  ok(!L.match(rec, { name: 'other.mp4', size: 5000 }, 0), '名前がちがえば、ちがう動画');
  ok(!L.match(rec, { name: 'game.mp4', size: 5000 }, 1), '何本目かが ちがえば、ちがう');
  ok(!L.match(Object.assign({}, rec, { kind: undefined }), { name: 'game.mp4', size: 5000 }, 0), '撮りながら記録した動画（kind がない）は、ここでは使わない');
  ok(L.sameFile(rec, { name: 'game.mp4', size: 5000 }, 0) && !L.sameFile(rec, { name: 'game.mp4', size: 5001 }, 0), '選んだファイルと同じか（続きから写すとき）');
}

section('残す試合か');
{
  ok(L.eligible({ mode: 'video', parts: [] }), '動画を選んで記録した試合');
  ok(!L.eligible({ mode: 'video', cam: true }), '撮りながら記録した試合は、もともと この端末にあるので 外す');
  ok(!L.eligible({ mode: 'video', demo: true }), '見本の試合は 外す');
  ok(!L.eligible({ mode: 'video', practice: true }) && !L.eligible({ mode: 'live' }) && !L.eligible(null), '練習の記録・見ながら記録した試合・なし は 外す');
  eq([L.extOf('a.MOV'), L.extOf('a', 'video/quicktime'), L.extOf('a', 'video/webm'), L.extOf('', '')], ['mov', 'mov', 'webm', 'mp4'], 'ファイルの種類（名前の後ろ・なければ mime）');
}

section('試合の動画のうち、残してあるもの（stat）');
{
  const game = { id: 'g1', parts: [{ name: 'q1.mp4', size: 100 }, { name: 'q2.mp4', size: 200 }, { name: 'q3.mp4', size: 300 }] };
  const recs = [
    { kind: 'file', gameId: 'g1', n: 1, name: 'q1.mp4', bytes: 100, status: 'done' },
    { kind: 'file', gameId: 'g1', n: 2, name: 'q2.mp4', bytes: 200, status: 'saving' },
    { kind: 'file', gameId: 'g1', n: 3, name: 'old.mp4', bytes: 300, status: 'done' },
    { kind: 'file', gameId: 'g2', n: 1, name: 'q1.mp4', bytes: 100, status: 'done' }
  ];
  eq(L.stat(recs, game), { done: 1, saving: 1, n: 3, bytes: 100 }, '残し終えた 1本・写している途中 1本（選び直す前の動画・ほかの試合のものは 数えない）');
  eq(L.stat([], game), { done: 0, saving: 0, n: 3, bytes: 0 }, 'なければ 0');
}

/* 場面集 */
let n = 0;
const E = (t, type, team, no) => ({ id: 'e' + (++n), t, type, team, no: no == null ? null : no });
const mk = () => {
  const g = BT.newGame({ teams: [{ name: 'ミライ', color: '#2f6fed', players: [{ no: '4' }, { no: '7' }] }, { name: 'ヒガシ', color: '#d93636', players: [] }] });
  Object.assign(g, { mode: 'video', id: 'gx', date: '2026-12-20', startedAt: 1 });
  g.events.push(E(0, 'period', null), E(10, 'fg2', 0, '4'), E(20, 'reb', 0, '7'), E(30, 'fg2', 1), E(40, 'reb', 0, '4'), E(50, 'fg3', 1), E(60, 'reb', 0, '7'));
  g.events[0].period = 1;
  return g;
};

section('場面集：名前・しぼりこみを そろえる');
{
  eq(R.cleanName('  #7  の   リバウンド  '), '#7 の リバウンド', '空白を 1つに・前後を取る');
  eq(R.cleanName('あいうえおかきくけこさしすせそたちつてとなにぬねの'), 'あいうえおかきくけこさしすせそたちつてと', '20文字まで');
  eq(R.compact({ tags: ['reb', 'reb', 'zzz'], nos: ['7'], team: null, ids: null }), { nos: ['7'], tags: ['reb'] }, 'なし（null）の所は書かない・知らないタグと重なりは外す');
  ok(R.key({ tags: ['reb', 'opp2'] }) === R.key({ tags: ['opp2', 'reb'] }), '同じ しぼりこみか：並びの順は問わない');
  ok(R.key({ tags: ['reb'] }) !== R.key({ tags: ['reb'] }, true), '新しい順に見るかも、見分ける');
}

section('場面集：残す・同じものは残さない・名前を変える・消す');
{
  const g = mk();
  const a = R.add(g, '#7 のリバウンド', { tags: ['reb'], nos: ['7'] });
  eq([a.reel.id, a.reel.name, a.reel.f], ['r1', '#7 のリバウンド', { nos: ['7'], tags: ['reb'] }], '1つめ：r1');
  eq(R.count(g, a.reel), 2, '#7 のリバウンドは 2場面');
  const b = R.add(g, '相手の得点', { tags: ['opp'] });
  eq(g.reels.map((r) => r.id), ['r2', 'r1'], '新しいものが先');
  eq(R.add(g, 'べつの名前', { nos: ['7'], tags: ['reb'] }).dup.id, 'r1', '同じ しぼりこみは 残さない（もう ある場面集を返す）');
  eq(R.add(g, '   ', { tags: ['fg2'] }).err, 'name', '名前がないと 残さない');
  ok(R.rename(g, 'r1', '  #7 リバ ') && R.find(g, 'r1').name === '#7 リバ', '名前を変える');
  ok(!R.rename(g, 'r1', '') && !R.rename(g, 'r9', 'x'), '空の名前・ない場面集は 変えない');
  g.events.push(E(70, 'reb', 0, '7'));
  eq(R.count(g, R.find(g, 'r1')), 3, '記録を足すと、場面集の中身も ふえる');
  eq(R.summary(g), [{ id: 'r2', name: '相手の得点', n: 2 }, { id: 'r1', name: '#7 リバ', n: 3 }], 'ホームの一覧に出すもの（名前と場面の数）');
  ok(R.remove(g, 'r2') && g.reels.length === 1, '消す');
  ok(R.remove(g, 'r1') && !('reels' in g), '最後の 1つを消すと、reels ごと なくなる');
  ok(b.reel.id === 'r2', '（2つめは r2）');
}

section('場面集：20こまで・ids（えらんだ場面）・新しい順');
{
  const g = mk();
  for (let i = 0; i < 20; i++) R.add(g, 'S' + i, { ids: ['e' + (i + 100)] });
  eq(R.add(g, 'S20', { ids: ['e999'] }).err, 'max', '21こめは 残さない');
  const g2 = mk();
  const ids = g2.events.filter((e) => e.team === 1).map((e) => e.id);
  const r = R.add(g2, '直近の失点', { ids }, true).reel;
  ok(r.newest === true && R.count(g2, r) === 2, 'えらんだ場面（ids）・新しい順に見る、も残せる');
  eq(R.add(g2, '同じ', { ids: ids.slice().reverse() }, true).dup.id, r.id, 'ids の並びがちがっても、同じ場面なら 同じ場面集');
}

section('場面集：ファイルから読む（clean）・試合の一覧（sc-store）');
{
  eq(R.clean([{ id: 'r1', name: ' A ', f: { tags: ['reb'] }, at: 5 }, { id: 'r1', name: 'dup', f: {} }, { id: 'x', name: 'B', f: {} }, { id: 'r3', name: '', f: {} }, { id: 'r4', name: 'C' }, { id: 'r5', name: 'D', f: { nos: ['7'] }, newest: 1 }, null]),
    [{ id: 'r1', name: 'A', f: { tags: ['reb'] }, at: 5 }, { id: 'r5', name: 'D', f: { nos: ['7'] }, at: 0, newest: true }], '形の合わないもの（id・名前・しぼりこみ がない・重なり）は外す');
  eq([R.clean(null), R.clean([]), R.clean('x')], [null, null, null], 'なければ null');
  const g = mk();
  R.add(g, '#7 のリバウンド', { tags: ['reb'], nos: ['7'] });
  SC.store.saveGame(g);
  eq(SC.store.games().find((x) => x.id === g.id).reels, [{ id: 'r1', name: '#7 のリバウンド', n: 2 }], '試合を保存すると、一覧にも 場面集の名前と数');
  const raw = JSON.parse(JSON.stringify(BT.exportData(g)));
  eq(R.clean(raw.reels), g.reels, '記録のファイル（JSON）にも 入る（読むときは sc-app が clean で戻す）');
  eq(SC.store.DEFAULTS.keepVideo, true, '選んだ動画を この端末に残す：はじめはオン');
}

console.log(`\n${pass} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
