// c1 ④ 問1：反比例 y＝a/x が A(4, 4) を通る → a。B（x 座標 2）を ①で出して、② y＝bx の b
import { P, seg, poly, txt, arrow, dot } from "../../dsl.js";

// ── 座標平面（データの図と同じ：1目もり＝29、原点 (63.7, 350.8)）。x は −1〜12、y は −1〜11
const s = 29, ox = 63.7, oy = 350.8;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
// 反比例 y＝16/x のグラフ（x を等比で とって なめらかに）
const curve = (x0, x1, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, 16 / x); });

// ── 検算：a＝x×y（A）、B の y は 16÷2、b＝y÷x（B）。A を ② に入れた b＝1 は ③ の かたむき
const a = 4 * 4, yB = a / 2, b = yB / 2;
if (a !== 16 || yB !== 8 || b !== 4 || 2 * yB !== a || b * 2 !== yB || 4 / 4 !== 1) throw new Error("4-1：計算が合いません");

const base = [
  arrow([26, oy], [417.5, oy], { w: 1.4 }), txt(411.5, 373, "x", { size: 17 }),
  arrow([ox, 388.5], [ox, 26], { w: 1.4 }), txt(49.7, 38, "y", { size: 17 }),
  P("O", ox, oy, "O", "sw", { dot: false }),
  poly(curve(16 / 11.15, 12.2), { close: false, id: "g1" }), txt(94.2, 45, "①", { size: 16 }),
  seg(pt(-0.06, -0.24), pt(2.8, 11.2), { id: "g2" }), txt(157.9, 45, "②", { size: 16 }),
  seg(pt(-0.2, -0.2), pt(11.2, 11.2), { id: "g3" }), txt(404.5, 45, "③", { size: 16 }),
  P("A", X(4), Y(4), "A", "s"), P("B", X(2), Y(8), "B", "e"),
];

export default {
  key: "4-1",
  title: "反比例と比例の式を求める",
  answer: "a＝16、b＝4",
  view: [0, 0, 444, 415],
  grid: { x: X(-1), y: Y(11), nx: 13, ny: 12, s },
  steps: [
    {
      cap: "①は 反比例 y＝[[a|x]]、②は 比例 y＝bx。A(4, 4) は①の上、B は①と②の交点で x 座標は 2。**a と b** を求めよう。",
      add: base,
    },
    {
      cap: "反比例 y＝[[a|x]] では、**x × y ＝ a**（いつも同じ数）。①の上の点で、x と y が 両方わかれば a が出るよ。",
      hl: ["g1"],
      eq: ["## 考え方", "y ＝ [[a|x]]　→　a ＝ x × y"],
    },
    {
      cap: "A(4, 4) は①の上。方眼で 右へ 4・上へ 4 だね。x＝4、y＝4 を代入すると、a ＝ 4 × 4 ＝ **16**。",
      add: [
        seg(pt(4, 4), pt(4, 0), { id: "vA", dash: true, w: 1.4 }), txt(X(4), oy + 19, "4", { id: "t4x", size: 15 }),
        seg(pt(4, 4), pt(0, 4), { id: "hA", dash: true, w: 1.4 }), txt(ox - 11, Y(4) + 5, "4", { id: "t4y", size: 15 }),
      ],
      hl: ["A"],
      eq: ["## a を求める", "4 ＝ [[a|4]]", "a ＝ 4 × 4 ＝ 16", "=> a ＝ 16"],
    },
    {
      cap: "次は B。B は①の上で x 座標は 2。①は y＝[[16|x]] だから、y＝[[16|2]]＝8。**B(2, 8)** だよ。",
      add: [
        seg(pt(2, 8), pt(2, 0), { id: "vB", dash: true, w: 1.4 }), txt(X(2), oy + 19, "2", { id: "t2x", size: 15 }),
        seg(pt(2, 8), pt(0, 8), { id: "hB", dash: true, w: 1.4 }), txt(ox - 11, Y(8) + 5, "8", { id: "t8y", size: 15 }),
      ],
      hl: ["B", "g1"],
      eqClear: true,
      eq: ["## 点B の座標", "a ＝ 16 なので　①：y ＝ [[16|x]]", "y ＝ [[16|2]] ＝ 8　→　B(2, 8)"],
    },
    {
      cap: "B は **②の上にもある**ね。y＝bx に x＝2、y＝8 を代入。8＝b×2 だから、b ＝ 8 ÷ 2 ＝ **4** だよ。",
      hl: ["B", "g2"],
      eq: ["## b を求める", "8 ＝ b × 2", "b ＝ 8 ÷ 2 ＝ 4", "=> b ＝ 4"],
      fin: true,
    },
    {
      cap: "ここが**ひっかけ**！ A(4, 4) を②に入れて b＝1 にしないでね。A は②ではなく、**③の上**の点だよ。",
      hl: ["g3", "A"],
      eq: ["// A は ③（y＝x）の上。②の上ではない"],
    },
    {
      cap: "**確かめ**：②は y＝4x。右へ 1 進むと 上へ 4。方眼で (1, 4)、(2, 8) を通るね。B でも 2 × 8 ＝ 16 だ。",
      add: [
        arrow(pt(0, 0), pt(0.92, 0), { id: "r1", w: 3 }),
        arrow(pt(1, 0), pt(1, 3.9), { id: "u4", w: 3 }),
        dot(X(1), Y(4), { id: "d14" }),
      ],
      eqClear: true,
      eq: ["## 確かめ", "B：2 × 8 ＝ 16 ✓（①の上）", "B：4 × 2 ＝ 8 ✓（②の上）"],
    },
  ],
};
