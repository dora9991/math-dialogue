// a2 ① 問1：−7/3, −2.4, −9/4 のうち もっとも大きい数（数直線でくらべる）
import { seg, arrow, txt, dot, circ } from "../../dsl.js";

// ── 式をトークンごとに置く道具（分数も かける）──────────────
// 文字列＝ふつうの字。{n,d,s}＝分数（s は前につく符号）。{t,k,dy,g}＝k 倍の字・上下のずれ・前のすきま
const CW = { "(": 0.36, ")": 0.36, "{": 0.42, "}": 0.42, ".": 0.3, ",": 0.3, "²": 0.36, "³": 0.36, "＋": 1, "＝": 1, "−": 0.62, "…": 1 };
const tw = (s, z) => [...s].reduce((a, ch) => a + (CW[ch] ?? 0.58) * z, 0);
function row(id, cx, y, toks, o = {}) {
  const z = o.size || 30, fz = z * 0.8, gap = o.gap ?? z * 0.32, ax = y - 0.3 * z, cc = o.c ? { c: o.c } : {};
  const T = toks.map((t) => (typeof t === "string" ? { t } : t));
  const sw = (t) => (t.s ? tw(t.s, z) + z * 0.05 : 0);
  const W = T.map((t) => (t.n != null ? Math.max(tw(t.n, fz), tw(t.d, fz)) + fz * 0.5 + sw(t) : tw(t.t, z * (t.k || 1))));
  const G = T.map((t, i) => (i === 0 ? 0 : t.g ?? (/^[)}]/.test(t.t || "") || /[({]$/.test(T[i - 1].t || "") ? z * 0.08 : gap)));
  let x = cx - (W.reduce((a, b) => a + b, 0) + G.reduce((a, b) => a + b, 0)) / 2;
  const els = [], X = [], L = [], R = [];
  T.forEach((t, i) => {
    x += G[i];
    X.push(x + W[i] / 2); L.push(x); R.push(x + W[i]);
    if (t.n != null) {
      const bx = x + sw(t), bc = (bx + x + W[i]) / 2;
      if (t.s) els.push(txt(x + tw(t.s, z) / 2, y, t.s, { size: z, id: `${id}${i}s`, ...cc }));
      els.push(txt(bc, ax - 0.2 * fz, t.n, { size: fz, id: `${id}${i}n`, ...cc }));
      els.push(seg([bx + fz * 0.12, ax], [x + W[i] - fz * 0.12, ax], { id: `${id}${i}b`, w: 2.2, ...cc }));
      els.push(txt(bc, ax + 0.95 * fz, t.d, { size: fz, id: `${id}${i}d`, ...cc }));
    } else {
      const k = t.k || 1;
      els.push(txt(X[i], (k === 1 ? y : ax + 0.3 * z * k) + (t.dy || 0), t.t, { size: z * k, id: `${id}${i}`, ...cc }));
    }
    x += W[i];
  });
  return { els, X, L, R, ax };
}

// ── 図の数値 ─────────────────────────
const top = row("q", 220, 78, [{ s: "−", n: "7", d: "3" }, "−2.4", { s: "−", n: "9", d: "4" }], { size: 30, gap: 70 });
const NY = 205;                               // 数直線の高さ
const X = (v) => 45 + (v + 2.5) * 700;        // −2.5 → 45、−2 → 395（0.1 が 70）
const ticks = [-2.5, -2.4, -2.3, -2.2, -2.1, -2.0];
const tl = (v) => (v === -2 ? "−2" : "−" + Math.abs(v).toFixed(1));
const lab7 = row("l7", X(-7 / 3), NY - 26, [{ s: "−", n: "7", d: "3" }], { size: 22 });
const lab9 = row("l9", X(-9 / 4), NY - 26, [{ s: "−", n: "9", d: "4" }], { size: 22, c: "a" });

export default {
  key: "1-1",
  title: "負の数の大小（数直線）",
  answer: "−[[9|4]]",
  view: [0, 0, 440, 272],
  steps: [
    {
      cap: "3つの数のうち、いちばん大きい数をさがすよ。分数と小数がまじっているから、**小数にそろえて**くらべよう。",
      add: top.els,
      together: true,
      eq: ["## 小数になおす"],
    },
    {
      cap: "[[7|3]] は 7÷3＝2.333… だから、−[[7|3]] ＝ −2.333… だね。",
      add: [txt(top.X[0], 138, "−2.333…", { id: "d7", size: 20 })],
      eq: ["−[[7|3]] ＝ −2.333…"],
    },
    {
      cap: "[[9|4]] は 9÷4＝2.25 だから、−[[9|4]] ＝ −2.25 だね。",
      add: [txt(top.X[2], 138, "−2.25", { id: "d9", size: 20 })],
      eq: ["−[[9|4]] ＝ −2.25"],
    },
    {
      cap: "数直線に とってみよう。−2.5 から −2 までを、0.1 ずつ 区切ったよ。",
      add: [
        arrow([18, NY], [428, NY], { id: "ax", c: "g", keep: true }),
        ...ticks.map((v, i) => seg([X(v), NY - 7], [X(v), NY + 7], { id: "tk" + i, c: "g", keep: true })),
        ...ticks.map((v, i) => txt(X(v), NY + 30, tl(v), { id: "tl" + i, size: 14, c: "k", bold: false })),
      ],
      together: true,
    },
    {
      cap: "−2.4、−2.333…、−2.25 の点をとると、左から この順に ならぶ。数直線では **右にあるほど大きい**よ。",
      add: [
        dot(X(-2.4), NY, { id: "p4", r: 5 }),
        txt(X(-2.4), NY - 18, "−2.4", { id: "l4", size: 21 }),
        dot(X(-7 / 3), NY, { id: "p7", r: 5 }),
        ...lab7.els,
        dot(X(-9 / 4), NY, { id: "p9", r: 5 }),
        ...row("m9", X(-9 / 4), NY - 26, [{ s: "−", n: "9", d: "4" }], { size: 22 }).els,
        arrow([250, NY + 52], [425, NY + 52], { id: "big", c: "k" }),
        txt(240, NY + 57, "右ほど大きい", { id: "bigt", size: 15, c: "k", anchor: "end" }),
      ],
      eq: ["## くらべる", "−2.4 ＜ −[[7|3]] ＜ −[[9|4]]"],
    },
    {
      cap: "**ひっかけ**に注意！ 2.4 は いちばん大きい数字だけど、−2.4 は いちばん**小さい**。負の数は、絶対値が大きいほど小さいよ。",
      hl: ["p4", "l4"],
      eq: ["// 負の数は、絶対値が大きいほど 小さい"],
    },
    {
      cap: "だから、いちばん大きいのは、いちばん右の **−[[9|4]]** だね。",
      add: [circ([top.X[2], top.ax + 2], 34, { id: "c9", c: "a" }), circ([X(-9 / 4), NY], 9, { id: "cp9", c: "a" }), ...lab9.els],
      eq: ["=> −[[9|4]]"],
      fin: true,
    },
  ],
};
