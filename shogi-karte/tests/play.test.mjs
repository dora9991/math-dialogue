// コンピュータとの対局：手の選び方と終局の判定
import test from "node:test";
import assert from "node:assert/strict";
const A = (f) => import(new URL(`../../public/shogi-karte/js/${f}`, import.meta.url));
const { choose, replay, ending, hasMove, settingOf, canDeclare, LEVELS } = await A("play.js");
const { Position } = await import(new URL("../../public/shogi-karte/vendor/tsshogi.js", import.meta.url));

test("手の選び方：全力なら最善手、緩くても詰みは逃さない、大きく損な手はまず選ばない", () => {
  const l = [{ cp: 100, pv: ["a"] }, { cp: 80, pv: ["b"] }, { cp: -2000, pv: ["c"] }];
  assert.equal(choose(l, 0, () => 0.99), "a");
  assert.equal(choose([{ mate: 3, pv: ["m"] }, { cp: 5000, pv: ["b"] }], 0.2, () => 0.99), "m");
  const n = { a: 0, b: 0, c: 0 }; for (let i = 0; i < 1000; i++) n[choose(l, 0.02, () => i / 1000)]++;
  assert.ok(n.a > n.b && n.b > 100 && n.c === 0);
  assert.equal(choose([{ mate: -1, pv: [] }], 0), null);
});
test("強い段階でも、序盤だけは手を散らす", () => {
  const top = LEVELS.length - 1;
  assert.ok(settingOf(top, 0).wobble > 0);
  assert.equal(settingOf(top, 20).wobble, 0);
});
test("千日手：同じ局面4回で引き分け、王手の連続なら王手した側の負け", () => {
  const loop = ["2h3h", "8b7b", "3h2h", "7b8b"];
  assert.equal(ending(replay([...loop, ...loop])), null);
  assert.deepEqual(ending(replay([...loop, ...loop, ...loop])), { winner: "draw", why: "千日手" });
});
test("詰みと、打ち歩詰めの禁止", () => {
  assert.equal(hasMove(Position.newBySFEN("8k/8G/8P/9/9/9/9/9/K8 w - 1")), false);
  assert.equal(hasMove(Position.newBySFEN("8k/9/8P/9/9/9/9/9/K8 w - 1")), true);
  const p = Position.newBySFEN("7nk/7n1/8G/9/9/9/9/9/K8 b P 1".replace("7n1", "6+R2")); // 1二歩は打ち歩詰め
  assert.equal(p.isValidMove(p.createMoveByUSI("P*1b")), false);
});
test("指せない手のまじった途中経過は受けつけない", () => {
  assert.equal(replay(["7g7f", "7g7f"]), null);
  assert.equal(replay(["7g7f", "3c3d"]).position.color, "black");
  assert.equal(canDeclare(replay([]).position), false);
});
