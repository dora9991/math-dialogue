// b1 ① 問3：(−10)²÷(−4²)（(−a)² と −a² のちがい）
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
const E = row("e", 220, 80, ["(−10)²", "÷", "(", { t: "−", g: 3 }, { t: "4²", g: 2 }, ")"], { size: 38 });
const F = row("f", 220, 298, ["100", "÷", "(−16)", "＝", { s: "−", n: "100", d: "16" }, "＝", { s: "−", n: "25", d: "4", c: "a" }], { size: 28 });

export default {
  key: "1-3",
  title: "累乗をふくむわり算",
  answer: "−[[25|4]]",
  view: [0, 0, 440, 330],
  steps: [
    {
      cap: "(−10)²÷(−4²) を計算するよ。まず **累乗** から。2つの 2乗は、形がにているけど、意味が ちがうよ。",
      add: E.els,
      together: true,
      eq: ["// 順番：累乗 → わり算"],
    },
    {
      cap: "(−10)² は、かっこの中の **−10 を 2回** かける。(−10)×(−10)＝**100**。負×負で 正になるね。",
      add: [ub("u0", E.L[0], E.R[0], 98), txt(E.X[0], 144, "100", { id: "v0", size: 28 })],
      eq: ["## 累乗", "(−10)^{2} ＝ (−10)×(−10) ＝ 100"],
    },
    {
      cap: "−4² は、2乗するのは **4 だけ**。4×4＝16 に − がついて、**−16** だよ。",
      add: [
        txt(E.X[4], 36, "4 だけ 2乗", { id: "only", size: 15, c: "b" }),
        ub("u2", E.L[2], E.R[5], 98), txt((E.L[2] + E.R[5]) / 2, 144, "−16", { id: "v2", size: 28 }),
      ],
      eq: ["−4^{2} ＝ −(4×4) ＝ −16"],
    },
    {
      cap: "**ひっかけ**！ (−4)² なら (−4)×(−4)＝16 だけど、−4² は −16。**かっこ** があるか、よく見よう。",
      add: [
        txt(110, 196, "(−4)² ＝ (−4)×(−4) ＝ 16", { id: "c1", size: 20, c: "k", anchor: "start" }),
        txt(110, 230, "−4² ＝ −(4×4) ＝ −16", { id: "c2", size: 20, anchor: "start" }),
      ],
      hl: ["v2"],
      eq: ["// (−4)^{2} ＝ 16 だけど、−4^{2} ＝ {{−16}}"],
    },
    {
      cap: "あとは わり算。100÷(−16) は、正÷負で **負**。−[[100|16]] を 4 で約分して、−[[25|4]] だね。",
      add: F.els,
      eq: ["## わり算", "100 ÷ (−16) ＝ −[[100|16]]", "＝ −[[25|4]]", "=> −[[25|4]]"],
      fin: true,
    },
    {
      cap: "**確かめ**よう。わり算の答えに わる数をかけると、もとの数にもどる。−[[25|4]]×(−16)＝100 だね。",
      eq: ["## 確かめ", "−[[25|4]] × (−16) ＝ 25×4 ＝ 100　{{OK}}"],
    },
  ],
};
