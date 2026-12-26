// b1 ① 問8：1辺 x cm の正方形で 2x² が表す数量（4択を1つずつ確かめる）
import { seg, poly, path, txt } from "../../dsl.js";

// ── 図の数値 ─────────────────────────
const S = 80;                                    // 1辺 x を 80 でかく
const X0 = 30, Y0 = 62;                          // 正方形の左上
const sq = (x, y, s) => [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
const BX = 254, BY = 62;                         // 1辺 2x の正方形の左上
const r1 = (v) => Math.round(v * 10) / 10;
function ub(id, x1, x2, y, o = {}) {
  const h = 7, m = r1((x1 + x2) / 2);
  return path(`M${x1} ${y}Q${x1} ${y + h} ${x1 + h} ${y + h}L${m - h} ${y + h}Q${m} ${y + h} ${m} ${y + 2 * h}Q${m} ${y + h} ${m + h} ${y + h}L${x2 - h} ${y + h}Q${x2} ${y + h} ${x2} ${y}`, { id, ...o });
}

export default {
  key: "1-8",
  title: "文字式 2x² が表す数量",
  answer: "3（正方形の面積の2倍）",
  view: [0, 0, 440, 272],
  steps: [
    {
      cap: "1辺 x cm の正方形だよ。2x² は 2×x×x、つまり **x² の 2倍** だね。選択肢を 1つずつ確かめよう。",
      add: [
        poly(sq(X0, Y0, S), { id: "s1" }),
        txt(X0 + S / 2, Y0 - 10, "x", { id: "l1", size: 20 }),
        txt(X0 - 14, Y0 + S / 2 + 7, "x", { id: "l2", size: 20 }),
      ],
      eq: ["2x^{2} ＝ 2 × x × x ＝ 2 × x^{2}"],
    },
    {
      cap: "1 周の長さは x×4＝4x cm。その 2倍は 4x×2＝**8x** だから、2x² ではないね。",
      add: [
        poly(sq(X0, Y0, S), { id: "per", c: "p", w: 4 }),
        txt(X0, Y0 + S + 34, "周 4x cm → 2倍は 8x", { id: "perT", size: 17, c: "p", anchor: "start" }),
      ],
      eq: ["## 選択肢を確かめる", "1　周の長さの2倍：4x×2 ＝ 8x　×"],
    },
    {
      cap: "2 正方形の面積は x×x＝**x²** cm²。2x² は その 2倍だから、これも ちがうね。",
      hide: ["per", "perT"],
      add: [
        poly(sq(X0, Y0, S), { id: "f1", fill: "y", fo: 0.35, w: 0, c: "y" }),
        txt(X0 + S / 2, Y0 + S / 2 + 8, "x²", { id: "a1", size: 24 }),
      ],
      eq: ["2　面積：x×x ＝ x^{2}　×"],
    },
    {
      cap: "3 面積の2倍は、x² が **2つ分** で 2x² cm²。ぴったり 2x² と同じだね！",
      add: [
        poly(sq(X0 + S, Y0, S), { id: "s2", c: "b" }),
        poly(sq(X0 + S, Y0, S), { id: "f2", fill: "y", fo: 0.35, w: 0, c: "y" }),
        txt(X0 + S * 1.5, Y0 + S / 2 + 8, "x²", { id: "a2", size: 24 }),
        ub("br", X0, X0 + 2 * S, Y0 + S + 8, { c: "a" }),
        txt(X0 + S, Y0 + S + 52, "x²×2 ＝ 2x²", { id: "ans3", size: 20, c: "a" }),
      ],
      eq: ["3　面積の2倍：x^{2}×2 ＝ 2x^{2}　{{○}}"],
    },
    {
      cap: "4 1辺を 2倍にすると 1辺は 2x cm。面積は (2x)²＝2x×2x＝**4x²**。x² が 4つ分だから ちがうよ。",
      add: [
        poly(sq(BX, BY, 2 * S), { id: "big", c: "b" }),
        seg([BX + S, BY], [BX + S, BY + 2 * S], { id: "gv", c: "b", dash: true }),
        seg([BX, BY + S], [BX + 2 * S, BY + S], { id: "gh", c: "b", dash: true }),
        ...[0, 1].flatMap((i) => [0, 1].map((j) => txt(BX + S * (i + 0.5), BY + S * (j + 0.5) + 7, "x²", { id: `b${i}${j}`, size: 20 }))),
        txt(BX + S, BY - 10, "2x", { id: "bl1", size: 20 }),
        txt(BX - 16, BY + S + 7, "2x", { id: "bl2", size: 20 }),
        txt(BX + S, BY + 2 * S + 34, "(2x)² ＝ 4x²", { id: "bt", size: 20 }),
      ],
      eq: ["4　1辺2倍：(2x)^{2} ＝ 2x×2x ＝ 4x^{2}　×"],
    },
    {
      cap: "**ひっかけ**！ 2x² は x だけを 2乗して 2倍する。(2x)² とは ちがうよ。図でも、x² が 2つ分と 4つ分だね。",
      hl: ["ans3", "bt"],
      eq: ["// 2x^{2} ＝ 2×x^{2}　でも　(2x)^{2} ＝ {{4x^{2}}}"],
    },
    {
      cap: "だから、もっとも適切なのは **3**（正方形の面積の2倍）だね。",
      eq: ["=> 3（正方形の面積の2倍）"],
      fin: true,
    },
  ],
};
