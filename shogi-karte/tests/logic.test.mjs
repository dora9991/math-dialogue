// node --test shogi-karte/tests/*.mjs   （エンジンは使わない。棋譜の読み込み・判定・集計だけを調べる）
import test from "node:test";
import assert from "node:assert/strict";
const J = (f) => import(new URL(`../../public/shogi-karte/js/${f}.js`, import.meta.url));
const { parseKifu, guessSide, positionAt, moveText } = await J("kifu");
const { winOf, flip, classify, openingOf, lossesOf } = await J("judge");
const { summarize, findings, grade, isDue, isCollapse } = await J("stats");
const { finish } = await J("analyze");

const KIF = `開始日時：2026/12/10 21:05:00
手合割：平手
先手：kazu 二段
後手：aite 初段
手数----指手---------消費時間--
   1 ７六歩(77)   ( 0:03/00:00:03)
   2 ３四歩(33)   ( 0:02/00:00:02)
   3 ６八飛(28)   ( 0:03/00:00:06)
   4 投了         ( 0:02/00:00:04)
`;
const INIT = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1";

test("KIF を読む：指し手・日付・勝敗・自分の側", () => {
  const g = parseKifu(KIF);
  assert.deepEqual(g.moves, ["7g7f", "3c3d", "2h6h"]);
  assert.equal(g.date, "2026-12-10 21:05");
  assert.equal(g.winner, "black"); // 後手の番で投了
  assert.equal(guessSide(g, "kazu"), "black");
  assert.equal(guessSide(g, "ka"), null); // 名前の一部だけでは決めない
  assert.equal(moveText(positionAt(g, 2), "2h6h"), "☗６八飛");
  assert.equal(parseKifu(KIF.replace(/\n/g, "\r\n")).id, g.id);
});

test("CSA を読む：日付と勝敗", () => {
  const g = parseKifu("V2.2\nN+a\nN-b\n$START_TIME:2026/12/11 21:01:00\nPI\n+\n+7776FU\nT1\n-3334FU\nT1\n%TORYO\n");
  assert.equal(g.date, "2026-12-11 21:01");
  assert.equal(g.winner, "white"); // 先手の番で投了
});

test("読めないものは理由つきで断る", () => {
  for (const t of ["", "こんにちは", "https://example.com/x"]) assert.throws(() => parseKifu(t), Error);
});

test("期待勝率：互角は50%、詰みは0か100%、左右対称", () => {
  assert.equal(winOf({ cp: 0 }), 0.5);
  assert.ok(Math.abs(winOf({ cp: 600 }) - 0.731) < 0.001);
  assert.ok(Math.abs(winOf({ cp: 300 }) + winOf(flip({ cp: 300 })) - 1) < 1e-9);
  assert.equal(winOf({ mate: 5 }), 1);
  assert.equal(winOf(flip({ mate: 5 })), 0);
});

test("戦法：飛車の位置で分ける（先手・後手とも）", () => {
  assert.equal(openingOf({ init: INIT, moves: ["7g7f", "3c3d", "2h6h"] }, "black"), "四間飛車");
  assert.equal(openingOf({ init: INIT, moves: ["7g7f", "8b4b"] }, "white"), "四間飛車");
  assert.equal(openingOf({ init: INIT, moves: ["7g7f", "8b3b"] }, "white"), "三間飛車");
  assert.equal(openingOf({ init: INIT, moves: ["2g2f", "8c8d"] }, "black"), "居飛車");
});

test("型：角をただで取られる手は「駒損」、詰みの前後は詰みの型", () => {
  const g = { init: INIT, moves: ["7g7f", "3c3d"] }, pos = positionAt(g, 2);
  const base = { pos, side: "black", played: "8h5e", before: { cp: 50 }, after: { cp: -900 }, bestPv: ["2g2f", "8c8d"], replyPv: ["2b5e"] };
  assert.equal(classify(base), "drop");
  assert.equal(classify({ ...base, before: { mate: 3 }, after: { cp: 100 } }), "missmate");
  assert.equal(classify({ ...base, after: { mate: -3 } }), "mated");
  assert.equal(classify({ ...base, played: "1g1f", bestPv: ["8h2b+", "4c4d"], replyPv: ["4c4d"] }), "missgain");
});

const fake = (id, cps, moves, extra) => ({ id, side: "black", init: INIT, moves, winner: "white", addedAt: `2026-12-${id}`, date: null, black: "a", white: "b",
  evals: cps.map((cp) => ({ cp, pv: ["9g9f"] })), deep: {}, mistakes: [], ...extra });

test("ロスは自分の手だけ。相手から見た値は裏返して比べる", () => {
  // 手番側の値：先手0 → 後手+600（＝自分は -600）→ 先手-600
  const l = lossesOf(fake("10", [0, 600, -600], ["7g7f", "3c3d"]));
  assert.ok(Math.abs(l[0] - 0.231) < 0.001);
  assert.equal(l[1], null);
});

test("解析のまとめ直しで、復習の記録が消えない", () => {
  const g = fake("10", [0, 900, -900], ["7g7f", "3c3d"], { deep: { 0: [{ cp: 0, pv: ["2g2f"] }] } });
  finish(g);
  assert.equal(g.mistakes.length, 1);
  grade(g.mistakes[0], true, 0);
  finish(g);
  assert.equal(g.mistakes[0].srs.step, 0);
});

test("傾向は5局から。逆転負けは優勢が続いたときだけ", () => {
  const mk = (i) => { const g = fake(String(10 + i), [0, 900, -900], ["7g7f", "3c3d"], { deep: { 0: [{ cp: 0, pv: ["5i5h"] }] } }); finish(g); return g; };
  assert.deepEqual(findings(summarize([0, 1, 2, 3].map(mk))), []);
  const f = findings(summarize([0, 1, 2, 3, 4].map(mk)));
  assert.deepEqual(f.map((x) => x.filter), [{ type: "defend" }]);
  assert.equal(isCollapse(fake("10", [0, -1000, 1000, 2000], [])), true);
  assert.equal(isCollapse(fake("10", [0, -1000, 0, 2000], [])), false);
});

test("復習の間隔：正解で延び、間違えると翌日に戻る", () => {
  const m = {}, D = 86400000;
  assert.ok(isDue(m, 0));
  grade(m, true, 0); assert.equal(m.srs.due, D);
  grade(m, true, 0); assert.equal(m.srs.due, 3 * D);
  grade(m, false, 0); assert.equal(m.srs.due, D);
  grade(m, true, 0); assert.equal(m.srs.due, D);
});
