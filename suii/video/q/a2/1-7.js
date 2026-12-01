// a2 ① 問7：x＝−3 のとき x/2 − 6/x² の値（負の数は かっこをつけて代入）
import { seg, txt } from "../../dsl.js";

// ── 式をトークンごとに置く道具（分数も かける）──────────────
// 文字列＝ふつうの字。{n,d,s}＝分数（s は前につく符号）。{t,k,dy,g,c}＝k 倍の字・上下のずれ・前のすきま・色
const CW = { "(": 0.36, ")": 0.36, "{": 0.42, "}": 0.42, ".": 0.3, ",": 0.3, "²": 0.36, "³": 0.36, "＋": 1, "＝": 1, "−": 0.62, "…": 1 };
const tw = (s, z) => [...s].reduce((a, ch) => a + (CW[ch] ?? 0.58) * z, 0);
function row(id, cx, y, toks, o = {}) {
  const z = o.size || 30, fz = z * 0.8, gap = o.gap ?? z * 0.32, ax = y - 0.3 * z;
  const T = toks.map((t) => (typeof t === "string" ? { t } : t));
  const sw = (t) => (t.s ? tw(t.s, z) + z * 0.05 : 0);
  const W = T.map((t) => (t.n != null ? Math.max(tw(t.n, fz), tw(t.d, fz)) + fz * 0.5 + sw(t) : tw(t.t, z * (t.k || 1))));
  const G = T.map((t, i) => (i === 0 ? 0 : t.g ?? (/^[)}]/.test(t.t || "") || /[({]$/.test(T[i - 1].t || "") ? z * 0.08 : gap)));
  let x = cx - (W.reduce((a, b) => a + b, 0) + G.reduce((a, b) => a + b, 0)) / 2;
  const els = [], X = [], L = [], R = [];
  T.forEach((t, i) => {
    const cc = t.c || o.c ? { c: t.c || o.c } : {};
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
const part = (r, id, from, to) => r.els.filter((e) => { const k = +e.id.slice(id.length).match(/^\d+/)[0]; return k >= from && k <= to; });

// ── 図 ─────────────────────────────
const E = row("e", 220, 88, [{ n: "x", d: "2" }, "−", { n: "6", d: "x²" }], { size: 34 });
const F = row("f", 220, 172, [{ n: "(−3)", d: "2" }, "−", { n: "6", d: "(−3)²" }], { size: 30 });
const G = row("g", 220, 256, [{ s: "−", n: "3", d: "2" }, "−", { n: "2", d: "3" }, "＝", { s: "−", n: "13", d: "6", c: "a" }], { size: 30 });

export default {
  key: "1-7",
  title: "負の数を代入した式の値",
  answer: "−[[13|6]]",
  view: [0, 0, 440, 290],
  steps: [
    {
      cap: "x＝−3 のとき、[[x|2]]−[[6|x^{2}]] の値を求めるよ。x のところに −3 を**代入**しよう。",
      add: [txt(220, 30, "x ＝ −3 のとき", { size: 18, bold: false }), ...E.els],
      together: true,
    },
    {
      cap: "負の数を代入するときは、**かっこをつけて** (−3) と入れるよ。",
      add: F.els,
      eq: ["## 代入する", "[[x|2]] − [[6|x^{2}]] ＝ [[(−3)|2]] − [[6|(−3)^{2}]]"],
    },
    {
      cap: "**ひっかけ**！ x² は (−3)²＝(−3)×(−3)＝**9**。−3² と書いて −9 にしないように。",
      hl: ["f2d"],
      eq: ["// (−3)^{2} ＝ (−3)×(−3) ＝ {{9}}（−9 ではない）"],
    },
    {
      cap: "[[(−3)|2]] は −[[3|2]] だね。[[6|9]] は 3 で約分すると [[2|3]] になるよ。",
      add: part(G, "g", 0, 2),
      eq: ["＝ −[[3|2]] − [[6|9]]", "＝ −[[3|2]] − [[2|3]]"],
    },
    {
      cap: "分母を 6 にそろえると、−[[9|6]]−[[4|6]]＝−[[13|6]] になるね。負の数から ひくので、もっと小さくなるよ。",
      add: part(G, "g", 3, 4),
      eq: ["＝ −[[9|6]] − [[4|6]]", "＝ −[[13|6]]", "=> −[[13|6]]"],
      fin: true,
    },
  ],
};
