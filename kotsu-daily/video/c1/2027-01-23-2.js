// 1/23 中級：三角形ABC を 点C を中心に 回転移動して 三角形DEC（D は辺AB 上）。∠BAC＝68° → ∠BCE（44°）
//   CA＝CD → 二等辺三角形CAD → ∠ACD＝180−68×2＝44°（回した角）→ ∠BCE も 44°
import { P, seg, poly, arc, ang, txt, geo, polar, dirDeg } from "../../../suii/video/dsl.js";

// ── データの図（viewBox 0 0 225.8 288.7）と同じ座標。∠B＝50°（図の形）、A・D・E は 計算で置く ──
const B = [26.2, 146.9], C = [196.2, 146.9];
const A = geo.interLL(B, polar(B, 100, 50), C, polar(C, 100, 118));   // ∠B＝50°、∠ACB＝62° → ∠A＝68°
const D = geo.rot(A, C, 44), E = geo.rot(B, C, 44);                   // 反時計まわりに 44° 回す
const angAt = (at, p, q) => { let d = Math.abs(dirDeg(at, p) - dirDeg(at, q)); return d > 180 ? 360 - d : d; };
if (geo.dist(A, [130.3, 22.9]) > 0.3 || geo.dist(D, [62.6, 103.5]) > 0.3 || geo.dist(E, [73.9, 265]) > 0.3) throw new Error("1/23：データの図とずれている");
if (geo.dist(geo.foot(D, A, B), D) > 1e-6 || Math.abs(angAt(A, B, C) - 68) > 1e-6) throw new Error("1/23：D が 辺AB 上にない／∠A が 68° でない");
// ── 答えを 2通りで確かめる：二等辺三角形 と 図の角
const rotAng = 180 - 68 * 2;
if (rotAng !== 44 || Math.abs(angAt(C, B, E) - 44) > 1e-6 || Math.abs(angAt(C, A, D) - 44) > 1e-6 || Math.abs(angAt(D, A, C) - 68) > 1e-6 || Math.abs(geo.dist(C, A) - geo.dist(C, D)) > 1e-6) throw new Error("1/23：答えが合わない");

// 点の名前（データの図の 文字の位置に そろえる）
const L = (id, p, lx, ly) => P(id, p[0], p[1], id, "n", { dot: false, dx: lx - p[0], dy: ly - p[1] + 6 });
const rCA = geo.dist(C, A), rCB = geo.dist(C, B);

export default {
  key: "2027-01-23-2",
  title: "回転移動と二等辺三角形",
  answer: "44°",
  view: [-8, -2, 244, 292],
  steps: [
    {
      cap: "三角形ABC を、点C を中心に **反時計まわり** に回して、三角形DEC を つくったよ。D は 辺AB の上。∠BAC＝68° のとき、**∠BCE** を求めよう。",
      add: [
        L("A", A, 132.3, 9.9), L("B", B, 14.2, 144.9), L("C", C, 209.2, 146.9), L("D", D, 50.6, 97.5), L("E", E, 63.9, 275),
        poly(["A", "B", "C"]), poly(["D", "E", "C"]),
        ang("A", "B", "C", { r: 22, w: 1.3, l: "68°", lr: 38, size: 15 }),
      ],
    },
    {
      cap: "求める ∠BCE は ここ。B が 点線のように 回って E に うつったね。つまり ∠BCE は **B が 回った角度** だよ。",
      add: [arc("C", rCB, 180, 224, { id: "pB", dash: "4 4", c: "p" }), ang("C", "B", "E", { id: "qE", r: 34, c: "p", l: "?", lr: 50, size: 16 })],
    },
    {
      cap: "回転移動では、① 中心から 対応する点までの **きょりが等しい**。② どの点も **同じ角度** だけ回る。この2つを使おう。",
      eq: ["## 回転移動の 性質", "① CA ＝ CD、CB ＝ CE", "② どの点も 同じ角度だけ 回る"],
    },
    {
      cap: "A は D に うつったから、① より **CA ＝ CD**。三角形CAD は **二等辺三角形** だね。",
      add: [
        arc("C", rCA, 118, 162, { id: "pA", dash: "4 4", c: "b" }),
        poly(["C", "A", "D"], { id: "tri", fill: "b", fo: 0.22, w: 0 }),
        seg("C", "A", { id: "sCA", tick: 1, w: 2.6 }), seg("C", "D", { id: "sCD", tick: 1, w: 2.6 }),
      ],
      eqClear: true,
      eq: ["## ① 二等辺三角形CAD", "CA ＝ CD（回転の中心からのきょり）"],
    },
    {
      cap: "二等辺三角形の **底角は等しい** から、∠CDA ＝ ∠CAD ＝ **68°** だよ。",
      add: [ang("D", "A", "C", { id: "aD", r: 20, c: "y", fill: "y", l: "68°", lr: 36, size: 15 })],
      eq: ["∠CDA ＝ ∠CAD ＝ 68°"],
    },
    {
      cap: "三角形CAD の 内角の和は 180°。∠ACD ＝ 180° − 68° × 2 ＝ **44°**。これが A が D まで **回った角度** だよ。",
      add: [ang("C", "A", "D", { id: "aC", r: 40, c: "b", fill: "b", l: "44°", lr: 58, size: 15 })],
      eq: ["## ② 回した角度", "∠ACD ＝ 180° − 68° × 2", "＝ 44°"],
    },
    {
      cap: "**ひっかけ**：180 − 68 ＝ 112° としないでね。二等辺三角形CAD には、68° の角が **2つ**（∠A と ∠D）あるよ。",
      hl: ["aD"],
      eq: ["// 180° − 68° ＝ 112° は まちがい"],
    },
    {
      cap: "② より、B も **同じ 44°** だけ 回って E に うつる。だから ∠BCE ＝ **44°** だよ。",
      hide: ["qE"],
      add: [ang("C", "B", "E", { id: "ans", r: 34, c: "a", w: 3, fill: "a", l: "44°", lr: 52, size: 16 })],
      eq: ["## ③ B も 同じだけ 回る", "∠BCE ＝ ∠ACD ＝ 44°", "=> ∠BCE ＝ 44°"],
      fin: true,
    },
    {
      cap: "**べつの見方**：∠ACB と ∠DCE は 重なる角で 等しい。どちらからも 同じ ∠DCB を ひくと、∠ACD ＝ ∠BCE と わかるね。",
      hide: ["pA", "pB", "tri"],
      add: [ang("C", "D", "B", { id: "aCom", r: 24, c: "k", fill: "k", fo: 0.5 })],
      hl: ["aC", "ans"],
      eqClear: true,
      eq: ["## 確かめ（べつの見方）", "∠ACB ＝ ∠DCE（対応する角）", "∠ACB − ∠DCB ＝ ∠DCE − ∠DCB", "∠ACD ＝ ∠BCE ＝ 44° ✓"],
    },
  ],
};
