// b1 ④ 問2(1)：③のグラフ上で、A と x 座標が等しい点C の y 座標
//   B は ①の上 → B(8, 4) → ③の c＝8×4＝32 → C(4, 32/4)＝(4, 8)
import { P, seg, poly, txt, arrow } from "../../dsl.js";

// ── 座標平面（データの図と同じ：1目もり＝1cm＝30、原点は (56, 362)）
const s = 30, ox = 56, oy = 362;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
const curve = (k, x0, x1, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, k / x); });

// 検算：a＝1/2（問1）→ B の y＝4 → c＝32 → C の y＝8。② で計算すると 2（＝A）になる
const a = 2 / 4, yB = a * 8, c = 8 * yB, yC = c / 4;
if (yB !== 4 || c !== 32 || yC !== 8 || 8 / 4 !== 2 || 4 * yC !== 8 * yB) throw new Error("4-2：計算が合いません");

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
  key: "4-2",
  title: "③のグラフ上の点Cの座標",
  answer: "8",
  view: [0, 0, 484, 418],
  grid: { x: 26, y: 32, nx: 14, ny: 12, s },
  steps: [
    {
      cap: "問1 で ①は y＝[[1|2]]x、②は y＝[[8|x]] とわかったね。**③のグラフ上**で、A と x 座標が等しい点C の y 座標を求めよう。",
      add: base,
      eq: ["## 問1 の結果", "①：y＝[[1|2]]x　　②：y＝[[8|x]]"],
    },
    {
      cap: "C は ③の上。でも ③の式 y＝[[c|x]] の **c が まだわからない**ね。まず c を求めよう。",
      hl: ["g3"],
      eq: ["## 考え方", "C は ③の上 → ③の式 y＝[[c|x]] の c が いる"],
    },
    {
      cap: "c を出すには、③の上で x も y もわかる点がいる。それが **B**。B は ①の上にもあるから、y 座標が出せるよ。",
      hl: ["B", "g1"],
    },
    {
      cap: "B の x 座標は 8。①の式 y＝[[1|2]]x に代入して、y＝[[1|2]]×8＝4。B(8, 4) だね。",
      add: [
        seg(pt(8, 4), pt(8, 0), { id: "vB", dash: true, w: 1.4 }), txt(X(8), oy + 20, "8", { id: "t8", size: 15 }),
        seg(pt(8, 4), pt(0, 4), { id: "hB", dash: true, w: 1.4 }), txt(ox - 12, Y(4) + 5, "4", { id: "t4", size: 15 }),
      ],
      eqClear: true,
      eq: ["## 点B（①の上）", "y ＝ [[1|2]] × 8 ＝ 4", "B(8, 4)"],
    },
    {
      cap: "B は ③の上にもある。反比例は x×y がいつも同じだから、c ＝ 8×4 ＝ **32**。③は y＝[[32|x]] だよ。",
      hl: ["g3", "B"],
      eq: ["## c を求める（③）", "c ＝ x × y ＝ 8 × 4 ＝ 32", "③：y ＝ [[32|x]]"],
    },
    {
      cap: "C は A と x 座標が同じだから x＝4。A の真上で ③と交わる点だよ。y＝[[32|4]]＝**8**。",
      add: [
        seg(pt(4, 0), pt(4, 8), { id: "vC", dash: true, w: 1.6 }), txt(X(4), oy + 20, "4", { id: "tx4", size: 15 }),
        P("C", X(4), Y(8), "C", "ne", { c: "a" }),
        seg(pt(4, 8), pt(0, 8), { id: "hC", dash: true, w: 1.4, c: "a" }), txt(ox - 12, Y(8) + 5, "8", { id: "ty8", size: 15, c: "a" }),
      ],
      eq: ["## 点C（③の上）", "x ＝ 4（A と同じ）", "y ＝ [[32|4]] ＝ 8", "=> C の y 座標は 8"],
      fin: true,
    },
    {
      cap: "**ひっかけ**に注意！ C は ②ではなく **③の上**。②の式で 8÷4 とすると 2 になって、A の y 座標になってしまうよ。",
      hl: ["g2", "A"],
      eq: ["// ②で計算すると 8 ÷ 4 ＝ 2 → それは A（×）"],
    },
    {
      cap: "確かめ：C(4, 8) と B(8, 4)。どちらも x×y＝32 で、長方形の面積も 32 マスずつ。C も ③の上だね。",
      add: [
        poly([pt(0, 0), pt(4, 0), pt(4, 8), pt(0, 8)], { id: "rC", fill: "a", fo: 0.13, w: 0 }),
        poly([pt(0, 0), pt(8, 0), pt(8, 4), pt(0, 4)], { id: "rB", fill: "b", fo: 0.16, w: 0 }),
      ],
      together: true,
      eqClear: true,
      eq: ["## 確かめ（③は x × y ＝ 32）", "C：4 × 8 ＝ 32 ✓", "B：8 × 4 ＝ 32 ✓"],
    },
  ],
};
