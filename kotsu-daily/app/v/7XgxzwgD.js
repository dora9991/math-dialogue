// 1/15 中級：∠BAC＝112° の三角形ABC。AB・AC の 垂直二等分線と BC の交点 D・E → ∠DAE＝44°
import { P, seg, poly, ang, rt, geo, polar, dirDeg } from "../../../suii/video/dsl.js";

// ── データの図（viewBox 0 0 368 176）と同じ座標。図の ∠B＝40°・∠C＝28° で A を置き、D・E は 計算で出す ──
const B = [34, 133], C = [334, 133];
const A = geo.interLL(B, polar(B, 100, 40), C, polar(C, 100, 152));
const M1 = geo.mid(A, B), M2 = geo.mid(A, C);
const perp = (m, p, q) => [m[0] - (q[1] - p[1]), m[1] + (q[0] - p[0])];             // m を通り pq に垂直な直線の もう1点
const D = geo.interLL(M1, perp(M1, A, B), B, C), E = geo.interLL(M2, perp(M2, A, C), B, C);
const top = (m, p) => geo.interLL(m, p, [0, 57.3], [1, 57.3]);                      // 垂直二等分線の 上のはし（データは y＝57.3）
const T1 = top(M1, D), T2 = top(M2, E);
const angAt = (at, p, q) => { const d = Math.abs(dirDeg(at, p) - dirDeg(at, q)) % 360; return d > 180 ? 360 - d : d; };
// 検算：データの図と同じ・∠BAC＝112°・DA＝DB・EA＝EC・∠DAE＝44°
if (geo.dist(A, [150.4, 35.4]) > 0.2 || Math.abs(D[0] - 133.1) > 0.2 || Math.abs(E[0] - 216.2) > 0.2 || geo.dist(T1, [69.7, 57.3]) > 0.3 || geo.dist(T2, [256.5, 57.3]) > 0.3 ||
  Math.abs(angAt(A, B, C) - 112) > 1e-6 || Math.abs(geo.dist(D, A) - geo.dist(D, B)) > 1e-6 || Math.abs(geo.dist(E, A) - geo.dist(E, C)) > 1e-6 ||
  Math.abs(angAt(A, D, E) - 44) > 1e-6 || 180 - 112 !== 68 || 112 - 68 !== 44 || 112 - 40 - 28 !== 44)
  throw new Error("1/15：図か 計算が 合いません");
const L = (id, p, lx, ly) => P(id, p[0], p[1], id, "n", { dot: false, dx: lx - p[0], dy: ly - p[1] + 6 });

export default {
  key: "2027-01-15-2",
  title: "垂直二等分線と角",
  answer: "44°",
  view: [0, 0, 368, 172],
  steps: [
    {
      cap: "三角形ABC で ∠BAC＝112°。D・E は、辺AB・辺AC の **垂直二等分線** と 辺BC の交点だよ。∠DAE を求めよう。",
      add: [
        L("A", A, 150.4, 22.4), L("B", B, 22, 139), L("C", C, 346, 139), L("D", D, 133.1, 148), L("E", E, 216.2, 148),
        P("M1", M1[0], M1[1], "", "n", { dot: false }), P("M2", M2[0], M2[1], "", "n", { dot: false }),
        seg("A", "M1", { tick: 1 }), seg("M1", "B", { tick: 1 }), seg("A", "M2", { tick: 2 }), seg("M2", "C", { tick: 2 }), seg("B", "C"),
        seg(T1, "D", { w: 1.4 }), seg(T2, "E", { w: 1.4 }), rt("M1", "A", "D", { id: "r1", s: 7 }), rt("M2", "C", "E", { id: "r2", s: 7 }),
        seg("A", "D"), seg("A", "E"),
      ],
    },
    {
      cap: "垂直二等分線の上の点は、線分の **両はしから 等しい距離** にあるよ。D は AB の垂直二等分線の上だから、**DA ＝ DB** だね。",
      add: [seg("D", "A", { id: "dA", c: "b", w: 4, o: 0.65 }), seg("D", "B", { id: "dB", c: "b", w: 4, o: 0.65 })],
      together: true,
      eq: ["## 垂直二等分線の性質", "D は AB の垂直二等分線の上", "→ DA ＝ DB"],
    },
    {
      cap: "だから **三角形DAB は 二等辺三角形**。底角が等しいので、∠DAB ＝ ∠B だよ。同じ印をつけよう。",
      hide: ["dA", "dB"],
      add: [poly(["D", "A", "B"], { id: "tB", fill: "b", fo: 0.18, w: 0 }), ang("B", "A", "C", { id: "aB", r: 24, fill: "b", m: 1 }), ang("A", "B", "D", { id: "aAB", r: 27, fill: "b", m: 1 })],
      eq: ["△DAB は 二等辺三角形", "∠DAB ＝ ∠B"],
    },
    {
      cap: "同じように、E は AC の垂直二等分線の上だから **EA ＝ EC**。三角形EAC も二等辺三角形で、∠EAC ＝ ∠C だね。",
      hide: ["tB"],
      add: [poly(["E", "A", "C"], { id: "tC", fill: "p", fo: 0.2, w: 0 }), ang("C", "A", "B", { id: "aC", r: 30, fill: "p", c: "p", m: 2 }), ang("A", "E", "C", { id: "aAC", r: 27, fill: "p", c: "p", m: 2 })],
      eq: ["## 同じように", "EA ＝ EC → ∠EAC ＝ ∠C"],
    },
    {
      cap: "ここが **ひっかけ**！ 直角の印は 辺のまん中にあるよ。∠ADB や ∠AEC が 90° なのでは ないから、気をつけてね。",
      hide: ["tC"],
      hl: ["r1", "r2"],
      eq: ["// 90° なのは 垂直二等分線と 辺AB・辺AC の 交わる所"],
    },
    {
      cap: "三角形ABC の角の和は 180°。∠A＝112° だから、**∠B ＋ ∠C ＝ 68°** だよ。",
      hl: ["aB", "aC"],
      eqClear: true,
      eq: ["// ∠DAB ＝ ∠B、∠EAC ＝ ∠C", "## 三角形ABC", "∠B ＋ ∠C ＝ 180° − 112°", "＝ 68°"],
    },
    {
      cap: "∠DAB ＝ ∠B、∠EAC ＝ ∠C だから、A のところの 2つの角の和も **68°** になるね。",
      hl: ["aAB", "aAC"],
      eq: ["∠DAB ＋ ∠EAC ＝ ∠B ＋ ∠C", "＝ 68°"],
    },
    {
      cap: "∠BAC の 112° から この 68° をひいた 残りが ∠DAE。112 − 68 ＝ 44 で、**44°** だよ。",
      add: [poly(["A", "D", "E"], { id: "tA", fill: "a", fo: 0.18, w: 0 }), ang("A", "D", "E", { id: "aAns", r: 21, c: "a", w: 3, fill: "a", l: "44°", lr: 52 })],
      eq: ["## ∠DAE", "∠DAE ＝ 112° − 68°", "＝ 44°", "=> ∠DAE ＝ 44°"],
      fin: true,
    },
    {
      cap: "確かめ：この図は ∠B＝40°、∠C＝28°。∠DAE ＝ 112 − 40 − 28 ＝ 44° で 合うね。∠B・∠C が わからなくても **和だけで** 決まるよ。",
      add: [ang("B", "A", "C", { id: "l40", r: 24, c: "b", l: "40°", lr: 44 }), ang("C", "A", "B", { id: "l28", r: 30, c: "p", l: "28°", lr: 52 })],
      eqClear: true,
      eq: ["// ∠DAE ＝ 112° − (∠B ＋ ∠C) ＝ 112° − 68° ＝ 44°", "## 確かめ（この図では ∠B＝40°、∠C＝28°）", "∠DAE ＝ 112° − 40° − 28°", "＝ 44° ✓"],
    },
  ],
};
