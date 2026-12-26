// b1 ④ 問1：比例 y＝ax と 反比例 y＝b/x が A(4, 2) で交わる → a と b を求める
import { P, seg, poly, txt, arrow, dot } from "../../dsl.js";

// ── 座標平面（データの図と同じ：1目もり＝1cm＝30、原点は (56, 362)）。x は −1〜13.4、y は −1〜11.2
const s = 30, ox = 56, oy = 362;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
// 反比例 y＝k/x のグラフ（x0 から x1 まで。なめらかになるよう x を等比で とる）
const curve = (k, x0, x1, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, k / x); });

// 検算：A(4, 2) が ①・② の上 → a＝2/4、b＝4×2。B(8, ?) も ① の上、(1, 8)・(2, 4)・(8, 1) は ② の上
const a = 2 / 4, b = 4 * 2;
if (a !== 0.5 || b !== 8 || a * 2 !== 1 || a * 8 !== 4 || [[1, 8], [2, 4], [8, 1]].some(([x, y]) => x * y !== b)) throw new Error("4-1：計算が合いません");

const base = [
  arrow([26, oy], [458, oy], { w: 1.4 }), txt(452, 384, "x", { size: 17 }),
  arrow([ox, 392], [ox, 26], { w: 1.4 }), txt(42, 38, "y", { size: 17 }),
  P("O", ox, oy, "O", "sw", { dot: false, dx: -6, dy: 22 }),
  seg(pt(-1, -0.5), pt(13.4, 6.7), { id: "g1" }), txt(422, 162, "①", { size: 16 }),
  poly(curve(8, 8 / 11.1, 13.4), { close: false, id: "g2" }), txt(434, 330, "②", { size: 16 }),
  poly(curve(32, 32 / 11.2, 13.4), { close: false, id: "g3" }), txt(434, 270, "③", { size: 16 }),
  P("A", X(4), Y(2), "A", "n", { dx: 9, dy: -13 }), P("B", X(8), Y(4), "B", "n"),
];

export default {
  key: "4-1",
  title: "交点の座標から a・b を求める",
  answer: "a＝[[1|2]]、b＝8",
  view: [0, 0, 484, 418],
  grid: { x: 26, y: 32, nx: 14, ny: 12, s },
  steps: [
    {
      cap: "①は比例 y＝ax、②は反比例 y＝[[b|x]] のグラフ。①と②の交点が **A(4, 2)** だよ。a と b を求めよう。",
      add: base,
    },
    {
      cap: "A(4, 2) は、O から 右へ 4、上へ 2 の点。A は **①の上にも ②の上にも** あるね。",
      add: [
        arrow(pt(0, 0), pt(3.85, 0), { id: "r4", w: 3 }),
        arrow(pt(4, 0), pt(4, 1.85), { id: "u2", w: 3 }),
        seg(pt(4, 2), pt(0, 2), { id: "hA", dash: true, w: 1.4 }),
        txt(X(4), oy + 20, "4", { id: "t4", size: 15 }),
        txt(ox - 12, Y(2) + 5, "2", { id: "t2", size: 15 }),
      ],
      hl: ["A"],
      eq: ["## 点A", "A(4, 2)　→　x＝4、y＝2"],
    },
    {
      cap: "A は ①の上。y＝ax に x＝4、y＝2 を代入すると 2＝a×4。だから a＝[[2|4]]＝**[[1|2]]** だよ。",
      hl: ["g1", "A"],
      eq: ["## a を求める（①）", "2 ＝ a × 4", "a ＝ [[2|4]] ＝ [[1|2]]"],
    },
    {
      cap: "方眼で確かめよう。①は (2, 1) も通るね。y＝[[1|2]]x に x＝2 を入れると y＝1。ぴったりだ。",
      add: [
        seg(pt(2, 1), pt(2, 0), { id: "v21", dash: true, w: 1.4 }),
        dot(X(2), Y(1), { id: "p21" }),
        txt(X(2) - 4, Y(1) - 10, "(2, 1)", { id: "l21", size: 15, anchor: "end" }),
      ],
      eq: ["// x＝2 → y＝[[1|2]] × 2 ＝ 1 ✓"],
    },
    {
      cap: "A は ②の上にもある。y＝[[b|x]] に代入すると 2＝[[b|4]]。b＝4×2＝**8** だよ。",
      hl: ["g2", "A"],
      eq: ["## b を求める（②）", "2 ＝ [[b|4]]", "b ＝ 4 × 2 ＝ 8", "=> a＝[[1|2]]、b＝8"],
      fin: true,
    },
    {
      cap: "**ひっかけ**に注意！ 比例は a＝y÷x、反比例は b＝**x×y**。②で b＝2÷4 などとしないでね。",
      eq: ["// 比例 y＝ax → a ＝ y ÷ x", "// 反比例 y＝[[b|x]] → b ＝ {{x × y}}"],
    },
    {
      cap: "確かめ：②の上の点は、x×y がいつも 8。(1, 8)、(2, 4)、(8, 1) も ②の上にあるね。",
      hide: ["r4", "u2", "v21", "p21", "l21"],
      add: [
        poly([pt(0, 0), pt(4, 0), pt(4, 2), pt(0, 2)], { id: "rA", fill: "b", fo: 0.22, w: 0 }),
        txt(X(2.8), Y(0.3) + 5, "8マス", { id: "l8", size: 14, c: "b" }),
        dot(X(1), Y(8), { id: "p18", c: "a" }), txt(X(1) + 9, Y(8) + 2, "(1, 8)", { id: "l18", size: 15, anchor: "start", c: "a" }),
        dot(X(2), Y(4), { id: "p24", c: "a" }), txt(X(2) + 9, Y(4) + 2, "(2, 4)", { id: "l24", size: 15, anchor: "start", c: "a" }),
        dot(X(8), Y(1), { id: "p81", c: "a" }), txt(X(8) + 6, Y(1) + 19, "(8, 1)", { id: "l81", size: 15, anchor: "start", c: "a" }),
      ],
      eqClear: true,
      eq: ["## 確かめ（②は x × y ＝ 8）", "A：4 × 2 ＝ 8", "1 × 8 ＝ 2 × 4 ＝ 8 × 1 ＝ 8 ✓", "// 長方形の面積（マスの数）も 8"],
    },
  ],
};
