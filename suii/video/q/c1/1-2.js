// c1 ① 問2：36÷(−4)×(−3)（わり算とかけ算は 左から順に）
import { seg, poly, path, txt } from "../../dsl.js";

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
const E = row("e", 220, 80, ["36", "÷", "(−4)", "×", "(−3)"], { size: 38 });
const m1 = (E.L[0] + E.R[2]) / 2;
const F = row("f", 220, 210, ["(−9)", "×", "(−3)", "＝", { t: "27", c: "a" }], { size: 32 });
const bx = [E.L[2] - 8, E.R[4] + 8];             // ひっかけの わく（(−4)×(−3)）

export default {
  key: "1-2",
  title: "わり算とかけ算のまじった計算",
  answer: "27",
  view: [0, 0, 440, 232],
  steps: [
    {
      cap: "36÷(−4)×(−3) を計算するよ。わり算と かけ算だけの式は、**左から順に** 計算しよう。",
      add: E.els,
      together: true,
      eq: ["// わり算と かけ算は 左から順に"],
    },
    {
      cap: "まず 36÷(−4)。符号がちがうから 答えは **負**。36÷4＝9 で、−9 だね。",
      add: [ub("u1", E.L[0], E.R[2], 98), txt(m1, 144, "−9", { id: "v1", size: 28 })],
      eq: ["## 左から順に", "36 ÷ (−4) ＝ −9"],
    },
    {
      cap: "次に (−9)×(−3)。**負×負＝正** だから、9×3＝27 で ＋27。答えは 27 だよ。",
      add: F.els,
      eq: ["(−9) × (−3) ＝ 27", "=> 27"],
      fin: true,
    },
    {
      cap: "**ひっかけ**！ 先に (−4)×(−3)＝12 を計算して、36÷12＝3 としては ダメ。うしろから 計算しては いけないよ。",
      add: [
        poly([[bx[0], 36], [bx[1], 36], [bx[1], 92], [bx[0], 92]], { id: "wr", dash: true, c: "k" }),
        txt((bx[0] + bx[1]) / 2, 26, "ここを 先に計算しない", { id: "wrt", size: 16, c: "k" }),
      ],
      eq: ["// 36 ÷ {(−4)×(−3)} ＝ 36÷12 ＝ 3 は {{まちがい}}"],
    },
    {
      cap: "**確かめ**よう。÷(−4) を ×(−[[1|4]]) にすると、ぜんぶ かけ算。負の数が 2つで 符号は ＋、36×[[1|4]]×3＝27 だね。",
      hide: ["wr", "wrt"],
      eq: ["## 確かめ（かけ算になおす）", "36 × (−[[1|4]]) × (−3)", "＝ ＋(36 × [[1|4]] × 3) ＝ 27", "// かけ算だけなら、どこから計算しても {{27}}"],
    },
  ],
};
