// a2 ① 問3：{(−4)²−2³×3}÷(−2)（累乗 → かっこの中 → わり算）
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
const E = row("e", 220, 80, ["{", "(−4)²", "−", "2³", "×", "3", "}", "÷", "(−2)"], { size: 34 });
const mid = (i, j) => (E.L[i] + E.R[j]) / 2;

export default {
  key: "1-3",
  title: "累乗をふくむ四則計算",
  answer: "4",
  view: [0, 0, 440, 270],
  steps: [
    {
      cap: "{(−4)²−2³×3}÷(−2) を計算するよ。順番は **累乗 → { } の中 → わり算**。{ } の中では、かけ算が先だよ。",
      add: E.els,
      together: true,
      eq: ["// 順番：累乗 → { } の中（× が先）→ ÷"],
    },
    {
      cap: "まず累乗。(−4)² は (−4)×(−4)＝16、2³ は 2×2×2＝8 だね。",
      add: [ub("u1", E.L[1], E.R[1], 96), txt(E.X[1], 140, "16", { id: "v1", size: 26 }), ub("u3", E.L[3], E.R[3], 96), txt(E.X[3], 140, "8", { id: "v3", size: 26 })],
      eq: ["## 累乗", "(−4)^{2} ＝ (−4)×(−4) ＝ 16", "2^{3} ＝ 2×2×2 ＝ 8"],
    },
    {
      cap: "**ひっかけ**！ (−4)² と −4² はちがうよ。−4² は −(4×4)＝−16。それに、2³ は 2×3＝6 ではないよ。",
      hl: ["v1", "v3"],
      eq: ["// (−4)^{2}＝16、−4^{2}＝{{−16}}、2^{3}＝8（6ではない）"],
    },
    {
      cap: "{ } の中は **かけ算が先**。8×3＝24 だから、16−24＝−8 になるね。",
      add: [ub("u0", E.L[0], E.R[6], 154), txt(mid(0, 6), 200, "−8", { id: "v0", size: 28 })],
      eq: ["## { } の中", "16 − 8×3 ＝ 16 − 24", "＝ −8"],
    },
    {
      cap: "最後に わり算。(−8)÷(−2) は、**負÷負＝正** だから ＋4。答えは 4 だよ。",
      add: row("f", 220, 252, ["(−8)", "÷", "(−2)", "＝", { t: "4", c: "a" }], { size: 30 }).els,
      eq: ["## わり算", "(−8) ÷ (−2) ＝ 4", "=> 4"],
      fin: true,
    },
  ],
};
