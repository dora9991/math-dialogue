// 1/12 初級：y は x に比例、x＝4 のとき y＝−10。y＝15 のときの x（まず比例定数 a を求める）
import { seg, poly, path, txt } from "../../../suii/video/dsl.js";

// ── 式をトークンごとに置く道具（分数も かける）──────────────
// 文字列＝ふつうの字。{n,d,s}＝分数（s は前につく符号）。{t,g,c}＝字・前のすきま・色
const CW = { "(": 0.36, ")": 0.36, ".": 0.3, "＋": 1, "＝": 1, "−": 0.62 };
const tw = (s, z) => [...s].reduce((a, ch) => a + (CW[ch] ?? 0.58) * z, 0);
function row(id, cx, y, toks, o = {}) {
  const z = o.size || 30, fz = z * 0.8, gap = o.gap ?? z * 0.32, ax = y - 0.3 * z;
  const T = toks.map((t) => (typeof t === "string" ? { t } : t));
  const sw = (t) => (t.s ? tw(t.s, z) + z * 0.05 : 0);
  const W = T.map((t) => (t.n != null ? Math.max(tw(t.n, fz), tw(t.d, fz)) + fz * 0.5 + sw(t) : tw(t.t, z)));
  const G = T.map((t, i) => (i === 0 ? 0 : t.g ?? gap));
  let x = cx - (W.reduce((a, b) => a + b, 0) + G.reduce((a, b) => a + b, 0)) / 2;
  const els = [], X = [];
  T.forEach((t, i) => {
    const cc = t.c || o.c ? { c: t.c || o.c } : {};
    x += G[i]; X.push(x + W[i] / 2);
    if (t.n != null) {
      const bx = x + sw(t), bc = (bx + x + W[i]) / 2;
      if (t.s) els.push(txt(x + tw(t.s, z) / 2, y, t.s, { size: z, id: `${id}${i}s`, ...cc }));
      els.push(txt(bc, ax - 0.2 * fz, t.n, { size: fz, id: `${id}${i}n`, ...cc }));
      els.push(seg([bx + fz * 0.12, ax], [x + W[i] - fz * 0.12, ax], { id: `${id}${i}b`, w: 2.2, ...cc }));
      els.push(txt(bc, ax + 0.95 * fz, t.d, { size: fz, id: `${id}${i}d`, ...cc }));
    } else els.push(txt(X[i], y, t.t, { size: z, id: `${id}${i}`, ...cc }));
    x += W[i];
  });
  return { els, X };
}

// ── 答えを JS で 2通りに確かめる ──
const a = -10 / 4, x1 = 15 / a, k = 15 / -10;            // 式から／何倍かから
if (a !== -2.5 || x1 !== -6 || 4 * k !== -6 || a * -6 !== 15) throw new Error("答えが合わない");

// ── 表 ─────────────────────────────
const TX = [74, 164, 268, 372], TY = [100, 154, 208];
const cx = (j) => (TX[j] + TX[j + 1]) / 2, cy = (i) => (TY[i] + TY[i + 1]) / 2;
const cell = (i, j, s, o = {}) => txt(cx(j), cy(i) + 9, s, { size: 26, ...o });
const box = (j, o) => poly([[TX[j], TY[0]], [TX[j + 1], TY[0]], [TX[j + 1], TY[2]], [TX[j], TY[2]]], { w: 0, fo: 0.18, ...o });
const r1 = (v) => Math.round(v * 10) / 10;
// 表の上（下）を またぐ 矢じるし：x1 → x2、y0 から yt へ ふくらむ
const hop = (id, x1, x2, y0, yt) => [
  path(`M${r1(x1)} ${y0}C${r1(x1)} ${yt} ${r1(x2)} ${yt} ${r1(x2)} ${y0}`, { id, c: "p" }),
  path(`M${r1(x2 - 5)} ${y0 + (yt < y0 ? -7 : 7)}L${r1(x2)} ${y0}L${r1(x2 + 5)} ${y0 + (yt < y0 ? -7 : 7)}`, { id: id + "h", c: "p", w: 2 }),
];
const F1 = row("f", 220, 316, ["y", "＝", "ax"], { size: 30 });
const F2 = row("k", 220, 316, ["y", "＝", { s: "−", n: "5", d: "2" }, { t: "x", g: 2 }], { size: 30 });

export default {
  key: "2027-01-12-1",
  title: "比例の式からxを求める",
  answer: "x＝−6",
  view: [0, 0, 440, 338],
  steps: [
    {
      cap: "y は x に比例し、x＝4 のとき y＝−10。y＝15 になる x を 求めるよ。表に まとめてみよう。",
      add: [
        txt(220, 34, "y は x に比例する", { size: 20, bold: false }),
        poly([[TX[0], TY[0]], [TX[3], TY[0]], [TX[3], TY[2]], [TX[0], TY[2]]], { w: 1.8 }),
        seg([TX[0], TY[1]], [TX[3], TY[1]], { w: 1.4 }), seg([TX[1], TY[0]], [TX[1], TY[2]], { w: 1.4 }), seg([TX[2], TY[0]], [TX[2], TY[2]], { w: 1.4 }),
        cell(0, 0, "x"), cell(1, 0, "y"), cell(0, 1, "4"), cell(1, 1, "−10"), cell(0, 2, "？", { id: "q" }), cell(1, 2, "15"),
      ],
      eq: ["## 比例の式", "y ＝ ax（a は 比例定数）"],
    },
    {
      cap: "比例だから 式は **y＝ax**。まず x＝4、y＝−10 を 代入して、**比例定数 a** を 求めよう。",
      add: [box(1, { id: "c1", fill: "b" }), ...F1.els],
      eq: ["## ① a を求める", "−10 ＝ a × 4", "a ＝ −10 ÷ 4 ＝ −[[5|2]]"],
    },
    {
      cap: "**ひっかけ**：a を 4÷(−10) と 逆に しないでね。y＝ax だから、a は **y÷x** だよ。",
      hl: ["f2"],
      eq: ["// a ＝ y ÷ x（x ÷ y は まちがい）"],
    },
    {
      cap: "a＝−[[5|2]] だから、式は y＝−[[5|2]]x。この式に **y＝15** を 代入しよう。",
      hide: ["c1", ...F1.els.map((e) => e.id)],
      add: [...F2.els, box(2, { id: "c2", fill: "y" })],
      eqClear: true,
      eq: ["## ② y＝15 を代入", "y ＝ −[[5|2]]x", "15 ＝ −[[5|2]]x"],
    },
    {
      cap: "両辺に −[[5|2]] の逆数 −[[2|5]] を かけると、x＝15×(−[[2|5]])＝**−6**。",
      hide: ["q"],
      add: [cell(0, 2, "−6", { id: "ans", c: "a" })],
      eq: ["x ＝ 15 × (−[[2|5]])", "x ＝ −6", "=> x＝−6"],
      fin: true,
    },
    {
      cap: "**確かめ**：x が 4 → −6 で −1.5 倍、y も −10 → 15 で −1.5 倍。比例だから 同じ倍率で 合っているね。",
      hide: ["c2"],
      add: [...hop("h1", cx(1), cx(2), TY[0] - 4, TY[0] - 38), txt(cx(1) + 52, TY[0] - 34, "×(−1.5)", { id: "h1t", size: 17, c: "p" }),
        ...hop("h2", cx(1), cx(2), TY[2] + 4, TY[2] + 38), txt(cx(1) + 52, TY[2] + 52, "×(−1.5)", { id: "h2t", size: 17, c: "p" })],
      eqClear: true,
      eq: ["## 確かめ", "y ＝ −[[5|2]] × (−6) ＝ 15　{{OK}}", "// a が 負 → x と y の 符号は 反対"],
    },
  ],
};
