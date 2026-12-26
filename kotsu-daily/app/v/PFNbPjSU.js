// 1/27 中級：円柱（半径4・高さ7）から 半球（半径3）を くりぬいた立体の 投影図 → 体積（94π cm³）
//   平面図 → 底面の半径 4、立面図 → 高さ 7・半球の半径 3。112π − 18π ＝ 94π
import { seg, poly, arc, circ, ell, path, txt } from "../../../suii/video/dsl.js";

// ── データの図（viewBox 0 0 212.8 296.8）と同じ座標。1 cm ＝ 14 ──
const K = 14;
const FL = 47.6, FR = 159.6, FT = 32.2, FB = 130.2;          // 立面図の 長方形
const HC = [103.6, 32.2], PC = [103.6, 214.2];                // 半球の中心（立面図）・平面図の円の中心
const near = (a, b) => Math.abs(a - b) < 1e-6;
if (!near(FR - FL, 8 * K) || !near(FB - FT, 7 * K) || !near(145.6 - 61.6, 6 * K) || !near(PC[0], (FL + FR) / 2)) throw new Error("1/27：データの図とずれている");

// ── 検算（π の何倍か）：円柱 4²×7＝112、半球 4/3×3³÷2＝18、112−18＝94。半球 ＝ 円柱(半径3・高さ3) の 2/3
const cyl = 4 * 4 * 7, hemi = (4 / 3) * 27 / 2, ans = cyl - hemi;
let num = 0; const n = 400;                                     // 半球を 輪切りにして たす（高さ z の 切り口は 半径 √(9−z²) の円）
for (let i = 0; i < n; i++) { const z = ((i + 0.5) * 3) / n; num += (9 - z * z) * (3 / n); }
if (cyl !== 112 || Math.abs(hemi - 18) > 1e-12 || Math.abs(ans - 94) > 1e-12 || Math.abs(num - 18) > 1e-4 || Math.abs(9 * 3 * (2 / 3) - 18) > 1e-12) throw new Error("1/27：計算が合いません");

// ── 右の 見取図（同じ 1 cm ＝ 14。だ円の たて は 0.29 倍）
const MX = 322, MT = 64, MB = MT + 7 * K, RX = 4 * K, RY = 16, HX = 3 * K, HY = 12;
const mitori = [
  txt(MX, 22, "見取図", { size: 14, c: "b", id: "m0" }),
  ell([MX, MT], RX, RY, 0, 360, { id: "m1" }), ell([MX, MT], HX, HY, 0, 360, { id: "m2" }),
  ell([MX, MT], HX, HX, 180, 360, { id: "m3", dash: true }),
  seg([MX - RX, MT], [MX - RX, MB], { id: "m4" }), seg([MX + RX, MT], [MX + RX, MB], { id: "m5" }),
  ell([MX, MB], RX, RY, 180, 360, { id: "m6" }), ell([MX, MB], RX, RY, 0, 180, { id: "m7", dash: true }),
];
const ellPts = (c, rx, ry, a0, a1, k = 36) => [...Array(k + 1)].map((_, i) => { const a = ((a0 + ((a1 - a0) * i) / k) * Math.PI) / 180; return [c[0] + rx * Math.cos(a), c[1] - ry * Math.sin(a)]; });

export default {
  key: "2027-01-27-2",
  title: "投影図から体積",
  answer: "94π cm³",
  view: [0, 0, 400, 300],
  steps: [
    {
      cap: "円柱から 半球の形を くりぬいた 立体の **投影図**。上が 立面図（正面から 見た図）、下が 平面図（真上から 見た図）。**体積** を求めよう。",
      add: [
        poly([[FL, FB], [FR, FB], [FR, FT], [FL, FT]], { id: "front" }),
        arc(HC, 3 * K, 180, 360, { id: "hemi", dash: "5 4", w: 1.4 }),
        txt(181.6, 86.2, "7 cm", { size: 14 }),
        seg([61.6, 23.8], [145.6, 23.8], { w: 0.9 }), seg([61.6, 28], [61.6, 19.6], { w: 0.9 }), seg([145.6, 28], [145.6, 19.6], { w: 0.9 }), txt(103.6, 18.8, "6 cm", { size: 14 }),
        txt(30.6, 20.8, "立面図", { size: 14 }),
        circ(PC, 4 * K, { id: "pOut" }), circ(PC, 3 * K, { id: "pIn", w: 1.4 }),
        seg([FL, 277.2], [FR, 277.2], { w: 0.9 }), seg([FL, 273], [FL, 281.4], { w: 0.9 }), seg([FR, 273], [FR, 281.4], { w: 0.9 }), txt(103.6, 292.2, "8 cm", { size: 14 }),
        txt(30.6, 164.8, "平面図", { size: 14 }),
        seg([FL, 131.6], [FL, 214.2], { dash: "5 4", w: 0.6, c: "k" }), seg([FR, 131.6], [FR, 214.2], { dash: "5 4", w: 0.6, c: "k" }),
      ],
    },
    {
      cap: "見取図に すると こんな形。円柱の **上の面から**、おわんの形（**半球**）に くりぬいてあるよ。立面図の 点線の 半円が その くぼみ だね。",
      add: mitori,
      hl: ["hemi"],
    },
    {
      cap: "**平面図** の 大きい円が、円柱の 底面。直径が 8 cm だから、底面の 半径は **4 cm** だよ。",
      add: [seg(PC, [FR, PC[1]], { id: "rP", w: 2.6, c: "y" }), txt(PC[0] + 28, PC[1] - 7, "4", { id: "rPt", size: 15, c: "y" }),
        seg([MX, MB], [MX + RX, MB], { id: "rM", w: 2.6, c: "y" }), txt(MX + 28, MB - 6, "4", { id: "rMt", size: 15, c: "y" })],
      hl: ["pOut"],
      eq: ["## 長さを 読む", "円柱：底面の半径 8 ÷ 2 ＝ 4（cm）"],
    },
    {
      cap: "**立面図** から、円柱の 高さは **7 cm**。点線の 半円の 直径は 6 cm だから、半球の 半径は **3 cm** だね。",
      add: [seg(HC, [HC[0], HC[1] + 3 * K], { id: "rH", w: 2.6, c: "p" }), txt(HC[0] + 7, HC[1] + 27, "3", { id: "rHt", size: 15, c: "p", anchor: "start" }),
        seg([MX, MT], [MX + HX, MT], { id: "rH2", w: 2.6, c: "p" }), txt(MX + 21, MT - 5, "3", { id: "rH2t", size: 15, c: "p" }),
        txt(MX + RX + 6, (MT + MB) / 2 + 5, "7", { id: "h7", size: 15, anchor: "start" })],
      hl: ["hemi"],
      eq: ["円柱：高さ 7 cm", "半球：半径 6 ÷ 2 ＝ 3（cm）"],
    },
    {
      cap: "**ひっかけ**：8 cm も 6 cm も **直径**。体積の公式には **半径** を入れるよ。それに 半球は 球の **半分**。÷2 を 忘れないでね。",
      eq: ["// 直径 → 半径に なおす。半球 ＝ 球 ÷ 2"],
    },
    {
      cap: "まず くりぬく前の **円柱**。底面積 × 高さ ＝ π × 4² × 7 ＝ **112π** cm³ だよ。",
      add: [path(`M${MX - RX} ${MT}L${MX - RX} ${MB}` + ellPts([MX, MB], RX, RY, 180, 360).map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("") + `L${MX + RX} ${MT}` + ellPts([MX, MT], RX, RY, 0, 180).map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("") + "Z", { id: "fC", fill: "y", fo: 0.22, w: 0 })],
      eqClear: true,
      eq: ["## 円柱", "π × 4^{2} × 7 ＝ 112π"],
    },
    {
      cap: "くりぬいた **半球** は、半径 3 cm の 球の 半分。球の体積は [[4|3]]πr³ だから、[[4|3]] × π × 3³ ÷ 2 ＝ **18π** cm³。",
      add: [path("M" + ellPts([MX, MT], HX, HX, 180, 360).map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + ellPts([MX, MT], HX, HY, 0, 180).map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("") + "Z", { id: "fH", fill: "p", fo: 0.4, w: 0 }),
        path("M" + ellPts(HC, 3 * K, 3 * K, 180, 360).map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L") + "Z", { id: "fH2", fill: "p", fo: 0.4, w: 0 })],
      eq: ["## 半球", "[[4|3]] × π × 3^{3} ÷ 2", "＝ [[4|3]] × π × 27 ÷ 2 ＝ 18π"],
    },
    {
      cap: "立体の体積は、円柱から 半球を ひいて 112π − 18π ＝ **94π**。答えは **94π cm³** だよ。",
      eq: ["## 立体の体積", "112π − 18π ＝ 94π", "=> 94π cm³"],
      fin: true,
    },
    {
      cap: "**確かめ**：半球 18π は、半径 3 cm・高さ 3 cm の 円柱 27π の ちょうど [[2|3]]（アルキメデスが 見つけた 関係）。27π × [[2|3]] ＝ 18π で 合うね！",
      eqClear: true,
      eq: ["## 確かめ（半球 ＝ 円柱の [[2|3]]）", "半径3・高さ3 の円柱：π × 3^{2} × 3 ＝ 27π", "27π × [[2|3]] ＝ 18π ✓", "112π − 18π ＝ 94π"],
    },
  ],
};
