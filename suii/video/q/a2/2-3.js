// a2 ② 問3：長方形ABCDを MN で折り返した図形の角（あ＝38°）
import { P, seg, poly, ang, rt, arrow, txt, geo, polar } from "../../dsl.js";

// ── データの図（viewBox 0 0 371.6 336.9）と同じ座標。折り返しは geo で計算する ──
const A = [46.4, 113.7], B = [46.4, 283.7], C = [318.4, 283.7], D = [318.4, 113.7];
const t26 = Math.tan((26 * Math.PI) / 180);                 // MN が 横と 64° → BE は 横と 26°
const E = [C[0], B[1] - (C[0] - B[0]) * t26];                // 辺CD 上の点E（BE ⊥ MN）
const H = geo.mid(B, E), Hd = polar(H, 100, 116);            // 折り目MN は BE の垂直二等分線
const M = geo.interLL(H, Hd, A, D), N = geo.interLL(H, Hd, B, C);
const A1 = geo.reflect(A, M, N);                             // A が うつる点 A′
const E1 = geo.reflect(B, M, N);                             // B が うつる点（＝E になる）
if (geo.dist(E, E1) > 1e-6) throw new Error("折り返しの計算がずれている");
// 点の名前（データの図の 文字の位置に そろえる）
const L = (id, p, lx, ly, o = {}) => P(id, p[0], p[1], id, "n", { dot: false, dx: lx - p[0], dy: ly - p[1] + 6, ...o });

export default {
  key: "2-3",
  title: "折り返した図形の角",
  answer: "38°",
  view: [0, 18, 372, 302],
  steps: [
    {
      cap: "長方形ABCDを、直線MNで**折り返す**と、頂点Bが 点Eに重なったよ。∠AMN＝116° のとき、**あ** の角を求めよう。",
      add: [
        L("A", A, 34.4, 105.7), L("B", B, 34.4, 291.7), L("C", C, 330.4, 291.7), L("D", D, 330.4, 103.7),
        L("E", E, 332.4, 151.1), L("M", M, 127.8, 99.7), L("N", N, 214.8, 299.7),
        P("A1", A1[0], A1[1], "", "n", { dot: false }),
        seg("A", "M", { dash: true }), seg("A", "B", { dash: true }), seg("B", "N", { dash: true }),
        seg("M", "D"), seg("D", "E"), seg("E", "C"), seg("C", "N"),
        poly(["M", "A1", "E", "N"]),
        ang("M", "A", "N", { r: 26, l: "116°" }),
        ang("E", "N", "C", { id: "aQ", r: 20, l: "あ" }),
      ],
    },
    {
      cap: "折り返す前の **四角形ABNM** が、折り返した後の **四角形A′ENM** に うつるよ（A がうつった点を A′ とする）。",
      add: [
        poly(["A", "B", "N", "M"], { id: "q0", fill: "y", w: 0 }),
        poly(["A1", "E", "N", "M"], { id: "q1", fill: "y", w: 0 }),
        txt(A1[0], A1[1] - 11, "A′", { id: "lA1", size: 16, c: "b" }),
        arrow(geo.lerp(B, E, 0.08), geo.lerp(B, E, 0.9), { id: "be", c: "p", dash: true }),
      ],
      together: true,
      eq: ["## 折り返し", "四角形ABNM → 四角形A′ENM"],
    },
    {
      cap: "折り返した図形は、もとの図形と**ぴったり重なる**（合同）。だから、**重なる角どうしは等しい**よ。これを使おう。",
      eq: ["// 重なる角は等しい（∠B＝∠A′EN、∠MNB＝∠MNE など）"],
    },
    {
      cap: "まず **四角形ABNM** の角を見よう。∠A と ∠B は長方形の角だから 90°。4つの角の和は **360°** だね。",
      add: [rt("A", "B", "M", { id: "rA", c: "p" }), rt("B", "N", "A", { id: "rB", c: "p" }), ang("N", "M", "B", { id: "aB", r: 26, fill: "p", c: "p", l: "?", lr: 41 })],
      hide: ["be"],
      hl: ["q0"],
      eq: ["## ① 四角形ABNM", "∠MNB ＝ 360° − (90°＋90°＋116°)"],
    },
    {
      cap: "360 − 296 ＝ 64。∠MNB ＝ **64°** だよ。",
      hide: ["aB"],
      add: [ang("N", "M", "B", { id: "aB2", r: 26, fill: "p", c: "p", m: 1, l: "64°", lr: 44 })],
      eq: ["＝ 64°"],
    },
    {
      cap: "折り返すと、∠MNB は **∠MNE** に重なるよ。だから ∠MNE も **64°**。同じ印をつけておこう。",
      add: [ang("N", "E", "M", { id: "aE", r: 26, fill: "p", c: "p", m: 1, l: "64°", lr: 46 })],
      hl: ["q1"],
      eq: ["## ② 折り返し", "∠MNE ＝ ∠MNB ＝ 64°"],
    },
    {
      cap: "B、N、C は一直線。一直線の角は 180° だから、∠ENC は 180° から **64° を 2つ分** ひいた残りだよ。",
      hide: ["q0", "q1"],
      add: [seg("B", "C", { id: "bc", c: "b", w: 3, o: 0.55 }), ang("N", "C", "E", { id: "aC", r: 30, fill: "b", c: "b", l: "52°", lr: 47 })],
      eqClear: true,
      eq: ["// ∠MNB ＝ ∠MNE ＝ 64°", "## ③ 一直線 BNC", "∠ENC ＝ 180° − 64° × 2", "＝ 52°"],
    },
    {
      cap: "ここが**ひっかけ**！ 180 − 64 ＝ 116 としないでね。折り目の **両がわ** に 64° があるから、2つ分ひくよ。",
      hl: ["aB2", "aE"],
      eq: ["// 180° − 64° ＝ 116° は まちがい"],
    },
    {
      cap: "最後に **三角形ENC**。∠C ＝ 90° だから、三角形の角の和 180° から あ が出るね。",
      hide: ["bc"],
      add: [poly(["E", "N", "C"], { id: "tri", fill: "b", w: 0 }), rt("C", "E", "N", { id: "rC", c: "p" })],
      eq: ["## ④ 三角形ENC", "あ ＝ 180° − (90° ＋ 52°)"],
    },
    {
      cap: "180 − 142 ＝ 38。あ の角は **38°** だよ。",
      hide: ["aQ"],
      add: [ang("E", "N", "C", { id: "aAns", r: 20, c: "a", w: 3, fill: "a", l: "38°", lr: 44 })],
      eq: ["＝ 38°", "=> あ ＝ 38°"],
      fin: true,
    },
    {
      cap: "確かめ：三角形ENC の3つの角は 38° ＋ 52° ＋ 90° ＝ 180°。ちゃんと合うね。折り返しは「**重なる角は等しい**」がカギだよ。",
      hl: ["aAns", "aC", "rC"],
      eq: ["// 確かめ：38° ＋ 52° ＋ 90° ＝ 180°"],
    },
  ],
};
