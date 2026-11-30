// d1 ① 問6：3(x−7)−8(x＋4)（分配法則でかっこをはずす。−8×(＋4) の符号に注意）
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
const E = row("e", 220, 70, ["3(x−7)", { t: "−8(x＋4)", g: 8 }], { size: 36 });
const XQ = 96;                                   // 下の行の「＝」の x
const F = rowAt("f", XQ, 0, 214, ["＝", "3x", "−", "21", "−", "8x", "−", "32"], { size: 30 });
const H = rowAt("h", XQ, 0, 290, ["＝", "(3−8)x", { t: "＋", g: 8 }, { t: "(−21−32)", g: 8 }], { size: 28 });
const K = rowAt("k", XQ, 0, 350, ["＝", { t: "−5x−53", c: "a" }], { size: 30 });

// 答えの検算（データの正解 −5x−53）：いろいろな x で もとの式と くらべる
for (const x of [-3, 0, 1, 2.5, 10]) if (3 * (x - 7) - 8 * (x + 4) !== -5 * x - 53) throw new Error("答えが合わない");

export default {
  key: "1-6",
  title: "かっこをふくむ式のひき算",
  answer: "−5x−53",
  view: [0, 0, 440, 372],
  steps: [
    {
      cap: "3(x−7)−8(x＋4) を計算するよ。まず、かっこを **分配法則** で はずそう。",
      add: E.els,
      together: true,
      eq: ["## かっこをはずす"],
    },
    {
      cap: "前のかっこは 3 を かける。3×x＝3x、3×(−7)＝−21 だね。",
      add: [ub("u1", E.L[0], E.R[0], 88), txt(E.X[0], 136, "3x−21", { id: "v1", size: 24 })],
      eq: ["3(x−7) ＝ 3x − 21"],
    },
    {
      cap: "うしろは **−8** を かけるよ。−8×x＝−8x、そして −8×(＋4)＝**−32**。",
      add: [ub("u2", E.L[1], E.R[1], 88), txt(E.X[1], 136, "−8x−32", { id: "v2", size: 24 })],
      eq: ["−8(x＋4) ＝ −8x − 32"],
    },
    {
      cap: "**ひっかけ**！ −8 を x だけに かけて、−8x＋4 にしないでね。4 にも −8 を かけて、負×正＝負 で −32 だよ。",
      hl: ["v2"],
      eq: ["// −8×(＋4) ＝ {{−32}}（＋4 のまま や ＋32 は まちがい）"],
    },
    {
      cap: "かっこを はずした式は 3x−21−8x−32。ここから、x の項どうし、数の項どうしを まとめよう。",
      add: F.els,
      eq: ["## まとめる", "3x − 21 − 8x − 32"],
    },
    {
      cap: "x の項は 3x−8x＝(3−8)x＝−5x。数の項は −21−32＝−53 だね。",
      hl: ["f1", "f4", "f5"],
      add: H.els,
      eq: ["＝ (3−8)x ＋ (−21−32)"],
    },
    {
      cap: "まとめると、答えは −5x−53 だよ。",
      add: K.els,
      eq: ["＝ −5x − 53", "=> −5x−53"],
      fin: true,
    },
    {
      cap: "**確かめ**：x＝1 を入れてみよう。もとの式は 3×(−6)−8×5＝−58、答えの式も −5−53＝−58。同じだね。",
      eq: ["## 確かめ（x＝1 を入れる）", "もとの式：3×(1−7) − 8×(1＋4)", "＝ −18 − 40 ＝ −58", "答えの式：−5×1 − 53 ＝ −58　{{OK}}"],
    },
  ],
};
