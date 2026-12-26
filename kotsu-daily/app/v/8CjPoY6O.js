// 1/19 上級（⑤）：立方体（1辺6）を 平面PQSR で切った 立体K（B をふくむ）を、さらに 平面EFCD で切る。G をふくむ立体の体積（答え 48 cm³）
//   データの sol の流れ：K ＝ 直方体 UBFR-VCGS ＋ 三角柱 PUR-QVS（AU＝DV＝4）。
//   平面EFCD は R・F と C・V・Q を通る → 直方体は 半分（36）、三角柱からは 三角すい Q-RSV（12）。36＋12＝48。
//   確かめは K の体積 108 から のこりの部分（36＋24＝60）を見る。数値積分でも 48。
import { P, seg, poly, txt, solid } from "../../../suii/video/dsl.js";

// ── 立方体 ABCD-EFGH。データの図と同じ向き・縮尺（1 cm＝30、おく 1 cm で 右へ 15・上へ 13.5）
//    3次元の点 [x(A→B), y(A→D・おく), z(上)]（cm）。E が原点。
const pr = ([x, y, z]) => [53 + 30 * x + 15 * y, 314 - 30 * z - 13.5 * y];
const V3 = { A: [0, 0, 6], B: [6, 0, 6], C: [6, 6, 6], D: [0, 6, 6], E: [0, 0, 0], F: [6, 0, 0], G: [6, 6, 0], H: [0, 6, 0] };
const W3 = { P: [2, 0, 6], Q: [2, 6, 6], R: [4, 0, 0], S: [4, 6, 0], U: [4, 0, 6], Vv: [4, 6, 6] };
const q = Object.fromEntries(Object.entries({ ...V3, ...W3 }).map(([k, v]) => [k, pr(v)]));
const DATA = { A: [53, 134], B: [233, 134], C: [323, 53], D: [143, 53], E: [53, 314], F: [233, 314], G: [323, 233], H: [143, 233], P: [113, 134], Q: [203, 53], R: [173, 314], S: [263, 233] };
for (const k in DATA) if (q[k][0] !== DATA[k][0] || q[k][1] !== DATA[k][1]) throw new Error("1/19：図が データと ちがう " + k);

// ── 検算：平面PQSR は x＝4−z/3、平面EFCD は z＝y。G がわ（z＜y）で K（x＞4−z/3）の部分を 数値積分 → 48
const near = (u, v, e = 1e-9) => Math.abs(u - v) < e;
for (const p of [W3.P, W3.Q, W3.R, W3.S]) if (!near(p[0], 4 - p[2] / 3)) throw new Error("1/19：PQSR が 平面に ならない");
for (const p of [V3.E, V3.F, V3.C, V3.D, W3.R, W3.Vv, W3.Q]) if (p[2] !== p[1]) throw new Error("1/19：平面EFCD が 合わない");
let num = 0; const n = 600, h = 6 / n;
for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const y = (i + 0.5) * h, z = (k + 0.5) * h; if (i > k) num += (6 - (4 - z / 3)) * h * h; else if (i === k) num += (6 - (4 - z / 3)) * h * h / 2; }   // 対角は 半分
const K = ((4 + 2) * 6) / 2 * 6, boxG = (2 * 6 * 6) / 2, tet = (1 / 3) * ((6 * 6) / 2) * 2, rest = boxG + ((2 * 6) / 2 * 6 - tet);
if (K !== 108 || boxG !== 36 || !near(tet, 12) || !near(boxG + tet, 48) || !near(rest, 60) || !near(num, 48, 1e-3)) throw new Error("1/19：体積が 合わない");

// データの 名前の 位置（字の 中心）に そろえる
const lab = (id, lx, ly, o = {}) => P(id, q[id][0], q[id][1], id, "n", { dot: false, dx: lx - q[id][0], dy: ly - q[id][1] + 6, size: 17, ...o });
const dotLab = (id, lx, ly) => P(id, q[id][0], q[id][1], id, "n", { dx: lx - q[id][0], dy: ly - q[id][1] + 6, size: 17 });
const cube = solid(pr, V3,
  [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "E"], ["B", "F"], ["C", "G"], ["E", "F"], ["F", "G"]],
  [["D", "H"], ["H", "E"], ["H", "G"]], { label: false });
const edges = cube.els.filter((e) => e.t === "seg").map((e) => ({ ...e, id: "e" + e.a + e.b, w: 1.6 }));
const A_SIDE = ["eAB", "eCD", "eDA", "eAE", "eEF", "eDH", "eHE", "eHG", "pED", "cPR"];
const gray = (a, b, o = {}) => seg(a, b, { c: "k", w: 1.2, ...o });

export default {
  key: "2027-01-19-3",
  title: "立方体を2回切る",
  answer: "48 cm³",
  view: [0, 0, 376, 367],
  steps: [
    {
      cap: "1回目は 平面PQSR で切って、B をふくむほうが 立体K。2回目は K を 平面EFCD で切る。**G をふくむほう** の体積を求めよう。",
      add: [
        ...edges,
        seg("P", "Q", { id: "cPQ", w: 1.3 }), seg("R", "P", { id: "cPR", w: 1.3 }), seg("Q", "S", { id: "cQS", w: 1.3, dash: true }), seg("S", "R", { id: "cSR", w: 1.3, dash: true }),
        seg("F", "C", { id: "pFC", w: 1, c: "k" }), seg("E", "D", { id: "pED", w: 1, c: "k", dash: true }),
        lab("A", 41, 128), lab("B", 243, 124), lab("C", 334, 45), lab("D", 133, 43), lab("E", 41, 323), lab("F", 243, 325), lab("G", 335, 239), lab("H", 130, 228),
        dotLab("P", 113, 122), dotLab("Q", 201, 41), dotLab("R", 173, 327), dotLab("S", 271, 224),
      ],
    },
    {
      cap: "AP＝2 だから PB＝4、ER＝4 だから RF＝2 (cm)。立体K は **台形PBFR を底面**、高さ BC＝6 cm の **四角柱** だね。",
      hide: A_SIDE,
      add: [
        gray("A", "P"), gray("D", "Q"), gray("A", "D"), gray("A", "E"), gray("E", "R"), gray("E", "D", { dash: true }),
        gray("D", "H", { dash: true }), gray("H", "E", { dash: true }), gray("H", "S", { dash: true }),
        seg("P", "B", { id: "kPB", c: "g" }), seg("Q", "C", { id: "kQC", c: "g" }), seg("R", "F", { id: "kRF", c: "g" }), seg("S", "G", { id: "kSG", c: "g", dash: true }),
        seg("P", "R", { id: "kPR", c: "g", w: 2.2 }),
        poly(["P", "B", "F", "R"], { id: "kF", fill: "b", fo: 0.25, w: 0 }), poly(["P", "B", "C", "Q"], { id: "kT", fill: "b", fo: 0.12, w: 0 }),
        txt(83, 127, "2 cm", { id: "lAP", size: 14 }), txt(173, 127, "4 cm", { id: "lPB", size: 14 }),
        txt(113, 334, "4 cm", { id: "lER", size: 14 }), txt(205, 334, "2 cm", { id: "lRF", size: 14 }),
      ],
      eq: ["## 立体K（B をふくむ）", "PB ＝ 6 − 2 ＝ 4、RF ＝ 6 − 4 ＝ 2 (cm)", "台形PBFR が底面、高さ BC ＝ 6 の 四角柱"],
    },
    {
      cap: "AB・DC 上に AU＝DV＝4 cm の点 U・V をとる。K は **直方体 UBFR-VCGS** と **三角柱 PUR-QVS** に 分けられるよ。",
      hide: ["kF", "kT", "lPB"],
      add: [
        P("U", q.U[0], q.U[1], "U", "n", { size: 17 }), P("Vv", q.Vv[0], q.Vv[1], "V", "n", { size: 17 }),
        seg("U", "R", { id: "sUR", w: 2 }), seg("U", "Vv", { id: "sUV", w: 2 }), seg("Vv", "S", { id: "sVS", w: 2, dash: true }),
        poly(["U", "B", "F", "R"], { id: "bxF", fill: "p", fo: 0.3, w: 0 }), poly(["U", "B", "C", "Vv"], { id: "bxT", fill: "p", fo: 0.15, w: 0 }),
        poly(["P", "U", "R"], { id: "prF", fill: "b", fo: 0.3, w: 0 }), poly(["P", "U", "Vv", "Q"], { id: "prT", fill: "b", fo: 0.15, w: 0 }),
        txt(143, 152, "2", { id: "lPU", size: 15 }), txt(203, 152, "2", { id: "lUB", size: 15 }),
      ],
      eqClear: true,
      eq: ["## K を 2つに分ける", "AU ＝ DV ＝ 4 cm の点 U・V をとる", "直方体 UBFR-VCGS（UB ＝ 2、BF ＝ 6、BC ＝ 6）", "三角柱 PUR-QVS（PU ＝ 2、UR ＝ 6 の 直角三角形）"],
    },
    {
      cap: "2回目の平面EFCD は、K の中では R・F（辺EF上）と C・V・Q（辺DC上）を通る。切り口は **四角形RFCQ** だね。",
      hide: ["bxF", "bxT", "prF", "prT"],
      add: [
        poly(["R", "F", "C", "Q"], { id: "sec", fill: "y", fo: 0.4, w: 0 }),
        seg("R", "F", { id: "sRF", w: 2.4, c: "y" }), seg("F", "C", { id: "sFC", w: 2.4, c: "y" }), seg("C", "Q", { id: "sCQ", w: 2.4, c: "y" }), seg("Q", "R", { id: "sQR", w: 2.4, c: "y" }),
      ],
      eqClear: true,
      eq: ["## 2回目の平面EFCD", "K の中では R、F と C、V、Q を通る", "切り口は 四角形RFCQ"],
    },
    {
      cap: "直方体の部分は、長方形RFCV で **合同な 2つの三角柱** に分かれる。G をふくむほうは 2×6×6÷2＝**36 cm³** だよ。",
      hide: ["sec", "sRF", "sFC", "sCQ", "sQR"],
      add: [
        poly(["R", "F", "C", "Vv"], { id: "gB1", fill: "p", fo: 0.35, w: 0 }), poly(["F", "G", "C"], { id: "gB2", fill: "p", fo: 0.35, w: 0 }),
        seg("R", "Vv", { id: "sRV", w: 2.2, c: "p" }),
      ],
      together: true,
      eqClear: true,
      eq: ["## (i) 直方体の部分", "長方形RFCV で 合同な 2つの三角柱に 分かれる", "2 × 6 × 6 ÷ 2 ＝ 36 (cm³)"],
    },
    {
      cap: "三角柱の部分は R・V・Q を通る平面で切られ、G がわは **三角すい Q-RSV**。底面 △RSV は RS＝SV＝6 の直角三角形、高さ QV＝2 cm。",
      add: [
        poly(["Q", "R", "Vv"], { id: "gT1", fill: "n", fo: 0.4, w: 0 }),
        seg("Q", "R", { id: "sQR2", w: 2.2, c: "n" }), seg("Q", "Vv", { id: "sQV", w: 4, c: "n" }), txt(233, 46, "2", { id: "lQV", size: 16, c: "n" }),
        txt(272, 150, "6", { id: "lSV", size: 16, anchor: "start", c: "n" }), txt(212, 284, "6", { id: "lRS", size: 16, c: "n" }),
      ],
      eq: ["## (ii) 三角柱の部分", "G がわは 三角すい Q-RSV", "[[1|3]] × ([[1|2]] × 6 × 6) × 2 ＝ 12 (cm³)"],
    },
    {
      cap: "2つを たして 36＋12＝**48 cm³**。G をふくむ立体は、赤い面（RFCQ と △FGC）が 見えている 立体だよ。",
      hide: ["gB1", "gB2", "gT1", "sRV", "sQV", "sQR2", "lQV", "lSV", "lRS"],
      add: [
        poly(["R", "F", "C", "Q"], { id: "fin1", fill: "a", fo: 0.3, w: 0 }), poly(["F", "G", "C"], { id: "fin2", fill: "a", fo: 0.3, w: 0 }),
        seg("R", "F", { id: "fRF", c: "a", w: 2.4 }), seg("F", "C", { id: "fFC", c: "a", w: 2.4 }), seg("C", "Q", { id: "fCQ", c: "a", w: 2.4 }), seg("Q", "R", { id: "fQR", c: "a", w: 2.4 }),
      ],
      together: true,
      eqClear: true,
      eq: ["## G をふくむ立体", "36 ＋ 12 ＝ 48 (cm³)", "=> 48 cm³"],
      fin: true,
    },
    {
      cap: "**ひっかけ**：三角すいは 柱の [[1|3]]。[[1|2]]×6×6×2＝36 としないでね。直方体の部分は ちょうど **半分** だよ。",
      eq: ["// 三角すい ＝ [[1|3]] × 底面積 × 高さ（[[1|3]] を わすれない）"],
    },
    {
      cap: "**確かめ**：K は 108 cm³。のこりの部分は 直方体の半分 36 と、三角柱 36 から 三角すい 12 を ひいた 24 で 60。48＋60＝108 ✓",
      eqClear: true,
      eq: ["## 確かめ", "K ＝ (4 ＋ 2) × 6 ÷ 2 × 6 ＝ 108", "のこり ＝ 36 ＋ (2 × 6 ÷ 2 × 6 − 12) ＝ 60", "48 ＋ 60 ＝ 108 ✓"],
    },
    {
      cap: "**答案の書き方**（1）。立体K が どんな立体か書いて、U・V をとって 2つに分けよう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "立体K は、台形PBFR（PB＝4 cm、RF＝2 cm、高さ 6 cm）を底面とし、高さが BC＝6 cm の四角柱である。",
        "辺AB 上に AU＝4 cm、辺DC 上に DV＝4 cm となる点 U、V をとると、K は 直方体 UBFR-VCGS と 三角柱 PUR-QVS に分けられる。",
      ],
    },
    {
      cap: "**答案の書き方**（2）。2回目の平面が どの点を通るかを書いて、それぞれの体積を 計算しよう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "平面EFCD は、点R、F と 点C、V、Q を通る。",
        "(i) 直方体の部分は 長方形RFCV で 合同な2つの三角柱に分けられるので、G をふくむ部分は 2×6×6÷2＝36 (cm³)",
        "(ii) 三角柱の部分の G がわは 三角すい Q-RSV で、[[1|3]]×([[1|2]]×6×6)×2＝12 (cm³)",
        "よって 36＋12＝48 (cm³)",
        "=> 答え　48 cm³",
      ],
    },
  ],
};
