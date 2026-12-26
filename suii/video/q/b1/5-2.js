// b1 ⑤ 問2(1)：E から △DMN にひいた垂線 EH の長さ（過程を書く問）
//   △DMN＝144−36−18−36＝54（折る前の紙で）。立体X を「底面 △DMN・高さ EH」とみて 1/3×54×EH＝72 → EH＝4。
import { P, seg, poly, txt, rt } from "../../dsl.js";

// ── 折る前の正方形（データの図と同じ向き。1cm＝18）。点の id は nD・nM・nN（立体の点と分ける）
const u = 18, ax = 44, ay = 62;
const sq = (x, y) => [ax + u * x, ay + u * y];
const [pA, pB, pC, pD, pM, pN] = [sq(0, 0), sq(0, 12), sq(12, 12), sq(12, 0), sq(0, 6), sq(6, 12)];

const r1 = (v) => Math.round(v * 10) / 10;
// ── 立体X（向き1：問1 と同じ。E が手前の角、EM 左おく・EN 右おく・ED 上）。[EM, EN, ED] の向き（cm）
const pr1 = ([a, b, c]) => [r1(485 - 19.5 * a + 16 * b), r1(350 - 7 * a - 9 * b - 21 * c)];
const q1 = { E: pr1([0, 0, 0]), M: pr1([6, 0, 0]), N: pr1([0, 6, 0]), D: pr1([0, 0, 12]) };
// ── 立体X（向き2：△DMN を下にして置く）。L は MN の中点。[L→D の向き, M→N の向き, 上]（cm）
const s2 = Math.SQRT2;
const W = { D: [9 * s2, 0, 0], M: [0, -3 * s2, 0], N: [0, 3 * s2, 0], H: [s2, 0, 0], E: [s2, 0, 4] };
const pr2 = ([a, b, c]) => [r1(468 - 10.4 * a + 26 * b), r1(296 - 11.7 * a - 3.9 * b - 31.2 * c)];
const q2 = Object.fromEntries(Object.entries(W).map(([k, v]) => [k, pr2(v)]));

// ── 検算：向き2 の点が 立体X と同じ形（EM＝EN＝6、ED＝12、EH⊥底面、EH＝4）。△DMN＝54、EH＝72×3÷54
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const tri = (144 - (12 * 6) / 2 - (6 * 6) / 2 - (6 * 12) / 2), heron = (() => { const a = dist(W.D, W.M), b = dist(W.D, W.N), c = dist(W.M, W.N), p = (a + b + c) / 2; return Math.sqrt(p * (p - a) * (p - b) * (p - c)); })();
const EH = (72 * 3) / tri;
const near = (x, y) => Math.abs(x - y) < 1e-9;
if (!near(dist(W.E, W.M), 6) || !near(dist(W.E, W.N), 6) || !near(dist(W.E, W.D), 12) || !near(dist(W.E, W.H), 4) ||
    tri !== 54 || !near(heron, 54) || EH !== 4 || !near((1 / 3) * 54 * EH, (1 / 3) * 18 * 12)) throw new Error("5-2：計算が合いません");

const net = [
  P("A", ...pA, "A", "nw", { dot: false }), P("B", ...pB, "B", "sw", { dot: false }), P("C", ...pC, "C", "se", { dot: false }), P("nD", ...pD, "D", "ne", { dot: false }),
  P("nM", ...pM, "M", "w", { dot: false }), P("nN", ...pN, "N", "s", { dot: false }),
  poly(["A", "B", "C", "nD"], { w: 2 }),
  seg("nD", "nM"), seg("nM", "nN"), seg("nN", "nD"),
  txt(292, 180, "12 cm", { size: 15 }),
];
const T = (x, y, s, id, c = "b", o = {}) => txt(x, y, s, { id, size: 16, c, ...o });
const G = { c: "g" };

// 向き1 の立体（問1 の図）
const X1 = [
  poly(["E", "M", "N"], { id: "a1", fill: "b", fo: 0.2, w: 0 }),
  poly(["E", "M", "D"], { id: "a2", fill: "p", fo: 0.22, w: 0 }),
  poly(["E", "N", "D"], { id: "a3", fill: "y", fo: 0.26, w: 0 }),
  P("E", ...q1.E, "E", "s", { dot: false, ...G }), P("M", ...q1.M, "M", "w", { dot: false, ...G }),
  P("N", ...q1.N, "N", "e", { dot: false, ...G }), P("D", ...q1.D, "D", "n", { dot: false, ...G }),
  seg("E", "M", { id: "a4", ...G }), seg("E", "N", { id: "a5", ...G }), seg("E", "D", { id: "a6", ...G }),
  seg("M", "D", { id: "a7", ...G }), seg("N", "D", { id: "a8", ...G }), seg("M", "N", { id: "a9", dash: true, ...G }),
  rt("E", "M", "D", { id: "a10", s: 12 }), rt("E", "M", "N", { id: "a11", s: 12 }), rt("E", "N", "D", { id: "a12", s: 12 }),
];
const hideX1 = ["a1", "a2", "a3", "E", "M", "N", "D", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "a11", "a12"];

export default {
  key: "5-2",
  title: "三角錐の高さ EH を体積から",
  answer: "4 cm",
  view: [0, 0, 620, 390],
  steps: [
    {
      cap: "正方形の紙を折ってできた立体X。E から △DMN に垂線をひいて、交点を H とする。**EH の長さ**を求めよう。",
      add: net,
    },
    {
      cap: "問1 で、立体X は E の角が 3つとも直角の **三角錐**。体積は [[1|3]]×18×12＝**72 cm³** だったね。",
      add: X1,
      eq: ["## 問1 から", "EM ＝ EN ＝ 6、ED ＝ 12 (cm)", "体積 ＝ [[1|3]] × ([[1|2]] × 6 × 6) × 12 ＝ 72 (cm³)"],
    },
    {
      cap: "この立体を、**△DMN が下になるように** 置きなおしてみよう。E が いちばん上の頂点になるよ。",
      hide: hideX1,
      add: [
        poly(["D2", "M2", "N2"], { id: "bDMN", fill: "k", fo: 0.3, w: 0 }),
        poly(["E2", "D2", "M2"], { id: "bEDM", fill: "p", fo: 0.2, w: 0 }),
        poly(["E2", "M2", "N2"], { id: "bEMN", fill: "b", fo: 0.2, w: 0 }),
        P("E2", ...q2.E, "E", "n", { dot: false, ...G }), P("D2", ...q2.D, "D", "nw", { dot: false, ...G }),
        P("M2", ...q2.M, "M", "sw", { dot: false, ...G }), P("N2", ...q2.N, "N", "e", { dot: false, ...G }),
        seg("D2", "M2", G), seg("M2", "N2", G), seg("D2", "N2", { dash: true, ...G }),
        seg("E2", "D2", G), seg("E2", "M2", G), seg("E2", "N2", G),
      ],
      eqClear: true,
      eq: ["## △DMN を下にする", "底の面 △DMN（灰色）"],
    },
    {
      cap: "E から 底の面 △DMN へ まっすぐ下ろした線が **EH**。△DMN を底面とみると、**EH は高さ** だね。",
      add: [
        seg("E2", "H2", { id: "EH", dash: true, w: 2.6, c: "a" }),
        P("H2", ...q2.H, "H", "e", { c: "a", dx: 13, dy: 10 }),
        rt("H2", "E2", "N2", { id: "rH", c: "a" }),
      ],
      eq: ["EH ⊥ △DMN → EH は 高さ"],
    },
    {
      cap: "体積は、どの面を底面にしても同じ 72 cm³。だから **[[1|3]]×△DMN×EH＝72**。△DMN の面積がわかれば EH が出るよ。",
      hl: ["bDMN", "EH"],
      eqClear: true,
      eq: ["## 考え方", "[[1|3]] × △DMN × EH ＝ 72", "// △DMN の面積を さきに求める"],
    },
    {
      cap: "△DMN の面積は、**折る前の紙**で考える。正方形（144 cm²）から、まわりの 3つの直角三角形を ひけばいい。",
      add: [
        poly(["A", "nM", "nD"], { id: "nAMD", fill: "p", fo: 0.25, w: 0 }),
        poly(["B", "nN", "nM"], { id: "nBMN", fill: "b", fo: 0.28, w: 0 }),
        poly(["C", "nD", "nN"], { id: "nCND", fill: "y", fo: 0.28, w: 0 }),
        T(34, 121, "6", "l1", "g", { anchor: "end" }), T(34, 229, "6", "l2", "g", { anchor: "end" }),
        T(98, 298, "6", "l3", "g"), T(206, 298, "6", "l4", "g"), T(152, 54, "12", "l5", "g"),
        T(112, 104, "36", "v1", "p", { size: 17 }), T(76, 248, "18", "v2", "b", { size: 17 }), T(228, 212, "36", "v3", "y", { size: 17 }),
      ],
      eqClear: true,
      eq: ["## △DMN の面積（折る前の紙）", "正方形 12 × 12 ＝ 144", "△AMD ＝ [[1|2]] × 12 × 6 ＝ 36", "△BMN ＝ [[1|2]] × 6 × 6 ＝ 18", "△CND ＝ [[1|2]] × 6 × 12 ＝ 36"],
    },
    {
      cap: "△DMN ＝ 144 − 36 − 18 − 36 ＝ **54 cm²**。折っても形は かわらないから、立体X の 底の面も 54 cm² だよ。",
      add: [poly(["nD", "nM", "nN"], { id: "nDMN", fill: "k", fo: 0.34, w: 0 }), T(158, 180, "54", "v4", "g", { size: 18 }), T(468, 354, "△DMN ＝ 54 cm²", "v5", "g")],
      hl: ["bDMN"],
      eq: ["△DMN ＝ 144 − 36 − 18 − 36 ＝ 54"],
    },
    {
      cap: "[[1|3]]×54×EH＝72。[[1|3]]×54＝18 だから 18×EH＝72、EH＝**4 cm** だよ。",
      add: [T(444, 226, "4", "l4cm", "a", { anchor: "end", size: 17 })],
      hl: ["EH"],
      eqClear: true,
      eq: ["## EH を求める", "[[1|3]] × 54 × EH ＝ 72", "18 × EH ＝ 72", "EH ＝ 4", "=> 4 cm"],
      fin: true,
    },
    {
      cap: "**ひっかけ**に注意！ EH は ED（12 cm）や EM（6 cm）ではないよ。△DMN に **垂直な線** の長さだね。",
      hl: ["EH"],
      eq: ["// EH は 辺ではなく、立体の中を通る 垂線"],
    },
    {
      cap: "確かめ：[[1|3]]×54×4＝72 で 体積と合うね。垂線 EH＝4 は、EM・EN（6 cm）より短い。これも 正しそうだ。",
      eqClear: true,
      eq: ["## 確かめ", "[[1|3]] × 54 × 4 ＝ 72 ✓", "// 垂線は いちばん短い：EH ＜ EM ＝ EN ＝ 6"],
    },
    {
      cap: "**答案の書き方**（1）。折る前の長さを書いて、△DMN の面積を「正方形 − 3つの直角三角形」で求めよう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "折る前の正方形で、AM ＝ BM ＝ 6 cm、BN ＝ CN ＝ 6 cm、AD ＝ CD ＝ 12 cm である。",
        "△DMN の面積は、正方形ABCD から、まわりの 3つの直角三角形をひいて",
        "12×12 − [[1|2]]×12×6 − [[1|2]]×6×6 − [[1|2]]×6×12",
        "＝ 144 − 36 − 18 − 36 ＝ 54 (cm²)",
      ],
    },
    {
      cap: "（2）問1 の体積 72 cm³ を使って、「△DMN を底面、EH を高さ」とみた式をつくり、EH を求める。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "問1 より、立体X の体積は 72 cm³ である。",
        "（EM＝EN＝6、ED＝12 で、∠MEN＝∠DEM＝∠DEN＝90° なので [[1|3]]×([[1|2]]×6×6)×12＝72）",
        "立体X を、△DMN を底面、EH を高さとする三角錐とみると",
        "[[1|3]] × 54 × EH ＝ 72",
        "18 × EH ＝ 72　　EH ＝ 4",
        "=> 答え　4 cm",
      ],
    },
  ],
};
