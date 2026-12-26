// 1/11 初級：a＝−4 のとき −a²−12/a の値（負の数は かっこをつけて代入。−a² は a² に − をつけたもの）
import { seg, txt } from "../../../suii/video/dsl.js";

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
// 「＝」の位置を そろえて 行を置く
const rowAt = (id, xEq, iEq, y, toks, o) => { const a = row(id, 220, y, toks, o); return row(id, 220 + xEq - a.X[iEq], y, toks, o); };

// ── 答えを JS で 2通りに確かめる ──
const a = -4, v1 = -(a ** 2) - 12 / a, v2 = -(a * a + 12 / a);
if (v1 !== -13 || v2 !== -13 || (-a) ** 2 !== 16) throw new Error("答えが合わない");

// ── 図 ─────────────────────────────
const E = row("e", 220, 104, ["−a²", "−", { n: "12", d: "a" }], { size: 36, gap: 16 });
const F = row("f", 220, 196, ["−(−4)²", "−", { n: "12", d: "(−4)" }], { size: 32, gap: 16 });
const XQ = 118;   // 下の 2行の「＝」の位置
const G = rowAt("g", XQ, 0, 266, ["＝", { t: "−16", g: 14 }, { t: "−", g: 14 }, { t: "(−3)", g: 14 }], { size: 30 });
const H = rowAt("h", XQ, 0, 326, ["＝", { t: "−16", g: 14 }, { t: "＋3", g: 10 }, { t: "＝", g: 18, c: "a" }, { t: "−13", g: 14, c: "a" }], { size: 30 });

export default {
  key: "2027-01-11-1",
  title: "マイナスの2乗に注意",
  answer: "−13",
  view: [0, 0, 440, 350],
  steps: [
    {
      cap: "a＝−4 のとき、−a²−[[12|a]] の値を求めるよ。a のところに −4 を **代入** しよう。",
      add: [txt(220, 36, "a ＝ −4 のとき", { size: 20, bold: false }), ...E.els],
      together: true,
      eq: ["## 代入する"],
    },
    {
      cap: "負の数を代入するときは、**かっこをつけて** (−4) と入れるよ。",
      add: F.els,
      eq: ["−a^{2} − [[12|a]] ＝ −(−4)^{2} − [[12|(−4)]]"],
    },
    {
      cap: "まず −(−4)²。累乗が先だから (−4)²＝(−4)×(−4)＝16。それに − をつけて **−16** だよ。",
      add: part(G, "g", 0, 1),
      eq: ["## 1つずつ 計算する", "(−4)^{2} ＝ (−4)×(−4) ＝ 16", "−(−4)^{2} ＝ −16"],
    },
    {
      cap: "ここが**ひっかけ**！ −a² は (−a)² では ないよ。2乗するのは a だけ。−(−4)² を ＋16 に しないでね。",
      hl: ["g1", "f0"],
      eq: ["// −a^{2} ＝ −(a×a)。(−a)^{2} とは ちがう"],
    },
    {
      cap: "[[12|a]] は [[12|−4]]＝−3。その前に − が あるから、−(−3)＝**＋3** に なるね。",
      add: part(G, "g", 2, 3),
      eq: ["[[12|a]] ＝ [[12|−4]] ＝ −3", "−[[12|a]] ＝ −(−3) ＝ ＋3"],
    },
    {
      cap: "合わせて −16＋3＝**−13**。答えは −13 だよ。",
      add: H.els,
      eqClear: true,
      eq: ["## 合わせる", "−(−4)^{2} − [[12|(−4)]]", "＝ −16 − (−3)", "＝ −16 ＋ 3", "＝ −13", "=> −13"],
      fin: true,
    },
    {
      cap: "**確かめ**：−a²−[[12|a]]＝−(a²＋[[12|a]]) と見ても、−(16−3)＝−13。同じだね。−a² は いつも 0 か 負の数だよ。",
      eq: ["// 確かめ：−(a^{2}＋[[12|a]]) ＝ −(16＋(−3)) ＝ −13 {{OK}}"],
    },
  ],
};
