// 1/9 上級（④比例と反比例）：四角形ACPB＝40 cm² となる x軸上の点P（答え −5）
//   O は線分AB 上 → OC で 3つの三角形 △OAC・△OCP・△OPB に分ける。△OAC は 長方形から 3つの直角三角形を ひく。OP＝−p を底辺に。
import { P, seg, poly, txt, arrow, rt } from "../../../suii/video/dsl.js";

// ── 座標平面（データの図と同じ：1目もり＝1cm＝22、原点は (180, 237.2)）
const s = 22, ox = 180, oy = 237.2;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
const curve = (k, x0, x1, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, k / x); });

// ── 検算（2通り）：データの流れ（15 − 4p − p ＝ 40）と、座標の公式（くつひも）で 四角形ACPB を 直接
const yA = 4 / 2, a = 4 * yA, A = [4, yA], B = [-4, -4 / 2], C = [1, a / 1];
const oac = 4 * 8 - (1 * 8) / 2 - (3 * 6) / 2 - (4 * 2) / 2;
const p = (15 - 40) / 5;                                                   // 15 − 5p ＝ 40
const shoe = (Q) => Math.abs(Q.reduce((u, q, i) => { const r = Q[(i + 1) % Q.length]; return u + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
if (a !== 8 || B[1] !== a / B[0] || C[1] !== 8 || oac !== 15 || shoe([[0, 0], A, C]) !== 15 || p !== -5 || !(p < 0)) throw new Error("1/9：計算が合いません");
if (shoe([A, C, [p, 0], B]) !== 40 || 15 + (-p * 8) / 2 + (-p * 2) / 2 !== 40) throw new Error("1/9：面積が 40 になりません");

const base = [
  arrow([26, oy], [345, oy], { w: 1.4 }), txt(339, 259, "x", { size: 17 }),
  arrow([ox, 336.2], [ox, 26], { w: 1.4 }), txt(166, 38, "y", { size: 17 }),
  P("O", ox, oy, "O", "sw", { dot: false, dx: -4, dy: 18 }),
  seg(pt(-7, -3.5), pt(7.5, 3.75), { id: "g1" }), txt(325, 187, "①", { size: 16 }),
  poly(curve(8, 8 / 9.5, 7.5), { close: false, id: "g2a" }), txt(233, 157, "②", { size: 16 }),
  poly(curve(8, -7, -1.786), { close: false, id: "g2b" }),
  seg(pt(4, 2), pt(4, 0), { dash: true, w: 1.2 }), seg(pt(-4, -2), pt(-4, 0), { dash: true, w: 1.2, id: "dB" }), seg(pt(1, 8), pt(1, 0), { dash: true, w: 1.2, id: "dC" }),
  txt(X(4), 256, "4", { size: 15 }), txt(X(-4), 256, "−4", { size: 15 }), txt(X(1), 256, "1", { size: 15 }),
  P("A", X(4), Y(2), "A", "se"), P("B", X(-4), Y(-2), "B", "nw"), P("C", X(1), Y(8), "C", "e"),
];

export default {
  key: "2027-01-09-3",
  title: "四角形の面積と点P",
  answer: "−5",
  view: [6, 14, 360, 334],
  grid: { x: X(-7), y: Y(9), nx: 14, ny: 13, s },
  steps: [
    {
      cap: "x軸の 負の部分に 点P をとって、**四角形ACPB＝40 cm²** にしたい。P の x 座標を 求めよう。",
      add: base,
      eq: ["## 求めるもの", "四角形ACPB ＝ 40 cm² となる", "点P の x 座標"],
    },
    {
      cap: "まず a。A は①の上で x＝4 だから y＝[[1|2]]×4＝2。A(4, 2) は②の上にも あるから a＝4×2＝**8** だよ。",
      hl: ["A"],
      eqClear: true,
      eq: ["## 座標を 求める", "A：y＝[[1|2]]×4＝2　→ A(4, 2)", "②：a＝4×2＝8　→ y＝[[8|x]]"],
    },
    {
      cap: "B は①の上で x＝−4 だから y＝−2、B(−4, −2)。C は②の上で x＝1 だから y＝[[8|1]]＝8、C(1, 8) だね。",
      hl: ["B", "C"],
      eq: ["B：y＝[[1|2]]×(−4)＝−2　→ B(−4, −2)", "C：y＝[[8|1]]＝8　→ C(1, 8)"],
    },
    {
      cap: "点P を **(p, 0)** とおくよ。P は x軸の 負の部分だから p＜0。四角形ACPB は この形だね。",
      add: [P("P", X(p), oy, "P", "n", { dx: -2, dy: -8 }), poly(["A", "C", "P", "B"], { id: "quad", fill: "y", fo: 0.3, w: 2.4 })],
      eqClear: true,
      eq: ["## 点P", "P(p, 0) とおく（p＜0）"],
    },
    {
      cap: "原点O は 線分AB の上に あるね。だから OC を ひくと、**3つの三角形** △OAC・△OCP・△OPB に 分けられるよ。",
      add: [seg("O", "C", { id: "OC", w: 2.4 })],
      eq: ["## 3つに分ける", "四角形ACPB", "＝ △OAC ＋ △OCP ＋ △OPB"],
    },
    {
      cap: "△OAC は 辺が ななめで、底辺と高さが 方眼に そっていない。そこで まわりを **長方形** で かこむよ。",
      hide: ["quad"],
      add: [
        poly(["A", "C", "P", "B"], { id: "quadL", w: 2.4, keep: true }),
        poly(["O", "A", "C"], { id: "fOAC", fill: "p", fo: 0.35, w: 0 }),
        poly([pt(0, 0), pt(4, 0), pt(4, 8), pt(0, 8)], { id: "rect", w: 2.2, dash: true }),
      ],
      eqClear: true,
      eq: ["## △OAC", "たて 8、よこ 4 の 長方形で かこむ"],
    },
    {
      cap: "長方形 4×8＝32 から、まわりの 直角三角形 [[1|2]]×1×8＝4、[[1|2]]×3×6＝9、[[1|2]]×4×2＝4 を ひくと **15** だよ。",
      add: [
        poly(["O", pt(0, 8), "C"], { id: "t1", fill: "hatch", c: "a", w: 0 }), txt(X(0.3), Y(5.4) + 5, "4", { id: "n1", size: 15, c: "a" }),
        poly(["C", pt(4, 8), "A"], { id: "t2", fill: "hatch", c: "a", w: 0 }), txt(X(3), Y(6) + 5, "9", { id: "n2", size: 16, c: "a" }),
        poly(["A", pt(4, 0), "O"], { id: "t3", fill: "hatch", c: "a", w: 0 }), txt(X(2.9), Y(0.62) + 5, "4", { id: "n3", size: 15, c: "a" }),
        txt(X(1.75), Y(3.3) + 6, "15", { id: "n15", size: 17 }),
      ],
      eq: ["4×8 − [[1|2]]×1×8 − [[1|2]]×3×6 − [[1|2]]×4×2", "＝ 32 − 4 − 9 − 4 ＝ 15 (cm²)"],
    },
    {
      cap: "△OCP は **OP を底辺** に するよ。高さは C から x軸までの きょりで 8。OP の長さは **−p** だよ。",
      hide: ["rect", "t1", "t2", "t3", "n1", "n2", "n3", "n15"],
      add: [
        poly(["O", "C", "P"], { id: "fOCP", fill: "b", fo: 0.3, w: 0 }),
        seg("O", "P", { id: "OP", c: "p", w: 4 }), txt(X(-2.5), oy - 8, "−p", { id: "lp", size: 16, c: "p" }),
        seg("C", pt(1, 0), { id: "h8", w: 2.6 }), rt(pt(1, 0), "C", pt(3, 0), { id: "r8" }), txt(X(1) + 7, Y(4) + 5, "8", { id: "l8", size: 16, anchor: "start" }),
      ],
      eqClear: true,
      eq: ["## △OCP（底辺 OP）", "OP ＝ −p　　高さ 8", "[[1|2]] × (−p) × 8 ＝ −4p"],
    },
    {
      cap: "△OPB も **OP を底辺** に。高さは B から x軸までの きょりで **2** だよ。",
      add: [
        poly(["O", "P", "B"], { id: "fOPB", fill: "y", fo: 0.35, w: 0 }),
        seg("B", pt(-4, 0), { id: "h2", w: 2.6 }), rt(pt(-4, 0), "B", "O", { id: "r2" }), txt(X(-4) + 14, 268, "2", { id: "l2", size: 16, anchor: "start" }),
      ],
      eq: ["## △OPB（底辺 OP）", "OP ＝ −p　　高さ 2", "[[1|2]] × (−p) × 2 ＝ −p"],
    },
    {
      cap: "**ひっかけ**：p は負の数だから、長さ OP は p ではなく **−p**。B の y 座標は −2 でも、高さは 2 だよ。",
      hl: ["lp", "l2"],
      eq: ["// 長さ・高さは いつも 正の数（p＜0 なので OP＝−p）"],
    },
    {
      cap: "3つの面積を たすと 40 cm²。これで **方程式** が できるね。解いてみよう。",
      hide: ["h8", "r8", "l8", "h2", "r2", "l2", "lp"],
      add: [
        txt(X(1.75), Y(3.3) + 6, "15", { id: "n15", size: 17, c: "g" }),
        txt(X(-1.4), Y(2.4) + 6, "−4p", { id: "a4p", size: 17, c: "g" }),
        txt(X(-2.35), oy + 20, "−p", { id: "ap", size: 14, c: "g" }),
      ],
      together: true,
      eqClear: true,
      eq: ["## 方程式", "15 ＋ (−4p) ＋ (−p) ＝ 40", "15 − 5p ＝ 40", "−5p ＝ 25　　p ＝ −5"],
    },
    {
      cap: "p＝−5 は p＜0 に合うね。**確かめ**：OP＝5 だから △OCP＝20、△OPB＝5。15＋20＋5＝40 で ぴったり！",
      add: [txt(X(p) - 6, oy + 18, "−5", { id: "l5", size: 16, c: "a", anchor: "end" })],
      eq: ["// p ＝ −5 は p ＜ 0 に合う", "## 確かめ（OP＝5）", "15 ＋ [[1|2]]×5×8 ＋ [[1|2]]×5×2", "＝ 15 ＋ 20 ＋ 5 ＝ 40 ✓", "=> P の x 座標は −5"],
      fin: true,
    },
    {
      cap: "**答案の書き方**（1）。a と 3つの点の 座標を 求めて、△OAC の 面積を 書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "A は①上なので y＝[[1|2]]×4＝2、A(4, 2)。②に代入して a＝4×2＝8",
        "B(−4, −2)、C の y 座標は [[8|1]]＝8 なので C(1, 8)",
        "O は線分AB 上なので、四角形ACPB ＝ △OAC＋△OCP＋△OPB",
        "△OAC ＝ 4×8 − [[1|2]]×1×8 − [[1|2]]×3×6 − [[1|2]]×4×2 ＝ 15 (cm²)",
      ],
    },
    {
      cap: "（2）P を (p, 0) とおき、OP＝−p を底辺に して 面積を 表す。「p＜0 に合う」と 書いて 答えだよ。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "点P の座標を (p, 0) とする（p＜0）。OP ＝ −p cm",
        "△OCP ＝ [[1|2]]×(−p)×8 ＝ −4p (cm²)",
        "△OPB ＝ [[1|2]]×(−p)×2 ＝ −p (cm²)",
        "15 − 4p − p ＝ 40　　−5p ＝ 25",
        "p ＝ −5　これは p＜0 に合う。",
        "=> 答え　−5",
      ],
    },
  ],
};
