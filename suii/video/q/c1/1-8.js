// c1 ① 問8：不等式 2a−b＜12 の意味（左辺の読み方 × 不等号の読み方 の 表で、4つを1つずつ確かめる）
import { seg, poly, path, circ, txt } from "../../dsl.js";

// ── 式をトークンごとに置く道具 ──────────────
const CW = { "(": 0.36, ")": 0.36, ".": 0.3, ",": 0.3, "＋": 1, "＝": 1, "＜": 1, "−": 0.62 };
const tw = (s, z) => [...s].reduce((a, ch) => a + (CW[ch] ?? 0.58) * z, 0);
function row(id, cx, y, toks, o = {}) {
  const z = o.size || 30, gap = o.gap ?? z * 0.32;
  const W = toks.map((t) => tw(t, z)), tot = W.reduce((a, b) => a + b, 0) + gap * (toks.length - 1);
  let x = cx - tot / 2;
  const els = [], X = [], L = [], R = [];
  toks.forEach((t, i) => {
    if (i) x += gap;
    X.push(x + W[i] / 2); L.push(x); R.push(x + W[i]);
    els.push(txt(x + W[i] / 2, y, t, { size: z, id: `${id}${i}` }));
    x += W[i];
  });
  return { els, X, L, R };
}
// 下かっこ
const r1 = (v) => Math.round(v * 10) / 10;
function ub(id, x1, x2, y, o = {}) {
  const h = 7, m = r1((x1 + x2) / 2);
  [x1, x2] = [r1(x1), r1(x2)];
  return path(`M${x1} ${y}Q${x1} ${y + h} ${x1 + h} ${y + h}L${m - h} ${y + h}Q${m} ${y + h} ${m} ${y + 2 * h}Q${m} ${y + h} ${m + h} ${y + h}L${x2 - h} ${y + h}Q${x2} ${y + h} ${x2} ${y}`, { id, ...o });
}

// ── 図：不等式と、2×2 の表 ─────────────────────────
const E = row("e", 220, 54, ["2a", "−", "b", "＜", "12"], { size: 36 });
const XS = [14, 226, 328, 430], YS = [92, 144, 214, 284];       // 表の たて線・よこ線
const cx = (j) => (XS[j] + XS[j + 1]) / 2, cy = (i) => (YS[i] + YS[i + 1]) / 2;
const frame = [
  poly([[XS[0], YS[1]], [XS[3], YS[1]], [XS[3], YS[3]], [XS[0], YS[3]]], { id: "fr", c: "g", w: 1.6 }),
  seg([XS[1], YS[0]], [XS[1], YS[3]], { id: "v1", c: "g", w: 1.6 }),
  seg([XS[2], YS[0]], [XS[2], YS[3]], { id: "v2", c: "g", w: 1.6 }),
  seg([XS[3], YS[0]], [XS[3], YS[1]], { id: "v3", c: "g", w: 1.6 }),
  seg([XS[1], YS[0]], [XS[3], YS[0]], { id: "h0", c: "g", w: 1.6 }),
  seg([XS[0], YS[2]], [XS[3], YS[2]], { id: "h2", c: "g", w: 1.6 }),
];
const rowHead = (i, f, s) => [
  txt(cx(0), cy(i + 1) - 4, f, { id: "rh" + i, size: 24 }),
  txt(cx(0), cy(i + 1) + 22, s, { id: "rs" + i, size: 14, bold: false }),
];
const colHead = (j, s, f) => [
  txt(cx(j + 1), YS[0] + 22, s, { id: "ch" + j, size: 18 }),
  txt(cx(j + 1), YS[0] + 44, f, { id: "cf" + j, size: 16, bold: false }),
];
// 選択肢の番号（まる囲み）と ○×（i：行、j：列）
const choice = (n, i, j, ok) => {
  const x = cx(j + 1), y = cy(i + 1);
  return [
    circ([x - 20, y], 15, { id: "cc" + n, c: "g", w: 1.6 }),
    txt(x - 20, y + 7, String(n), { id: "cn" + n, size: 20, c: "g" }),
    txt(x + 20, y + 10, ok ? "○" : "×", { id: "ok" + n, size: 28, c: ok ? "a" : "k" }),
  ];
};

export default {
  key: "1-8",
  title: "不等式の意味を読む",
  answer: "2（a の2倍から b をひいた差は、12未満である）",
  view: [0, 0, 440, 296],
  steps: [
    {
      cap: "不等式 2a−b＜12 の意味を えらぶよ。**左辺の 2a−b** と、**不等号の ＜** を 1つずつ 読もう。",
      add: E.els,
      together: true,
    },
    {
      cap: "2a は a の **2倍**。だから 2a−b は「**a の2倍から b をひいた差**」だね。表の 上の行に 書くよ。",
      add: [ub("u0", E.L[0], E.R[2], 64), ...frame, ...rowHead(0, "2a − b", "a の2倍から b をひいた差")],
      eq: ["## 左辺を読む", "2a − b → a の2倍から b をひいた差"],
    },
    {
      cap: "「a から b をひいた差の2倍」は、先に a−b を計算して 2倍するから **2(a−b)**。2a−b とは ちがう式だよ。",
      add: rowHead(1, "2(a − b)", "a から b をひいた差の2倍"),
      eq: ["a から b をひいた差の2倍 → 2(a − b)"],
    },
    {
      cap: "次に不等号。＜ は 12 を **ふくまない** から「12**未満**」。12 を ふくむ「12**以下**」は ≦ を使うよ。",
      hl: ["e3"],
      add: [...colHead(0, "12以下", "≦ 12"), ...colHead(1, "12未満", "＜ 12")],
      eq: ["## 不等号を読む", "＜ 12 → 12未満（12 は入らない）", "≦ 12 → 12以下（12 も入る）"],
    },
    {
      cap: "では 1つずつ確かめよう。1 は「a の2倍から b をひいた差は、12**以下**」。式は 2a−b≦12 だから ×。",
      add: choice(1, 0, 0, false),
      eq: ["## 選択肢を確かめる", "1　2a − b ≦ 12　×（以下）"],
    },
    {
      cap: "2 は「a の2倍から b をひいた差は、12**未満**」。式は 2a−b＜12。問題の不等式と 同じだから ○ だね。",
      add: choice(2, 0, 1, true),
      eq: ["2　2a − b ＜ 12　{{○}}"],
    },
    {
      cap: "3 は「a から b をひいた差の2倍は、12以下」。式は 2(a−b)≦12 だから ×。",
      add: choice(3, 1, 0, false),
      eq: ["3　2(a − b) ≦ 12　×"],
    },
    {
      cap: "4 は「a から b をひいた差の2倍は、12未満」。式は 2(a−b)＜12。不等号は 同じでも、**左辺が ちがう** から ×。",
      add: choice(4, 1, 1, false),
      eq: ["4　2(a − b) ＜ 12　×（左辺がちがう）"],
    },
    {
      cap: "正しいのは **2**「a の2倍から b をひいた差は、12未満である」だよ。",
      add: [poly([[XS[2] + 4, YS[1] + 4], [XS[3] - 4, YS[1] + 4], [XS[3] - 4, YS[2] - 4], [XS[2] + 4, YS[2] - 4]], { id: "ans", c: "a", w: 3 })],
      eq: ["=> 2"],
      fin: true,
    },
  ],
};
