// 1/17 初級：−2.6, −8/3, −18/7, −21/8 のうち もっとも大きい数（小数になおして 数直線でくらべる）
import { seg, arrow, txt, dot, circ } from "../../../suii/video/dsl.js";

// ── 式をトークンごとに置く道具（分数も かける）──────────────
// 文字列＝ふつうの字。{n,d,s}＝分数（s は前につく符号）。{t,g,c}＝字・前のすきま・色
const CW = { ".": 0.3, "＋": 1, "＝": 1, "−": 0.62, "…": 1 };
const tw = (s, z) => [...s].reduce((a, ch) => a + (CW[ch] ?? 0.58) * z, 0);
function row(id, cx, y, toks, o = {}) {
  const z = o.size || 30, fz = z * 0.8, gap = o.gap ?? z * 0.32, ax = y - 0.3 * z, cc = o.c ? { c: o.c } : {};
  const T = toks.map((t) => (typeof t === "string" ? { t } : t));
  const sw = (t) => (t.s ? tw(t.s, z) + z * 0.05 : 0);
  const W = T.map((t) => (t.n != null ? Math.max(tw(t.n, fz), tw(t.d, fz)) + fz * 0.5 + sw(t) : tw(t.t, z)));
  const G = T.map((t, i) => (i === 0 ? 0 : t.g ?? gap));
  let x = cx - (W.reduce((a, b) => a + b, 0) + G.reduce((a, b) => a + b, 0)) / 2;
  const els = [], X = [];
  T.forEach((t, i) => {
    x += G[i]; X.push(x + W[i] / 2);
    if (t.n != null) {
      const bx = x + sw(t), bc = (bx + x + W[i]) / 2;
      if (t.s) els.push(txt(x + tw(t.s, z) / 2, y, t.s, { size: z, id: `${id}${i}s`, ...cc }));
      els.push(txt(bc, ax - 0.2 * fz, t.n, { size: fz, id: `${id}${i}n`, ...cc }));
      els.push(seg([bx + fz * 0.12, ax], [x + W[i] - fz * 0.12, ax], { id: `${id}${i}b`, w: 2, ...cc }));
      els.push(txt(bc, ax + 0.95 * fz, t.d, { size: fz, id: `${id}${i}d`, ...cc }));
    } else els.push(txt(X[i], y, t.t, { size: z, id: `${id}${i}`, ...cc }));
    x += W[i];
  });
  return { els, X, ax };
}

// ── 答えを JS で確かめる（大きい順に ならべる）──
const vals = { "−2.6": -2.6, "−8/3": -8 / 3, "−18/7": -18 / 7, "−21/8": -21 / 8 };
const order = Object.entries(vals).sort((a, b) => a[1] - b[1]).map((e) => e[0]);
if (order.join() !== "−8/3,−21/8,−2.6,−18/7") throw new Error("大小が合わない");

// ── 図 ─────────────────────────────
const top = row("q", 220, 82, ["−2.6", { s: "−", n: "8", d: "3" }, { s: "−", n: "18", d: "7" }, { s: "−", n: "21", d: "8" }], { size: 30, gap: 52 });
const NY = 222;                                  // 数直線の高さ
const X = (v) => 40 + (v + 2.7) * 2400;          // −2.70 → 40、−2.55 → 400（0.01 が 24）
const major = [-2.7, -2.65, -2.6, -2.55], minor = [...Array(16).keys()].map((i) => -2.7 + i * 0.01);
const fl = (id, v, toks, o) => row(id, X(v), NY - 28, toks, { size: 22, ...o }).els;   // 点の上の 名前

export default {
  key: "2027-01-17-1",
  title: "いちばん大きい負の数",
  answer: "−[[18|7]]",
  view: [0, 0, 440, 300],
  steps: [
    {
      cap: "4つの数のうち、いちばん大きい数を さがすよ。分数と小数が まじっているから、**小数に なおして** くらべよう。",
      add: top.els,
      together: true,
      eq: ["## 小数に なおす"],
    },
    {
      cap: "[[8|3]]＝2.666…、[[18|7]]＝2.571…、[[21|8]]＝2.625。−2.6 は −2.600 と 見ると くらべやすいよ。",
      add: [txt(top.X[0], 142, "−2.600", { id: "d0", size: 19 }), txt(top.X[1], 142, "−2.666…", { id: "d1", size: 19 }), txt(top.X[2], 142, "−2.571…", { id: "d2", size: 19 }), txt(top.X[3], 142, "−2.625", { id: "d3", size: 19 })],
      eq: ["−[[8|3]] ＝ −2.666…", "−[[18|7]] ＝ −2.571…", "−[[21|8]] ＝ −2.625"],
    },
    {
      cap: "数直線に とってみよう。−2.70 から −2.55 までを、0.01 ずつ 区切ったよ。",
      add: [
        arrow([18, NY], [428, NY], { id: "ax", c: "g", keep: true }),
        ...minor.map((v, i) => seg([X(v), NY - 4], [X(v), NY + 4], { id: "mt" + i, c: "k", w: 1.2, keep: true })),
        ...major.map((v, i) => seg([X(v), NY - 8], [X(v), NY + 8], { id: "tk" + i, c: "g", keep: true })),
        ...major.map((v, i) => txt(X(v), NY + 28, "−" + Math.abs(v).toFixed(2), { id: "tl" + i, size: 14, c: "k", bold: false })),
      ],
      together: true,
    },
    {
      cap: "点を とると、左から −[[8|3]]、−[[21|8]]、−2.6、−[[18|7]] の順。数直線では **右に あるほど 大きい** よ。",
      add: [
        dot(X(-8 / 3), NY, { id: "p8", r: 5 }), ...fl("l8", -8 / 3, [{ s: "−", n: "8", d: "3" }]),
        dot(X(-21 / 8), NY, { id: "p21", r: 5 }), ...fl("l21", -21 / 8, [{ s: "−", n: "21", d: "8" }]),
        dot(X(-2.6), NY, { id: "p26", r: 5 }), txt(X(-2.6), NY - 26, "−2.6", { id: "l26", size: 19 }),
        dot(X(-18 / 7), NY, { id: "p18", r: 5 }), ...fl("l18", -18 / 7, [{ s: "−", n: "18", d: "7" }]),
        arrow([250, NY + 52], [425, NY + 52], { id: "big", c: "k" }), txt(240, NY + 57, "右ほど大きい", { id: "bigt", size: 15, c: "k", anchor: "end" }),
      ],
      eq: ["## くらべる", "−[[8|3]] ＜ −[[21|8]] ＜ −2.6 ＜ −[[18|7]]"],
    },
    {
      cap: "**ひっかけ**！ [[8|3]] は 絶対値が いちばん大きいけど、−[[8|3]] は いちばん **小さい**。負の数は 絶対値が 小さいほど 大きいよ。",
      hl: ["p8", "l80s", "l80n", "l80b", "l80d"],
      eq: ["// 負の数は、絶対値が 小さいほど 大きい"],
    },
    {
      cap: "だから いちばん大きいのは、いちばん右の **−[[18|7]]** だね。小数第2位まで 計算すると、差が よく見えるよ。",
      add: [circ([top.X[2], top.ax + 2], 34, { id: "c18", c: "a" }), circ([X(-18 / 7), NY], 9, { id: "cp18", c: "a" }), ...fl("m18", -18 / 7, [{ s: "−", n: "18", d: "7" }], { c: "a" })],
      eq: ["=> −[[18|7]]"],
      fin: true,
    },
  ],
};
