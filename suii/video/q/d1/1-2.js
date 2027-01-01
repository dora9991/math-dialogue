// d1 ① 問2：−1.8, −11/6, −7/4 を 小さい順に並べる（小数にそろえて、数直線でくらべる）
import { seg, path, arrow, txt, dot, circ } from "../../dsl.js";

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

// ── 図の数値 ─────────────────────────
const top = row("q", 220, 80, ["−1.8", { s: "−", n: "11", d: "6" }, { s: "−", n: "7", d: "4" }], { size: 30, gap: 76 });
const NY = 236;                                 // 数直線の高さ
const X = (v) => 40 + (v + 1.9) * 1800;         // −1.9 → 40、−1.7 → 400（0.01 が 18）
const ticks = [];
for (let k = 0; k <= 20; k++) ticks.push(-1.9 + k / 100);
const big = (k) => k % 5 === 0;
const tl = (v) => "−" + Math.abs(v).toFixed(2).replace(/0$/, "");
const V = { a: -1.8, b: -11 / 6, c: -7 / 4 };    // a：−1.8、b：−11/6、c：−7/4

// 答えの検算（データの正解：−11/6, −1.8, −7/4 の順）
const order = Object.entries(V).sort((p, q) => p[1] - q[1]).map((p) => p[0]).join("");
if (order !== "bac") throw new Error("答えが合わない");

export default {
  key: "1-2",
  title: "負の数を小さい順に並べる",
  answer: "−[[11|6]]、−1.8、−[[7|4]]",
  view: [0, 0, 440, 300],
  steps: [
    {
      cap: "3つの数を **小さい順** に並べるよ。分数と小数が まじっているから、**小数にそろえて** くらべよう。",
      add: top.els,
      together: true,
      eq: ["## 小数になおす"],
    },
    {
      cap: "[[11|6]] は 11÷6＝1.833… だから、−[[11|6]]＝−1.833… だね。",
      add: [txt(top.X[1], 140, "−1.833…", { id: "d11", size: 20 })],
      eq: ["−[[11|6]] ＝ −1.833…"],
    },
    {
      cap: "[[7|4]] は 7÷4＝1.75 だから、−[[7|4]]＝−1.75。−1.8 は そのままだよ。",
      add: [txt(top.X[2], 140, "−1.75", { id: "d7", size: 20 })],
      eq: ["−[[7|4]] ＝ −1.75"],
    },
    {
      cap: "数直線に とってみよう。−1.9 から −1.7 までを、0.01 ずつ 区切ったよ。数直線では **左ほど 小さい** ね。",
      add: [
        arrow([22, NY], [428, NY], { id: "ax", c: "g", keep: true }),
        ...ticks.map((v, k) => seg([X(v), NY - (big(k) ? 8 : 4)], [X(v), NY + (big(k) ? 8 : 4)], { id: "tk" + k, c: "g", w: big(k) ? 2 : 1.2, keep: true })),
        ...ticks.filter((v, k) => big(k)).map((v, k) => txt(X(v), NY + 30, tl(v), { id: "tl" + k, size: 14, c: "k", bold: false })),
      ],
      together: true,
    },
    {
      cap: "3つの点をとると、左から −1.833…、−1.8、−1.75 の順に ならぶね。",
      add: [
        dot(X(V.b), NY, { id: "pb", r: 5 }),
        ...row("lb", X(V.b), NY - 26, [{ s: "−", n: "11", d: "6" }], { size: 22 }).els,
        dot(X(V.a), NY, { id: "pa", r: 5 }),
        txt(X(V.a), NY - 18, "−1.8", { id: "la", size: 21 }),
        dot(X(V.c), NY, { id: "pc", r: 5 }),
        ...row("lc", X(V.c), NY - 26, [{ s: "−", n: "7", d: "4" }], { size: 22 }).els,
      ],
      eq: ["## くらべる", "−1.833… ＜ −1.8 ＜ −1.75"],
    },
    {
      cap: "**ひっかけ**！ 1.833… は いちばん大きい数字だけど、−1.833… は いちばん **小さい**。負の数は、絶対値が大きいほど 小さいよ。",
      hl: ["pb", "d11"],
      eq: ["// 負の数は、絶対値が大きいほど 小さい"],
    },
    {
      cap: "だから、小さい順に **−[[11|6]]、−1.8、−[[7|4]]** だね。上の数に、小さい順の番号を つけたよ。",
      add: [
        txt(top.X[1], 30, "①", { id: "r1", size: 22, c: "a" }),
        txt(top.X[0], 30, "②", { id: "r2", size: 22, c: "a" }),
        txt(top.X[2], 30, "③", { id: "r3", size: 22, c: "a" }),
      ],
      eq: ["=> −[[11|6]]、−1.8、−[[7|4]]"],
      fin: true,
    },
    {
      cap: "**確かめ**：分数で くらべてもよいよ。1.8＝[[9|5]]。分母を 60 にそろえると、絶対値は 110、108、105 で、同じ順になるね。",
      eqClear: true,
      eq: ["## 確かめ（分母を 60 にそろえる）", "−[[11|6]] ＝ −[[110|60]]", "−1.8 ＝ −[[9|5]] ＝ −[[108|60]]", "−[[7|4]] ＝ −[[105|60]]", "−[[110|60]] ＜ −[[108|60]] ＜ −[[105|60]]　{{OK}}"],
    },
  ],
};
