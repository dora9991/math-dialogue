// b1 ⑤ 問2(2)：立体Y（三角錐EPQR）と 立体Z（三角錐K-DMN）の体積が等しいときの EK：KH
//   Y＝1/3×(1/2×2×2)×4＝8/3。Z＝1/3×54×KH＝18KH。18KH＝8/3 → KH＝4/27、EK＝104/27 → 26：1。
import { P, seg, poly, txt, rt, path } from "../../dsl.js";

// ── 折る前の正方形（データの図と同じ向き。1cm＝18）。点の id は nD・nM・nN（立体の点と分ける）
const u = 18, ax = 44, ay = 62;
const sq = (x, y) => [ax + u * x, ay + u * y];
const [pA, pB, pC, pD, pM, pN] = [sq(0, 0), sq(0, 12), sq(12, 12), sq(12, 0), sq(0, 6), sq(6, 12)];

const r1 = (v) => Math.round(v * 10) / 10;
// ── 立体X（向き1：問1 と同じ。E が手前の角）。[EM, EN, ED] の向き（cm）
const pr1 = ([a, b, c]) => [r1(485 - 19.5 * a + 16 * b), r1(350 - 7 * a - 9 * b - 21 * c)];
const V1 = { E: [0, 0, 0], M: [6, 0, 0], N: [0, 6, 0], D: [0, 0, 12], P: [2, 0, 0], Q: [0, 2, 0], R: [0, 0, 4] };
const q1 = Object.fromEntries(Object.entries(V1).map(([k, v]) => [k, pr1(v)]));
// ── 立体X（向き2：△DMN を下にして置く。問2(1) と同じ）。[L→D, M→N, 上]（cm）。L は MN の中点
const s2 = Math.SQRT2;
const KH = 4 / 27, KHtmp = 1.5;                          // K の本当の位置と、考え方を説明するための仮の位置
const W = { D: [9 * s2, 0, 0], M: [0, -3 * s2, 0], N: [0, 3 * s2, 0], H: [s2, 0, 0], E: [s2, 0, 4], K: [s2, 0, KH], Kt: [s2, 0, KHtmp] };
const pr2 = ([a, b, c]) => [r1(468 - 10.4 * a + 26 * b), r1(296 - 11.7 * a - 3.9 * b - 31.2 * c)];
const q2 = Object.fromEntries(Object.entries(W).map(([k, v]) => [k, pr2(v)]));

// ── 検算：行列式で 三角錐の体積を出して、Y＝8/3、Z（本当の K）＝8/3。比は 26：1（2通り）
const sub = (a, b) => a.map((v, i) => v - b[i]);
const tet = (o, a, b, c) => { const [x, y, z] = [sub(a, o), sub(b, o), sub(c, o)]; return Math.abs(x[0] * (y[1] * z[2] - y[2] * z[1]) - x[1] * (y[0] * z[2] - y[2] * z[0]) + x[2] * (y[0] * z[1] - y[1] * z[0])) / 6; };
const volY = tet(V1.E, V1.P, V1.Q, V1.R), volZ = tet(W.K, W.D, W.M, W.N), volX = tet(W.E, W.D, W.M, W.N);
const near = (x, y) => Math.abs(x - y) < 1e-9;
const EK = 4 - KH;
if (!near(volY, 8 / 3) || !near(volZ, 8 / 3) || !near(volX, 72) || !near(18 * KH, 8 / 3) || !near(EK * 27, 104) ||
    !near(EK / KH, 26) || !near(volX / volZ, 27) || 104 / 4 !== 26) throw new Error("5-3：計算が合いません");

const net = [
  P("A", ...pA, "A", "nw", { dot: false }), P("B", ...pB, "B", "sw", { dot: false }), P("C", ...pC, "C", "se", { dot: false }), P("nD", ...pD, "D", "ne", { dot: false }),
  P("nM", ...pM, "M", "w", { dot: false }), P("nN", ...pN, "N", "s", { dot: false }),
  poly(["A", "B", "C", "nD"], { id: "n1", w: 2 }),
  seg("nD", "nM", { id: "n2" }), seg("nM", "nN", { id: "n3" }), seg("nN", "nD", { id: "n4" }),
  txt(292, 180, "12 cm", { id: "n5", size: 15 }),
];
const hideNet = ["A", "B", "C", "nD", "nM", "nN", "n1", "n2", "n3", "n4", "n5"];
const T = (x, y, s, id, c = "b", o = {}) => txt(x, y, s, { id, size: 16, c, ...o });
const G = { c: "g" };

// 向き1 の立体と 立体Y
const X1 = [
  poly(["E", "M", "D"], { id: "a1", fill: "p", fo: 0.16, w: 0 }),
  poly(["E", "N", "D"], { id: "a2", fill: "y", fo: 0.2, w: 0 }),
  P("E", ...q1.E, "E", "s", { dot: false, ...G }), P("M", ...q1.M, "M", "w", { dot: false, ...G }),
  P("N", ...q1.N, "N", "e", { dot: false, ...G }), P("D", ...q1.D, "D", "n", { dot: false, ...G }),
  seg("E", "M", { id: "a4", ...G }), seg("E", "N", { id: "a5", ...G }), seg("E", "D", { id: "a6", ...G }),
  seg("M", "D", { id: "a7", ...G }), seg("N", "D", { id: "a8", ...G }), seg("M", "N", { id: "a9", dash: true, ...G }),
];
const Y = [
  poly(["E", "P", "R"], { id: "y1", fill: "a", fo: 0.2, w: 0 }), poly(["E", "Q", "R"], { id: "y2", fill: "a", fo: 0.2, w: 0 }),
  P("P", ...q1.P, "P", "s", { c: "a" }), P("Q", ...q1.Q, "Q", "se", { c: "a" }), P("R", ...q1.R, "R", "w", { c: "a" }),
  seg("P", "R", { id: "y3", c: "a" }), seg("Q", "R", { id: "y4", c: "a" }), seg("P", "Q", { id: "y5", c: "a", dash: true }),
];
const hideX1 = ["a1", "a2", "E", "M", "N", "D", "a4", "a5", "a6", "a7", "a8", "a9", "y1", "y2", "P", "Q", "R", "y3", "y4", "y5", "yb", "hER", "rR1", "rR2", "l2a", "l2b", "l4"];

// 線分EH を 27 等分した図（左がわ。x＝36〜306、1目もり 10）
const sx = 36, sy = 200, st = 10;
const ticks = Array.from({ length: 28 }, (_, i) => `M${sx + st * i} ${sy - 6}L${sx + st * i} ${sy + 6}`).join("");

export default {
  key: "5-3",
  title: "体積が等しい三角錐と線分の比",
  answer: "26：1",
  view: [0, 0, 620, 390],
  steps: [
    {
      cap: "立体X の辺 EM・EN・ED を 1：2 に分ける点 P・Q・R。三角錐EPQR が**立体Y**、K-DMN が**立体Z**。Y＝Z のとき EK：KH は？",
      add: net,
    },
    {
      cap: "立体X は、E の 3つの角が直角の三角錐だったね。EM＝EN＝6、ED＝12 cm。P・Q・R を とって、立体Y を赤くぬったよ。",
      add: [...X1, ...Y],
      eq: ["## 立体X（問1）", "EM ＝ EN ＝ 6、ED ＝ 12 (cm)"],
    },
    {
      cap: "1：2 に分けるから、E に近いほうは 全体の [[1|3]]。EP＝6×[[1|3]]＝2、EQ＝2、ER＝12×[[1|3]]＝**4** cm だよ。",
      add: [
        T(463, 359, "2", "l2a", "a"), T(508, 356, "2", "l2b", "a"), T(476, 313, "4", "l4", "a", { anchor: "end" }),
      ],
      eqClear: true,
      eq: ["## 立体Y の辺", "EP ＝ 6 × [[1|3]] ＝ 2", "EQ ＝ 6 × [[1|3]] ＝ 2", "ER ＝ 12 × [[1|3]] ＝ 4"],
    },
    {
      cap: "立体Y も E の角が直角。底面を △EPQ、高さを ER にすると、[[1|3]]×([[1|2]]×2×2)×4＝**[[8|3]] cm³** だよ。",
      add: [
        poly(["E", "P", "Q"], { id: "yb", fill: "b", fo: 0.35, w: 0 }),
        seg("E", "R", { id: "hER", c: "p", w: 4 }), rt("E", "P", "R", { id: "rR1", s: 9 }), rt("E", "Q", "R", { id: "rR2", s: 9 }),
      ],
      eq: ["## 立体Y の体積", "[[1|3]] × ([[1|2]] × 2 × 2) × 4 ＝ [[8|3]] (cm³)"],
    },
    {
      cap: "次は立体Z。△DMN を下にして置いた図で考えよう。(1) で、EH＝4 cm、△DMN＝54 cm² だったね。",
      hide: hideX1,
      add: [
        poly(["D2", "M2", "N2"], { id: "bDMN", fill: "k", fo: 0.3, w: 0 }),
        P("E2", ...q2.E, "E", "n", { dot: false, ...G }), P("D2", ...q2.D, "D", "nw", { dot: false, ...G }),
        P("M2", ...q2.M, "M", "sw", { dot: false, ...G }), P("N2", ...q2.N, "N", "e", { dot: false, ...G }),
        seg("D2", "M2", G), seg("M2", "N2", G), seg("D2", "N2", { dash: true, ...G }),
        seg("E2", "D2", G), seg("E2", "M2", G), seg("E2", "N2", G),
        seg("E2", "H2", { id: "EH", dash: true, w: 2.4 }), P("H2", ...q2.H, "H", "e", { dx: 13, dy: 10 }), rt("H2", "E2", "N2", { id: "rH" }),
        T(462, 252, "4", "lEH", "b", { anchor: "start", size: 16 }), T(468, 354, "△DMN ＝ 54 cm²", "l54", "g"),
      ],
      eqClear: true,
      eq: ["## (1) から", "EH ＝ 4 cm、△DMN ＝ 54 cm²", "EH ⊥ △DMN"],
    },
    {
      cap: "K は EH 上の点（ここでは 仮の位置に かいたよ）。立体Z は 底面 △DMN、頂点 K の三角錐。**高さは KH** だね。",
      add: [
        P("Kt", ...q2.Kt, "K", "w", { c: "a" }),
        seg("Kt", "D2", { id: "z1", c: "a", w: 1.6 }), seg("Kt", "M2", { id: "z2", c: "a", w: 1.6 }), seg("Kt", "N2", { id: "z3", c: "a", w: 1.6 }),
        seg("Kt", "H2", { id: "zh", c: "a", w: 4 }),
      ],
      hl: ["bDMN"],
      eq: ["## 立体Z（底面 △DMN、高さ KH）", "[[1|3]] × 54 × KH ＝ 18 × KH"],
    },
    {
      cap: "Y と Z の体積が等しいから、18×KH＝[[8|3]]。KH＝[[8|3]]÷18＝[[8|54]]＝**[[4|27]] cm** だよ。",
      hl: ["zh"],
      eqClear: true,
      eq: ["## Y ＝ Z", "18 × KH ＝ [[8|3]]", "KH ＝ [[8|3]] ÷ 18 ＝ [[8|54]] ＝ [[4|27]] (cm)"],
    },
    {
      cap: "KH＝[[4|27]] は とても短い。本当の K は H の すぐ上だよ。EK＝4−[[4|27]]＝**[[104|27]]** cm。",
      hide: ["Kt", "z1", "z2", "z3", "zh", ...hideNet],
      add: [
        P("K2", ...q2.K, "K", "w", { c: "a" }),
        seg([sx, sy], [sx + 26 * st, sy], { id: "sEK", c: "p", w: 4 }), seg([sx + 26 * st, sy], [sx + 27 * st, sy], { id: "sKH", c: "a", w: 4 }),
        path(ticks, { id: "tk", c: "k", w: 1.4 }),
        T(sx, sy + 24, "E", "sE", "g", { size: 16 }), T(sx + 26 * st, sy + 24, "K", "sK", "a", { size: 16 }), T(sx + 27 * st + 10, sy + 6, "H", "sH", "g", { size: 16, anchor: "start" }),
        T(171, 140, "線分EH（4 cm）を 27 等分", "sT", "g"),
        T(sx + 13 * st, sy - 16, "26 目もり", "s26", "p"), T(sx + 26.5 * st, sy - 16, "1", "s1", "a"),
      ],
      eqClear: true,
      eq: ["## EK の長さ", "EK ＝ EH − KH ＝ 4 − [[4|27]]", "＝ [[108|27]] − [[4|27]] ＝ [[104|27]] (cm)"],
    },
    {
      cap: "EK：KH＝[[104|27]]：[[4|27]]。27 をかけて 104：4、4 でわって **26：1** だよ。EH を 27 等分した 26こ分と 1こ分だね。",
      hl: ["sEK", "sKH"],
      eq: ["## EK：KH", "[[104|27]]：[[4|27]] ＝ 104：4 ＝ 26：1", "=> EK：KH ＝ 26：1"],
      fin: true,
    },
    {
      cap: "**ひっかけ**に注意！ 聞かれているのは EK：KH（KH：EK ではない）。比は**もっとも簡単な整数**にしてね。",
      eq: ["// 104：4 のままにしない → 26：1"],
    },
    {
      cap: "確かめ：X と Z は 底面 △DMN が同じ。だから 体積の比＝高さの比。72：[[8|3]]＝27：1 で EH：KH＝27：1。EK：KH＝26：1 だ！",
      hl: ["bDMN"],
      eqClear: true,
      eq: ["## 確かめ（底面が同じ → 体積の比 ＝ 高さの比）", "X：Z ＝ 72：[[8|3]] ＝ 216：8 ＝ 27：1", "EH：KH ＝ 27：1", "EK：KH ＝ (27 − 1)：1 ＝ 26：1 ✓"],
    },
  ],
};
