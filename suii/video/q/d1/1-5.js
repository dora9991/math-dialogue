// d1 ① 問5：a が正の数のとき、値が負になる式をすべて選ぶ（a＝2 を入れて 1つずつ確かめる）
import { seg, circ, txt } from "../../dsl.js";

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

// ── 4つの候補（たてに ならべる）──────────────
const Y = [66, 136, 206, 276];                    // 各行の高さ（文字のベースライン）
const XL = 30, XE = 104, XC = 246, XS = 354, XM = 404;   // 番号・式・a＝2 の計算・符号・○×
const label = (i) => txt(XL, Y[i], String(i + 1), { id: "L" + i, size: 24, c: "g" });
const exprs = [["(−a)³"], ["−3×(−a)"], [{ s: "−", n: "a", d: "5" }], ["(−a)²"]];
const calcs = [["(−2)³", "＝", "−8"], ["−3×(−2)", "＝", "6"], [{ s: "−", n: "2", d: "5" }], ["(−2)²", "＝", "4"]];
const expr = (i) => row("e" + i, XE, Y[i], exprs[i], { size: 26, c: "g" }).els;
const calc = (i) => row("k" + i, XC, Y[i], calcs[i], { size: 23 }).els;
const NEG = [true, false, true, false];
const sign = (i) => txt(XS, Y[i], NEG[i] ? "負" : "正", { id: "s" + i, size: 22, c: NEG[i] ? "a" : "k" });
const mark = (i) => (NEG[i] ? circ([XM, Y[i] - 8], 13, { id: "m" + i, c: "a", w: 2.8 }) : txt(XM, Y[i] + 2, "×", { id: "m" + i, size: 30, c: "p" }));
const yes = (i) => circ([XL, Y[i] - 8], 16, { id: "c" + i, c: "a", w: 2.8 });

// 答えの検算（データの正解 1, 3）：いろいろな 正の数 a で 符号を調べる
for (const a of [2, 0.5, 7, 1 / 3]) {
  const v = [(-a) ** 3, -3 * -a, -a / 5, (-a) ** 2];
  if (v.map((x) => x < 0).join() !== NEG.join()) throw new Error("答えが合わない");
}

export default {
  key: "1-5",
  title: "値が負の数になる式を選ぶ",
  answer: "1、3",
  view: [0, 0, 440, 300],
  steps: [
    {
      cap: "a が正の数のとき、値が **負の数** になる式を すべて選ぶよ。1〜4 を 1つずつ 確かめよう。",
      add: [0, 1, 2, 3].flatMap((i) => [label(i), ...expr(i)]),
      together: true,
    },
    {
      cap: "a は正の数 だから、**−a は負の数** だね。わかりやすく、**a＝2** を入れて 調べよう。",
      add: [txt(XC, 24, "a＝2 を入れると", { id: "hd", size: 16, c: "k" }), txt(XS + 25, 24, "符号", { id: "hs", size: 16, c: "k" })],
      eq: ["## a＝2 を入れて 1つずつ", "// a が正の数 → −a は負の数（a＝2 なら −a＝−2）"],
    },
    {
      cap: "1 は (−a)³。(−2)³＝(−2)×(−2)×(−2)＝−8。負の数を **3回（奇数回）** かけると 負だね。○。",
      add: [...calc(0), sign(0), mark(0)],
      eq: ["1：(−2)^{3} ＝ −8　→ 負 ○"],
    },
    {
      cap: "2 は −3×(−a)。−3×(−2)＝6。**負×負 で 正** だね。式でいうと 3a と同じだから、正。×。",
      add: [...calc(1), sign(1), mark(1)],
      eq: ["2：−3×(−2) ＝ 6　→ 正 ×"],
    },
    {
      cap: "3 は −[[a|5]]。正の数 a を 5 でわって、− をつけた数だから 負。a＝2 なら −[[2|5]] だね。○。",
      add: [...calc(2), sign(2), mark(2)],
      eq: ["3：−[[2|5]]　→ 負 ○"],
    },
    {
      cap: "4 は (−a)²。(−2)²＝4。負の数を **2回（偶数回）** かけると 正だね。×。",
      add: [...calc(3), sign(3), mark(3)],
      eq: ["4：(−2)^{2} ＝ 4　→ 正 ×"],
    },
    {
      cap: "**ひっかけ**！ (−a)² と −a² は ちがう式だよ。−a² なら 負だけど、(−a)² は a² と同じで 正だね。",
      hl: ["e30", "k30"],
      eq: ["// (−a)^{2} ＝ a^{2}（正）。−a^{2}（負）とは {{ちがう}}"],
    },
    {
      cap: "値が負の数になるのは **1 と 3** だね。a が ほかの正の数でも、符号は かわらないよ。",
      add: [yes(0), yes(2)],
      eq: ["=> 1、3", "// a＝[[1|2]] でも：1 は −[[1|8]]、3 は −[[1|10]]（負）"],
      fin: true,
    },
  ],
};
