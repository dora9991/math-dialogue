// 1/11 中級：ストローで 正方形を たてに3個 並べた形を 横に n列 つなげる → 本数は 7n＋3
import { seg, txt } from "../../../suii/video/dsl.js";

// ── データの図（viewBox 0 0 337.2 142.8）と同じ座標。1マス 27、たて3マス ──
const S = 27, Y0 = 20.1, X0 = [20.1, 87.6, 182.1];                 // 1列・2列・3列 の 左はし
const ys = [0, 1, 2, 3].map((j) => Y0 + j * S);                    // 横の線の y（4本）
const frame = (x0, n) => [
  ...ys.map((y) => seg([x0, y], [x0 + n * S, y], { w: 2.2 })),
  ...Array.from({ length: n + 1 }, (_, i) => seg([x0 + i * S, Y0], [x0 + i * S, Y0 + 3 * S], { w: 2.2 })),
];
// ストロー 1本ずつ（すこし 内がわに 縮めて、1本ずつ 見えるように）
const g = 3.5;
const hStraws = (x0, n, id, o = {}) => ys.flatMap((y, j) => Array.from({ length: n }, (_, i) => seg([x0 + i * S + g, y], [x0 + (i + 1) * S - g, y], { id: `${id}${j}${i}`, w: 4.4, ...o })));
const vStraws = (x0, cols, id, o = {}) => cols.flatMap((i) => [0, 1, 2].map((j) => seg([x0 + i * S, Y0 + j * S + g], [x0 + i * S, Y0 + (j + 1) * S - g], { id: `${id}${i}${j}`, w: 4.4, ...o })));
const ids = (els) => els.map((e) => e.id);
// 検算：数えた本数（横 4×n、たて 3×(n＋1)）＝ 7n＋3。1列 10、2列 17、3列 24。1列 ふえるごとに 7本
const count = (n) => hStraws(0, n, "h").length + vStraws(0, Array.from({ length: n + 1 }, (_, i) => i), "v").length;
for (const n of [1, 2, 3, 4, 10]) if (count(n) !== 7 * n + 3) throw new Error("1/11：本数が 合いません");
if (count(1) !== 10 || count(2) !== 17 || count(3) !== 24 || count(4) - count(3) !== 7) throw new Error("1/11：本数が 合いません");

const H3 = hStraws(X0[2], 3, "h3", { c: "b" }), V3 = vStraws(X0[2], [0, 1, 2, 3], "v3", { c: "y" });
const V1 = vStraws(X0[0], [0, 1], "v1", { c: "y" });
const N1 = [...hStraws(X0[1], 1, "n1h", { c: "b", keep: true }), ...vStraws(X0[1], [1], "n1v", { c: "b", keep: true })];       // 1列めの 7本
const N2 = [...hStraws(X0[1] + S, 1, "n2h", { c: "p", keep: true }), ...vStraws(X0[1], [2], "n2v", { c: "p", keep: true })];   // 2列めで ふえた 7本
const L2 = vStraws(X0[1], [0], "l2v", { c: "y", keep: true });                                                     // 左はしの 3本

export default {
  key: "2027-01-11-2",
  title: "ストローでつくる格子",
  answer: "7n＋3（本）",
  view: [0, -6, 337, 160],
  steps: [
    {
      cap: "ストローで 正方形を たてに3個 並べた形を、横に 1列、2列、3列…と つなげるよ。**n列** のときの本数を、n の式で表そう。",
      add: [
        ...frame(X0[0], 1), ...frame(X0[1], 2), ...frame(X0[2], 3),
        txt(33.6, 124.1, "1列", { size: 15 }), txt(114.6, 124.1, "2列", { size: 15 }), txt(222.6, 124.1, "3列", { size: 15 }), txt(287.4, 66.6, "…", { size: 18 }),
      ],
    },
    {
      cap: "コツは、**横向き** と **たて向き** に 分けて数えること。3列の図で、横向きの ストローに 色をつけるよ。横の線は 4本、1本の線に 3本ずつ だね。",
      add: [...H3, ...ys.map((y, j) => txt(169, y + 5, "①②③④"[j], { id: "rn" + j, size: 14, c: "b" }))],
      together: true,
      eq: ["## 横向き", "3列：4本の線 × 3本 ＝ 12本"],
    },
    {
      cap: "n列なら、1本の線に **n本ずつ** 並ぶよ。だから 横向きは 4 × n ＝ **4n 本** だね。",
      hl: ids(H3),
      eq: ["n列：4 × n ＝ 4n（本）"],
    },
    {
      cap: "次は たて向き。たての線は 左から 4本（3列 より 1本 多い）。1本の線に 3本ずつ だよ。",
      add: [...V3, ...[0, 1, 2, 3].map((i) => txt(X0[2] + i * S, 11, "①②③④"[i], { id: "cn" + i, size: 14, c: "y" }))],
      together: true,
      eq: ["## たて向き", "3列：(3＋1)本の線 × 3本 ＝ 12本"],
    },
    {
      cap: "n列なら、たての線は **(n＋1)本**。たて向きは 3 × (n＋1) ＝ **3n＋3 本** だよ。",
      hl: ids(V3),
      eq: ["n列：3 × (n＋1) ＝ 3n＋3（本）"],
    },
    {
      cap: "ここが **ひっかけ**！ たての線を n本 に しないでね。1列でも たての線は **2本** あるよ。左はしの線の ぶん、1本 多いんだ。",
      add: V1,
      together: true,
      eq: ["// たての線の数 ＝ 列の数 ＋ 1"],
    },
    {
      cap: "横向きと たて向きを 合わせると、4n ＋ (3n ＋ 3) ＝ **7n ＋ 3（本）** だね。",
      eqClear: true,
      eq: ["// 横 4n 本、たて 3n＋3 本", "## 合わせる", "4n ＋ (3n ＋ 3)", "＝ 7n ＋ 3", "=> 7n＋3（本）"],
      fin: true,
    },
    {
      cap: "確かめ：n＝1 なら 7＋3＝10本、n＝2 なら 17本、n＝3 なら 24本。図を 数えた本数と ぴったり合うね。",
      add: [txt(33.6, 146, "10本", { id: "c1", size: 15, c: "a" }), txt(114.6, 146, "17本", { id: "c2", size: 15, c: "a" }), txt(222.6, 146, "24本", { id: "c3", size: 15, c: "a" })],
      eqClear: true,
      eq: ["// 答え 7n＋3（本）", "## 確かめ", "n＝1：7×1＋3 ＝ 10", "n＝2：7×2＋3 ＝ 17", "n＝3：7×3＋3 ＝ 24"],
    },
    {
      cap: "べつの見方：左はしの たて3本（黄）に、1列ごとに 横4本＋たて3本 の **7本**（緑・紫）を つけたしていく。だから 7n＋3 だよ。",
      hide: [...ids(H3), ...ids(V3), ...ids(V1), "rn0", "rn1", "rn2", "rn3", "cn0", "cn1", "cn2", "cn3"],
      add: [...L2, ...N1, ...N2],
      together: true,
      eq: ["// 2列：3 ＋ 7 ＋ 7 ＝ 17　n列：3 ＋ 7 × n ＝ 7n＋3"],
    },
  ],
};
