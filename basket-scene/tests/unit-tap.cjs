// ① 記録の、画面を持たない部分（js/sc-tap.js の SC.tap.logic）
//   node tests/unit-tap.cjs
const path = require('path');
const T = require('./helpers.cjs');
require(path.join(T.ROOT, 'js/lib/core.js'));
require(path.join(T.ROOT, 'js/sc-tap.js'));
const L = globalThis.SC.tap.logic;
const ALL = { miss: true, reb: true, rebSplit: true, ast: true, stl: true, blk: true, tov: true, foul: true, mark: true };
const OFF = { miss: false, reb: false, rebSplit: false, ast: false, stl: false, blk: false, tov: false, foul: false, mark: false };

T.section('ボタンの並び（plays）');
T.eq(L.plays(ALL), ['fg2', 'fg2x', 'fg3', 'fg3x', 'ft', 'ftx', 'oreb', 'dreb', 'ast', 'stl', 'blk', 'tov', 'foul'], '全部オン：13こ（この順）');
T.eq(L.plays(OFF), ['fg2', 'fg3', 'ft'], '全部オフ：2P 3P FT');
T.eq(L.plays(Object.assign({}, ALL, { rebSplit: false })), ['fg2', 'fg2x', 'fg3', 'fg3x', 'ft', 'ftx', 'reb', 'ast', 'stl', 'blk', 'tov', 'foul'], '分けない：リバ 1つ');
T.eq(L.plays(Object.assign({}, OFF, { rebSplit: true })), ['fg2', 'fg3', 'ft'], 'リバウンドがオフなら、分けるかは関係なし');
T.eq(L.plays(undefined), L.plays(ALL), '設定がないときは、全部オン');
T.ok(L.plays(ALL).every((t) => globalThis.BT.TYPE[t]), 'どれも BT.TYPES にある種類');

T.section('背番号の列（numCols）');
T.eq(L.numCols(13, 374, 40, 6), 7, '13こ・374px → 7列（7＋6）');
T.eq(L.numCols(16, 374, 40, 6), 8, '16こ・374px → 8列（8＋8）');
T.eq(L.numCols(1, 374, 40, 6), 1, '1こ（チーム）→ 1列');
T.eq(L.numCols(13, 304, 40, 4), 7, '13こ・304px → 7列');
T.eq(L.numCols(16, 300, 40, 6), 6, '16こ・300px → 6列（6＋6＋4）');
T.eq(L.numCols(0, 300, 40, 6), 1, '0こでも 1');

T.section('選び方（step）');
let r = L.step(null, { type: 'fg2' }, 10);
T.eq(r, { pick: { type: 'fg2', has: 'type', t: 10 }, rec: null, cancel: false }, 'プレーを先に：選びかけ（時刻はこのとき）');
T.eq(L.step(r.pick, { no: '7' }, 13).rec, { type: 'fg2', no: '7', t: 10 }, '→ 背番号で記録（時刻は、はじめに押したとき）');
r = L.step(null, { no: '5' }, 20);
T.eq(L.step(r.pick, { type: 'ast' }, 22).rec, { type: 'ast', no: '5', t: 20 }, '背番号を先に → プレーで記録');
T.eq(L.step(L.step(null, { no: null }, 3).pick, { type: 'ft' }, 4).rec, { type: 'ft', no: null, t: 3 }, '「？」（no: null）');
T.eq(L.step({ type: 'fg3', has: 'type', t: 1 }, { type: 'fg3' }, 2), { pick: null, rec: null, cancel: true }, '同じプレーをもう一度 → やめる');
T.eq(L.step({ no: null, has: 'no', t: 1 }, { no: null }, 2), { pick: null, rec: null, cancel: true }, '同じ番号（？）をもう一度 → やめる');
T.eq(L.step({ type: 'fg3', has: 'type', t: 1 }, { type: 'fg2' }, 2).pick, { type: 'fg2', has: 'type', t: 1 }, '別のプレー → 選び直し（時刻はそのまま）');
T.eq(L.step({ no: '4', has: 'no', t: 1 }, { no: '8' }, 2).pick, { no: '8', has: 'no', t: 1 }, '別の番号 → 選び直し');
T.eq(L.OPP, { 1: 'ft', 2: 'fg2', 3: 'fg3' }, '相手：+1 ft・+2 fg2・+3 fg3');
T.eq(L.KEEP, 20, '選びかけは 20 秒まで');

T.section('相手も くわしく記録するか（two）・チームを入れかえられるか（canTeam）');
const BT = globalThis.BT;
const G2 = (p1) => ({ teams: [{ players: [{ no: '4' }] }, { players: p1 || [] }], events: [] });
T.ok(!L.two(G2(), {}) && !L.two(G2(), undefined), '相手の背番号なし・設定なし：相手は 得点だけ（いまのまま）');
T.ok(L.two(G2(), { oppFull: true }), '設定「相手も、自分と同じボタンで記録する」：くわしく');
T.ok(L.two(G2([{ no: '7' }]), {}) && L.two(G2([{ no: '7' }]), { oppFull: false }), '相手の背番号を入れた試合：設定がオフでも くわしく');
T.ok(!L.two(null, { oppFull: true }), '試合がなければ false');
T.eq(L.OPPT, ['ft', 'fg2', 'fg3'], '相手の「得点だけ」の種類');
T.ok(L.canTeam('reb', 0, false) && L.canTeam('fg2x', 0, false), '自分には、どの種類でも');
T.ok(L.canTeam('fg2', 1, false) && L.canTeam('ft', 1, false) && !L.canTeam('fg2x', 1, false) && !L.canTeam('reb', 1, false), '相手が「得点だけ」のとき：得点の種類だけ');
T.ok(L.canTeam('fg2x', 1, true) && L.canTeam('oreb', 1, true), '相手も くわしくなら、どの種類でも');
T.ok(!L.canTeam('fg2', null, true), 'チームなしには しない');

T.section('🔢 背番号をあとで付ける記録（fixList）');
const g = BT.newGame({ teams: [{ name: 'ミライ', players: [] }, { name: 'ヒガシ', players: [] }] });
BT.addEvent(g, { t: 0, type: 'period', period: 1 });
const a1 = BT.addEvent(g, { t: 30, type: 'fg2', team: 0, no: null });
const a2 = BT.addEvent(g, { t: 10, type: 'fg2x', team: 0, no: '7' });
const b1 = BT.addEvent(g, { t: 20, type: 'fg2', team: 1, no: null });
BT.addEvent(g, { t: 5, type: 'mark', team: null, no: null });
const a3 = BT.addEvent(g, { t: 10, type: 'dreb', team: 0, no: null });
BT.addEvent(g, { t: 12, type: 'pass', team: null, no: null });
const b2 = BT.addEvent(g, { t: 40, type: 'fg3', team: 1, no: '11' });
T.eq(L.fixList(g, 0, false), [a3.id, a1.id], '自分の 背番号なし（★・チームなし・ピリオドは入らない）を、時刻の順に');
T.eq(L.fixList(g, 0, true), [a2.id, a3.id, a1.id], '「すべて」：背番号のある記録も（同じ時刻は 記録した順）');
T.eq(L.fixList(g, 1, false), [b1.id], '相手の 背番号なし');
T.eq(L.fixList(g, 1, true), [b1.id, b2.id], '相手の すべて');
T.eq(L.fixList(null, 0, false), [], '試合がなければ 空');
T.done();
