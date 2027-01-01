// 1/9 中級：長方形ABCD を DE で折り返す（C → F）。∠ADF＝34° のとき あ（∠BEF）＝56°
import { P, seg, poly, ang, rt, txt, geo, dirDeg } from "../../../suii/video/dsl.js";

// ── データの図（viewBox 0 0 300 206.4）と同じ座標。E と F は 計算で置く ──
const A = [30, 30], B = [30, 174], C = [270, 174], D = [270, 30];
const E = [C[0] - (C[1] - D[1]) * Math.tan((28 * Math.PI) / 180), C[1]];   // ∠EDC＝28°（答えから 逆に）
const F = geo.reflect(C, D, E);                                             // C を DE で 折り返した点
const angAt = (at, p, q) => { const d = Math.abs(dirDeg(at, p) - dirDeg(at, q)) % 360; return d > 180 ? 360 - d : d; };
// 検算：図が データと 同じ・∠ADF＝34°・∠DFE＝90°・あ＝56°・四角形DFEC の 角の和
if (geo.dist(F, [150.6, 110.5]) > 0.2 || Math.abs(E[0] - 193.4) > 0.1 || Math.abs(angAt(D, A, F) - 34) > 1e-9 || Math.abs(angAt(F, D, E) - 90) > 1e-9 ||
  Math.abs(angAt(E, B, F) - 56) > 1e-9 || Math.abs(angAt(E, D, C) - 62) > 1e-9 || 90 - 34 !== 56 || 180 - (90 + 28) !== 62 || 180 - 62 * 2 !== 56 || 360 - (90 + 90 + 56) !== 124)
  throw new Error("1/9：図か 計算が 合いません");
// 点の名前（データの図の 文字の まん中に そろえる）
const L = (id, p, lx, ly) => P(id, p[0], p[1], id, "n", { dot: false, dx: lx - p[0], dy: ly - p[1] + 6 });

export default {
  key: "2027-01-09-2",
  title: "折り返した長方形の角",
  answer: "56°",
  view: [0, 0, 300, 206],
  steps: [
    {
      cap: "長方形ABCD を、DE を折り目にして折り返すと、C が F に重なったよ。∠ADF＝34° のとき、**あ**（∠BEF）を求めよう。",
      add: [
        L("A", A, 18, 22), L("B", B, 18, 182), L("C", C, 282, 182), L("D", D, 282, 22), L("E", E, 193.4, 189), L("F", F, 137.6, 112.5),
        seg("A", "B"), seg("B", "E"), seg("D", "A"),
        seg("E", "C", { dash: true }), seg("C", "D", { dash: true }),
        poly(["D", "F", "E"]), rt("F", "D", "E", { s: 8 }),
        ang("D", "A", "F", { r: 30, l: "34°", lr: 48, size: 15 }),
        ang("E", "B", "F", { id: "aQ", r: 20, l: "あ", lr: 33, size: 16 }),
      ],
    },
    {
      cap: "折り返すと、**三角形DCE** が **三角形DFE** に ぴったり重なる（合同）。だから、**重なる角どうしは等しい** よ。",
      add: [poly(["D", "C", "E"], { id: "t0", fill: "y", w: 0 }), poly(["D", "F", "E"], { id: "t1", fill: "y", w: 0 })],
      together: true,
      eq: ["## 折り返し", "△DCE → △DFE", "// 重なる角は等しい"],
    },
    {
      cap: "∠ADC は 長方形の角だから 90°。そこから ∠ADF の 34° をひくと、∠FDC ＝ **56°** だね。",
      hide: ["t0", "t1"],
      add: [rt("D", "A", "C", { id: "rD", c: "p" }), ang("D", "F", "C", { id: "a56", r: 30, fill: "b", l: "56°", lr: 50 })],
      eq: ["## ① ∠FDC", "∠FDC ＝ 90° − 34° ＝ 56°"],
    },
    {
      cap: "折り返しで ∠FDE ＝ ∠CDE。56° を **半分ずつ** に分けているから、どちらも 28° だよ。",
      hide: ["a56", "rD"],
      add: [
        ang("D", "F", "E", { id: "a28a", r: 30, fill: "b", m: 1, l: "28°", lr: 58 }),
        ang("D", "E", "C", { id: "a28b", r: 30, fill: "b", m: 1, l: "28°", lr: 76 }),
      ],
      eq: ["## ② 折り返し", "∠FDE ＝ ∠CDE ＝ 56° ÷ 2 ＝ 28°"],
    },
    {
      cap: "次は **三角形DEC**。∠C ＝ 90° だから、三角形の角の和 180° から ∠DEC が出るね。",
      add: [poly(["D", "E", "C"], { id: "tC", fill: "b", fo: 0.2, w: 0 }), rt("C", "D", "E", { id: "rC", c: "p" }), ang("E", "C", "D", { id: "a62a", r: 22, fill: "p", c: "p", m: 2, l: "62°", lr: 44 })],
      eq: ["## ③ 三角形DEC", "∠DEC ＝ 180° − (90° ＋ 28°)", "＝ 62°"],
    },
    {
      cap: "折り返すと、∠DEC は **∠DEF** に重なるよ。だから ∠DEF も 62°。同じ印をつけておこう。",
      hide: ["tC"],
      add: [ang("E", "D", "F", { id: "a62b", r: 22, fill: "p", c: "p", m: 2, l: "62°", lr: 44 })],
      eq: ["## ④ 折り返し", "∠DEF ＝ ∠DEC ＝ 62°"],
    },
    {
      cap: "B、E、C は 一直線。一直線の角は 180° だから、あ は 180° から **62° を 2つ分** ひいた残りだよ。",
      add: [seg("B", "C", { id: "bc", c: "b", w: 3.4, o: 0.5 })],
      eqClear: true,
      eq: ["// ∠FDE ＝ ∠CDE ＝ 28°、∠DEF ＝ ∠DEC ＝ 62°", "## ⑤ 一直線 BEC", "あ ＝ 180° − 62° × 2", "＝ 56°"],
    },
    {
      cap: "ここが **ひっかけ**！ 180 − 62 ＝ 118 としないでね。E のところには、折り目の両がわに 62° が **2つ** あるよ。",
      hl: ["a62a", "a62b"],
      eq: ["// 180° − 62° ＝ 118° は まちがい"],
    },
    {
      cap: "だから、あ は **56°** だよ。",
      hide: ["aQ", "bc"],
      add: [ang("E", "B", "F", { id: "aAns", r: 20, c: "a", w: 3, fill: "a", l: "56°", lr: 36 })],
      eq: ["=> あ ＝ 56°"],
      fin: true,
    },
    {
      cap: "確かめ：**四角形DFEC** は ∠F と ∠C が 90°。角の和 360° から ∠FEC ＝ 124°、あ ＝ 180° − 124° ＝ 56°。合うね！",
      add: [poly(["D", "F", "E", "C"], { id: "q4", fill: "p", fo: 0.18, w: 0 }), rt("F", "D", "E", { id: "rF", c: "p", s: 9 }), ang("D", "F", "C", { id: "a56b", r: 30, c: "b", l: "56°", lr: 50 })],
      hide: ["a28a", "a28b", "a62a", "a62b"],
      eqClear: true,
      eq: ["## 確かめ（四角形DFEC）", "∠FEC ＝ 360° − (90°＋90°＋56°)", "＝ 124°", "あ ＝ 180° − 124° ＝ 56° ✓", "// あ は いつも ∠FDC と 同じ 大きさ"],
    },
  ],
};
