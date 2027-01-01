// c1 ① 問3：(6−2³)×(−5²)（累乗 → かっこの中 → かけ算。−5² と (−5)² のちがい）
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
// row の要素のうち、トークン from〜to だけ
const part = (r, id, from, to) => r.els.filter((e) => { const k = +e.id.slice(id.length).match(/^\d+/)[0]; return k >= from && k <= to; });

// ── 図 ─────────────────────────────
const E = row("e", 220, 78, ["(", "6", "−", "2³", ")", "×", "(", "−5²", ")"], { size: 40 });
const A = row("a", 220, 206, ["(−2)", "×", "(−25)", "＝", { t: "50", c: "a" }], { size: 32 });

export default {
  key: "1-3",
  title: "累乗をふくむ計算（−5²）",
  answer: "50",
  view: [0, 0, 440, 230],
  steps: [
    {
      cap: "(6−2³)×(−5²) を計算するよ。順番は **累乗 → かっこの中 → かけ算** だね。",
      add: E.els,
      together: true,
      eq: ["// 順番：累乗 → かっこの中 → ×"],
    },
    {
      cap: "まず累乗。2³ は 2 を **3回** かけて、2×2×2＝8 だよ。",
      add: [ub("u3", E.L[3], E.R[3], 96), txt(E.X[3], 140, "8", { id: "v3", size: 28 })],
      eq: ["## 累乗", "2^{3} ＝ 2×2×2 ＝ 8"],
    },
    {
      cap: "−5² は、**2乗するのは 5 だけ**。5×5＝25 に − がついて、−25 だね。",
      add: [ub("u7", E.L[7], E.R[7], 96), txt(E.X[7], 140, "−25", { id: "v7", size: 28 })],
      eq: ["−5^{2} ＝ −(5×5) ＝ −25"],
    },
    {
      cap: "**ひっかけ**！ (−5)² なら (−5)×(−5)＝25 だけど、−5² は かっこがないから −25。2³ も 2×3＝6 ではないよ。",
      hl: ["v7", "v3"],
      eq: ["// −5^{2} ＝ {{−25}}、(−5)^{2} ＝ 25", "// 2^{3} ＝ 8（6 ではない）"],
    },
    {
      cap: "次に かっこの中。6−8＝−2 だから、式は (−2)×(−25) になるね。",
      add: part(A, "a", 0, 2),
      eq: ["## かっこの中", "6 − 8 ＝ −2"],
    },
    {
      cap: "最後に かけ算。**負×負＝正** で、2×25＝50。答えは 50 だよ。",
      add: part(A, "a", 3, 4),
      eq: ["## かけ算", "(−2) × (−25) ＝ 50", "=> 50"],
      fin: true,
    },
  ],
};
