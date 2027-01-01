// 1/10 中級：10人の記録（1人は a 回で 読めない）。中央値 25.5回 → a＝26 → 平均値 25回
import { poly, txt } from "../../../suii/video/dsl.js";

// ── カード（1人の記録）。横に 40 ずつ（幅 34）──
const CW = 34, CH = 32, STEP = 40, XA = 30;
const card = (x, y, s, id, o = {}) => [
  poly([[x, y], [x + CW, y], [x + CW, y + CH], [x, y + CH]], { id: id + "r", w: 1.6, ...(o.fill ? { fill: o.fill, fo: 0.25 } : {}), ...(o.c ? { c: o.c } : {}) }),
  txt(x + CW / 2, y + CH / 2 + 6, String(s), { id: id + "t", size: 17, ...(o.c ? { c: o.c } : {}) }),
];
const box = (x, y, id, c = "p") => poly([[x - 4, y - 4], [x + CW + 4, y - 4], [x + CW + 4, y + CH + 4], [x - 4, y + CH + 4]], { id, c, w: 3 });
const YA = 26, YB = 106, YC = 216, XB = XA + STEP / 2;
const REC = [22, 28, 19, 31, "a", 25, 17, 28, 24, 30];
const KNOWN = REC.filter((v) => v !== "a").sort((p, q) => p - q);
// 検算：中央値（5番目と6番目の平均）を a で 調べる。25.5 になるのは a＝26 だけ（整数 0〜60 で）。平均値 25
const med = (a) => { const s = [...KNOWN, a].sort((p, q) => p - q); return (s[4] + s[5]) / 2; };
const sols = Array.from({ length: 61 }, (_, a) => a).filter((a) => med(a) === 25.5);
const sum9 = KNOWN.reduce((s, v) => s + v, 0);
if (KNOWN.join() !== "17,19,22,24,25,28,28,30,31" || sols.join() !== "26" || med(20) !== 24.5 || med(29) !== 26.5 || sum9 !== 224 || (sum9 + 26) / 10 !== 25)
  throw new Error("1/10：計算が 合いません");
const SORT10 = [...KNOWN, 26].sort((p, q) => p - q);

export default {
  key: "2027-01-10-2",
  title: "読めない記録と中央値",
  answer: "25回",
  view: [0, 0, 440, 262],
  steps: [
    {
      cap: "10人の 上体起こしの記録だよ。1人の記録 a は 読めない。中央値が 25.5回 のとき、10人の **平均値** を求めよう。",
      add: [txt(XA, 18, "記録（回）", { size: 14, anchor: "start" }), ...REC.flatMap((v, i) => card(XA + i * STEP, YA, v, "A" + i, v === "a" ? { c: "y" } : {}))],
    },
    {
      cap: "平均値には a が いるね。まず 中央値から a を 決めよう。a 以外の 9人を **小さい順** に 並べるよ。",
      add: [txt(XA, 98, "a 以外の 9人を 小さい順に", { id: "lb", size: 14, anchor: "start", c: "b" }), ...KNOWN.flatMap((v, i) => card(XB + i * STEP, YB, v, "B" + i, { c: "b" }))],
      eq: ["## 小さい順（a 以外の 9人）", "17, 19, 22, 24, 25, 28, 28, 30, 31"],
    },
    {
      cap: "10人の中央値は、まん中の 2人、つまり **5番目と 6番目の 平均** だよ。人数が 偶数だからね。",
      add: [
        txt(XA, 188, "10人を 小さい順に", { id: "lc", size: 14, anchor: "start" }),
        ...Array.from({ length: 10 }, (_, i) => txt(XA + i * STEP + CW / 2, YC - 8, String(i + 1), { id: "n" + i, size: 14, c: i === 4 || i === 5 ? "y" : "k" })),
        ...Array.from({ length: 10 }, (_, i) => poly([[XA + i * STEP, YC], [XA + i * STEP + CW, YC], [XA + i * STEP + CW, YC + CH], [XA + i * STEP, YC + CH]], { id: "s" + i, w: 1.4, dash: "4 3", c: i === 4 || i === 5 ? "y" : "k" })),
      ],
      together: true,
      eq: ["## 10人の 中央値", "(5番目 ＋ 6番目) ÷ 2"],
    },
    {
      cap: "a が **24 以下** なら、a は 24 より 前に 入る。5番目と6番目は 24 と 25 で、中央値は 24.5。合わないね。",
      add: [box(XB + 3 * STEP, YB, "h1"), box(XB + 4 * STEP, YB, "h2")],
      together: true,
      eq: ["## a は どこに 入る？", "a ≦ 24 → 24 と 25 → 24.5 ✗"],
    },
    {
      cap: "a が **28 以上** なら、a は 28 より うしろ。5番目と6番目は 25 と 28 で、中央値は 26.5。これも 合わない。",
      hide: ["h1", "h2"],
      add: [box(XB + 4 * STEP, YB, "h3"), box(XB + 5 * STEP, YB, "h4")],
      together: true,
      eq: ["a ≧ 28 → 25 と 28 → 26.5 ✗"],
    },
    {
      cap: "だから a は 24 と 28 の あいだ。5番目と6番目は **25 と a** だね。(25 ＋ a) ÷ 2 ＝ 25.5 から、a ＝ 26 だよ。",
      hide: ["h3", "h4"],
      add: SORT10.flatMap((v, i) => card(XA + i * STEP, YC, v, "C" + i, i === 5 ? { c: "a", fill: "a" } : i === 4 ? { c: "y" } : {})),
      eq: ["24 ＜ a ＜ 28 → 5番目・6番目は 25 と a", "(25 ＋ a) ÷ 2 ＝ 25.5", "25 ＋ a ＝ 51　a ＝ 26"],
    },
    {
      cap: "平均値 ＝ 合計 ÷ 人数。9人の合計は 224回。a＝26 を たして 250回。10人で わると **25回** だよ。",
      eqClear: true,
      eq: ["// a ＝ 26（24 と 28 の あいだ ✓）", "## 平均値", "17＋19＋22＋24＋25＋28＋28＋30＋31 ＝ 224", "(224 ＋ 26) ÷ 10 ＝ 25", "=> 25回"],
      fin: true,
    },
    {
      cap: "ここが **ひっかけ**！ 聞かれているのは 平均値。a＝26 や 中央値 25.5 を 答えに しないでね。わる数は 9 でなく **10人** だよ。",
      eq: ["// 答えは 平均値。a ＝ 26 でも 25.5 でもない", "// 合計 ÷ 10（9 で わらない）"],
    },
    {
      cap: "確かめ：26 を 入れて 並べると、5番目は 25、6番目は 26。(25 ＋ 26) ÷ 2 ＝ 25.5 で、中央値も ぴったり合うね。",
      add: [box(XA + 4 * STEP, YC, "h5", "y"), box(XA + 5 * STEP, YC, "h6", "y")],
      together: true,
      eqClear: true,
      eq: ["// 答え 25回", "## 確かめ", "17, 19, 22, 24, {{25}}, {{26}}, 28, 28, 30, 31", "中央値 (25 ＋ 26) ÷ 2 ＝ 25.5 ✓", "平均値 250 ÷ 10 ＝ 25 ✓"],
    },
  ],
};
