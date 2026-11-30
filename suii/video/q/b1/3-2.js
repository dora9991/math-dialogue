// b1 ③ 問2：割引B は 割引A より 1400円 安い → 1日目の人数（22人）
import { seg, poly, path, txt } from "../../dsl.js";

// ── 割引の表（データの表を短くしたもの）＋「1人の料金」（問1 で求めた）──
const TX = [8, 52, 336, 492], TY = [8, 36, 68, 112, 144];
const tcx = (j) => (TX[j] + TX[j + 1]) / 2, tcy = (i) => (TY[i] + TY[i + 1]) / 2 + 5;
const rule = (i, s) => txt(TX[1] + 8, tcy(i), s, { size: 15, anchor: "start" });
const table = [
  path(`M${TX[0]} ${TY[0]}H${TX[3]}V${TY[4]}H${TX[0]}Z`, { w: 1.6 }),
  ...TY.slice(1, 4).map((y) => seg([TX[0], y], [TX[3], y], { w: 1.1 })),
  ...TX.slice(1, 3).map((x) => seg([x, TY[0]], [x, TY[4]], { w: 1.1 })),
  txt(tcx(0), tcy(0), "割引", { size: 15 }), txt(tcx(1), tcy(0), "割引のきまり（定価 1200円）", { size: 15 }), txt(tcx(2), tcy(0), "1人の料金", { size: 15 }),
  txt(tcx(0), tcy(1), "A", { size: 17 }), rule(1, "人数に関係なく 100円引き"), txt(tcx(2), tcy(1), "1100円", { size: 16 }),
  txt(tcx(0), tcy(2), "B", { size: 17 }), rule(2, "11人以上なら、11人目から 25％引き"),
  txt(tcx(2), tcy(2) - 9, "1〜10人目 1200円", { size: 14 }), txt(tcx(2), tcy(2) + 9, "11人目から 900円", { size: 14 }),
  txt(tcx(0), tcy(3), "C", { size: 17 }), rule(3, "30人以上なら、全員 30％引き"),
];

// ── x 人の帯（1人 ＝ 1マス。とちゅうは「……」で省略）──
const CW = 17, X0 = 72, H = 24, G1 = X0 + 14 * CW, G2 = G1 + 50, XE = G2 + 4 * CW;
const YA = 180, YB = 252;
const tape = (y, o = {}) => {
  let d = `M${X0} ${y}H${G1}M${X0} ${y + H}H${G1}M${G2} ${y}H${XE}M${G2} ${y + H}H${XE}`;
  for (let k = 0; k <= 14; k++) d += `M${X0 + k * CW} ${y}V${y + H}`;
  for (let k = 0; k <= 4; k++) d += `M${G2 + k * CW} ${y}V${y + H}`;
  return [path(d, { w: 1.1, id: o.id }), seg([G1, y], [G2, y], { dash: "3 4", w: 1.1 }), seg([G1, y + H], [G2, y + H], { dash: "3 4", w: 1.1 }), txt((G1 + G2) / 2, y + H / 2 + 6, "……", { size: 15 })];
};
const box = (x1, x2, y, h, fill, o = {}) => poly([[x1, y], [x2, y], [x2, y + h], [x1, y + h]], { fill, w: 0, fo: 0.3, ...o });
const brace = (x1, x2, y, dir, s, o = {}) => [
  path(`M${x1} ${y - dir * 6}L${x1} ${y}L${x2} ${y}L${x2} ${y - dir * 6}`, { id: o.id, c: o.c }),
  txt((x1 + x2) / 2, dir > 0 ? y + 18 : y - 7, s, { size: o.size || 15, c: o.c, id: o.id ? o.id + "t" : undefined }),
];
const X10 = X0 + 10 * CW;

// ── 合計の棒（A の方が 1400円 長い）──
const YS = [316, 346], SH = 22, LA = 452, LB = 392;

// ── 答えを 計算で確かめる ──
const totA = (x) => 1100 * x, totB = (x) => 1200 * 10 + 900 * (x - 10);
let sol = null;
for (let x = 11; x <= 200; x++) if (totA(x) - totB(x) === 1400) sol = x;
if (sol !== 22 || totA(22) !== 24200 || totB(22) !== 22800 || (4400 / 200) !== 22 || totB(1) !== 900 + 3000) throw new Error("答えが合わない");

export default {
  key: "3-2",
  title: "1400円安くなった1日目の人数",
  answer: "22人",
  view: [0, 0, 500, 384],
  steps: [
    {
      cap: "1日目は **割引B** を使ったら、割引A より **1400円 安く** なったよ。1人の料金は 問1 の表のとおり。人数を求めよう（11人以上）。",
      add: table,
      together: true,
    },
    {
      cap: "人数を **x 人** とするよ。割引A は 全員 1100円 だから、合計は 1100 × x ＝ **1100x 円**。",
      add: [txt(X0 - 8, YA + H / 2 + 6, "割引A", { size: 15, anchor: "end" }), box(X0, XE, YA, H, "b"), ...tape(YA),
        ...brace(X0, XE, YA - 6, -1, "x 人 × 1100円", { id: "bA" })],
      eq: ["## 人数を x 人とする", "割引A：1100 × x ＝ 1100x（円）"],
    },
    {
      cap: "割引B は、10人目までが 1200円、**11人目からの (x − 10) 人** が 900円 だよ。",
      add: [txt(X0 - 8, YB + H / 2 + 6, "割引B", { size: 15, anchor: "end" }), box(X0, X10, YB, H, "y"), box(X10, XE, YB, H, "p", { fo: 0.22 }), ...tape(YB),
        ...brace(X0, X10, YB - 6, -1, "10人 × 1200円", { id: "bB1", size: 14 }), ...brace(X10, XE, YB - 6, -1, "(x − 10) 人 × 900円", { id: "bB2", size: 14 })],
      eq: ["割引B：1200 × 10 ＋ 900(x − 10)"],
    },
    {
      cap: "かっこをはずして整理すると、12000 ＋ 900x − 9000 ＝ **900x ＋ 3000（円）** だね。",
      eq: ["＝ 12000 ＋ 900x − 9000", "＝ 900x ＋ 3000（円）"],
    },
    {
      cap: "B の方が 1400円 安い。つまり **A の合計 − B の合計 ＝ 1400** だよ。",
      add: [
        txt(X0 - 8, YS[0] + SH / 2 + 5, "Aの合計", { size: 14, anchor: "end" }), box(X0, LA, YS[0], SH, "b", { w: 1.4, id: "sA" }), txt((X0 + LA) / 2, YS[0] + SH / 2 + 6, "1100x 円", { size: 15 }),
        txt(X0 - 8, YS[1] + SH / 2 + 5, "Bの合計", { size: 14, anchor: "end" }), box(X0, LB, YS[1], SH, "p", { w: 1.4, fo: 0.22, id: "sB" }), txt((X0 + LB) / 2, YS[1] + SH / 2 + 6, "900x ＋ 3000 円", { size: 15 }),
        poly([[LB, YS[1]], [LA, YS[1]], [LA, YS[1] + SH], [LB, YS[1] + SH]], { id: "dif", c: "a", dash: true }), txt((LB + LA) / 2, YS[1] + SH / 2 + 6, "1400円", { size: 14, c: "a", id: "dift" }),
      ],
      eqClear: true,
      eq: ["## 方程式（高い方 − 安い方 ＝ 1400）", "1100x − (900x ＋ 3000) ＝ 1400"],
    },
    {
      cap: "**ひっかけ**：かっこの前が − だから、−(900x ＋ 3000) ＝ −900x **− 3000**。3000 の符号も かわるよ。",
      eq: ["1100x − 900x − 3000 ＝ 1400", "// − 3000 を ＋ 3000 にしない"],
    },
    {
      cap: "x の項をまとめて、−3000 を移項しよう。",
      eq: ["200x − 3000 ＝ 1400", "200x ＝ 4400", "x ＝ 22"],
    },
    {
      cap: "x ＝ 22 は「11人以上」に合うね。1日目の人数は **22人** だよ。",
      eq: ["// 11人以上 に合う", "=> 22人"],
      fin: true,
    },
    {
      cap: "確かめ：22人なら A は 1100 × 22 ＝ 24200円、B は 12000 ＋ 900 × 12 ＝ 22800円。差は 1400円。ぴったり！",
      hl: ["dif", "dift"],
      eq: ["// A 24200 − B 22800 ＝ 1400 ✓"],
    },
  ],
};
