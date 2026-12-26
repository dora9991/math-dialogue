// b1 ② 問4(1)：6つの数から2つ選んだ積の、もっとも小さい値（−24）
import { P, seg, path, arrow, circ, txt } from "../../dsl.js";

// ── 数直線（1目もり 25。0 は x＝280）──
const NUMS = [-6, -3, -1, 0, 2, 4];
const U = 25, X0 = 280, LY = 60;
const nx = (n) => X0 + U * n;
const ticks = [];
for (let n = -10; n <= 6; n++) ticks.push(seg([nx(n), LY - 5], [nx(n), LY + 5], { w: 1.4 }));
const nid = (n) => (n < 0 ? "m" + -n : "p" + n);
// かっこ（数直線の上）
const brace = (x1, x2, y, s, o = {}) => [
  path(`M${x1} ${y + 6}L${x1} ${y}L${x2} ${y}L${x2} ${y + 6}`, { id: o.id, c: o.c }),
  txt((x1 + x2) / 2, y - 7, s, { size: 15, c: o.c, id: o.id ? o.id + "t" : undefined }),
];

// ── 積の表（上半分だけ。同じ数どうし・下半分は使わない）──
const TXc = [36, 88, 144, 200, 256, 312, 368, 424], TYr = [106, 136, 166, 196, 226, 256, 286, 316];
const tcx = (j) => (TXc[j] + TXc[j + 1]) / 2, tcy = (i) => (TYr[i] + TYr[i + 1]) / 2 + 6;
const fmtN = (v) => (v < 0 ? "−" + -v : String(v));
const prods = [];
for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) prods.push({ i, j, v: NUMS[i] * NUMS[j] });
const minP = prods.reduce((a, b) => (b.v < a.v ? b : a));
if (prods.length !== 15 || minP.v !== -24 || NUMS[minP.i] !== -6 || NUMS[minP.j] !== 4) throw new Error("答えが合わない");
// 下半分（ななめをふくむ）の かいだん形
let stair = `M${TXc[1]} ${TYr[1]}`;
for (let k = 1; k <= 6; k++) stair += `L${TXc[k + 1]} ${TYr[k]}L${TXc[k + 1]} ${TYr[k + 1]}`;
stair += `L${TXc[1]} ${TYr[7]}Z`;
const table = [
  path(stair, { fill: "k", fo: 0.16, w: 0 }),
  path(`M${TXc[0]} ${TYr[0]}H${TXc[7]}V${TYr[7]}H${TXc[0]}Z`, { c: "g", w: 1.6 }),
  ...TYr.slice(1, 7).map((y) => seg([TXc[0], y], [TXc[7], y], { c: "g", w: y === TYr[1] ? 1.6 : 1 })),
  ...TXc.slice(1, 7).map((x) => seg([x, TYr[0]], [x, TYr[7]], { c: "g", w: x === TXc[1] ? 1.6 : 1 })),
  txt(tcx(0), tcy(0), "×", { size: 16, c: "g" }),
  ...NUMS.map((n, k) => txt(tcx(k + 1), tcy(0), fmtN(n), { size: 16, c: "g" })),
  ...NUMS.map((n, k) => txt(tcx(0), tcy(k + 1), fmtN(n), { size: 16, c: "g" })),
  ...prods.map(({ i, j, v }) => txt(tcx(j + 1), tcy(i + 1), fmtN(v), { size: 16, c: v < 0 ? "p" : "g" })),
];

export default {
  key: "2-4",
  title: "2つの数の積のいちばん小さい値",
  answer: "−24",
  view: [0, 10, 460, 330],
  steps: [
    {
      cap: "6つの数 −6、−3、−1、0、2、4 から、ちがう2つを選んで **かける** よ。積が **いちばん小さく** なる選び方を さがそう。",
      add: [
        seg([nx(-10.6), LY], [nx(6.6), LY], { w: 2 }), arrow([nx(6.4), LY], [nx(6.9), LY], { w: 2 }), ...ticks,
        ...NUMS.map((n) => P(nid(n), nx(n), LY, fmtN(n), "s", { size: 17, dy: 26 })),
      ],
    },
    {
      cap: "いちばん小さい積は、**負の数** のはず。積が負になるのは、**負の数 × 正の数** のときだけだよ。",
      add: [...brace(nx(-6) - 8, nx(-1) + 8, 34, "負の数", { id: "bN", c: "p" }), ...brace(nx(2) - 8, nx(4) + 8, 34, "正の数", { id: "bP", c: "b" })],
      eq: ["## ① 積の符号", "負 × 正 → 負（−）", "負 × 負 → 正（＋）", "0 との積 → 0"],
    },
    {
      cap: "負の数は、**絶対値が大きいほど 小さい**。だから、絶対値が いちばん大きい負の数と、いちばん大きい正の数を選ぼう。",
      add: [circ([nx(-6), LY], 9, { id: "cm6", c: "a", w: 2.6 }), circ([nx(4), LY], 9, { id: "cp4", c: "a", w: 2.6 })],
      eq: ["## ② 積の絶対値を大きく", "負の数で 絶対値が最大 → −6", "正の数で 最大 → 4"],
    },
    {
      cap: "(−6) × 4 ＝ −24。これが いちばん小さい積だよ。",
      add: [txt(230, 160, "(−6) × 4 ＝ −24", { id: "fA", size: 24, c: "a" }), txt(230, 188, "負 × 正 → 負。絶対値は 6 × 4 ＝ 24", { id: "fA2", size: 15, c: "k" })],
      eq: ["(−6) × 4 ＝ −24", "=> −24"],
      fin: true,
    },
    {
      cap: "**ひっかけ**：(−6) × (−3) ＝ 18 は、絶対値は大きいけど、負 × 負 で **正の数**。いちばん小さいどころか、いちばん大きい積だよ。",
      add: [circ([nx(-3), LY], 9, { id: "cm3", c: "p", w: 2.2, dash: true }), txt(230, 250, "(−6) × (−3) ＝ ＋18", { id: "fB", size: 22, c: "p" }), txt(230, 276, "負 × 負 → 正（大きい数になる）", { id: "fB2", size: 15, c: "k" })],
      hl: ["cm6"],
      eq: ["// (−6) × (−3) ＝ ＋18（負 × 負 は 正）"],
    },
    {
      cap: "確かめ：選び方は全部で **15通り**。積を表にして、全部 見てみよう（同じ組み合わせの下半分は かかないよ）。",
      hide: ["bN", "bNt", "bP", "bPt", "cm3", "fA", "fA2", "fB", "fB2"],
      add: table,
      together: true,
      eqClear: true,
      eq: ["## 確かめ（15通りの積）"],
    },
    {
      cap: "負の積は、紫の6つ。−12、−24、−6、−12、−2、−4 のうち、いちばん小さいのは **−24**。合っているね！",
      add: [circ([tcx(minP.j + 1), tcy(minP.i + 1) - 6], 17, { id: "cAns", c: "a", w: 2.6 })],
      eq: ["負の積：−12、−24、−6、−12、−2、−4", "// いちばん小さいのは −24 ✓"],
    },
  ],
};
