// d1 ① 問4：(−2/3)²×(−6)−3/4（累乗 → かけ算 → ひき算。通分）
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
const Z = 32;
const E = row("e", 220, 86, [{ t: "(", k: 1.55 }, { s: "−", n: "2", d: "3" }, { t: ")", k: 1.55 }, { t: "2", k: 0.6, g: 1, dy: -0.62 * Z }, "×", "(−6)", "−", { n: "3", d: "4" }], { size: Z });
const XQ = 64;                                   // 下の行の「＝」の x
const A = rowAt("a", XQ, 0, 170, ["＝", { n: "4", d: "9" }, "×", "(−6)", "−", { n: "3", d: "4" }], { size: 28 });
const B = rowAt("b", XQ, 0, 240, ["＝", { s: "−", n: "8", d: "3" }, "−", { n: "3", d: "4" }], { size: 28 });
const C = rowAt("c", XQ, 0, 310, ["＝", { s: "−", n: "32", d: "12" }, "−", { n: "9", d: "12" }, "＝", { s: "−", n: "41", d: "12", c: "a" }], { size: 28 });

// 答えの検算（データの正解 −41/12）：分数で計算する
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fr = (n, d) => { const g = gcd(n, d) * Math.sign(d); return [n / g, d / g]; };
const sq = fr(2 * 2, 3 * 3), pr = fr(sq[0] * -6, sq[1]), ans = fr(pr[0] * 4 - 3 * pr[1], pr[1] * 4);
if (ans.join("/") !== "-41/12") throw new Error("答えが合わない");

export default {
  key: "1-4",
  title: "累乗をふくむ分数の計算",
  answer: "−[[41|12]]",
  view: [0, 0, 440, 336],
  steps: [
    {
      cap: "(−[[2|3]])²×(−6)−[[3|4]] を計算するよ。累乗・かけ算・ひき算が まじっているね。",
      add: E.els,
      together: true,
    },
    {
      cap: "計算の順番は、**累乗 → かけ算 → ひき算**。①②③ の順に 計算しよう。",
      add: [txt((E.L[0] + E.R[3]) / 2, 26, "①", { id: "o1", size: 20, c: "b" }), txt(E.X[4], 26, "②", { id: "o2", size: 20, c: "b" }), txt(E.X[6], 26, "③", { id: "o3", size: 20, c: "b" })],
      eq: ["// 順番：累乗 → × ÷ → ＋ −"],
    },
    {
      cap: "① 累乗。(−[[2|3]])² は (−[[2|3]])×(−[[2|3]])。負×負 で 正、[[2×2|3×3]]＝[[4|9]] だよ。",
      add: [ub("u1", E.L[0], E.R[3], 110), ...A.els],
      eq: ["## ① 累乗", "(−[[2|3]])^{2} ＝ (−[[2|3]])×(−[[2|3]]) ＝ [[4|9]]"],
    },
    {
      cap: "**ひっかけ**！ ² は かっこ全体に ついているから、− も 2乗して 正になる。−[[4|9]] や、分子だけ 2乗した [[4|3]] は まちがいだよ。",
      hl: ["a1n", "a1b", "a1d"],
      eq: ["// −[[4|9]] や [[4|3]] は {{まちがい}}"],
    },
    {
      cap: "② かけ算。[[4|9]]×(−6) は、符号が −。[[4×6|9]]＝[[24|9]] を 3 で約分して、−[[8|3]] だね。",
      add: B.els,
      eq: ["## ② かけ算", "[[4|9]] × (−6) ＝ −[[4×6|9]] ＝ −[[8|3]]"],
    },
    {
      cap: "③ ひき算。分母の 3 と 4 を **通分** して 12 にそろえよう。−[[8|3]]＝−[[32|12]]、[[3|4]]＝[[9|12]] だよ。",
      add: part(C, "c", 0, 3),
      eq: ["## ③ ひき算（通分）", "−[[8|3]] − [[3|4]] ＝ −[[32|12]] − [[9|12]]"],
    },
    {
      cap: "分子は −32−9＝−41。だから、答えは −[[41|12]] だね。",
      add: part(C, "c", 4, 5),
      eq: ["＝ −[[41|12]]", "=> −[[41|12]]"],
      fin: true,
    },
    {
      cap: "ここも**ひっかけ**。−32−9 を −23 にしないでね。負の数から さらに ひくと、もっと小さくなるよ。",
      hl: ["c1s", "c1n", "c1b", "c1d", "c2", "c3n", "c3b", "c3d"],
      eq: ["// −32 − 9 ＝ −41（−23 は {{まちがい}}）"],
    },
    {
      cap: "**確かめ**：小数で だいたい計算すると、0.444…×(−6)−0.75 ＝ −3.416…。[[41|12]]＝3.416… だから 合っているね。",
      eq: ["## 確かめ（小数で）", "[[4|9]] × (−6) ＝ 0.444… × (−6) ＝ −2.666…", "−2.666… − 0.75 ＝ −3.416…", "−[[41|12]] ＝ −3.416…　{{OK}}"],
    },
  ],
};
