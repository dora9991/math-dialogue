import { test } from "node:test";
import assert from "node:assert/strict";
import { shanten, ukeire } from "../src/shanten.js";
import { scoreHand } from "../src/score.js";
import { parseMjlog, parseLogRefs } from "../src/parse.js";
import { decisionPoints, analyzeGame } from "../src/analyze.js";
import { basic } from "../src/stats.js";
import { classify, sujiTrap } from "../src/danger.js";
import { initState } from "../src/replay.js";
import { makeContext, evaluateDiscards, evaluateCall } from "../src/evaluate.js";
import { sortIds } from "../src/tiles.js";
import { makeGame, sampleId } from "../tools/make-sample.mjs";

const counts = (s) => {
  const c = new Array(34).fill(0);
  for (const [, d, su] of s.matchAll(/(\d+)([mpsz])/g)) for (const n of d) c["mpsz".indexOf(su) * 9 + Number(n) - 1]++;
  return c;
};

test("向聴数と受け入れ", () => {
  assert.equal(shanten(counts("123m456p789s1122z")), 0);
  assert.equal(shanten(counts("19m19p19s1234567z")), 0);
  const u = ukeire(counts("23m456p789s11z555z"), 0, counts("23m456p789s11z555z"));
  assert.deepEqual(u.tiles.map((x) => x.t), [0, 3]);
  assert.equal(u.total, 8);
});

test("点数：立直・平和・ツモ", () => {
  const r = scoreHand({ concealed: counts("234567m234678p99s"), win: 16, tsumo: true, riichi: true, roundWind: 27, seatWind: 28 });
  assert.equal(r.fu, 20);
  assert.equal(r.han, 3);
  assert.equal(r.total, 2700);
});

test("牌譜URLの取り出し", () => {
  const r = parseLogRefs("https://tenhou.net/0/?log=2024010112gm-00a9-0000-1a2b3c4d&tw=2\nhttps://tenhou.net/0/?log=2024010113gm-00a9-0000-1a2b3c4e");
  assert.deepEqual(r.map((x) => x.seat), [2, null]);
  // 保存したファイル名は「ID + tw3」の形
  assert.equal(parseLogRefs("2024010112gm-0001-0000-1a2b3c4dtw3.mjlog")[0].seat, 3);
});

test("筋と現物", () => {
  const st = initState({ haipai: [[], [], [], []], scores: [0, 0, 0, 0], sticks: 0, doraInd: [0] });
  st.rivers[1] = [{ tile: 3 * 4 }]; // 4m
  const v = new Array(34).fill(0);
  assert.equal(classify(st, 1, 3, v).cls, "genbutsu");
  assert.equal(classify(st, 1, 0, v).cls, "suji19");
  assert.equal(classify(st, 1, 4, v).cls, "muji456");
});

test("生成した牌譜を読んで再生すると、和了の手牌と点数が一致する", () => {
  let agari = 0, melds = 0;
  for (let i = 1; i <= 25; i++) {
    const game = parseMjlog(makeGame(i), sampleId(i));
    let scores = game.kyokus[0].scores;
    for (const k of game.kyokus) {
      assert.deepEqual(k.scores, scores, "点数が局をまたいで連続する");
      const { final } = decisionPoints(k, 0);
      melds += final.melds.flat().length;
      for (const a of k.agari) {
        agari++;
        const hand = a.who === a.from ? final.hands[a.who] : [...final.hands[a.who], a.winTile];
        assert.deepEqual(sortIds(hand), sortIds(a.hand));
        assert.deepEqual(final.melds[a.who].map((m) => m.tiles.length), a.melds.map((m) => m.tiles.length));
      }
      const d = k.agari[0]?.deltas ?? k.ryuukyoku.deltas;
      scores = final.scores.map((s, q) => s + d[q]);
    }
  }
  assert.ok(agari > 100 && melds > 50, `agari=${agari} melds=${melds}`);
});

test("解析が最後まで動き、率が0〜1に収まる", () => {
  const game = parseMjlog(makeGame(3), sampleId(3));
  for (let seat = 0; seat < 4; seat++) {
    const r = analyzeGame(game, seat);
    assert.equal(r.records.length, game.kyokus.length);
    const b = basic(r.records);
    for (const k of ["win", "deal", "riichi", "call"]) assert.ok(b[k] >= 0 && b[k] <= 1);
    for (const f of r.flags) assert.ok(f.text && Number.isFinite(f.severity));
  }
});

// 麻雀の定石と逆の判定をしていないかの確認
function judge(hand, { turn = 8, riichi = true, oya = 2, dora = "1z", river = "19m1p29s34z" } = {}) {
  const ids = (str) => {
    const used = {};
    const out = [];
    for (const [, d, su] of str.matchAll(/(\d+)([mpsz])/g)) for (const n of d) {
      const t = "mpsz".indexOf(su) * 9 + Number(n) - 1;
      used[t] ??= t < 27 && t % 9 === 4 ? 1 : 0; // 赤は使わない
      out.push(t * 4 + used[t]++);
    }
    return out;
  };
  const kyoku = { round: 1, honba: 0, sticks: 0, oya, scores: [25000, 25000, 25000, 25000] };
  const st = initState({ haipai: [ids(hand), [], [], []], scores: kyoku.scores, sticks: 0, doraInd: ids(dora) });
  st.wall = 70 - turn * 4;
  st.rivers[0] = ids("5566677z").slice(0, turn - 1).map((tile) => ({ tile }));
  st.rivers[riichi ? 1 : 2] = ids(river).map((tile) => ({ tile }));
  if (riichi) st.riichi[1] = { turn: 7 };
  return evaluateDiscards(makeContext({ aka: true, hanchan: true }, kyoku, st, 0), { deep: true });
}

test("押し引き：良形聴牌は押す、遠い安手は降りる", () => {
  assert.equal(judge("234m456p67s99s234s1z").verdict, "押し");
  assert.equal(judge("234m678p13s456s99m1z", { oya: 1 }).verdict, "降り");
  assert.equal(judge("147m258p13s4579s1z2z").verdict, "降り");
  assert.equal(judge("123m46p789s35s99m1z2z", { turn: 9 }).verdict, "降り");
});

test("聴牌判断：先制の聴牌は立直を推奨", () => {
  assert.equal(judge("234m456p67s99s234s1z", { riichi: false }).best.mode, "riichi");
  assert.equal(judge("234m678p13s456s99m1z", { riichi: false }).best.mode, "riichi");
});

const idsOf = (str) => {
  const used = {};
  const out = [];
  for (const [, d, su] of str.matchAll(/(\d+)([mpsz])/g)) for (const n of d) {
    const t = "mpsz".indexOf(su) * 9 + Number(n) - 1;
    used[t] ??= t < 27 && t % 9 === 4 ? 1 : 0;
    out.push(t * 4 + used[t]++);
  }
  return out;
};
function position(hand, melds, { round, oya, scores }) {
  const kyoku = { round, honba: 0, sticks: 0, oya, scores };
  const st = initState({ haipai: [idsOf(hand), [], [], []], scores, sticks: 0, doraInd: idsOf("3s") });
  st.melds[0] = melds;
  return makeContext({ aka: true, hanchan: false }, kyoku, st, 0);
}

test("最終局の親トップは、打点より聴牌を優先する", () => {
  const pon = (t) => ({ type: "pon", t, tiles: [t * 4, t * 4 + 1, t * 4 + 2] });
  const ctx = position("78p2s77s", [pon(33), pon(28), pon(25)], { round: 3, oya: 0, scores: [38300, 100, 36600, 25000] });
  const res = evaluateDiscards(ctx);
  assert.equal(res.endsGame, true);
  assert.equal(res.best.shanten, 0);
});

test("三色の目がある鳴きを「役なし」としない", () => {
  const ctx = position("24445m89m77899p79s", [], { round: 1, oya: 2, scores: [25000, 25000, 25000, 25000] });
  const r = evaluateCall(ctx, idsOf("3m")[0], 3);
  assert.notEqual(r.reason, "鳴くと役がなくなる");
});

// 親の立直（宣言牌は7筒、3索は現物）に、中のみの聴牌で4筒を持ってきた場面
function dealerRiichi() {
  const id = (s, k = 0) => (s === "z" ? 27 : "mps".indexOf(s[0]) * 9 + Number(s[1]) - 1) * 4 + k;
  const tile = (t, k = 0) => t * 4 + k;
  const st = initState({ haipai: [[], [], [], []], scores: [25000, 9000, 31000, 35000], sticks: 0, doraInd: [id("m4")] });
  st.melds[3] = [{ type: "pon", t: 33, tiles: [132, 133, 134] }];
  st.hands[3] = ["p4", "p6", "p7", "p8", "s1", "s2", "s3", "s4"].map((x) => id(x)).concat(id("s3", 1), tile(31, 0), tile(31, 1));
  st.rivers[2] = [{ tile: id("p7", 1) }];
  st.passed[2] = new Set([id("s3") >> 2]);
  st.riichi[2] = { turn: 1 };
  st.wall = 30;
  const kyoku = { oya: 2, round: 6, honba: 0, scores: st.scores };
  return { st, ctx: makeContext({ aka: true, hanchan: true }, kyoku, st, 3) };
}

test("片筋と、1の安全は4で決まることを言葉にする", () => {
  const { st } = dealerRiichi();
  assert.match(sujiTrap(st, 2, 12), /4筒は片筋（1筒・4筒待ち/);
  assert.match(sujiTrap(st, 2, 9), /安全を決めるのは4筒/);
  assert.equal(sujiTrap(st, 2, 15), null); // 現物
});

test("親の立直に安い手の聴牌は、危険牌を押さない", () => {
  const { ctx } = dealerRiichi();
  const res = evaluateDiscards(ctx);
  assert.equal(res.verdict, "降り");
  assert.equal(res.best.danger, 0);
});
