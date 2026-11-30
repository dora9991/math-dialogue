// a2 ① 問2：10÷(−5/4)＋9×7/6（わり算は逆数のかけ算に）
import { seg, path, txt } from "../../dsl.js";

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
// 下かっこ（かたまりを まとめる）
const r1 = (v) => Math.round(v * 10) / 10;
function ub(id, x1, x2, y, o = {}) {
  const h = 7, m = r1((x1 + x2) / 2);
  [x1, x2] = [r1(x1), r1(x2)];
  return path(`M${x1} ${y}Q${x1} ${y + h} ${x1 + h} ${y + h}L${m - h} ${y + h}Q${m} ${y + h} ${m} ${y + 2 * h}Q${m} ${y + h} ${m + h} ${y + h}L${x2 - h} ${y + h}Q${x2} ${y + h} ${x2} ${y}`, { id, ...o });
}

// ── 図 ─────────────────────────────
const E = row("e", 220, 78, ["10", "÷", { t: "(", k: 1.55 }, { s: "−", n: "5", d: "4" }, { t: ")", k: 1.55 }, "＋", "9", "×", { n: "7", d: "6" }], { size: 32 });
const BY = 112;                                   // 下かっこの高さ
const m1 = (E.L[0] + E.R[4]) / 2, m2 = (E.L[6] + E.R[8]) / 2;

export default {
  key: "1-2",
  title: "分数をふくむ四則計算",
  answer: "[[5|2]]",
  view: [0, 0, 440, 240],
  steps: [
    {
      cap: "10÷(−[[5|4]])＋9×[[7|6]] を計算するよ。たし算より、**わり算・かけ算が先**だね。",
      add: E.els,
      together: true,
    },
    {
      cap: "まず左のかたまり。わり算は、**わる数を逆数にして**、かけ算になおそう。",
      add: [ub("u1", E.L[0], E.R[4], BY)],
      eq: ["## 左：わり算", "10 ÷ (−[[5|4]])", "＝ 10 × (−[[4|5]])"],
    },
    {
      cap: "**ひっかけ**！ 逆数は、分母と分子を入れかえるだけ。**符号の − はそのまま**だよ。",
      eq: ["// −[[5|4]] の逆数は {{−[[4|5]]}}（＋にしない）"],
    },
    {
      cap: "10×(−[[4|5]]) は、10÷5×4＝8 で、符号は −。だから −8 だね。",
      add: [txt(m1, BY + 44, "−8", { id: "v1", size: 26 })],
      eq: ["＝ −8"],
    },
    {
      cap: "次は右のかたまり。9×[[7|6]]＝[[63|6]]。3で約分して [[21|2]] だよ。",
      add: [ub("u2", E.L[6], E.R[8], BY), ...row("v2", m2, BY + 48, [{ n: "21", d: "2" }], { size: 26 }).els],
      eq: ["## 右：かけ算", "9 × [[7|6]] ＝ [[63|6]] ＝ [[21|2]]"],
    },
    {
      cap: "最後に たし算。−8 を、分母が2の分数にすると −[[16|2]]。−[[16|2]]＋[[21|2]]＝[[5|2]] だね。",
      add: [
        txt((m1 + m2) / 2, BY + 44, "＋", { id: "pl", size: 26 }),
        ...row("v3", 220, 222, ["＝", { n: "5", d: "2" }], { size: 28, c: "a" }).els,
      ],
      eq: ["## たす", "−8 ＋ [[21|2]] ＝ −[[16|2]] ＋ [[21|2]]", "＝ [[5|2]]", "=> [[5|2]]"],
      fin: true,
    },
  ],
};
