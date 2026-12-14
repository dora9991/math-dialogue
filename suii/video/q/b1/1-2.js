// b1 ① 問2：6−20×(−3/4)（かけ算が先、負の数をひく）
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

// ── 図 ─────────────────────────────
const E = row("e", 220, 92, ["6", "−", "20", "×", { t: "(", k: 1.55 }, { s: "−", n: "3", d: "4" }, { t: ")", k: 1.55 }], { size: 34 });
const F = row("f", 220, 228, ["6", "−", "(−15)", "＝", "6", "＋", "15", "＝", { t: "21", c: "a" }], { size: 30 });

export default {
  key: "1-2",
  title: "負の分数をふくむ四則計算",
  answer: "21",
  view: [0, 0, 440, 256],
  steps: [
    {
      cap: "6−20×(−[[3|4]]) を計算するよ。ひき算と かけ算が まじっているね。",
      add: E.els,
      together: true,
    },
    {
      cap: "計算の順番は、**かけ算・わり算が先**、たし算・ひき算は あと。だから ①×、②− の順だよ。",
      add: [txt(E.X[3], 40, "①", { id: "o1", size: 20, c: "b" }), txt(E.X[1], 40, "②", { id: "o2", size: 20, c: "b" })],
      eq: ["// 順番：× ÷ が先 → ＋ − があと"],
    },
    {
      cap: "まず かけ算。20×(−[[3|4]]) は、符号が −。20×3÷4＝15 だから、**−15** だね。",
      add: [ub("u1", E.L[2], E.R[6], 118), txt((E.L[2] + E.R[6]) / 2, 166, "−15", { id: "v1", size: 28 })],
      eq: ["## ① かけ算", "20 × (−[[3|4]]) ＝ −[[20×3|4]] ＝ −15"],
    },
    {
      cap: "**ひっかけ**！ 左から順に 6−20＝−14 を先に計算すると、(−14)×(−[[3|4]])＝[[21|2]] になって まちがいだよ。",
      hl: ["o1", "o2"],
      eq: ["// 6−20 を先に計算するのは {{まちがい}}"],
    },
    {
      cap: "次に ひき算。6−(−15) は、**負の数をひく ＝ 正の数をたす** だから、6＋15＝21 だね。",
      add: F.els,
      eq: ["## ② ひき算", "6 − (−15) ＝ 6 ＋ 15", "＝ 21", "=> 21"],
      fin: true,
    },
  ],
};
