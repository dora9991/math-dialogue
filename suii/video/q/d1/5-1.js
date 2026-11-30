// d1 ⑤ 問1：2 を入力 → BP＝CQ＝FR＝GS＝2。切り口は 面BFGC に平行な長方形。頂点C をふくむのは 2×6×6 の直方体
import { P, seg, poly, txt, solid } from "../../dsl.js";

// ── 立方体 ABCD-EFGH（1辺 6 cm）。データの図と同じ向き・縮尺（1cm＝36、おく 1cm で 右へ 18・上へ 15.12）
//    3次元の点 [x(A→B), y(A→D・おく), z(上)]（cm）。E が原点。
const r1 = (v) => Math.round(v * 10) / 10;
const pr = ([x, y, z]) => [r1(51.2 + 36 * x + 18 * y), r1(357.9 - 36 * z - (90.7 / 6) * y)];
const V = { A: [0, 0, 6], B: [6, 0, 6], C: [6, 6, 6], D: [0, 6, 6], E: [0, 0, 0], F: [6, 0, 0], G: [6, 6, 0], H: [0, 6, 0] };
const cube = solid(pr, V,
  [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "E"], ["B", "F"], ["C", "G"], ["E", "F"], ["F", "G"]],
  [["D", "H"], ["H", "E"], ["H", "G"]],
  { lp: { A: "w", B: "e", C: "ne", D: "nw", E: "sw", F: "se", G: "e", H: "nw" } });
const cubeEls = cube.els.map((e) => (e.t === "seg" ? { ...e, id: "e" + e.a + e.b } : e));
const at = (p) => pr(p);

// データの図の P・Q（AP＝1.2 ほどの位置）と、R・S（FR＝GS＝2）
const P0 = at([1.2, 0, 6]), Q0 = at([1.2, 6, 6]), R = at([4, 0, 0]), S = at([4, 6, 0]);
// 2 を入力したときの P・Q
const t = 2, P1 = at([6 - t, 0, 6]), Q1 = at([6 - t, 6, 6]);

// ── 検算：P と R の x が同じ（真上）、C がわ 2×6×6＝72、A がわ 4×6×6＝144、合わせて 216＝6³。図の点がデータの図と同じ位置
const vol = t * 6 * 6;
if (P1[0] !== R[0] || Q1[0] !== S[0] || vol !== 72 || (6 - t) * 36 !== 144 || vol + 144 !== 216
  || P0[0] !== 94.4 || Q0[0] !== 202.4 || R[0] !== 195.2 || S[1] !== 267.2 || cube.pt.C[1] !== 51.2) throw new Error("5-1：計算が合いません");

export default {
  key: "5-1",
  title: "立方体を切った直方体の体積",
  answer: "72 cm³",
  view: [0, 20, 430, 370],
  steps: [
    {
      cap: "1辺 6 cm の立方体。BP＝CQ の点 P・Q と、FR＝GS＝2 cm の点 R・S があるよ。**2 を入力**して切ったとき、頂点C をふくむ立体の体積は？",
      add: [
        ...cubeEls,
        P("P0", P0[0], P0[1], "P", "s"), P("Q0", Q0[0], Q0[1], "Q", "n"), seg("P0", "Q0", { id: "ePQ0" }),
        P("R", R[0], R[1], "R", "s"), P("S", S[0], S[1], "S", "n"), seg("R", "S", { id: "eRS", dash: true }),
      ],
    },
    {
      cap: "2 を入力すると **BP＝CQ＝2 cm**。R・S も FR＝GS＝2 cm だから、**P は R の真上**、Q は S の真上にくるね。",
      hide: ["P0", "Q0", "ePQ0"],
      add: [
        P("P1", P1[0], P1[1], "P", "s", { c: "g" }), P("Q1", Q1[0], Q1[1], "Q", "n", { c: "g" }), seg("P1", "Q1", { id: "ePQ1", c: "g" }),
        txt(234, 160, "2 cm", { id: "lBP", size: 14 }), txt(231, 378, "2 cm", { id: "lFR", size: 14 }),
        txt(26, 254, "6 cm", { id: "lAE", size: 14, c: "g" }),
      ],
      eq: ["## 2 を入力", "BP ＝ CQ ＝ 2 cm", "FR ＝ GS ＝ 2 cm", "→ P は R の真上、Q は S の真上"],
    },
    {
      cap: "切り口は、4点 P、Q、S、R を通る **長方形**。面BFGC と 平行だよ。QS は うしろの面にあるから 点線だね。",
      add: [
        poly(["P1", "Q1", "S", "R"], { id: "cut", fill: "y", fo: 0.4, w: 0 }),
        seg("P1", "R", { id: "cPR", w: 2.4 }), seg("Q1", "S", { id: "cQS", w: 2.4, dash: true }),
      ],
      eq: ["切り口 PQSR は 長方形（面BFGC に平行）"],
    },
    {
      cap: "頂点C をふくむのは、切り口より**右がわ**の立体。よこ 2 cm・おく 6 cm・高さ 6 cm の**直方体**だね。",
      add: [
        poly(["P1", "B", "F", "R"], { id: "fF", fill: "p", fo: 0.25, w: 0 }),
        poly(["P1", "B", "C", "Q1"], { id: "fT", fill: "p", fo: 0.25, w: 0 }),
        poly(["B", "F", "G", "C"], { id: "fR", fill: "p", fo: 0.25, w: 0 }),
        txt(332, 109, "6 cm", { id: "lBC", size: 14, anchor: "start" }), txt(260, 254, "6 cm", { id: "lBF", size: 14, anchor: "end" }),
      ],
      hide: ["cut"],
      together: true,
      eqClear: true,
      eq: ["## 頂点C をふくむ立体", "直方体（よこ BP＝2、おく BC＝6、高さ BF＝6）"],
    },
    {
      cap: "直方体の体積 ＝ たて × よこ × 高さ。2 × 6 × 6 ＝ **72 cm³** だよ。",
      hl: ["fF", "fT", "fR"],
      eq: ["2 × 6 × 6 ＝ 72", "=> 72 cm³"],
      fin: true,
    },
    {
      cap: "**ひっかけ**：よこは BP の 2 cm。AP＝6−2＝4 cm を使うと、頂点A がわの立体に なってしまうよ。",
      hl: ["lBP"],
      eqClear: true,
      eq: ["## ひっかけ注意", "C がわ：よこ ＝ BP ＝ 2", "// A がわ：よこ ＝ AP ＝ 6 − 2 ＝ 4"],
    },
    {
      cap: "**確かめ**：A がわは 4×6×6＝144。72＋144＝216 は、立方体 6×6×6 の体積と同じだね。",
      eq: ["## 確かめ", "A がわ 4 × 6 × 6 ＝ 144", "72 ＋ 144 ＝ 216 ＝ 6 × 6 × 6 ✓"],
    },
  ],
};
