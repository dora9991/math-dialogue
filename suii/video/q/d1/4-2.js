// d1 ④ 問2：Q の x 座標が 9/2 → a＝18。直線OP（y＝1/2 x）と 辺DA（x＝3）の交点 (3, 3/2)
import { P, seg, poly, txt, arrow } from "../../dsl.js";

// ── 座標平面（データの図と同じ：1目もり＝1cm＝42、原点は (68, 336.8)）
const s = 42, ox = 68, oy = 336.8;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
const curve = (a, n = 80) => { const x0 = a / 7.4, x1 = 8.1; return Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, a / x); }); };
const frac = (x, y, n, d, id, o = {}) => {
  const w = Math.max(String(n).length, String(d).length) * 8.5 + 5;
  return [txt(x, y - 4, String(n), { size: 14, ...o, id: id + "n" }), seg([x - w / 2, y], [x + w / 2, y], { w: 1.3, ...o, id: id + "b" }), txt(x, y + 15, String(d), { size: 14, ...o, id: id + "d" })];
};

// ── 検算：a＝9/2×4＝18、P(6, 3)、直線OP は y＝x/2、x＝3 で y＝3/2。交点は 辺DA（0〜4）の上。y＝18/x に x＝3 だと 6（ひっかけ）
const a = (9 / 2) * 4, yP = a / 6, m = yP / 6, yR = m * 3;
if (a !== 18 || yP !== 3 || m !== 0.5 || yR !== 1.5 || !(yR > 0 && yR < 4) || a / 3 !== 6) throw new Error("4-2：計算が合いません");

const base = [
  arrow([26, oy], [412.4, oy], { w: 1.4 }), txt(406, 358, "x", { size: 17 }),
  arrow([ox, 378.8], [ox, 26], { w: 1.4 }), txt(54, 37, "y", { size: 17 }),
  P("O", ox, oy, "O", "sw", { dot: false }),
  poly(["A", "B", "C", "D"]),
  poly(curve(17), { close: false, id: "g17" }),
  P("A", X(3), Y(0), "A", "s"), P("B", X(6), Y(0), "B", "s"),
  P("C", X(6), Y(4), "C", "ne", { dot: false }), P("D", X(3), Y(4), "D", "nw", { dot: false }),
  P("P", X(6), Y(17 / 6), "P", "ne"), P("Q", X(17 / 4), Y(4), "Q", "n"),
];

export default {
  key: "4-2",
  title: "a の値と直線OPとの交点",
  answer: "a＝18、交点 (3, [[3|2]])",
  view: [0, 0, 440, 405],
  grid: { x: 26, y: 42.8, nx: 9, ny: 8, s },
  steps: [
    {
      cap: "Q の x 座標が [[9|2]] のとき、**a の値**を求めよう。そのあと、**直線OP と 辺DA の交点**の座標も求めるよ。",
      add: base,
    },
    {
      cap: "長方形は A(3, 0)、B(6, 0)、C(6, 4)、D(3, 4)。Q は辺CD 上だから **y 座標は 4**。Q([[9|2]], 4) だね。",
      hide: ["Q"],
      add: [
        seg("D", pt(0, 4), { id: "hD", dash: true, w: 1.4, c: "k" }), txt(52, Y(4) + 5, "4", { id: "t4", size: 15, c: "g" }),
        P("Q2", X(4.5), Y(4), "Q", "n"),
        seg("Q2", pt(4.5, 0), { id: "vQ", dash: true, w: 1.4 }), ...frac(X(4.5), oy + 22, 9, 2, "fQ"),
      ],
      eq: ["## 点Q", "辺CD 上 → y ＝ 4", "Q([[9|2]], 4)"],
    },
    {
      cap: "Q は y＝[[a|x]] のグラフの上。反比例では **a ＝ x × y** だから、a＝[[9|2]]×4＝**18** だよ。",
      hide: ["g17"],
      add: [poly(curve(18), { id: "g18", close: false, c: "g", w: 2.2 })],
      eq: ["## a の値", "a ＝ x × y ＝ [[9|2]] × 4 ＝ 18", "=> a ＝ 18"],
    },
    {
      cap: "グラフは y＝[[18|x]]。P は辺BC 上で x＝6 だから、y＝[[18|6]]＝3。P(6, 3) だね。",
      hide: ["P"],
      add: [
        P("P2", X(6), Y(yP), "P", "ne"),
        seg("P2", pt(0, yP), { id: "hP", dash: true, w: 1.4 }), txt(52, Y(yP) + 5, "3", { id: "t3", size: 15 }),
      ],
      eq: ["## 点P", "y ＝ [[18|6]] ＝ 3　→　P(6, 3)"],
    },
    {
      cap: "直線OP は原点を通るから **比例のグラフ** だよ。比例定数は y÷x＝3÷6＝[[1|2]]。式は y＝[[1|2]]x だね。",
      add: [seg("O", pt(8, 4), { id: "OP", w: 2.4, c: "p" }), txt(X(7.4), Y(4.3), "直線OP", { id: "tOP", size: 15, c: "p" })],
      eqClear: true,
      eq: ["## 直線OP", "原点を通る → 比例　y ＝（比例定数）× x", "比例定数 ＝ 3 ÷ 6 ＝ [[1|2]]", "y ＝ [[1|2]]x"],
    },
    {
      cap: "辺DA は **x＝3** の線。y＝[[1|2]]x に x＝3 を代入すると y＝[[3|2]]。交点は (3, [[3|2]]) だよ。",
      add: [
        seg("D", "A", { id: "DA", w: 4.5 }), txt(X(3) - 8, Y(3.4), "x＝3", { id: "tx3", size: 15, anchor: "end" }),
        seg(pt(3, yR), pt(0, yR), { id: "hR", dash: true, w: 1.4, c: "a" }), ...frac(46, Y(yR), 3, 2, "fR", { c: "a" }),
        P("R", X(3), Y(yR), "", "e", { c: "a", r: 4.5 }),
      ],
      eqClear: true,
      eq: ["## 辺DA との交点", "直線OP：y ＝ [[1|2]]x", "x ＝ 3 を代入　y ＝ [[1|2]] × 3 ＝ [[3|2]]", "=> 交点 (3, [[3|2]])"],
      fin: true,
    },
    {
      cap: "ここが**ひっかけ**！ この交点は 反比例のグラフの上の点では ないよ。y＝[[18|x]] に x＝3 を入れて y＝6 にしないでね。",
      hl: ["OP"],
      eqClear: true,
      eq: ["## ひっかけ注意", "交点は 直線OP の上 → y ＝ [[1|2]]x に代入", "// y ＝ [[18|3]] ＝ 6 は まちがい"],
    },
    {
      cap: "**確かめ**：x 座標 3 は、P の 6 の [[1|2]] 倍。比例だから、y 座標も P の 3 の [[1|2]] 倍で [[3|2]]。合っているね！",
      hl: ["R", "P2"],
      eq: ["## 確かめ（比例の性質）", "x：6 → 3（[[1|2]] 倍）", "y：3 → [[3|2]]（[[1|2]] 倍）✓"],
    },
  ],
};
