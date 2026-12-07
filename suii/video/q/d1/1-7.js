// d1 ① 問7：(7x−5)/12＋(3−2x)/4（分母を 12 にそろえて、分子をまとめる）
import { seg, path, txt } from "../../dsl.js";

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
// 下かっこ（かたまりを まとめる）
const r1 = (v) => Math.round(v * 10) / 10;
function ub(id, x1, x2, y, o = {}) {
  const h = 7, m = r1((x1 + x2) / 2);
  [x1, x2] = [r1(x1), r1(x2)];
  return path(`M${x1} ${y}Q${x1} ${y + h} ${x1 + h} ${y + h}L${m - h} ${y + h}Q${m} ${y + h} ${m} ${y + 2 * h}Q${m} ${y + h} ${m + h} ${y + h}L${x2 - h} ${y + h}Q${x2} ${y + h} ${x2} ${y}`, { id, ...o });
}
// 「＝」の位置を そろえて 行を置く
const rowAt = (id, xEq, iEq, y, toks, o) => { const a = row(id, 220, y, toks, o); return row(id, 220 + xEq - a.X[iEq], y, toks, o); };
// 行の一部（i0〜i1 番めのトークン）だけを取り出す
const part = (R, id, i0, i1) => R.els.filter((e) => { const i = +e.id.slice(id.length).match(/^\d+/)[0]; return i >= i0 && i <= i1; });

// ── 図 ─────────────────────────────
const E = row("e", 220, 84, [{ n: "7x−5", d: "12" }, "＋", { n: "3−2x", d: "4" }], { size: 36 });
const XQ = 62;                                   // 下の行の「＝」の x
const F = rowAt("f", XQ, 0, 188, ["＝", { n: "7x−5", d: "12" }, "＋", { n: "3(3−2x)", d: "12" }], { size: 30 });
const G = rowAt("g", XQ, 0, 284, ["＝", { n: "7x−5＋9−6x", d: "12" }, "＝", { n: "x＋4", d: "12", c: "a" }], { size: 30 });

// 答えの検算（データの正解 (x＋4)/12）：いろいろな x で もとの式と くらべる
for (const x of [-4, 0, 1, 2, 7]) if (Math.abs((7 * x - 5) / 12 + (3 - 2 * x) / 4 - (x + 4) / 12) > 1e-12) throw new Error("答えが合わない");

export default {
  key: "1-7",
  title: "分数の形の式のたし算",
  answer: "[[x＋4|12]]",
  view: [0, 0, 440, 312],
  steps: [
    {
      cap: "[[7x−5|12]]＋[[3−2x|4]] を計算するよ。分母が 12 と 4 で ちがうから、**通分** して 分母を 12 にそろえよう。",
      add: E.els,
      together: true,
      eq: ["## 通分する（分母を 12 に）"],
    },
    {
      cap: "[[3−2x|4]] の 分母と分子に 3 を かけると [[3(3−2x)|12]]。分子には **かっこ** を つけておこう。",
      add: F.els,
      eq: ["[[3−2x|4]] ＝ [[3(3−2x)|12]]"],
    },
    {
      cap: "分母が そろったら、分子どうしを たす。3(3−2x) の かっこを はずすと 9−6x だよ。",
      add: part(G, "g", 0, 1),
      eq: ["## 分子をたす", "[[7x−5|12]] ＋ [[3(3−2x)|12]] ＝ [[7x−5＋9−6x|12]]"],
    },
    {
      cap: "**ひっかけ**！ 3×3 だけ かけて 9−2x にすると まちがい。かっこの中の **−2x にも** 3 を かけて −6x だよ。",
      hl: ["f3n", "g1n"],
      eq: ["// 3(3−2x) ＝ 9{{−6x}}（9−2x は まちがい）"],
    },
    {
      cap: "分子を まとめると、7x−6x＝x、−5＋9＝4 で x＋4。答えは [[x＋4|12]] だね。",
      add: part(G, "g", 2, 3),
      eq: ["＝ [[x＋4|12]]", "=> [[x＋4|12]]"],
      fin: true,
    },
    {
      cap: "これは 方程式ではないから、12 を かけて x＋4 に してはダメ。それに、x＋4 と 12 は 約分できないよ。",
      hl: ["g3n", "g3b", "g3d"],
      eq: ["// x＋4 だけ や、4 と 12 だけ 約分した [[x＋1|3]] は {{まちがい}}"],
    },
    {
      cap: "**確かめ**：x＝2 を入れてみよう。もとの式は [[9|12]]−[[1|4]]＝[[6|12]]、答えの式も [[2＋4|12]]＝[[6|12]]。同じだね。",
      eq: ["## 確かめ（x＝2 を入れる）", "もとの式：[[14−5|12]] ＋ [[3−4|4]]", "＝ [[9|12]] − [[3|12]] ＝ [[6|12]]", "答えの式：[[2＋4|12]] ＝ [[6|12]]　{{OK}}"],
    },
  ],
};
