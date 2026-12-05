// 練習のシュート記録の、画面なしの部分（マスの代表の場所・2P か 3P か・記録・集計・人ごと・ファイルの読み直し）
//   node tests/unit-practice.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const ctx = vm.createContext({ console });
['js/lib/core.js', 'js/lib/agg.js', 'js/sc-stats.js', 'js/sc-practice.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));
const { BT, SC } = ctx;
const PR = SC.practice, ST = SC.stats;
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('  ok  ', name); } else { fail++; console.log('  FAIL', name, extra !== undefined ? JSON.stringify(extra) : ''); } };
const eq = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { got: a, want: b });
const section = (t) => console.log('\n■ ' + t);
const T0 = Date.UTC(2026, 11, 5, 1, 0, 0);          // 2026-12-05 10:00（日本の時刻）

section('6つのマスと、代表の場所');
{
  eq(PR.CELLS, ST.grid6('std').map((c) => c.id), 'マスの id・並びは、③ スタッツの 6分割と同じ');
  ok(PR.CELLS.every((c) => PR.NAMES[c]), 'どのマスにも、呼び名（左コーナー・ゴール下・右コーナー・左45°・トップ・右45°）');
  ['std', 'mini'].forEach((ct) => PR.CELLS.forEach((c) => {
    const p = PR.spot(c, 'fg2', ct);
    ok(p && PR.cellAt(p.x, p.y, ct) === c && PR.kindAt(p.x, p.y, ct) === 'fg2', `${ct}・${PR.NAMES[c]}の 2P：代表の場所は、そのマスの中・3P の線の内側`, p);
  }));
  PR.CELLS.filter((c) => c !== 'nC').forEach((c) => {
    const p = PR.spot(c, 'fg3', 'std');
    ok(p && PR.cellAt(p.x, p.y, 'std') === c && PR.kindAt(p.x, p.y, 'std') === 'fg3', `${PR.NAMES[c]}の 3P：代表の場所は、そのマスに数えられる・3P の線の外`, p);
  });
  eq(['nL', 'nR', 'fL', 'fC', 'fR'].map((c) => BT.shotZone(PR.spot(c, 'fg3', 'std').x, PR.spot(c, 'fg3', 'std').y, 'std').id), ['c3L', 'c3R', 'w3L', 't3', 'w3R'], '3P の代表の場所は、くわしいゾーンでも、コーナー・ウィング・トップ');
  ok(PR.spot('nC', 'fg3', 'std') === null && !PR.can3('nC', 'std'), 'ゴール下のマスには、3P がない');
  ok(PR.CELLS.every((c) => !PR.can3(c, 'mini')), 'ミニバスは、どのマスも 3P なし');
  ok(PR.can3('nL', 'std') && PR.can3('fC', 'std'), 'コーナー・トップは、3P あり');
  const sx = PR.spot('nL', 'fg2', 'std'), dx = PR.spot('nR', 'fg2', 'std');
  ok(Math.abs(sx.x + dx.x - 1) < 0.002 && sx.y === dx.y, '左右は、鏡うつし');
}

section('タップした所は、2P か 3P か');
{
  eq(PR.kindAt(0.5, 0.2, 'std'), 'fg2', 'ゴール下 → 2P');
  eq(PR.kindAt(0.5, 0.65, 'std'), 'fg3', '3P の線のトップの外 → 3P');
  eq(PR.kindAt(0.02, 0.1, 'std'), 'fg3', 'コーナーの線の外 → 3P');
  eq(PR.kindAt(0.2, 0.1, 'std'), 'fg2', 'コーナーの線の内側 → 2P');
  eq(PR.kindAt(0.5, 0.65, 'mini'), 'fg2', 'ミニバスは、遠くても 2P');
  eq(PR.cellAt(0.02, 0.1, 'std'), 'nL', '左のコーナー → 左コーナーのマス');
  eq(PR.cellAt(0.9, 0.45, 'std'), 'fR', '右のウィング → 右45°のマス');
}

section('練習を作る・記録する');
{
  const g = PR.create({ name: 'ミライ', color: '#d93636', colorName: '赤', players: [{ no: '7', name: 'たけし' }, { no: '5' }] }, { now: T0, tz: 540, court: 'std' });
  ok(g.practice === true && g.format === 'basket-tap' && g.startedAt === T0 && g.date === '2026-12-05' && g.court === 'std' && g.events.length === 0, '新しい練習：practice・日付・コート。記録は 0');
  eq(g.teams[0].players.map((p) => p.no), ['5', '7'], '人（背番号）を引き継ぐ');
  ok(!g.mode, '動画つきの試合（mode: video）ではない');
  const a = PR.record(g, { kind: 'fg2', made: true, no: '7', cell: 'nL', now: T0 + 12300 });
  eq([a.type, a.team, a.no, a.t, a.cell, PR.cellAt(a.x, a.y, 'std')], ['fg2', 0, '7', 12.3, 'nL', 'nL'], 'マスで記録：種類・人・時刻（はじめてからの秒）・マスの印 cell・代表の場所');
  const b = PR.record(g, { kind: 'fg3', made: false, no: '7', cell: 'nL', now: T0 + 20000 });
  ok(b.type === 'fg3x' && b.cell === 'nL' && PR.kindAt(b.x, b.y, 'std') === 'fg3' && (b.x !== a.x), '同じマスでも、3P は 3P の線の外の場所');
  const c = PR.record(g, { kind: 'fg3', made: true, no: '5', x: 0.9, y: 0.45, now: T0 + 30000 });
  ok(c.type === 'fg3' && c.x === 0.9 && c.y === 0.45 && c.cell === undefined, 'タップで記録：その場所そのまま（cell の印は付けない）');
  const d = PR.record(g, { kind: 'fg2', made: false, now: T0 + 40000 });
  ok(d.type === 'fg2x' && d.no === null && d.x === undefined && !BT.hasLoc(d), '場所も人も決めずに記録：番号なし・場所なし');
  const f = PR.record(g, { kind: 'ft', made: true, no: '5', cell: 'nC', x: 0.5, y: 0.4, now: T0 + 50000 });
  ok(f.type === 'ft' && f.x === undefined && f.cell === undefined, 'フリースローには、場所を付けない');
  const z = PR.record(g, { kind: 'fg3', made: true, cell: 'nC', now: T0 + 60000 });
  ok(z.type === 'fg3' && !BT.hasLoc(z) && z.cell === undefined, 'ゴール下のマスで 3P（画面では押せない）：場所なしで残す');
  BT.removeEvent(g, z.id);
  eq(g.events.map((e) => e.id), ['e1', 'e2', 'e3', 'e4', 'e5'], '記録の id は、試合と同じ形');

  section('集計');
  const t = PR.totals(g);
  eq([t.fg2, t.fg3, t.ft, t.fg, t.n, t.pts], [{ m: 1, a: 2 }, { m: 1, a: 2 }, { m: 1, a: 1 }, { m: 2, a: 4 }, 5, 6], '全員：2P 1/2・3P 1/2・FT 1/1・シュート 2/4・5本・6点');
  const t7 = PR.totals(g, '7');
  eq([t7.fg2, t7.fg3, t7.fg, t7.n], [{ m: 1, a: 1 }, { m: 0, a: 1 }, { m: 1, a: 2 }, 2], '#7 だけ');
  eq(PR.totals(g, PR.NONE).n, 1, '番号なしだけ');
  eq(PR.totals(g, '99').n, 0, '記録のない人は 0');
  eq(PR.people(g).map((p) => [p.no, p.name]), [['5', ''], ['7', 'たけし']], '人の並び（背番号の順）');
  PR.record(g, { kind: 'fg2', made: true, no: '23', now: T0 + 70000 });
  eq(PR.people(g).map((p) => p.no), ['5', '7', '23'], '名簿にない番号の記録があれば、人に足す');
  const tb = PR.table(g);
  eq(tb.rows.map((r) => [r.no, r.fg.m, r.fg.a]), [['5', 1, 1], ['7', 1, 2], ['23', 1, 1]], '人ごとの表：記録のある人だけ');
  ok(tb.unknown && tb.unknown.n === 1 && tb.total.n === 6, '番号なしの行・全員の行');
  const G = PR.cells(g);
  eq([G.byId.nL.made, G.byId.nL.att, G.byId.fR.made, G.byId.fR.att, G.located, G.unlocated], [1, 2, 1, 1, 3, 2], '場所ごと：左コーナー 1/2・右45° 1/1。場所あり 3・場所なし 2（FT は数えない）');
  eq(PR.cells(g, '7').byId.nL.att, 2, '場所ごと（#7 だけ）');
  eq(PR.cells(g, '5').byId.nL.att, 0, '場所ごと（#5 だけ）：左コーナーは 0');
  eq([PR.placeName(a, 'std'), PR.placeName(c, 'std'), PR.placeName(d, 'std')], ['左コーナー', '右45°', ''], '場所の呼び名（マスで入れたもの・タップしたもの・場所なし）');
  // ③ スタッツの数え方にも、そのまま入る
  const bs = BT.stats(g)[0];
  ok(bs.total.fg2a === 3 && bs.total.fg2m === 2 && bs.total.fg3a === 2 && bs.total.fta === 1 && bs.total.pts === 8, '試合と同じ集計（BT.stats）でも、同じ数（2P 2/3・3P 1/2・FT 1/1・8点）', bs.total);

  section('直す');
  PR.flip(a);
  ok(a.type === 'fg2x' && a.cell === 'nL', '○ → ×（場所は、そのまま）');
  PR.flip(a); PR.flip(f); PR.flip(f);
  ok(a.type === 'fg2' && f.type === 'ft', '× → ○。FT も入れかえられる');

  section('ファイルに書き出して、読み直す');
  g.title = 'シューティング';
  const raw = JSON.parse(JSON.stringify(BT.exportData(g)));
  ok(PR.isPractice(raw) && !PR.isPractice({ format: 'basket-tap' }) && !PR.isPractice(null), '書き出したファイルは、練習の記録と分かる');
  const g2 = PR.restore(BT.importData(raw), raw);
  ok(g2.practice === true && g2.title === 'シューティング' && g2.startedAt === T0 && g2.court === 'std', '読み直し：練習・名前・はじめた時刻・コート');
  eq(g2.events.map((e) => [e.id, e.type, e.no, e.x, e.y, e.cell]), g.events.map((e) => [e.id, e.type, e.no, e.x, e.y, e.cell]), '記録は、そのまま（マスの印 cell も）');
  eq(PR.totals(g2), PR.totals(g), '集計も同じ');
  eq(g2.teams[0].players, g.teams[0].players, '人（背番号・名前）も同じ');
  const csv = BT.eventsCSV(g);
  ok(csv.includes('2P成功') && csv.includes('場所X') && csv.split('\r\n').length === g.events.length + 2, '一覧の CSV：1本ごとに 1行・場所の列');
}

section('ミニバス');
{
  const g = PR.create(null, { now: T0, tz: 540, court: 'mini' });
  ok(g.court === 'mini' && g.teams[0].players.length === 0 && g.teams[0].color === '#2f6fed', 'チームがなくても作れる（色は青）');
  const a = PR.record(g, { kind: 'fg2', made: true, cell: 'fC', now: T0 + 1000 });
  ok(a.cell === 'fC' && PR.cellAt(a.x, a.y, 'mini') === 'fC', 'ミニバスでも、マスで記録できる');
  const b = PR.record(g, { kind: 'fg3', made: true, cell: 'fC', now: T0 + 2000 });
  ok(b.type === 'fg3' && !BT.hasLoc(b), 'ミニバスで 3P（画面には出ない）：場所なし');
  eq(PR.title(g), '練習', '名前がなければ「練習」');
}

console.log(`\n${pass} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
