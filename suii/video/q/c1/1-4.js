// c1 ① 問4：5/6÷(−10/9)＋2/3（わり算が先。逆数のかけ算 → 約分 → 通分してたす）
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
// 「＝」の位置を そろえて 行を置く
const rowAt = (id, xEq, iEq, y, toks, o) => { const a = row(id, 220, y, toks, o); return row(id, 220 + xEq - a.X[iEq], y, toks, o); };
// row の要素のうち、トークン from〜to だけ
const part = (r, id, from, to) => r.els.filter((e) => { const k = +e.id.slice(id.length).match(/^\d+/)[0]; return k >= from && k <= to; });

// ── 図 ─────────────────────────────
const P = (k) => ({ t: "(", k }), Q = (k) => ({ t: ")", k });
const E = row("e", 220, 72, [{ n: "5", d: "6" }, "÷", P(1.55), { s: "−", n: "10", d: "9" }, Q(1.55), "＋", { n: "2", d: "3" }], { size: 36 });
const XQ = 96;                                   // 2行目からの「＝」の x
const A = rowAt("a", XQ, 0, 154, ["＝", { n: "5", d: "6" }, "×", P(1.5), { s: "−", n: "9", d: "10" }, Q(1.5), "＋", { n: "2", d: "3" }], { size: 30 });
const B = rowAt("b", XQ, 0, 230, ["＝", { s: "−", n: "3", d: "4" }, "＋", { n: "2", d: "3" }], { size: 30 });
const C = rowAt("c", XQ, 0, 306, ["＝", { s: "−", n: "9", d: "12" }, "＋", { n: "8", d: "12" }, { t: "＝", g: 16 }, { s: "−", n: "1", d: "12", c: "a", g: 16 }], { size: 30 });

export default {
  key: "1-4",
  title: "分数の わり算と たし算",
  answer: "−[[1|12]]",
  view: [0, 0, 440, 328],
  steps: [
    {
      cap: "[[5|6]]÷(−[[10|9]])＋[[2|3]] を計算するよ。たし算より **わり算が先** だね。",
      add: E.els,
      together: true,
      eq: ["// 順番：÷ が先、＋ はあと"],
    },
    {
      cap: "わり算は、**わる数の逆数** をかける かけ算になおすよ。−[[10|9]] の逆数は −[[9|10]] だね。",
      add: A.els,
      eq: ["## わり算 → 逆数のかけ算", "[[5|6]] ÷ (−[[10|9]]) ＝ [[5|6]] × (−[[9|10]])"],
    },
    {
      cap: "**ひっかけ**！ 逆数にしても **符号の − はそのまま**。それに、うしろの ＋[[2|3]] は かえないよ。",
      hl: ["a4s", "a4n", "a4b", "a4d"],
      eq: ["// −[[10|9]] の逆数は {{−[[9|10]]}}（＋ にしない）"],
    },
    {
      cap: "負の数が 1つだから 符号は −。5 と 10、6 と 9 で約分すると [[3|4]]。だから −[[3|4]] だね。",
      add: B.els,
      eq: ["[[5|6]] × (−[[9|10]]) ＝ −[[5×9|6×10]] ＝ −[[3|4]]"],
    },
    {
      cap: "最後に たし算。分母の 4 と 3 の最小公倍数 **12** で通分すると、−[[9|12]]＋[[8|12]] になるよ。",
      add: part(C, "c", 0, 3),
      eq: ["## たし算（通分）", "−[[3|4]] ＋ [[2|3]] ＝ −[[9|12]] ＋ [[8|12]]"],
    },
    {
      cap: "−9＋8＝−1 だから、答えは −[[1|12]]。絶対値の大きい −[[9|12]] の 符号の − が のこるよ。",
      add: part(C, "c", 4, 5),
      eq: ["＝ −[[1|12]]", "=> −[[1|12]]"],
      fin: true,
    },
  ],
};
