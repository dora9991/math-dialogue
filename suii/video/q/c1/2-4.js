// c1 ② 問4(1)：基準からのちがい → いちばん長い記録と いちばん短い記録の差（9.8 m）
import { P, seg, poly, path, arrow, circ, txt } from "../../dsl.js";

// ── データ（わくの中）──
const NAMES = ["A", "B", "C", "D", "E", "F"], DIF = [3.6, -4.5, 1.7, -6.2, 2.3, 0.7];
const fmtN = (v) => (v > 0 ? "＋" + v : v < 0 ? "−" + -v : "0");
// ── 答えを 2通りで確かめる ──
const r1 = (v) => Math.round(v * 10) / 10;
const iMax = DIF.indexOf(Math.max(...DIF)), iMin = DIF.indexOf(Math.min(...DIF));
const ans1 = r1(DIF[iMax] - DIF[iMin]);
const base = 20, ans2 = r1((base + DIF[iMax]) - (base + DIF[iMin]));     // 基準を 20 m としても 差は同じ
if (NAMES[iMax] !== "A" || NAMES[iMin] !== "D" || ans1 !== 9.8 || ans2 !== 9.8) throw new Error("答えが合わない");

// ── 表（わくの中を 横に ならべたもの）──
const TX = [10, 110, 168, 226, 284, 342, 400, 458], TY = [14, 46, 78];
const tcx = (j) => (TX[j] + TX[j + 1]) / 2, tcy = (i) => (TY[i] + TY[i + 1]) / 2 + 6;
const table = [
  poly([[TX[0], TY[0]], [TX[7], TY[0]], [TX[7], TY[2]], [TX[0], TY[2]]], { w: 1.6 }),
  seg([TX[0], TY[1]], [TX[7], TY[1]], { w: 1.2 }),
  ...TX.slice(1, 7).map((x) => seg([x, TY[0]], [x, TY[2]], { w: 1.2 })),
  txt(tcx(0), tcy(0), "生徒", { size: 15 }), txt(tcx(0), tcy(1), "ちがい(m)", { size: 14 }),
  ...NAMES.map((s, k) => txt(tcx(k + 1), tcy(0), s, { size: 16 })),
  ...DIF.map((v, k) => txt(tcx(k + 1), tcy(1), fmtN(v), { size: 16, id: "v" + NAMES[k] })),
  txt(TX[0], 104, "6人の記録の平均値：24.8 m", { size: 14, anchor: "start", c: "k" }),
];
// ── 数直線（1 m ＝ 40。0（基準）は x＝300）──
const U = 40, X0 = 300, LY = 200, nx = (v) => X0 + U * v;
const ticks = [];
for (let n = -7; n <= 4; n++) ticks.push(seg([nx(n), LY - 5], [nx(n), LY + 5], { w: 1.3, c: "k" }), txt(nx(n), LY + 22, n < 0 ? "−" + -n : String(n), { size: 14, c: "k" }));
// かっこ（数直線の下。線の方へ 6 だけ立ち上がる）
const brace = (x1, x2, y, s, o = {}) => [
  path(`M${x1} ${y - 6}L${x1} ${y}L${x2} ${y}L${x2} ${y - 6}`, { id: o.id, c: o.c }),
  txt((x1 + x2) / 2, y + 18, s, { size: o.size || 15, c: o.c, id: o.id ? o.id + "t" : undefined }),
];

export default {
  key: "2-4",
  title: "基準とのちがいから記録の差",
  answer: "9.8 m",
  view: [0, 4, 476, 304],
  steps: [
    {
      cap: "6人の記録を、**基準** からの ちがいで表しているよ。＋は基準より長い、−は短い。いちばん長い記録と、いちばん短い記録の **差** を求めよう。",
      add: table,
    },
    {
      cap: "ちがいを **数直線** に表そう。0 が基準の記録。右へいくほど 長い記録、左へいくほど 短い記録だよ。",
      add: [
        seg([nx(-7.4), LY], [nx(4.2), LY], { w: 2 }), arrow([nx(4.1), LY], [nx(4.35), LY], { w: 2 }), ...ticks,
        txt(nx(0), LY - 34, "基準", { size: 15, c: "b", id: "kij" }),
        arrow([nx(1.2), 128], [nx(3.6), 128], { id: "rl", c: "k" }), txt(nx(2.4), 122, "長い", { size: 14, c: "k", id: "rlt" }),
        arrow([nx(-1.2), 128], [nx(-3.6), 128], { id: "ll", c: "k" }), txt(nx(-2.4), 122, "短い", { size: 14, c: "k", id: "llt" }),
      ],
      together: true,
      eq: ["## 数直線に表す", "0 ＝ 基準の記録", "// 右ほど長い・左ほど短い"],
    },
    {
      cap: "6人の ちがいを、点で うってみよう。A は ＋3.6、D は −6.2 …… の所だよ。",
      add: NAMES.map((s, k) => P(s, nx(DIF[k]), LY, s, "n", { size: 16, dy: -10 })),
    },
    {
      cap: "いちばん長いのは、いちばん **右** の A（＋3.6）。いちばん短いのは、いちばん **左** の D（−6.2）だね。",
      add: [circ([nx(DIF[iMax]), LY], 9, { id: "cA", c: "a", w: 2.4 }), circ([nx(DIF[iMin]), LY], 9, { id: "cD", c: "a", w: 2.4 })],
      hl: ["vA", "vD"],
      eq: ["## いちばん長い・短い", "いちばん長い：A（＋3.6）", "いちばん短い：D（−6.2）", "// 負の数は 絶対値が大きいほど小さい（−6.2 ＜ −4.5）"],
    },
    {
      cap: "差は、数直線の上の **きょり**。D から 0 までが 6.2、0 から A までが 3.6。あわせて 9.8 だよ。",
      add: [...brace(nx(-6.2), nx(0), LY + 46, "6.2", { id: "b1" }), ...brace(nx(0), nx(3.6), LY + 46, "3.6", { id: "b2" }), ...brace(nx(-6.2), nx(3.6), LY + 86, "9.8 m", { id: "b3", c: "a", size: 17 })],
      eqClear: true,
      eq: ["## 差（大きい方 − 小さい方）", "(＋3.6) − (−6.2)", "＝ 3.6 ＋ 6.2", "＝ 9.8", "=> 9.8 m"],
      fin: true,
    },
    {
      cap: "**ひっかけ**：3.6 − 6.2 ＝ −2.6 にしないでね。**負の数をひく** のは、正の数をたすのと同じ。−(−6.2) は ＋6.2 だよ。",
      hl: ["b3"],
      eq: ["// 3.6 − 6.2 ＝ −2.6 は まちがい"],
    },
    {
      cap: "平均値 24.8 m は 使わなくていいの？ 記録 ＝ 基準 ＋ ちがい。**基準は 2人とも同じ** だから、差を出すときは 消えるんだ。",
      eq: ["// 記録 ＝ 基準 ＋ ちがい", "// 差：(基準＋3.6) − (基準−6.2) ＝ 3.6＋6.2"],
    },
    {
      cap: "確かめ：たとえば 基準が 20 m なら、A は 23.6 m、D は 13.8 m。23.6 − 13.8 ＝ 9.8。基準が何 m でも、差は **9.8 m** だね！",
      eq: ["// 基準 20 m なら 23.6 − 13.8 ＝ 9.8 ✓"],
    },
  ],
};
