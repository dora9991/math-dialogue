// b1 ⑤ 問1：正方形の紙を DM・MN・ND で折ってできる立体X の名前と体積
//   折ると A・B・C が 1点 E に重なる → E のまわりの 3つの角が直角の三角錐。底面 △EMN、高さ ED。
import { P, seg, poly, txt, rt, solid } from "../../dsl.js";

// ── 折る前の正方形（データの図と同じ向き。1cm＝18）。点の id は nD・nM・nN（立体の D・M・N と分ける）
const u = 18, ax = 44, ay = 62;
const sq = (x, y) => [ax + u * x, ay + u * y];             // A を原点、右へ x、下へ y（cm）
const [pA, pB, pC, pD, pM, pN] = [sq(0, 0), sq(0, 12), sq(12, 12), sq(12, 0), sq(0, 6), sq(6, 12)];

// ── 立体X：E を手前の角にして、EM は左おく・EN は右おく・ED は上へ（辺の向きを決めた平行投影）
//    3次元の点は [EM の向き, EN の向き, ED の向き]（cm）
const E0 = [485, 350], ex = [-19.5, -7], ey = [16, -9], ez = [0, -21];
const r1 = (v) => Math.round(v * 10) / 10;
const pr = ([a, b, c]) => [r1(E0[0] + a * ex[0] + b * ey[0] + c * ez[0]), r1(E0[1] + a * ex[1] + b * ey[1] + c * ez[1])];
const V = { E: [0, 0, 0], M: [6, 0, 0], N: [0, 6, 0], D: [0, 0, 12] };
const X = solid(pr, V,
  [["E", "M"], ["E", "N"], ["E", "D"], ["M", "D"], ["N", "D"]],
  [["M", "N"]],
  { lp: { E: "s", M: "w", N: "e", D: "n" } });

// ── 検算：E のまわりの 3辺は たがいに垂直（内積 0）、長さ 6・6・12。体積 72 を 3通りで
const sub = (a, b) => a.map((v, i) => v - b[i]), dotp = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), len = (a) => Math.hypot(...a);
const eM = sub(V.M, V.E), eN = sub(V.N, V.E), eD = sub(V.D, V.E);
const det = eM[0] * (eN[1] * eD[2] - eN[2] * eD[1]) - eM[1] * (eN[0] * eD[2] - eN[2] * eD[0]) + eM[2] * (eN[0] * eD[1] - eN[1] * eD[0]);
const vol = (1 / 3) * ((6 * 6) / 2) * 12, vol2 = (1 / 3) * ((6 * 12) / 2) * 6;
if (dotp(eM, eN) || dotp(eM, eD) || dotp(eN, eD) || len(eM) !== 6 || len(eN) !== 6 || len(eD) !== 12 ||
    vol !== 72 || vol2 !== 72 || Math.abs(Math.abs(det) / 6 - 72) > 1e-9) throw new Error("5-1：計算が合いません");

const net = [
  P("A", ...pA, "A", "nw", { dot: false }), P("B", ...pB, "B", "sw", { dot: false }), P("C", ...pC, "C", "se", { dot: false }), P("nD", ...pD, "D", "ne", { dot: false }),
  P("nM", ...pM, "M", "w", { dot: false }), P("nN", ...pN, "N", "s", { dot: false }),
  poly(["A", "B", "C", "nD"], { w: 2 }),
  seg("nD", "nM"), seg("nM", "nN"), seg("nN", "nD"),
  txt(292, 180, "12 cm", { size: 15 }),
];
const L = (x, y, s, id, c = "b", o = {}) => txt(x, y, s, { id, size: 16, c, ...o });

export default {
  key: "5-1",
  title: "正方形を折ってできる立体",
  answer: "名称 3（三角錐）、体積 72 cm³",
  view: [0, 0, 620, 390],
  steps: [
    {
      cap: "1辺 12 cm の正方形の紙。DM・MN・ND を**折り目**にして折り、A・B・C を ぴったり重ねて 立体X をつくるよ。",
      add: net,
    },
    {
      cap: "折り目で、紙は **4つの三角形** に分かれる。M・N は中点だから AM＝BM＝6、BN＝CN＝6 cm だよ。",
      add: [
        poly(["A", "nM", "nD"], { id: "nAMD", fill: "p", fo: 0.25, w: 0 }),
        poly(["B", "nN", "nM"], { id: "nBMN", fill: "b", fo: 0.28, w: 0 }),
        poly(["C", "nD", "nN"], { id: "nCND", fill: "y", fo: 0.28, w: 0 }),
        poly(["nD", "nM", "nN"], { id: "nDMN", fill: "k", fo: 0.18, w: 0 }),
        L(34, 121, "6", "l1", "g", { anchor: "end" }), L(34, 229, "6", "l2", "g", { anchor: "end" }),
        L(98, 298, "6", "l3", "g"), L(206, 298, "6", "l4", "g"), L(152, 54, "12", "l5", "g"),
      ],
      eq: ["## 折る前の長さ", "AM ＝ BM ＝ 6、BN ＝ CN ＝ 6", "AD ＝ CD ＝ 12 (cm)"],
    },
    {
      cap: "まわりの 3つの三角形を折り上げると、A・B・C が 1つの点 **E** に集まる。こんな立体になるよ。",
      add: [
        poly(["E", "M", "N"], { id: "fEMN", fill: "b", fo: 0.2, w: 0 }),
        poly(["E", "M", "D"], { id: "fEMD", fill: "p", fo: 0.22, w: 0 }),
        poly(["E", "N", "D"], { id: "fEND", fill: "y", fo: 0.26, w: 0 }),
        ...X.els.map((e) => ({ ...e, c: "g" })),
      ],
      eq: ["## 立体X", "E は、A・B・C が重なった点"],
    },
    {
      cap: "色で見くらべよう。むらさき△AMD は 左の面、黄色△CND は 右の面、みどり△BMN は 底の面、灰色△DMN は うしろの面だよ。",
      hl: ["fEMD", "fEND", "fEMN", "nAMD", "nCND", "nBMN"],
      eq: ["△AMD → 面EMD　△CND → 面END", "△BMN → 面EMN　△DMN → 面DMN"],
    },
    {
      cap: "面は **4つ**で、どれも三角形。だから**三角錐**だね。4つの面の形がちがうから、正四面体ではないよ。",
      eqClear: true,
      eq: ["## 立体の名前", "1 正四面体　×（面の形が 同じでない）", "2 三角柱　×（面が 5つ）", "3 三角錐　{{○}}（三角形の面が 4つ）", "4 四角錐　×（面が 5つ）"],
    },
    {
      cap: "折っても長さと角は かわらない。EM＝6、EN＝6、ED＝12 cm。E の 3つの角は、もとの A・B・C の角で、**どれも直角**だよ。",
      add: [
        rt("A", "nM", "nD", { id: "rA" }), rt("B", "nM", "nN", { id: "rB" }), rt("C", "nN", "nD", { id: "rC" }),
        rt("E", "M", "D", { id: "r1", s: 12 }), rt("E", "M", "N", { id: "r2", s: 12 }), rt("E", "N", "D", { id: "r3", s: 12 }),
        L(420, 349, "6", "s1"), L(541, 344, "6", "s2"), L(476, 226, "12", "s3", "b", { anchor: "end" }),
      ],
      eqClear: true,
      eq: ["## 立体X の辺と角", "EM ＝ 6、EN ＝ 6、ED ＝ 12 (cm)", "∠MEN ＝ ∠DEM ＝ ∠DEN ＝ 90°"],
    },
    {
      cap: "**△EMN を底面**にしよう。ED は EM にも EN にも垂直だから、底面に垂直。**高さは ED＝12 cm** だよ。",
      add: [seg("E", "D", { id: "hED", c: "p", w: 4.5 })],
      hl: ["fEMN"],
      eq: ["## 底面と高さ", "底面 △EMN（直角二等辺三角形）", "高さ ED ＝ 12 (cm)"],
    },
    {
      cap: "底面積は [[1|2]]×6×6＝18 cm²。体積は [[1|3]]×18×12＝**72 cm³** だよ。",
      hl: ["fEMN", "hED"],
      eq: ["## 体積", "底面積 ＝ [[1|2]] × 6 × 6 ＝ 18", "[[1|3]] × 18 × 12 ＝ 72", "=> 3（三角錐）、72 cm³"],
      fin: true,
    },
    {
      cap: "**ひっかけ**に注意！ 錐の体積は **[[1|3]] をかける**。18×12＝216 のままにしないでね。",
      eq: ["// 錐の体積 ＝ [[1|3]] × 底面積 × 高さ"],
    },
    {
      cap: "確かめ：底面を △EMD（[[1|2]]×6×12＝36）にすると、高さは EN＝6。[[1|3]]×36×6＝72 で、同じだね。",
      add: [seg("E", "N", { id: "hEN", c: "y", w: 4.5 })],
      hide: ["hED"],
      hl: ["fEMD"],
      eqClear: true,
      eq: ["## 確かめ（底面 △EMD、高さ EN）", "[[1|2]] × 6 × 12 ＝ 36", "[[1|3]] × 36 × 6 ＝ 72 ✓"],
    },
  ],
};
