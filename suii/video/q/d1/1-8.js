// d1 ① 問8：300 g あたり 45 g の砂糖がとけた砂糖水 x g の 砂糖の重さ（表で 1 g あたりを求める）
import { seg, path, poly, arrow, txt } from "../../dsl.js";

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

// ── 表（たて 2段：砂糖水・砂糖、よこ 3列：300 g・1 g・x g）──────────────
const XS = [20, 150, 240, 330, 420], YS = [110, 160, 210];
const ccx = (j) => (XS[j] + XS[j + 1]) / 2, ccy = (i) => (YS[i] + YS[i + 1]) / 2;
const cellTxt = (i, j, s, o = {}) => txt(ccx(j), ccy(i) + 8, s, { size: 24, ...o });
const cellFr = (id, i, j, toks, o = {}) => row(id, ccx(j), ccy(i) + 0.3 * 24, toks, { size: 24, ...o }).els;
const table = [
  poly([[XS[0], YS[0]], [XS[4], YS[0]], [XS[4], YS[2]], [XS[0], YS[2]]], { c: "g", w: 1.8 }),
  seg([XS[0], YS[1]], [XS[4], YS[1]], { c: "g", w: 1.2 }),
  ...XS.slice(1, 4).map((x) => seg([x, YS[0]], [x, YS[2]], { c: "g", w: x === XS[1] ? 1.8 : 1.2 })),
  txt(ccx(0), ccy(0) + 6, "砂糖水 (g)", { size: 17, c: "g" }),
  txt(ccx(0), ccy(1) + 6, "砂糖 (g)", { size: 17, c: "g" }),
  cellTxt(0, 1, "300", { c: "g" }), cellTxt(1, 1, "45", { c: "g" }),
  cellTxt(0, 3, "x", { c: "g" }), cellTxt(1, 3, "？", { id: "q", c: "g" }),
];
// 列から列への 矢印（表の上と下）
const AU = 90, AD = 230;
const hop = (id, j1, j2, s) => [
  arrow([ccx(j1) + 10, AU], [ccx(j2) - 10, AU], { id: id + "u" }), txt((ccx(j1) + ccx(j2)) / 2, AU - 10, s, { id: id + "ut", size: 17 }),
  arrow([ccx(j1) + 10, AD], [ccx(j2) - 10, AD], { id: id + "d" }), txt((ccx(j1) + ccx(j2)) / 2, AD + 24, s, { id: id + "dt", size: 17 }),
];

// 答えの検算（データの正解 3x/20）：45/300 を約分すると 3/20、x＝300 で 45 g
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
if (45 / gcd(45, 300) !== 3 || 300 / gcd(45, 300) !== 20 || (3 / 20) * 300 !== 45) throw new Error("答えが合わない");

export default {
  key: "1-8",
  title: "砂糖水にとけた砂糖の重さ",
  answer: "[[3|20]]x g",
  view: [0, 30, 440, 240],
  steps: [
    {
      cap: "砂糖水 300 g に、砂糖が 45 g とけている。では、砂糖水 x g なら 砂糖は何 g かな。**表** に整理したよ。",
      add: table,
      together: true,
    },
    {
      cap: "まず、砂糖水 **1 g あたり** の砂糖を 求めよう。砂糖水を 300 でわって 1 g にするから、砂糖も 300 でわるよ。",
      add: [cellTxt(0, 2, "1", { id: "one" }), ...hop("h1", 1, 2, "÷300"), ...cellFr("f1", 1, 2, [{ n: "45", d: "300" }])],
      eq: ["## ① 1 g あたりの砂糖", "45 ÷ 300 ＝ [[45|300]]"],
    },
    {
      cap: "[[45|300]] は 15 で 約分して [[3|20]]。砂糖水 1 g に、砂糖が [[3|20]] g とけているね。",
      hide: ["f10n", "f10b", "f10d"],
      add: cellFr("f2", 1, 2, [{ n: "3", d: "20" }]),
      eq: ["＝ [[3|20]] (g)", "// 割合でいうと 45÷300＝0.15（15%）"],
    },
    {
      cap: "砂糖水が x g なら、砂糖は 1 g あたりの **x 倍**。[[3|20]]×x＝[[3|20]]x (g) だね。",
      hide: ["q"],
      add: [...hop("h2", 2, 3, "×x"), ...cellFr("f3", 1, 3, [{ n: "3", d: "20" }, { t: "x", g: 2 }], { c: "a" })],
      eq: ["## ② x g では", "[[3|20]] × x ＝ [[3|20]]x (g)", "=> [[3|20]]x g"],
      fin: true,
    },
    {
      cap: "**ひっかけ**！ [[45|300]]x のままでは「もっとも簡単な式」ではないよ。それに、300÷45 と 逆に わらないように。",
      hl: ["f20n", "f20b", "f20d"],
      eq: ["// [[45|300]]x は 約分する。[[300|45]]x は {{まちがい}}"],
    },
    {
      cap: "**確かめ**：x＝300 を入れると、[[3|20]]×300＝45。砂糖水 300 g で 砂糖 45 g だから、問題と 合っているね。",
      eq: ["## 確かめ（x＝300 を入れる）", "[[3|20]] × 300 ＝ 45 (g)　{{OK}}"],
    },
  ],
};
