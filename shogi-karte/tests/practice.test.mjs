// 問題データの検算と、詰将棋の判定・出題順
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const A = (f) => new URL(`../../public/shogi-karte/${f}`, import.meta.url);
const { judgeTsume, pick, progress } = await import(A("js/practice.js"));
const { winOf } = await import(A("js/judge.js"));
const { Position } = await import(A("vendor/tsshogi.js"));
const { checkTsume } = await import("../tools/build-problems.mjs");
const tsume = JSON.parse(fs.readFileSync(A("data/tsume.json"))), next = JSON.parse(fs.readFileSync(A("data/next.json")));

test("詰将棋：全問、作意どおりに王手が続いて詰み、持ち駒が余らない", () => {
  assert.ok(tsume.length >= 100);
  for (const p of tsume) assert.equal(checkTsume(p), null, p.sfen);
});
test("検算は、詰まない手順や指せない手順を落とせる", () => {
  const p = tsume.find((x) => x.n === 3);
  assert.notEqual(checkTsume({ ...p, line: [p.line[0], p.line[1], "1i1h"] }), null);
  assert.notEqual(checkTsume({ ...p, n: 1, line: p.line.slice(0, 1) }), null);
});
test("次の一手：候補は指せる手で、最善手が2番手よりはっきり良い", () => {
  for (const p of next) {
    const pos = Position.newBySFEN(p.sfen);
    for (const c of p.cands) assert.ok(pos.isValidMove(pos.createMoveByUSI(c.pv[0])), p.sfen);
    assert.ok(winOf(p.cands[0]) - winOf(p.cands[1]) >= 0.15, p.sfen);
  }
});
test("番号は重ならない", () => { const ids = [...tsume, ...next].map((p) => p.id); assert.equal(new Set(ids).size, ids.length); });

test("詰将棋の判定：正解・王手でない手・違う王手・飛の不成", () => {
  const p = { sfen: "7kg/9/7sB/9/9/9/9/9/9 b Rrb3g3s4n4l18p 1", line: ["R*3a", "2a1b", "3a1a+", "1b1a", "G*2b"] }, pos = Position.newBySFEN(p.sfen);
  assert.equal(judgeTsume(p, 0, pos, "R*3a").result, "ok");
  assert.equal(judgeTsume(p, 0, pos, "R*5e").result, "notcheck");
  assert.equal(judgeTsume(p, 0, pos, "R*4a").result, "wrong");
  for (const u of p.line.slice(0, 2)) pos.doMove(pos.createMoveByUSI(u));
  assert.deepEqual(judgeTsume(p, 2, pos, "3a1a"), { result: "ok", played: "3a1a+" });
});
test("出題順：復習の日が来た問題 → まだの問題 → なければ終わり", () => {
  const l = [{ id: "a" }, { id: "b" }], r = (due) => ({ first: true, srs: { step: 0, due, tries: 1, hits: 1 } });
  assert.equal(pick(l, { b: r(5) }, 10).id, "b");
  assert.equal(pick(l, { a: r(50) }, 10).id, "b");
  assert.equal(pick(l, { a: r(50), b: r(50) }, 10), null);
  assert.deepEqual(progress(l, { a: r(50) }), { total: 2, seen: 1, first: 1 });
});
