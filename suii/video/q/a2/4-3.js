// a2 ④ 問3：四角形ACDB＝63 cm² となる y軸上の点D（過程を書く問）
//   O は辺AB 上 → OC・OD で 3つの三角形に分ける。OD を底辺に、高さは C・B から y軸までの きょり。
import { P, seg, poly, txt, arrow, rt } from "../../dsl.js";

// ── 座標平面（1目もり＝1cm＝24）。x は −9〜9、y は −6〜11（4-1・4-2 と同じ図）
const s = 24, ox = 228, oy = 276;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
const curve = (x0, x1, n = 70) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, 24 / x); });

// ── 検算：18 ＋ 3/2 d ＋ 3d ＝ 63 → d＝10。座標の公式（くつひも）でも 四角形ACDB＝63
const d = (63 - 18) / (3 / 2 + 3);
const Q = [[6, 4], [3, 8], [0, d], [-6, -4]];
const shoe = Math.abs(Q.reduce((t, p, i) => { const q = Q[(i + 1) % 4]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
if (d !== 10 || shoe !== 63 || 18 + 1.5 * d + 3 * d !== 63 || !(d > 8)) throw new Error("4-3：計算が合いません");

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
  key: "4-3",
  title: "四角形の面積から点の座標",
  answer: "10",
  view: [0, 0, 460, 432],
  grid: { x: 12, y: 12, nx: 18, ny: 17, s },
  steps: [
    {
      cap: "①は y＝[[2|3]]x、②は y＝[[24|x]]。y軸上に 点D をとって、**四角形ACDB＝63 cm²** にしたい。D の y 座標は？",
      add: base,
    },
    {
      cap: "問1・問2 から、A(6, 4)、B(−6, −4)、C(3, 8)。そして **△OAC＝18 cm²** だったね。",
      add: [poly(["O", "A", "C"], { id: "fOAC", fill: "k", fo: 0.3 }), txt(X(3), Y(4) + 6, "18", { id: "l18", size: 16, c: "g" })],
      eq: ["## わかっていること", "A(6, 4)　B(−6, −4)　C(3, 8)", "△OAC ＝ 18 cm²（問2）"],
    },
    {
      cap: "D の y 座標を **d** として、D(0, d) とおくよ。D は C より上だから、d ＞ 8 だね。",
      add: [P("D", X(0), Y(10), "D", "ne")],
      eq: ["## 点D", "D(0, d) とおく（d ＞ 8）"],
    },
    {
      cap: "四角形ACDB は この形。O は 辺AB の上にあるから、OC と OD で **3つの三角形** に分けられるよ。",
      add: [
        poly(["A", "C", "D", "B"], { id: "quad", fill: "y", w: 2.4 }),
        seg("O", "D", { id: "OD", w: 3.2 }),
      ],
      eq: ["## 3つに分ける", "四角形ACDB", "＝ △OAC ＋ △OCD ＋ △ODB"],
    },
    {
      cap: "△OCD は、**OD を底辺**にすると 長さは d。高さは C から y軸までの きょりで、C の x 座標の **3** だよ。",
      hide: ["quad"],
      add: [
        poly(["A", "C", "D", "B"], { id: "quadL", w: 2.4, keep: true }),
        poly(["O", "C", "D"], { id: "fOCD", fill: "p", w: 0 }),
        txt(ox + 7, Y(4.6), "d", { id: "ld", size: 17, anchor: "start" }),
        seg(pt(0, 8), "C", { id: "h3", w: 2.6 }), rt(pt(0, 8), "D", "C", { id: "r3" }),
        txt(X(1.5), Y(8) - 7, "3", { id: "l3", size: 16 }),
      ],
      eqClear: true,
      eq: ["## 面積を d で表す", "△OAC ＝ 18", "△OCD ＝ [[1|2]] × d × 3 ＝ [[3|2]]d"],
    },
    {
      cap: "△ODB も **OD を底辺**にすると、高さは B から y軸までの きょり。**6** だよ。",
      add: [
        poly(["O", "D", "B"], { id: "fODB", fill: "b", w: 0 }),
        seg("O", pt(0, -4), { id: "ext", dash: true, w: 2.4 }),
        seg("B", pt(0, -4), { id: "h6", w: 2.6 }), rt(pt(0, -4), "O", "B", { id: "r6" }),
        txt(X(-3), Y(-4) + 19, "6", { id: "l6", size: 16 }),
      ],
      eq: ["△ODB ＝ [[1|2]] × d × 6 ＝ 3d"],
    },
    {
      cap: "ここが**ひっかけ**！ B の x 座標は −6 だけど、高さは**きょり（長さ）**だから 6。−6 のまま使わないでね。",
      hl: ["h6"],
      eq: ["// 底辺・高さは長さ → いつも 正の数"],
    },
    {
      cap: "3つの面積をたすと 63 cm²。これで**方程式**ができるね。解いてみよう。",
      hl: ["fOAC", "fOCD", "fODB"],
      eq: ["## 方程式", "18 ＋ [[3|2]]d ＋ 3d ＝ 63", "[[9|2]]d ＝ 45", "d ＝ 45 × [[2|9]] ＝ 10"],
    },
    {
      cap: "d＝10 は d＞8 に合うね。**確かめ**：18 ＋ 15 ＋ 30 ＝ 63。ぴったりだ！ D の y 座標は **10** だよ。",
      add: [txt(ox - 13, Y(10) + 5, "10", { id: "l10", size: 15, c: "a" })],
      eq: ["// d ＝ 10 は d ＞ 8 に合う", "## 確かめ", "18 ＋ [[3|2]]×10 ＋ 3×10", "＝ 18 ＋ 15 ＋ 30 ＝ 63 ✓", "=> D の y 座標は 10"],
      fin: true,
    },
    {
      cap: "**答案の書き方**。まず、座標と「D を (0, d) とする」こと、どう分けるかを、ことばで書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "A(6, 4)、B(−6, −4)、C(3, 8) である。",
        "点D の座標を (0, d) とする（d ＞ 8）。",
        "O は辺AB 上にあるので、四角形ACDB は △OAC、△OCD、△ODB の 3つに分けられる。",
      ],
    },
    {
      cap: "次に、3つの面積を d で表して、方程式を解く。最後に「d＞8 に合う」と書いて、答えを書こう。",
      eq: [
        "## 答案の書き方（2）",
        "△OAC ＝ 18（問2より）",
        "△OCD ＝ [[1|2]] × d × 3 ＝ [[3|2]]d",
        "△ODB ＝ [[1|2]] × d × 6 ＝ 3d",
        "18 ＋ [[3|2]]d ＋ 3d ＝ 63",
        "[[9|2]]d ＝ 45　　d ＝ 10",
        "これは d ＞ 8 に合う。",
        "=> 答え　10",
      ],
    },
  ],
};
