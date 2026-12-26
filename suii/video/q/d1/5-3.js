// d1 ⑤ 問3：4 を入力 → 立体K（台形PBFR が底面の四角柱 108）。カット2（XY と DC を通る平面）で、
//   頂点B をふくむ部分 ＝ 三角柱（△YBC × TY）27 ＋ 四角すい（T-PUVQ）6 ＝ 33。頂点G をふくむ立体 ＝ 108 − 33 ＝ 75（過程を書く問）
//   データの model の流れどおり：AP＝2・ER＝4 → K＝108 → T（XT＝3）→ U・V で 三角柱と四角すいに分ける → ひく。
import { P, seg, poly, txt, rt, solid } from "../../dsl.js";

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

const W3 = { P0: [1.2, 0, 6], Q0: [1.2, 6, 6], R: [4, 0, 0], S: [4, 6, 0],          // データの図の P・Q と R・S
  P1: [2, 0, 6], Q1: [2, 6, 6],                                                       // 4 を入力：BP＝CQ＝4
  X: [0, 0, 3], Y: [6, 0, 3], T: [3, 0, 3], U: [3, 0, 6], Vv: [3, 6, 6],               // 中点 X・Y、交点 T、AU＝DV＝3
  Pd: [2, 0, 0], Pm: [2, 0, 3] };                                                     // P の真下（EF 上・XY 上）
const q = Object.fromEntries(Object.entries(W3).map(([k, v]) => [k, pr(v)]));

// ── 検算
//  ① T は PR（x＝4−z/3）と XY（z＝3）の交点で x＝3。カット2 の平面 z＝3＋y/2 は X・Y・D・C を通る。
//  ② K＝18×6＝108、三角柱 27、四角すい 6、上の部分 33。数値積分でも 上の部分 33・G がわ 75。
const xPR = (z) => 4 - z / 3, zCut = (y) => 3 + y / 2;
const near = (u, v, e = 1e-9) => Math.abs(u - v) < e;
if (!near(xPR(3), 3) || !near(xPR(6), 2) || !near(xPR(0), 4) || zCut(0) !== 3 || zCut(6) !== 6) throw new Error("5-3：T・平面が合いません");
let up = 0; const n = 120, h = 6 / n;
for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
  const x = (i + 0.5) * h, y = (j + 0.5) * h, z = (k + 0.5) * h;
  if (x > xPR(z) && z > zCut(y)) up += h * h * h;
}
const K = ((4 + 2) * 6) / 2 * 6, prism = (3 * 6) / 2 * 3, pyr = (1 / 3) * (1 * 6) * 3;
if (K !== 108 || prism !== 27 || !near(pyr, 6) || !near(up, 33, 0.05) || !near(K - (prism + pyr), 75)) throw new Error("5-3：体積が合いません");
// 図の点が データの図と同じ位置（P0・Q0・R・S・C）
if (q.P0[0] !== 94.4 || q.Q0[0] !== 202.4 || q.R[0] !== 195.2 || q.S[1] !== 267.2 || cube.pt.C[1] !== 51.2) throw new Error("5-3：図がデータとちがいます");

const pt = (id, l, p, o = {}) => P(id, q[id][0], q[id][1], l, p, o);
const A_SIDE = ["eAB", "eCD", "eDA", "eAE", "eEF", "eDH", "eHE", "eHG"];
const AUX = ["vP", "sh2", "l2s"];

export default {
  key: "5-3",
  title: "2回切った立体の体積（過程）",
  answer: "75 cm³",
  view: [0, 20, 430, 370],
  steps: [
    {
      cap: "4 を入力して カット1、続けて カット2（XY と辺DC を通る平面）。**頂点G をふくむ立体**の体積を求めよう。",
      add: [
        ...cubeEls,
        pt("P0", "P", "s"), pt("Q0", "Q", "n"), seg("P0", "Q0", { id: "ePQ0" }),
        pt("R", "R", "s"), pt("S", "S", "n"), seg("R", "S", { id: "eRS", dash: true }),
      ],
    },
    {
      cap: "BP＝CQ＝4 cm だから **AP＝DQ＝2 cm**。FR＝GS＝2 cm だから **ER＝HS＝4 cm** だね。",
      hide: ["P0", "Q0", "ePQ0"],
      add: [
        pt("P1", "P", "s", { c: "g" }), pt("Q1", "Q", "n", { c: "g" }), seg("P1", "Q1", { id: "ePQ1", c: "g" }),
        txt(87, 134, "2 cm", { id: "lAP", size: 14 }), txt(195, 134, "4 cm", { id: "lPB", size: 14 }),
        txt(123, 378, "4 cm", { id: "lER", size: 14 }), txt(231, 378, "2 cm", { id: "lRF", size: 14 }),
      ],
      eq: ["## 4 を入力", "AP ＝ DQ ＝ 6 − 4 ＝ 2 (cm)", "ER ＝ HS ＝ 6 − 2 ＝ 4 (cm)"],
    },
    {
      cap: "頂点B をふくむ立体K は、**台形PBFR が底面**、高さ BC＝6 cm の**四角柱**。(4＋2)×6÷2×6＝**108 cm³** だよ。",
      hide: [...A_SIDE, "H"],
      add: [
        seg("A", "P1", { id: "gAP", c: "k", w: 1.3 }), seg("D", "Q1", { id: "gDQ", c: "k", w: 1.3 }), seg("A", "D", { id: "gAD", c: "k", w: 1.3 }),
        seg("A", "E", { id: "gAE", c: "k", w: 1.3 }), seg("E", "R", { id: "gER", c: "k", w: 1.3 }),
        seg("P1", "B", { id: "kPB", c: "g" }), seg("Q1", "C", { id: "kQC", c: "g" }), seg("R", "F", { id: "kRF", c: "g" }), seg("S", "G", { id: "kSG", c: "g", dash: true }),
        seg("P1", "R", { id: "kPR", c: "g", w: 2.2 }), seg("Q1", "S", { id: "kQS", c: "g", w: 2.2, dash: true }),
        poly(["P1", "B", "F", "R"], { id: "kF", fill: "b", fo: 0.3, w: 0 }), poly(["Q1", "C", "G", "S"], { id: "kB", fill: "b", fo: 0.12, w: 0 }),
        txt(275, 305, "6 cm", { id: "lBF", size: 14, anchor: "start" }),
      ],
      eqClear: true,
      eq: ["## 立体K（頂点B をふくむ）", "台形PBFR が底面、高さ BC ＝ 6 の四角柱", "台形PBFR ＝ (4 ＋ 2) × 6 ÷ 2 ＝ 18 (cm²)", "K ＝ 18 × 6 ＝ 108 (cm³)"],
    },
    {
      cap: "X・Y は AE・BF の中点。カット2 は XY と DC を通る平面。PR と XY の交点を T とすると、切り口は **四角形TYCQ**。",
      hide: ["kF", "kB", "lBF", "lPB"],
      add: [
        pt("X", "X", "w"), pt("Y", "Y", "e"), seg("X", "T", { id: "sXT", c: "b", w: 1.6 }),
        pt("T", "T", "se", { dx: 12, dy: 19 }),
        poly(["T", "Y", "C", "Q1"], { id: "cut2", fill: "y", fo: 0.4, w: 0 }),
        seg("T", "Y", { id: "sTY", w: 2.4 }), seg("Y", "C", { id: "sYC", w: 2.4 }), seg("T", "Q1", { id: "sTQ", w: 2.4, dash: true }),
      ],
      eqClear: true,
      eq: ["## カット2", "X・Y は AE・BF の中点（上から 3 cm）", "T は PR と XY の交点", "K の切り口は 四角形TYCQ"],
    },
    {
      cap: "PR は 下へ 6 cm で 右へ 4−2＝2 cm ずれる。XY は 半分の 3 cm 下だから、T は P の **1 cm 右**。XT＝3、TY＝3 だよ。",
      hl: ["kPR"],
      add: [
        seg("P1", q.Pd, { id: "vP", dash: true, w: 1.6 }),
        seg(q.Pd, "R", { id: "sh2", w: 4.5, c: "p" }), txt(159, 350, "2", { id: "l2s", size: 16, c: "p" }),
        seg(q.Pm, "T", { id: "sh1", w: 4.5, c: "p" }), txt(141, 243, "1", { id: "l1", size: 16, c: "p" }),
        txt(87, 268, "3", { id: "lXT", size: 16 }), txt(213, 268, "3", { id: "lTY", size: 16 }),
      ],
      eqClear: true,
      eq: ["## 点T の位置", "PR：下へ 6 で 右へ ER − AP ＝ 4 − 2 ＝ 2", "下へ 3 では 右へ 2 ÷ 2 ＝ 1", "XT ＝ 2 ＋ 1 ＝ 3、TY ＝ 6 − 3 ＝ 3 (cm)"],
    },
    {
      cap: "AB・DC 上に AU＝DV＝3 cm の点 U・V をとる。△TUV で分けると、上の部分は **三角柱** と **四角すい** になるよ。",
      hide: [...AUX, "sh1", "l1", "cut2"],
      add: [
        pt("U", "U", "n"), pt("Vv", "V", "n"),
        poly(["T", "U", "Vv"], { id: "fTUV", fill: "k", fo: 0.3, w: 0 }),
        seg("T", "U", { id: "sTU", w: 2.4 }), seg("U", "Vv", { id: "sUV", w: 2.4 }), seg("T", "Vv", { id: "sTV", w: 2.4, dash: true }),
        seg("P1", "U", { id: "sPU", w: 4.5, c: "b" }), txt(142, 161, "1", { id: "lPU", size: 16, c: "b" }),
      ],
      eqClear: true,
      eq: ["## 上の部分（頂点B をふくむ）を 2つに分ける", "AU ＝ DV ＝ 3 cm の点 U・V をとる", "三角柱 TUV-YBC ＋ 四角すい T-PUVQ"],
    },
    {
      cap: "**三角柱**は △YBC（BY＝3、BC＝6 の直角三角形）が底面で、長さ TY＝3 cm。3×6÷2×3＝**27 cm³** だよ。",
      hide: ["fTUV"],
      add: [
        poly(["T", "U", "B", "Y"], { id: "pF", fill: "p", fo: 0.3, w: 0 }),
        poly(["U", "B", "C", "Vv"], { id: "pT", fill: "p", fo: 0.3, w: 0 }),
        poly(["Y", "B", "C"], { id: "pR", fill: "p", fo: 0.3, w: 0 }),
        txt(275, 200, "3", { id: "lBY", size: 16, anchor: "start", c: "p" }), txt(330, 109, "6", { id: "lBC", size: 16, anchor: "start", c: "p" }),
      ],
      together: true,
      eqClear: true,
      eq: ["## 三角柱", "△YBC ＝ 3 × 6 ÷ 2 ＝ 9 (cm²)", "9 × 3 ＝ 27 (cm³)"],
    },
    {
      cap: "**四角すい**は 頂点 T、底面 PUVQ（PU＝1、UV＝6）、高さ TU＝3 cm。[[1|3]]×1×6×3＝**6 cm³** だよ。",
      add: [
        poly(["P1", "U", "T"], { id: "bF", fill: "b", fo: 0.35, w: 0 }),
        poly(["P1", "U", "Vv", "Q1"], { id: "bT", fill: "b", fo: 0.35, w: 0 }),
        rt("U", "T", "B", { id: "rU" }), txt(150, 200, "3", { id: "lTU", size: 16 }),
      ],
      together: true,
      eq: ["## 四角すい", "底面 PUVQ ＝ 1 × 6 ＝ 6 (cm²)", "[[1|3]] × 6 × 3 ＝ 6 (cm³)", "// 角すいは [[1|3]] をかけるのを 忘れずに"],
    },
    {
      cap: "上の部分は 27＋6＝33 cm³。頂点G をふくむ立体（赤）は、K から ひいて 108−33＝**75 cm³** だよ。",
      hide: ["pF", "pT", "pR", "bF", "bT", "lBY", "lBC", "lTU", "rU", "sTU", "sUV", "sTV", "U", "Vv", "lPU", "sPU"],
      add: [
        poly(["T", "Y", "F", "R"], { id: "gF", fill: "a", fo: 0.25, w: 0 }),
        poly(["Y", "C", "G", "F"], { id: "gR", fill: "a", fo: 0.25, w: 0 }),
        poly(["T", "Y", "C", "Q1"], { id: "gT", fill: "a", fo: 0.25, w: 0 }),
      ],
      together: true,
      eqClear: true,
      eq: ["## 頂点G をふくむ立体", "上の部分 ＝ 27 ＋ 6 ＝ 33", "108 − 33 ＝ 75", "=> 75 cm³"],
      fin: true,
    },
    {
      cap: "**答案の書き方**（1）。長さを出して、立体K が 四角柱であることと、その体積を書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "AP＝DQ＝6−4＝2 (cm)、ER＝HS＝6−2＝4 (cm)",
        "立体K は 台形PBFR が底面、高さ BC＝6 cm の四角柱",
        "台形PBFR ＝ (4＋2)×6÷2＝18 (cm²)",
        "立体K ＝ 18×6＝108 (cm³)",
      ],
    },
    {
      cap: "**答案の書き方**（2）。交点 T をとり、XT・TY を 理由といっしょに書いて、U・V をとる。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "面ABFE で PR と XY の交点を T とする。",
        "PR は 下へ 6 cm で 右へ ER−AP＝2 (cm) ずれる。",
        "XY は 上から 3 cm なので、T は P の右 2÷2＝1 (cm)",
        "XT＝2＋1＝3 (cm)、TY＝6−3＝3 (cm)",
        "AB・DC 上に AU＝DV＝3 cm の点 U・V をとる。",
      ],
    },
    {
      cap: "**答案の書き方**（3）。上の部分を 三角柱と四角すいに分けて計算し、K から ひこう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（3）",
        "頂点B をふくむ部分を 2つに分ける。",
        "三角柱 TUV-YBC：3×6÷2×3＝27 (cm³)",
        "四角すい T-PUVQ：[[1|3]]×1×6×3＝6 (cm³)",
        "27＋6＝33　よって 108−33＝75 (cm³)",
        "=> 答え　75 cm³",
      ],
    },
  ],
};
