// b1 ④ 問2(2)：△OAE：四角形ECBD＝1：2 となる、線分AC 上の点E の y 座標（過程を書く問）
//   E(4, t) とおく。△OAE は 底辺 AE＝t−2・高さ 4、四角形ECBD は EC∥BD（y軸に平行）の台形。
import { P, seg, poly, txt, arrow, rt } from "../../dsl.js";

// ── 座標平面（データの図と同じ：1目もり＝1cm＝30、原点は (56, 362)）
const s = 30, ox = 56, oy = 362;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
const curve = (k, x0, x1, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, k / x); });

// ── 検算：(2t−4)：(22−2t)＝1：2 → t＝5。座標の公式（くつひも）で 2つの面積を出しても 6 と 12
const t = 30 / 6;
const shoe = (Q) => Math.abs(Q.reduce((u, p, i) => { const q = Q[(i + 1) % Q.length]; return u + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const sOAE = shoe([[0, 0], [4, 2], [4, t]]), sECBD = shoe([[4, t], [4, 8], [8, 4], [8, 1]]);
if (t !== 5 || 8 / 8 !== 1 || sOAE !== 2 * t - 4 || sECBD !== 22 - 2 * t || sOAE * 2 !== sECBD || !(t > 2 && t < 8)) throw new Error("4-3：計算が合いません");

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
  key: "4-3",
  title: "面積の比から点Eの座標",
  answer: "5",
  view: [0, 0, 484, 418],
  grid: { x: 26, y: 32, nx: 14, ny: 12, s },
  steps: [
    {
      cap: "D は ②の上で B と x 座標が同じ点、E は 線分AC 上の点。**△OAE：四角形ECBD＝1：2** のとき、E の y 座標を求めよう。",
      add: base,
    },
    {
      cap: "まず座標の整理。問1・問2(1) から A(4, 2)、B(8, 4)、C(4, 8) だったね。C は A の真上だよ。",
      add: [P("C", X(4), Y(8), "C", "ne"), seg("A", "C", { id: "AC", w: 2.2 })],
      eq: ["## わかっていること", "A(4, 2)　B(8, 4)　C(4, 8)"],
    },
    {
      cap: "D は ②の上で x＝8。y＝[[8|8]]＝1 だから D(8, 1)。B の真下だね。",
      add: [P("D", X(8), Y(1), "D", "se"), seg("B", "D", { id: "BD", w: 2.2 })],
      eq: ["D：y ＝ [[8|8]] ＝ 1　→　D(8, 1)"],
    },
    {
      cap: "E は AC 上だから x 座標は 4。y 座標を **t** として E(4, t) とおくよ。A と C の間だから 2＜t＜8 だね。",
      add: [P("E", X(4), Y(t), "E", "w")],
      eq: ["## 点E", "E(4, t) とおく（2 ＜ t ＜ 8）"],
    },
    {
      cap: "△OAE（むらさき）と 四角形ECBD（みどり）は この形。それぞれの面積を **t の式**で表そう。",
      add: [
        poly(["O", "A", "E"], { id: "fT", fill: "p", fo: 0.24, w: 2.2 }),
        poly(["E", "C", "B", "D"], { id: "fQ", fill: "b", fo: 0.24, w: 2.2 }),
      ],
      together: true,
    },
    {
      cap: "△OAE は、**AE を底辺**にすると AE＝t−2。高さは O から 直線AC までの きょりで、**4** だよ。",
      add: [
        seg("A", pt(4, 0), { id: "AF", dash: true, w: 1.4 }),
        seg("O", pt(4, 0), { id: "OF", c: "p", w: 4 }), rt(pt(4, 0), "O", "A", { id: "rF", c: "p" }),
        txt(X(2), oy + 20, "4", { id: "l4a", size: 16, c: "p" }),
        txt(X(4) - 9, Y(3.5) + 5, "t−2", { id: "lAE", size: 15, anchor: "end", c: "p" }),
      ],
      hl: ["fT"],
      eqClear: true,
      eq: ["## △OAE", "底辺 AE ＝ t − 2　高さ ＝ 4", "[[1|2]] × (t − 2) × 4 ＝ 2t − 4"],
    },
    {
      cap: "四角形ECBD は、EC と BD が どちらも **y軸に平行**。だから台形だよ。EC＝8−t、BD＝4−1＝3。",
      add: [
        txt(X(4) - 9, Y(6.5) + 5, "8−t", { id: "lEC", size: 15, anchor: "end" }),
        txt(X(8) + 9, Y(2.5) + 5, "3", { id: "lBD", size: 15, anchor: "start" }),
      ],
      hl: ["fQ"],
      eq: ["## 四角形ECBD（台形）", "EC ＝ 8 − t　BD ＝ 4 − 1 ＝ 3"],
    },
    {
      cap: "台形が横向きだから、**高さは よこの きょり** 8−4＝4。面積は (8−t＋3)×4÷2＝**22−2t** だよ。",
      add: [
        seg("B", pt(8, t), { id: "Bx", dash: true, w: 1.4 }),
        seg("E", pt(8, t), { id: "hQ", w: 3.4 }), rt(pt(8, t), "E", "B", { id: "rQ" }),
        txt(X(5.4), Y(t) - 7, "4", { id: "l4b", size: 16 }),
      ],
      eq: ["高さ ＝ 8 − 4 ＝ 4", "(8 − t ＋ 3) × 4 ÷ 2 ＝ 22 − 2t"],
    },
    {
      cap: "**ひっかけ**に注意！ AE は t ではなく **t−2**。たての長さは「上の y − 下の y」だよ。EC も 8−t だね。",
      hl: ["lAE", "lEC"],
      eq: ["// 長さ ＝ 上の y 座標 − 下の y 座標"],
    },
    {
      cap: "面積の比が 1：2 だから、比の式をつくる。a：b＝c：d なら **a×d＝b×c** で、方程式にして解こう。",
      hl: ["fT", "fQ"],
      eqClear: true,
      eq: ["## 方程式", "(2t − 4)：(22 − 2t) ＝ 1：2", "2(2t − 4) ＝ 22 − 2t", "4t − 8 ＝ 22 − 2t", "6t ＝ 30　　t ＝ 5"],
    },
    {
      cap: "t＝5 は 2＜t＜8 に合うね。**確かめ**：△OAE＝6、四角形ECBD＝12 で、6：12＝1：2。ぴったりだ！",
      add: [
        seg("E", pt(0, t), { id: "hE", dash: true, w: 1.4, c: "a" }),
        txt(ox - 12, Y(t) + 5, "5", { id: "l5", size: 15, c: "a" }),
        txt(X(2.7), Y(1.75) + 6, "6", { id: "a6", size: 17, c: "p" }),
        txt(X(6), Y(4.55) + 6, "12", { id: "a12", size: 17, c: "b" }),
      ],
      eq: ["// t ＝ 5 は 2 ＜ t ＜ 8 に合う", "## 確かめ", "△OAE ＝ 2×5 − 4 ＝ 6", "ECBD ＝ 22 − 2×5 ＝ 12　6：12 ＝ 1：2 ✓", "=> E の y 座標は 5"],
      fin: true,
    },
    {
      cap: "**答案の書き方**（1）。座標を書いて、E を (4, t) とおき、△OAE の面積を t で表そう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "A(4, 2)、B(8, 4)、C(4, 8) である。",
        "点D は②のグラフ上で x 座標が 8 なので、y ＝ [[8|8]] ＝ 1 より D(8, 1)",
        "点E の座標を (4, t) とする（2 ＜ t ＜ 8）。",
        "△OAE は、底辺 AE ＝ t − 2、高さ 4 とみて",
        "[[1|2]] × (t − 2) × 4 ＝ 2t − 4 (cm²)",
      ],
    },
    {
      cap: "（2）台形の面積を t で表し、比の式から方程式。最後に「2＜t＜8 に合う」と書いて、答えだよ。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "四角形ECBD は、EC と BD が y軸に平行な台形で、EC ＝ 8 − t、BD ＝ 3、高さ 4 なので",
        "(8 − t ＋ 3) × 4 ÷ 2 ＝ 22 − 2t (cm²)",
        "面積の比が 1：2 なので　(2t − 4)：(22 − 2t) ＝ 1：2",
        "2(2t − 4) ＝ 22 − 2t　　6t ＝ 30　　t ＝ 5",
        "これは 2 ＜ t ＜ 8 に合う。",
        "=> 答え　5",
      ],
    },
  ],
};
