// a2 ④ 問1：比例 y＝2/3 x と 反比例 y＝a/x の交点A から a を求める
import { P, seg, poly, txt, arrow } from "../../dsl.js";

// ── 座標平面（1目もり＝1cm＝24）。x は −9〜9、y は −6〜11
const s = 24, ox = 228, oy = 276;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
// 反比例 y＝24/x のグラフ（x0 から x1 まで。同じ符号。なめらかになるよう、x を等比で とる）
const curve = (x0, x1, n = 70) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, 24 / x); });

// 検算：A は ① の上、a＝xy、B・C も ② の上
const yA = (2 / 3) * 6, a = 6 * yA, yB = (2 / 3) * -6, xC = a / 8;
if (yA !== 4 || a !== 24 || -6 * yB !== 24 || xC !== 3) throw new Error("4-1：計算が合いません");

const base = [
  arrow([4, oy], [456, oy], { w: 1.6 }), txt(447, oy + 21, "x", { size: 17 }),
  arrow([ox, 428], [ox, 4], { w: 1.6 }), txt(ox - 15, 17, "y", { size: 17 }),
  P("O", ox, oy, "O", "se", { dot: false }),
  seg(pt(-9, -6), pt(9, 6), { id: "g1" }), txt(X(8.1), Y(6.8), "①", { size: 17 }),
  poly(curve(24 / 11, 9), { close: false, id: "g2a" }), txt(X(3.4), Y(10.4), "②", { size: 17 }),
  poly(curve(-4, -9), { close: false, id: "g2b" }), txt(X(-8.2), Y(-1.9), "②", { size: 17 }),
  seg(pt(6, 4), pt(6, 0), { dash: true, w: 1.4 }), txt(X(6), oy + 19, "6", { size: 15 }),
  seg(pt(-6, -4), pt(-6, 0), { dash: true, w: 1.4 }), txt(X(-6), oy - 8, "−6", { size: 15 }),
  seg(pt(3, 8), pt(0, 8), { dash: true, w: 1.4 }), txt(ox - 12, Y(8) + 5, "8", { size: 15 }),
  P("A", X(6), Y(4), "A", "n"), P("B", X(-6), Y(-4), "B", "s"), P("C", X(3), Y(8), "C", "ne"),
];

export default {
  key: "4-1",
  title: "グラフの交点から a を求める",
  answer: "a＝24",
  view: [0, 0, 460, 432],
  grid: { x: 12, y: 12, nx: 18, ny: 17, s },
  steps: [
    {
      cap: "比例①と反比例②のグラフが、A と B で交わっているよ。②の式 y＝[[a|x]] の **a** を求めよう。",
      add: base,
    },
    {
      cap: "反比例 y＝[[a|x]] では、**x × y ＝ a** がいつも同じ。だから、②の上の点で **x と y が両方わかれば** a が出るよ。",
      hl: ["g2a", "g2b"],
      eq: ["## 考え方", "y＝[[a|x]]　→　a ＝ x × y"],
    },
    {
      cap: "C は y 座標の 8 しかわからないね。でも A は **①の上にもある**から、①の式で y 座標が出せるよ。",
      hl: ["A", "g1"],
    },
    {
      cap: "①の式 y＝[[2|3]]x に x＝6 を代入。y＝[[2|3]]×6＝4。方眼でも、右へ 6・上へ 4 だね。",
      add: [
        arrow(pt(0, 0), pt(5.85, 0), { id: "r6", w: 3 }),
        arrow(pt(6, 0), pt(6, 3.85), { id: "u4", w: 3 }),
        seg(pt(6, 4), pt(0, 4), { id: "hA", dash: true, w: 1.4 }),
        txt(ox - 12, Y(4) + 5, "4", { id: "t4", size: 15 }),
      ],
      eq: ["## 点A の座標", "y ＝ [[2|3]] × 6 ＝ 4", "A(6, 4)"],
    },
    {
      cap: "A は**②の上にもある**から、y＝[[a|x]] に x＝6、y＝4 を代入。a ＝ 6 × 4 ＝ **24** だよ。",
      hl: ["A", "g2a"],
      eq: ["## a を求める", "4 ＝ [[a|6]]", "a ＝ 6 × 4 ＝ 24", "=> a ＝ 24"],
      fin: true,
    },
    {
      cap: "ここが**ひっかけ**！ a＝4÷6 や 6÷4 にしないでね。y÷x が決まった数になるのは**比例**。反比例は x×y だよ。",
      eq: ["// 比例 y＝ax → a＝y÷x", "// 反比例 y＝[[a|x]] → a＝{{x×y}}"],
    },
    {
      cap: "確かめ：B(−6, −4) でも (−6)×(−4)＝24。C の x 座標は 24÷8＝3 で、図の C の位置とも合うね。",
      add: [
        seg(pt(-6, -4), pt(0, -4), { id: "hB", dash: true, w: 1.4 }),
        txt(ox + 17, Y(-4) + 5, "−4", { id: "tm4", size: 15 }),
        seg(pt(3, 8), pt(3, 0), { id: "vC", dash: true, w: 1.4 }),
        txt(X(3), oy + 19, "3", { id: "t3", size: 15 }),
      ],
      eq: ["## 確かめ", "B：(−6) × (−4) ＝ 24 ✓", "C：x ＝ 24 ÷ 8 ＝ 3 → C(3, 8) ✓"],
    },
  ],
};
