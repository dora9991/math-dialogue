// 1/12 上級（④比例と反比例）：反比例のグラフ上の 4点で できる 四角形ACBD＝60 cm² → a（答え a＝8）
//   データの sol どおり：A と B、C と D は 原点について対称 → 4つの三角形の面積は みな等しい → △OAC を 長方形から 3つの直角三角形を ひいて [[15|8]]a。
//   ※ データの図は a＝10 で かいてある（A の y 座標 5）。a は わからない数なので、図は そのまま 使う。
import { P, seg, poly, txt, arrow, rt, geo } from "../../../suii/video/dsl.js";

// ── 座標平面（データの図と同じ：1目もり＝17、原点は (189.2, 138.2)。グラフは a＝10）
const s = 17, ox = 189.2, oy = 138.2, aF = 10;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
const curve = (k, x0, x1, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, k / x); });
const A = pt(2, aF / 2), C = pt(8, aF / 8), B = pt(-2, -aF / 2), D = pt(-8, -aF / 8);

// ── 検算（2通り）：sol の 長方形 − 3つの直角三角形 と、座標の公式（くつひも）。べつに 台形の考え方でも [[15|8]]a
{
  const shoe = (Q) => Math.abs(Q.reduce((u, p, i) => { const q = Q[(i + 1) % Q.length]; return u + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const tri = (a) => 8 * (a / 2) - (2 * (a / 2)) / 2 - (6 * (a / 2 - a / 8)) / 2 - (8 * (a / 8)) / 2;
  const quad = (a) => shoe([[2, a / 2], [8, a / 8], [-2, -a / 2], [-8, -a / 8]]);
  const a0 = 60 / (4 * (15 / 8));
  const trap = (a) => ((a / 2 + a / 8) * 6) / 2;
  if (a0 !== 8 || Math.abs(tri(8) - 15) > 1e-9 || Math.abs(quad(8) - 60) > 1e-9 || Math.abs(quad(3) - 7.5 * 3) > 1e-9 || Math.abs(tri(5) - (15 / 8) * 5) > 1e-9 || Math.abs(trap(7) - tri(7)) > 1e-9) throw new Error("1/12：計算が合いません");
  const near = (p, q) => Math.abs(p[0] - q[0]) < 0.15 && Math.abs(p[1] - q[1]) < 0.15;          // データの図の 点の位置
  if (!near(A, [223.2, 53.2]) || !near(C, [325.2, 116.9]) || !near(B, [155.2, 223.2]) || !near(D, [53.2, 159.4])) throw new Error("1/12：図の点が データと ちがう");
}
const Hc = geo.foot(C, A, B);                                      // C から 直線AB への 垂線の足

const base = [
  arrow([26, oy], [355.8, oy], { w: 1.4 }), txt(349.8, 160, "x", { size: 17 }),
  arrow([ox, 250.4], [ox, 26], { w: 1.4 }), txt(175.2, 38, "y", { size: 17 }),
  P("O", ox, oy, "O", "n", { dot: false, dx: -11, dy: 18 }),
  poly(curve(aF, aF / 6.5, 9.8), { close: false, id: "g1" }), poly(curve(aF, -9.8, -aF / 6.5), { close: false, id: "g2" }),
  poly([A, C, B, D], { id: "quad0", w: 1.8 }),
  seg(A, pt(2, 0), { dash: true, w: 1.2 }), seg(C, pt(8, 0), { dash: true, w: 1.2 }), seg(B, pt(-2, 0), { dash: true, w: 1.2 }), seg(D, pt(-8, 0), { dash: true, w: 1.2 }),
  txt(217.2, 157, "2", { size: 14 }), txt(325.2, 157, "8", { size: 14 }), txt(155.2, 130, "−2", { size: 14 }), txt(53.2, 130, "−8", { size: 14 }),
  P("A", A[0], A[1], "A", "n", { dx: 12, dy: -6, size: 17 }), P("C", C[0], C[1], "C", "n", { dx: 0, dy: -8, size: 17 }),
  P("B", B[0], B[1], "B", "n", { dx: -12, dy: 18, size: 17 }), P("D", D[0], D[1], "D", "n", { dx: 0, dy: 20, size: 17 }),
];
const FILLS = (o = {}) => [
  poly(["O", "A", "C"], { id: "f1" + (o.k || ""), fill: "p", fo: 0.35, w: 0 }), poly(["O", "C", "B"], { id: "f2" + (o.k || ""), fill: "b", fo: 0.3, w: 0 }),
  poly(["O", "B", "D"], { id: "f3" + (o.k || ""), fill: "p", fo: 0.35, w: 0 }), poly(["O", "D", "A"], { id: "f4" + (o.k || ""), fill: "b", fo: 0.3, w: 0 }),
];

export default {
  key: "2027-01-12-3",
  title: "反比例と平行四辺形",
  answer: "a＝8",
  view: [16, 18, 352, 244],
  steps: [
    {
      cap: "反比例 y＝[[a|x]] の グラフ上の 4点で できる **四角形ACBD が 60 cm²**。このときの a の値を 求めよう。",
      add: base,
      eq: ["## 求めるもの", "四角形ACBD ＝ 60 cm² のときの a"],
    },
    {
      cap: "x 座標を y＝[[a|x]] に 代入すると、4つの点の 座標は a を使って こう 表せるね。",
      hl: ["A", "B", "C", "D"],
      eqClear: true,
      eq: ["## 4点の座標（a を使う）", "A(2, [[a|2]])　　C(8, [[a|8]])", "B(−2, −[[a|2]])　D(−8, −[[a|8]])"],
    },
    {
      cap: "A と B、C と D は 原点O について **対称**。だから O は 線分AB と 線分CD の **まん中の点** だよ。",
      add: [seg("O", "A", { id: "oA", tick: 1 }), seg("O", "B", { id: "oB", tick: 1 }), seg("O", "C", { id: "oC", tick: 2 }), seg("O", "D", { id: "oD", tick: 2 })],
      eq: ["## 原点について 対称", "OA ＝ OB、OC ＝ OD"],
    },
    {
      cap: "だから 四角形ACBD は、O を頂点とする **4つの三角形** △OAC・△OCB・△OBD・△ODA に 分けられるね。",
      add: FILLS(),
      together: true,
      eqClear: true,
      eq: ["## 4つの三角形に 分ける", "四角形ACBD", "＝ △OAC＋△OCB＋△OBD＋△ODA"],
    },
    {
      cap: "△OAC と △OCB は、底辺 OA＝OB で、高さ（C から 直線AB までの きょり）が 同じ。だから **面積が等しい** よ。",
      add: [seg("C", Hc, { id: "hC", c: "y", w: 2.4, dash: true }), rt(Hc, "A", "C", { id: "rC", c: "y", s: 8 })],
      hl: ["f1", "f2"],
      eq: ["△OAC ＝ △OCB（底辺 OA＝OB、高さが 共通）"],
    },
    {
      cap: "△OBD は △OAC を、△ODA は △OCB を、O を中心に **180° 回した** 形。だから 4つとも 面積が 同じだね。",
      hide: ["hC", "rC"],
      hl: ["f1", "f3"],
      eq: ["△OBD ＝ △OAC、△ODA ＝ △OCB（180° 回転）", "→ 四角形ACBD ＝ △OAC × 4"],
    },
    {
      cap: "△OAC の面積を a で表そう。まわりを、たて [[a|2]]、よこ 8 の **長方形** で かこむよ。",
      hide: ["f2", "f3", "f4", "oB", "oD"],
      add: [
        poly([pt(0, 0), pt(8, 0), pt(8, aF / 2), pt(0, aF / 2)], { id: "rect", w: 2.2, dash: true }),
        txt(183, 66, "a/2", { id: "lh", size: 14, anchor: "end" }),
        txt(X(1), Y(aF / 2) - 6, "2", { id: "l2", size: 14 }), txt(X(5), Y(aF / 2) - 6, "6", { id: "l6", size: 14 }),
      ],
      eqClear: true,
      eq: ["## △OAC", "長方形　8 × [[a|2]] ＝ 4a"],
    },
    {
      cap: "まわりの 3つの 直角三角形を ひくよ。たての長さは、左上 [[a|2]]、右上 [[a|2]]−[[a|8]]、下 [[a|8]] だね。",
      add: [
        poly(["O", pt(0, aF / 2), "A"], { id: "t1", fill: "hatch", c: "a", w: 0 }),
        poly(["A", pt(8, aF / 2), "C"], { id: "t2", fill: "hatch", c: "a", w: 0 }),
        poly(["C", pt(8, 0), "O"], { id: "t3", fill: "hatch", c: "a", w: 0 }),
        txt(X(8) + 6, Y(2.9) + 5, "3a/8", { id: "l3", size: 14, anchor: "start", c: "a" }),
        txt(X(8) + 6, oy - 3, "a/8", { id: "l1", size: 14, anchor: "start", c: "a" }),
      ],
      eq: ["左上 [[1|2]]×2×[[a|2]]＝[[a|2]]", "右上 [[1|2]]×6×([[a|2]]−[[a|8]])＝[[1|2]]×6×[[3a|8]]＝[[9a|8]]", "下　 [[1|2]]×8×[[a|8]]＝[[a|2]]"],
    },
    {
      cap: "**ひっかけ**：右上の 三角形の たては [[a|2]] ではなく、A と C の y 座標の **差** [[a|2]]−[[a|8]]＝[[3a|8]] だよ。",
      hl: ["t2", "l3"],
      eq: ["// [[a|2]] − [[a|8]] ＝ [[4a|8]] − [[a|8]] ＝ [[3a|8]]"],
    },
    {
      cap: "長方形 4a から 3つを ひくと、△OAC＝[[15|8]]a。分母を 8 に そろえて 計算しよう。",
      eqClear: true,
      eq: ["## △OAC", "4a − [[a|2]] − [[9a|8]] − [[a|2]]", "＝ [[32a|8]] − [[4a|8]] − [[9a|8]] − [[4a|8]]", "＝ [[15|8]]a (cm²)"],
    },
    {
      cap: "四角形ACBD は △OAC の 4つ分で [[15|2]]a。これが 60 cm² だから、方程式を 解くと **a＝8** だよ。",
      hide: ["rect", "lh", "l2", "l6", "t1", "t2", "t3", "l3", "l1"],
      add: [...FILLS({ k: "b" }), poly(["A", "C", "B", "D"], { id: "quadA", c: "a", w: 2.6 })],
      together: true,
      eqClear: true,
      eq: ["## 方程式", "四角形ACBD ＝ 4 × [[15|8]]a ＝ [[15|2]]a", "[[15|2]]a ＝ 60", "a ＝ 60 × [[2|15]] ＝ 8"],
    },
    {
      cap: "a＝8 は a＞0 に合うね。**確かめ**：a＝8 なら A(2, 4)、C(8, 1)。△OAC＝32−4−9−4＝15 で、4つ分は 60。ぴったり！",
      eqClear: true,
      eq: ["// a ＝ 8 は a ＞ 0 に合う", "## 確かめ（a＝8）", "A(2, 4)、C(8, 1)", "△OAC ＝ 8×4 − 4 − 9 − 4 ＝ 15", "15 × 4 ＝ 60 ✓", "=> a ＝ 8"],
      fin: true,
    },
    {
      cap: "**答案の書き方**（1）。座標を 書き、4つの三角形の 面積が 等しい 理由を ことばで 書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "A(2, [[a|2]])、B(−2, −[[a|2]])、C(8, [[a|8]])、D(−8, −[[a|8]])",
        "A と B、C と D は原点について対称なので、四角形ACBD は △OAC、△OCB、△OBD、△ODA に分けられる。",
        "△OAC＝△OCB（底辺 OA＝OB、高さが共通）、△OBD＝△OAC、△ODA＝△OCB（180° 回転）なので、4つの面積は等しい。",
      ],
    },
    {
      cap: "（2）△OAC を 長方形から ひいて 求め、4倍して 方程式。「a＞0 に合う」と 書いて 答えだよ。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "△OAC ＝ 8×[[a|2]] − [[1|2]]×2×[[a|2]] − [[1|2]]×6×([[a|2]]−[[a|8]]) − [[1|2]]×8×[[a|8]]",
        "＝ 4a − [[a|2]] − [[9|8]]a − [[a|2]] ＝ [[15|8]]a (cm²)",
        "四角形ACBD ＝ 4 × [[15|8]]a ＝ [[15|2]]a (cm²) なので",
        "[[15|2]]a ＝ 60　　a ＝ 8　これは a＞0 に合う。",
        "=> 答え　a＝8",
      ],
    },
  ],
};
