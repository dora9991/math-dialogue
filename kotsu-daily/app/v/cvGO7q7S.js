// 1/21 上級（④）：△OBE：△BDE＝2：1 となる 線分AD 上の点E の x 座標（答え 5）
//   データの sol の流れ：A(2, 3)、B(4, 6)、c＝24、D(8, 3) → E(e, 3)。A は OB 上なので △OBE＝△OAE＋△ABE（底辺 AE・高さ 3 ずつ）
//   → 3(e−2)＝2×[3/2](8−e) → e＝5。確かめは「△OBE＝3AE、△BDE＝1.5ED → AE＝ED → AD の まん中」。
import { P, seg, poly, txt, arrow } from "../../../suii/video/dsl.js";

const r1 = (v) => Math.round(v * 10) / 10;
const area = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;

// ── 検算（2通り）
const A = [2, 1.5 * 2], B = [4, 1.5 * 4], c = B[0] * B[1], D = [c / A[1], A[1]], O = [0, 0];
const e = (24 + 6) / 6;                                                 // 3e−6＝24−3e
const E = [e, 3];
if (A[1] !== 3 || B[1] !== 6 || c !== 24 || D[0] !== 8 || e !== 5 || !(e > 2 && e < 8)) throw new Error("1/21：座標が合わない");
if (Math.abs(area(O, B, E) - 2 * area(B, D, E)) > 1e-9 || area(O, B, E) !== 3 * (e - 2) || area(B, D, E) !== 1.5 * (8 - e)) throw new Error("1/21：面積の比が合わない");
if ((A[0] + D[0]) / 2 !== e) throw new Error("1/21：まん中の 確かめが 合わない");

// ── データの図（1目もり＝25、原点 (56, 263.5)）
const s = 25, ox = 56, oy = 263.5;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s), pt = (x, y) => [X(x), Y(y)];
const hyp = (x0, x1, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, 24 / x); });
const base = [
  arrow([26, oy], [331, oy], { w: 1.3 }), txt(325, 285.5, "x", { size: 17 }),
  arrow([ox, 293.5], [ox, 26], { w: 1.3 }), txt(42, 38, "y", { size: 17 }),
  txt(45, 281, "O", { size: 16 }),
  seg([36.2, 293.2], [214.1, 26.4], { id: "g1" }), txt(206, 40, "①", { size: 16 }),
  poly(hyp(2.544, 11), { id: "g2", close: false }), txt(316, 200, "②", { size: 16 }),
  seg(pt(2, 3), pt(2, 0), { dash: true, w: 1.1 }), seg(pt(4, 6), pt(4, 0), { dash: true, w: 1.1 }),
  txt(106, 283, "2", { size: 15 }), txt(156, 283, "4", { size: 15 }),
  P("A", X(2), Y(3), "A", "n", { dx: 12, dy: 18, size: 17 }), P("B", X(4), Y(6), "B", "n", { dx: 14, dy: 6, size: 17 }),
];
const Eg = 6.6;                                                         // とちゅうの E（ふつうの位置）

export default {
  key: "2027-01-21-3",
  title: "2つのグラフと三角形",
  answer: "5",
  view: [0, 0, 357, 320],
  steps: [
    {
      cap: "②上に A と y 座標が等しい点D、線分AD 上に 点E をとる。**△OBE：△BDE＝2：1** のとき、E の x 座標を求めよう。",
      add: base,
    },
    {
      cap: "A は①上で x＝2 だから **A(2, 3)**。B は x＝4 で **B(4, 6)**。B は②上にもあるから c＝4×6＝**24** だね。",
      eq: ["## 点A・点B と c", "A：y ＝ [[3|2]] × 2 ＝ 3　→　A(2, 3)", "B：y ＝ [[3|2]] × 4 ＝ 6　→　B(4, 6)", "c ＝ 4 × 6 ＝ 24　→　② y ＝ [[24|x]]"],
    },
    {
      cap: "D は②上で y 座標が 3。3＝[[24|x]] より x＝8 で、**D(8, 3)**。AD は x軸に 平行だね。",
      add: [
        P("D", X(8), Y(3), "D", "ne"), seg("A", "D", { id: "AD", w: 2.4 }),
        seg(pt(8, 3), pt(8, 0), { id: "dD", dash: true, w: 1.1 }), txt(X(8), 283, "8", { id: "t8", size: 15 }),
      ],
      eq: ["## 点D", "[[24|x]] ＝ 3 より x ＝ 8　→　D(8, 3)"],
    },
    {
      cap: "E の x 座標を **e** とする（2＜e＜8）。E は AD 上だから、**AE＝e−2**、**ED＝8−e** だよ。",
      add: [
        P("Eg", X(Eg), Y(3), "E", "n"),
        txt(X(3), Y(3) + 18, "e − 2", { id: "lAE", size: 15, c: "p" }), txt(X((Eg + 8) / 2), Y(3) + 18, "8 − e", { id: "lED", size: 15, c: "p" }),
      ],
      eqClear: true,
      eq: ["// A(2, 3)、B(4, 6)、D(8, 3)", "## 点E の x 座標を e とする（2 ＜ e ＜ 8）", "AE ＝ e − 2、ED ＝ 8 − e"],
    },
    {
      cap: "A は 線分OB 上。だから △OBE は AE で **△OAE と △ABE** に分かれる。どちらも **底辺 AE、高さ 3** だよ。",
      add: [
        poly([pt(0, 0), "A", "Eg"], { id: "fOAE", fill: "y", fo: 0.4, w: 0 }),
        poly(["A", "B", "Eg"], { id: "fABE", fill: "b", fo: 0.35, w: 0 }),
        seg(pt(0, 3), "A", { id: "ext", dash: true, w: 1.4 }),
        seg(pt(0, 0), pt(0, 3), { id: "hO", w: 3.4, c: "p" }), txt(ox - 7, Y(1.5) + 5, "3", { id: "hOt", size: 16, anchor: "end", c: "p" }),
        seg(pt(4, 6), pt(4, 3), { id: "hB", w: 3.4, c: "p" }), txt(X(4) + 7, Y(4.5) + 5, "3", { id: "hBt", size: 16, anchor: "start", c: "p" }),
      ],
      eq: ["## △OBE ＝ △OAE ＋ △ABE", "＝ [[1|2]] × (e − 2) × 3 × 2", "＝ 3(e − 2)"],
    },
    {
      cap: "△BDE は **底辺 ED＝8−e**、高さは B から AD までの 3。[[1|2]]×(8−e)×3＝[[3|2]](8−e) だね。",
      add: [poly(["B", "D", "Eg"], { id: "fBDE", fill: "p", fo: 0.35, w: 0 })],
      hl: ["hB"],
      eq: ["## △BDE", "[[1|2]] × (8 − e) × 3 ＝ [[3|2]](8 − e)"],
    },
    {
      cap: "△OBE：△BDE＝2：1 だから、△OBE は △BDE の **2倍**。方程式を 解くと **e＝5**。2＜e＜8 に合うね。",
      hide: ["Eg", "fOAE", "fABE", "fBDE", "lAE", "lED", "hB", "hBt"],
      add: [
        P("E", X(5), Y(3), "E", "se", { c: "a", dx: 5, dy: 16 }),
        poly([pt(0, 0), "B", "E"], { id: "fOBE", fill: "y", fo: 0.35, w: 2, c: "y" }),
        poly(["B", "D", "E"], { id: "fBDE2", fill: "p", fo: 0.35, w: 2, c: "p" }),
        seg(pt(5, 3), pt(5, 0), { id: "dE", dash: true, w: 1.4, c: "a" }), txt(X(5), 283, "5", { id: "t5", size: 15, c: "a" }),
      ],
      eqClear: true,
      eq: ["## 方程式", "3(e − 2) ＝ 2 × [[3|2]](8 − e)", "3e − 6 ＝ 24 − 3e", "6e ＝ 30　　e ＝ 5（2 ＜ e ＜ 8 に合う）", "=> E の x 座標は 5"],
      fin: true,
    },
    {
      cap: "**ひっかけ**：2：1 は「△OBE が △BDE の 2倍」。2×3(e−2)＝[[3|2]](8−e) と、2 を 反対がわに かけないでね。",
      hl: ["fOBE"],
      eq: ["// 2 × 3(e − 2) ＝ [[3|2]](8 − e) は まちがい"],
    },
    {
      cap: "**確かめ**：e＝5 なら △OBE＝3×3＝9、△BDE＝[[3|2]]×3＝4.5。9：4.5＝2：1 ✓ AE＝ED＝3 で、E は AD の **まん中** だね。",
      add: [txt(X(3.5), Y(3) + 18, "3", { id: "l3a", size: 15, c: "a" }), txt(X(6.5), Y(3) + 18, "3", { id: "l3b", size: 15, c: "a" })],
      eqClear: true,
      eq: ["## 確かめ（e ＝ 5）", "△OBE ＝ 3 × (5 − 2) ＝ 9", "△BDE ＝ [[3|2]] × (8 − 5) ＝ 4.5", "9 ： 4.5 ＝ 2 ： 1 ✓", "// AE ＝ ED ＝ 3 → E は AD の まん中 (2＋8)÷2 ＝ 5"],
    },
    {
      cap: "**答案の書き方**（1）。A・B・c・D を求め、E の x 座標を e とおいて、AE・ED を e で表そう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "A の y 座標は [[3|2]]×2＝3 で A(2, 3)、B の y 座標は [[3|2]]×4＝6 で B(4, 6)。②に代入して c＝4×6＝24。",
        "D は②上で y 座標が 3 なので、x＝[[24|3]]＝8 より D(8, 3)。",
        "点E の x 座標を e とする（2＜e＜8）。AE＝e−2、ED＝8−e である。",
      ],
    },
    {
      cap: "**答案の書き方**（2）。△OBE を 2つに分ける理由を書いて、面積を e で表し、方程式を解こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "点A は線分OB 上にあるので、△OBE は △OAE と △ABE に分けられる。どちらも底辺が AE、高さが 3 なので",
        "△OBE＝[[1|2]]×(e−2)×3×2＝3(e−2)",
        "△BDE＝[[1|2]]×(8−e)×3＝[[3|2]](8−e)",
        "3(e−2)＝2×[[3|2]](8−e)、6e＝30、e＝5　これは 2＜e＜8 に合う。",
        "=> 答え　5",
      ],
    },
  ],
};
