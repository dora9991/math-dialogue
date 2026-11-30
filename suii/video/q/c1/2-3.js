// c1 ② 問3：二等辺三角形と角の二等分線。∠BDC＝81° から 頂角あ を求める（48°）
import { P, seg, poly, circ, ang, txt, dot, geo, polar, dirDeg } from "../../dsl.js";

// ── データの図（viewBox 0 0 337.6 348.4）と同じ座標。D は「∠B の二等分線と AC の交点」として計算する ──
const A = [166, 45.6], B = [54, 297.2], C = [278, 297.2];
const dBA = dirDeg(B, A), dBC = dirDeg(B, C), dBD = geo.bisectDir(B, A, C);   // 66°, 0°, 33°
const D = geo.interLL(B, polar(B, 100, dBD), A, C);
if (geo.dist(D, [227.8, 184.3]) > 0.6) throw new Error("D がデータの図とずれている");
// 図の角の大きさを確かめる（底角 66°・∠BDC 81°）
const angAt = (at, p, q) => { let d = Math.abs(dirDeg(at, p) - dirDeg(at, q)); return d > 180 ? 360 - d : d; };
if (Math.abs(dBA - 66) > 0.1 || Math.abs(angAt(D, B, C) - 81) > 0.2 || Math.abs(angAt(A, B, C) - 48) > 0.2) throw new Error("図の角がずれている");
// ── 答えを 2通りで確かめる ──
const x = (180 - 81) / 3;                       // 三角形DBC：x＋2x＋81＝180
const base = 2 * x, ansA = 180 - base * 2;      // 頂角
const ansB = 180 - x - (180 - 81);              // 三角形ABD：あ＋x＋∠ADB＝180（∠ADB＝180−81）
if (x !== 33 || ansA !== 48 || ansB !== 48) throw new Error("答えが合わない");

// 点の名前（データの図の 文字の位置に そろえる）
const L = (id, p, lx, ly) => P(id, p[0], p[1], id, "n", { dot: false, dx: lx - p[0], dy: ly - p[1] + 6 });
const at = (c, r, deg) => polar(c, r, deg);
const lb = (p, s, o = {}) => txt(p[0], p[1] + 5, s, { size: 15, ...o });
const xU = at(B, 64, (dBA + dBD) / 2), xL = at(B, 64, dBD / 2);       // B の ●の角（上・下）の文字
const cL = at(C, 50, geo.bisectDir(C, A, B));             // C の角の文字

export default {
  key: "2-3",
  title: "二等辺三角形と二等分線の角",
  answer: "48°",
  view: [0, 18, 338, 302],
  steps: [
    {
      cap: "AB＝AC の **二等辺三角形** ABC。BD は ∠ABC を **2等分** しているよ（●の角が等しい）。∠BDC＝81° をもとに、**あ** の角を求めよう。",
      add: [
        L("A", A, 166, 32.6), L("B", B, 42, 305.2), L("C", C, 290, 305.2), P("D", D[0], D[1], "D", "n", { dot: false, dx: 240.8 - D[0], dy: 182.3 - D[1] + 6 }),
        poly(["A", "B", "C"]), seg("B", "D"),
        seg([123.9, 125.5], [134.8, 130.4], { w: 1.4, id: "k1" }), seg([125.5, 121.8], [136.5, 126.7], { w: 1.4, id: "k2" }),
        seg([197.2, 130.4], [208.1, 125.5], { w: 1.4, id: "k3" }), seg([195.5, 126.7], [206.5, 121.8], { w: 1.4, id: "k4" }),
        ang("A", "B", "C", { r: 34, w: 1.4 }), circ([166, 97.6], 10, { w: 1.2 }), txt(166, 102.6, "あ", { size: 14 }),
        ang("B", "A", "D", { r: 32, w: 1.4 }), ang("B", "D", "C", { r: 32, w: 1.4 }),
        dot(...at(B, 44, (dBA + dBD) / 2), { r: 3.2 }), dot(...at(B, 44, dBD / 2), { r: 3.2 }),
        ang("D", "B", "C", { r: 22, w: 1.4, id: "a81" }), txt(216.4, 228, "81°", { size: 15 }),
      ],
    },
    {
      cap: "わからない角は、文字でおこう。●の角を **x°** とすると、∠ABD＝∠DBC＝x° で、∠ABC は **2x°** だね。",
      add: [lb(xU, "x°", { id: "xU" }), lb(xL, "x°", { id: "xL" })],
      eq: ["## ① 文字でおく", "∠DBC ＝ x° とすると", "∠ABD ＝ x°、∠ABC ＝ 2x°"],
    },
    {
      cap: "AB＝AC だから、**底角は等しい**。∠ACB は ∠ABC と同じ **2x°** だよ。",
      add: [ang("C", "A", "B", { id: "aC", r: 28, fill: "p", c: "p" }), lb(cL, "2x°", { id: "cL", c: "p" })],
      hl: ["k1", "k2", "k3", "k4"],
      eq: ["## ② 二等辺三角形の底角", "∠ACB ＝ ∠ABC ＝ 2x°"],
    },
    {
      cap: "**ひっかけ**：∠C を x° にしないでね。∠C と等しいのは、半分の ∠DBC ではなく、∠ABC **全体** だよ。",
      hl: ["aC"],
      eq: ["// ∠ACB ＝ x° は まちがい（∠ABC 全体と等しい）"],
    },
    {
      cap: "81° がある **三角形DBC** を見よう。3つの角は x°、2x°、81°。三角形の角の和は **180°** だね。",
      add: [poly(["D", "B", "C"], { id: "tDBC", fill: "b", w: 0 })],
      hl: ["a81"],
      eq: ["## ③ 三角形DBC の角の和", "x ＋ 2x ＋ 81 ＝ 180"],
    },
    {
      cap: "方程式を解くと、3x ＝ 99、x ＝ **33**。●の角は 33° だよ。",
      hide: ["xU", "xL"],
      add: [lb(xU, "33°", { id: "xU2", size: 14 }), lb(xL, "33°", { id: "xL2", size: 14 })],
      eq: ["3x ＝ 180 − 81", "3x ＝ 99", "x ＝ 33"],
    },
    {
      cap: "底角は 2x° ＝ 2 × 33° ＝ **66°**。∠ABC も ∠ACB も 66° だね。",
      hide: ["cL"],
      add: [lb(cL, "66°", { id: "cL2", c: "p" })],
      eq: ["底角 2 × 33 ＝ 66（°）"],
    },
    {
      cap: "最後に **三角形ABC**。角の和 180° から、底角 66° を **2つ** ひくと、あ ＝ **48°** だよ。",
      hide: ["tDBC"],
      add: [poly(["A", "B", "C"], { id: "tABC", fill: "y", w: 0 }), ang("A", "B", "C", { id: "aAns", r: 34, c: "a", w: 3, fill: "a" }), txt(166, 132, "48°", { id: "lAns", size: 16, c: "a" })],
      eqClear: true,
      eq: ["// x ＝ 33、底角 ＝ 66°", "## ④ 三角形ABC の角の和", "あ ＝ 180° − 66° × 2", "＝ 48°", "=> あ ＝ 48°"],
      fin: true,
    },
    {
      cap: "確かめ：**三角形ABD** でも見てみよう。一直線だから ∠ADB ＝ 180° − 81° ＝ 99°。",
      hide: ["tABC", "aC", "cL2"],
      add: [poly(["A", "B", "D"], { id: "tABD", fill: "b", w: 0 }), ang("D", "A", "B", { id: "a99", r: 18, c: "p" }), lb(at(D, 36, geo.bisectDir(D, A, B)), "99°", { id: "l99", size: 14, c: "p" })],
      eq: ["## 確かめ（三角形ABD）", "∠ADB ＝ 180° − 81° ＝ 99°"],
    },
    {
      cap: "三角形ABD の3つの角は 48° ＋ 33° ＋ 99° ＝ 180°。ぴったり合うね！ 角の問題は「わからない角を **x** とおく」と解きやすいよ。",
      hl: ["aAns", "xU2", "a99"],
      eq: ["48° ＋ 33° ＋ 99° ＝ 180° ✓"],
    },
  ],
};
