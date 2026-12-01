// d1 ④ 問3：DQ：PC＝3：1 → a＝20。直線OP と 辺DA の交点R、四角形RPCD（DR∥CP の台形）の面積 9/2 cm²（過程を書く問）
//   P(6, a/6)、Q(a/4, 4) → DQ＝a/4−3、PC＝4−a/6 → DQ＝3PC。確かめは 長方形ABCD から 台形ABPR をひく。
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

// ── 検算：a/4−3＝3(4−a/6) → a＝20（12＜a＜24）。P(6, 10/3)、Q(5, 4)、DQ＝2、PC＝2/3。
//    直線OP y＝5/9 x → R(3, 5/3)。台形 (7/3＋2/3)×3÷2＝9/2。くつひもの公式・長方形からひく でも 9/2
const a = 60 / 3, yP = a / 6, xQ = a / 4, m = yP / 6, yR = m * 3;
const near = (u, v) => Math.abs(u - v) < 1e-9;
const shoe = (Q) => Math.abs(Q.reduce((u, p, i) => { const q = Q[(i + 1) % Q.length]; return u + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const area = ((4 - yR) + (4 - yP)) * 3 / 2;
if (!near(a / 4 - 3, 3 * (4 - a / 6)) || a !== 20 || !(a > 12 && a < 24) || !near(xQ - 3, 2) || !near(4 - yP, 2 / 3) || !near(m, 5 / 9) || !near(yR, 5 / 3)
  || !near(area, 4.5) || !near(shoe([[3, yR], [6, yP], [6, 4], [3, 4]]), 4.5) || !near(12 - (yR + yP) * 3 / 2, 4.5)) throw new Error("4-3：計算が合いません");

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
  key: "4-3",
  title: "長さの比から a と台形の面積",
  answer: "a＝20、四角形RPCD の面積 [[9|2]] cm²",
  view: [0, 0, 440, 405],
  grid: { x: 26, y: 42.8, nx: 9, ny: 8, s },
  steps: [
    {
      cap: "**DQ：PC＝3：1** のとき a の値を求め、直線OP と辺DA の交点 R をとって、**四角形RPCD の面積**を求めよう。",
      add: base,
    },
    {
      cap: "a は まだ わからないから、P・Q の座標を **a の式**で表そう。P は x＝6、Q は y＝4 の線の上だね。",
      add: [seg("D", pt(0, 4), { id: "hD", dash: true, w: 1.4, c: "k" }), txt(52, Y(4) + 5, "4", { id: "t4", size: 15, c: "g" })],
      hl: ["P", "Q"],
      eq: ["## P・Q を a で表す", "D(3, 4)　C(6, 4)", "P(6, [[a|6]])　Q([[a|4]], 4)"],
    },
    {
      cap: "DQ は よこの長さで [[a|4]]−3（D の x 座標は 3）。PC は たての長さで 4−[[a|6]] だよ。",
      add: [seg("D", "Q", { id: "DQ", w: 5, c: "p" }), seg("P", "C", { id: "PC", w: 5 })],
      eq: ["DQ ＝ [[a|4]] − 3", "PC ＝ 4 − [[a|6]]"],
    },
    {
      cap: "DQ：PC＝3：1 だから、**DQ は PC の 3倍**。DQ＝3×PC として、a の方程式をつくろう。",
      hl: ["DQ", "PC"],
      eqClear: true,
      eq: ["## 方程式", "DQ：PC ＝ 3：1 → DQ ＝ 3 × PC", "[[a|4]] − 3 ＝ 3(4 − [[a|6]])"],
    },
    {
      cap: "**両辺に 4 をかけて** 分数をなくすと a−12＝48−2a。3a＝60 で a＝**20**。12＜a＜24 に合うね。",
      eq: ["[[a|4]] − 3 ＝ 12 − [[a|2]]", "a − 12 ＝ 48 − 2a　（両辺 × 4）", "3a ＝ 60　→　a ＝ 20", "=> a ＝ 20（12 ＜ a ＜ 24 に合う）"],
    },
    {
      cap: "a＝20 にすると P(6, [[10|3]])、Q(5, 4)。DQ＝2、PC＝[[2|3]] で、たしかに 3：1 だね。",
      hide: ["g17", "P", "Q", "DQ", "PC"],
      add: [
        poly(curve(20), { id: "g20", close: false, c: "g", w: 2.2 }),
        P("P3", X(6), Y(yP), "P", "e", { c: "g", dx: 10, dy: 24 }), P("Q3", X(xQ), Y(4), "Q", "n", { c: "g" }),
        seg("D", "Q3", { id: "DQ3", w: 5, c: "p" }), txt(X(4), Y(4) - 8, "2", { id: "l2", size: 15, c: "p" }),
        seg("P3", "C", { id: "PC3", w: 5 }), ...frac(X(6) + 38, Y((4 + yP) / 2), 2, 3, "fPC"),
      ],
      eqClear: true,
      eq: ["## a ＝ 20 のとき", "P(6, [[10|3]])　Q(5, 4)", "DQ ＝ 5 − 3 ＝ 2　PC ＝ 4 − [[10|3]] ＝ [[2|3]]", "// 2：[[2|3]] ＝ 6：2 ＝ 3：1 ✓"],
    },
    {
      cap: "直線OP は原点を通る**比例**。[[10|3]]÷6＝[[5|9]] で y＝[[5|9]]x。辺DA（x＝3）との交点は R(3, [[5|3]]) だよ。",
      hide: ["DQ3", "l2", "PC3", "fPCn", "fPCb", "fPCd"],
      add: [
        seg("O", pt(7.6, 7.6 * m), { id: "OP", w: 2.4, c: "p" }), txt(X(7.3), Y(4.75), "直線OP", { id: "tOP", size: 15, c: "p" }),
        P("R", X(3), Y(yR), "R", "w"),
      ],
      eqClear: true,
      eq: ["## 直線OP と 点R", "比例定数 ＝ [[10|3]] ÷ 6 ＝ [[5|9]]　→　y ＝ [[5|9]]x", "x ＝ 3 を代入　y ＝ [[5|9]] × 3 ＝ [[5|3]]", "R(3, [[5|3]])"],
    },
    {
      cap: "四角形RPCD は DR∥CP の**台形**。DR＝4−[[5|3]]＝[[7|3]]、CP＝4−[[10|3]]＝[[2|3]]、高さ DC＝3 だよ。",
      hide: ["g20"],
      add: [
        poly(curve(20), { id: "g20f", close: false, c: "k", w: 1.4, o: 0.35, keep: true }),
        poly(["R", "P3", "C", "D"], { id: "trap", fill: "y", fo: 0.35, w: 0 }),
        seg("D", "R", { id: "DR", w: 4.5, c: "p" }), seg("C", "P3", { id: "CP", w: 4.5, c: "p" }), seg("R", "P3", { id: "RP", w: 2.4, c: "p" }),
        ...frac(X(3) - 20, Y((4 + yR) / 2), 7, 3, "fDR", { c: "p" }),
        ...frac(X(6) - 16, Y((4 + yP) / 2), 2, 3, "fCP", { c: "p" }),
        txt(X(4), Y(4) + 22, "3", { id: "l3", size: 15, c: "p" }),
      ],
      eqClear: true,
      eq: ["## 台形RPCD（DR ∥ CP）", "DR ＝ 4 − [[5|3]] ＝ [[7|3]] (cm)", "CP ＝ 4 − [[10|3]] ＝ [[2|3]] (cm)", "DC ＝ 6 − 3 ＝ 3 (cm)"],
    },
    {
      cap: "台形の面積は ([[7|3]]＋[[2|3]])×3÷2＝3×3÷2＝**[[9|2]] cm²** だよ。",
      add: [poly(["R", "P3", "C", "D"], { id: "trapA", fill: "a", fo: 0.25, w: 0 })],
      hide: ["trap"],
      eqClear: true,
      eq: ["## 面積", "([[7|3]] ＋ [[2|3]]) × 3 ÷ 2", "＝ 3 × 3 ÷ 2 ＝ [[9|2]]", "=> a ＝ 20、面積 [[9|2]] cm²"],
      fin: true,
    },
    {
      cap: "**確かめ**：長方形ABCD（12）から 下の台形ABPR を ひいても、12−[[15|2]]＝[[9|2]]。同じだね！",
      add: [poly(["A", "B", "P3", "R"], { id: "low", fill: "k", fo: 0.3, w: 0 })],
      eqClear: true,
      eq: ["## 確かめ（長方形から ひく）", "台形ABPR ＝ ([[5|3]] ＋ [[10|3]]) × 3 ÷ 2 ＝ [[15|2]]", "12 − [[15|2]] ＝ [[9|2]] ✓"],
    },
    {
      cap: "**答案の書き方**（1）。まず P・Q を a で表して、DQ・PC の式と「DQ＝3×PC」を書こう。",
      hide: ["low"],
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "点P の x 座標は 6 なので P(6, [[a|6]])",
        "点Q の y 座標は 4 なので Q([[a|4]], 4)",
        "DQ ＝ [[a|4]] − 3、PC ＝ 4 − [[a|6]]",
        "DQ：PC ＝ 3：1 より DQ ＝ 3 × PC なので",
      ],
    },
    {
      cap: "**答案の書き方**（2）。方程式を解いて、最後に「12＜a＜24 に合う」と書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "[[a|4]] − 3 ＝ 3(4 − [[a|6]])",
        "[[a|4]] − 3 ＝ 12 − [[a|2]]",
        "両辺に 4 をかけて　a − 12 ＝ 48 − 2a",
        "3a ＝ 60　a ＝ 20　これは 12 ＜ a ＜ 24 に合う。",
      ],
    },
    {
      cap: "**答案の書き方**（3）。直線OP → 点R → 3つの長さ → 面積 の順だよ。",
      eqClear: true,
      eq: [
        "## 答案の書き方（3）",
        "P(6, [[10|3]]) より、直線OP の式は y ＝ [[5|9]]x",
        "x ＝ 3 を代入して y ＝ [[5|3]]　よって R(3, [[5|3]])",
        "DR ＝ [[7|3]]、CP ＝ [[2|3]]、DC ＝ 3 (cm)",
        "DR ∥ CP の台形なので、面積は",
        "([[7|3]] ＋ [[2|3]]) × 3 ÷ 2 ＝ [[9|2]] (cm²)",
        "=> 答え　a ＝ 20、[[9|2]] cm²",
      ],
    },
  ],
};
