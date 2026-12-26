// c1 ① 問6：(5x−3)/8＋(x＋1)/4（通分して分子をまとめる。分母は はらわない）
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
// 「＝」の位置を そろえて 行を置く
const rowAt = (id, xEq, iEq, y, toks, o) => { const a = row(id, 220, y, toks, o); return row(id, 220 + xEq - a.X[iEq], y, toks, o); };
// row の要素のうち、トークン from〜to だけ
const part = (r, id, from, to) => r.els.filter((e) => { const k = +e.id.slice(id.length).match(/^\d+/)[0]; return k >= from && k <= to; });

// ── 図 ─────────────────────────────
const E = row("e", 220, 84, [{ n: "5x−3", d: "8" }, "＋", { n: "x＋1", d: "4" }], { size: 38 });
const XQ = 70;                                   // 2行目からの「＝」の x
const F = rowAt("f", XQ, 0, 176, ["＝", { n: "5x−3", d: "8" }, "＋", { n: "2(x＋1)", d: "8" }], { size: 32 });
const G = rowAt("g", XQ, 0, 268, ["＝", { n: "5x−3＋2x＋2", d: "8" }, { t: "＝", g: 16 }, { n: "7x−1", d: "8", g: 16 }], { size: 32 });
const H = row("h", G.X[3], 268, [{ n: "7x−1", d: "8" }], { size: 32, c: "a" });

export default {
  key: "1-6",
  title: "分数の形の式のたし算",
  answer: "[[7x−1|8]]",
  view: [0, 0, 440, 292],
  steps: [
    {
      cap: "[[5x−3|8]]＋[[x＋1|4]] を計算するよ。分母が 8 と 4 で ちがうから、**通分** して 分母を 8 にそろえよう。",
      add: E.els,
      together: true,
    },
    {
      cap: "[[x＋1|4]] の 分母と分子に 2 をかけると [[2(x＋1)|8]]。分子は **かっこをつけて** 2 倍するよ。",
      add: F.els,
      eq: ["## 通分する", "[[x＋1|4]] ＝ [[2(x＋1)|8]]"],
    },
    {
      cap: "分母がそろったら、分子どうしを たす。2(x＋1)＝2x＋2。**1 にも 2 をかける** のを 忘れずに。",
      add: part(G, "g", 0, 1),
      eq: ["## 分子をたす", "[[5x−3|8]] ＋ [[2(x＋1)|8]] ＝ [[5x−3＋2x＋2|8]]", "// 2(x＋1) ＝ 2x{{＋2}}（2x＋1 ではない）"],
    },
    {
      cap: "分子を まとめると、5x＋2x＝7x、−3＋2＝−1。だから [[7x−1|8]] になるね。",
      add: part(G, "g", 2, 3),
      eq: ["＝ [[7x−1|8]]"],
    },
    {
      cap: "**ひっかけ**！ これは 方程式ではないから、8 をかけて 分母を はらっては ダメ。7x−1 だけに すると まちがいだよ。",
      hl: ["g3n", "g3b", "g3d"],
      eq: ["// ＝ のない式は、分母を はらえない（7x−1 は {{まちがい}}）"],
    },
    {
      cap: "答えは [[7x−1|8]] だね。[[7|8]]x−[[1|8]] と 書いても 同じだよ。",
      hide: ["g3n", "g3b", "g3d"],
      add: H.els,
      eq: ["=> [[7x−1|8]]", "// [[7|8]]x − [[1|8]] と書いてもよい"],
      fin: true,
    },
  ],
};
