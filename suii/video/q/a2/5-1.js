// a2 ⑤ 問1：直方体の中の 四角すい P-ABCD の体積（底面 ABCD、高さ PB）
import { P, seg, poly, txt, rt, solid } from "../../dsl.js";

// ── 直方体 ABCD-EFGH（AB＝6、AD＝4、AE＝7）。データの図と同じ向き・同じ縮尺（1cm＝34）
//    3次元の点 [x(A→B), y(A→D・おく), z(上)]（cm）。E が原点。
const ox = 60, oy = 372;
const pr = ([x, y, z]) => [Math.round((ox + 34 * x + 20.4 * y) * 10) / 10, Math.round((oy - 34 * z - 18.7 * y) * 10) / 10];
const V = {
  A: [0, 0, 7], B: [6, 0, 7], C: [6, 4, 7], D: [0, 4, 7],
  E: [0, 0, 0], F: [6, 0, 0], G: [6, 4, 0], H: [0, 4, 0],
};
const BP = 2, CQ = 5, DR = 3;
const P3 = [6, 0, 7 - BP], Q3 = [6, 4, 7 - CQ], R3 = [0, 4, 7 - DR];
const box = solid(pr, V,
  [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "E"], ["B", "F"], ["C", "G"], ["E", "F"], ["F", "G"]],
  [["D", "H"], ["H", "E"], ["H", "G"]],
  { lp: { A: "w", B: "e", C: "ne", D: "nw", E: "sw", F: "se", G: "e", H: "w" } });
const q = (p) => pr(p);

// 検算：[1/3]×(6×4)×2＝16。同じ底面・高さの直方体 48 の 1/3 とも合う
const vol = (1 / 3) * (6 * 4) * BP;
if (Math.abs(vol - 16) > 1e-9 || Math.abs((6 * 4 * BP) / 3 - vol) > 1e-9) throw new Error("5-1：計算が合いません");

const pP = q(P3), pQ = q(Q3), pR = q(R3);
const A5 = q([0, 0, 5]), C5 = q([6, 4, 5]), D5 = q([0, 4, 5]);

export default {
  key: "5-1",
  title: "直方体の中の四角すいの体積",
  answer: "16 cm³",
  view: [0, 30, 410, 372],
  steps: [
    {
      cap: "直方体 ABCD-EFGH だよ。5点 P、A、B、C、D を頂点とする**四角すい**の体積を求めよう。",
      add: [
        ...box.els,
        P("P", pP[0], pP[1], "P", "sw"), P("Q", pQ[0], pQ[1], "Q", "w"), P("R", pR[0], pR[1], "R", "sw"),
        txt(198, 153, "6 cm", { size: 15 }), txt(30, 258, "7 cm", { size: 15 }), txt(75, 98, "4 cm", { size: 15 }),
        txt(279, 197, "2 cm", { size: 15, anchor: "start" }), txt(370, 149, "5 cm", { size: 15 }), txt(161, 115, "3 cm", { size: 15 }),
      ],
    },
    {
      cap: "P と A、C、D を結ぶと、四角すい P-ABCD になるよ。PD は 直方体の中を通るから点線だね。",
      add: [
        poly(["P", "A", "B"], { id: "f1", fill: "b", fo: 0.18, w: 0 }),
        poly(["P", "B", "C"], { id: "f2", fill: "b", fo: 0.18, w: 0 }),
        seg("P", "A", { id: "PA", w: 2.4 }), seg("P", "C", { id: "PC", w: 2.4 }), seg("P", "D", { id: "PD", w: 2.4, dash: true }),
      ],
    },
    {
      cap: "**底面**は、上の面の 長方形ABCD。面積は 6 × 4 ＝ 24 cm² だよ。",
      add: [poly(["A", "B", "C", "D"], { id: "bot", fill: "y", fo: 0.45, w: 0 })],
      eq: ["## 底面積", "長方形ABCD ＝ 6 × 4 ＝ 24 (cm²)"],
    },
    {
      cap: "**高さ**は、頂点 P から 底面に垂直にひいた長さ。辺BF は 面ABCD に垂直だから、高さは **PB ＝ 2 cm** だよ。",
      add: [
        seg("B", "P", { id: "hPB", c: "p", w: 4.5 }),
        rt("B", "A", "P", { id: "r1", c: "p" }), rt("B", "C", "P", { id: "r2", c: "p" }),
      ],
      eq: ["## 高さ", "PB ⊥ 面ABCD → 高さ ＝ PB ＝ 2 (cm)"],
    },
    {
      cap: "ここが**ひっかけ**！ 高さを PF（5 cm）や AE（7 cm）にしないこと。それと、角すいは **[[1|3]] をかける**のを忘れずに。",
      hl: ["hPB"],
      eq: ["// 角すいの体積 ＝ [[1|3]] × 底面積 × 高さ"],
    },
    {
      cap: "体積 ＝ [[1|3]] × 24 × 2 ＝ **16 cm³** だよ。",
      hl: ["hPB"],
      eq: ["## 体積", "[[1|3]] × 24 × 2 ＝ 16", "=> 16 cm³"],
      fin: true,
    },
    {
      cap: "**確かめ**：底面 ABCD・高さ 2 cm の直方体は 6×4×2＝48 cm³。四角すいは、その [[1|3]] で 16 cm³。合ってるね。",
      hide: ["f1", "f2"],
      add: [
        poly(["A", "B", "P", A5], { id: "s1", fill: "p", fo: 0.14, w: 0 }),
        poly(["B", "C", C5, "P"], { id: "s2", fill: "p", fo: 0.14, w: 0 }),
        seg(A5, "P", { id: "e1", c: "p" }), seg("P", C5, { id: "e2", c: "p" }),
        seg(C5, D5, { id: "e3", c: "p", dash: true }), seg(D5, A5, { id: "e4", c: "p", dash: true }),
      ],
      eq: ["## 確かめ", "6 × 4 × 2 ＝ 48", "48 × [[1|3]] ＝ 16 ✓"],
    },
  ],
};
