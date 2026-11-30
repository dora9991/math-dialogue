// a2 ② 問2：(x−3)/4＝0.2x−1（両辺を20倍して 分数と小数を消す）
import { seg, txt, arrow } from "../../dsl.js";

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
const eqs = { t: "＝", g: 14 };                 // ＝ のまわりは広く
const nx = (t) => ({ t, g: 3 });               // 前の項に つづける項

// ── 図 ─────────────────────────────
const E = rowAt("e", 200, 1, 62, [{ n: "x−3", d: "4" }, eqs, { t: "0.2x", g: 14 }, nx("−1")], { size: 32 });
const XE = E.X[1], lc = E.X[0], rc = (E.L[2] + E.R[3]) / 2;
const A = rowAt("a", XE, 1, 150, ["5(x−3)", eqs, { t: "4x", g: 14 }, nx("−20")], { size: 30 });
const B = rowAt("b", XE, 2, 208, ["5x", nx("−15"), eqs, { t: "4x", g: 14 }, nx("−20")], { size: 30 });
const C = rowAt("c", XE, 2, 292, ["5x", nx("−4x"), eqs, { t: "−20", g: 14 }, nx("＋15")], { size: 30 });
const D = rowAt("d", XE, 1, 348, ["x", eqs, { t: "−5", g: 14 }], { size: 30, c: "a" });

export default {
  key: "2-2",
  title: "分数と小数をふくむ方程式",
  answer: "x＝−5",
  view: [0, 0, 420, 366],
  steps: [
    {
      cap: "[[x−3|4]]＝0.2x−1 を解くよ。分数と小数が まじっているね。両辺に同じ数をかけて、**係数を整数** にしよう。",
      add: E.els,
      together: true,
    },
    {
      cap: "0.2 は [[1|5]] だね。分母の 4 と 5 の最小公倍数 **20** を 両辺にかければ、分数も小数も 消えるよ。",
      eq: ["## 何倍する？", "0.2 ＝ [[1|5]]　→　4 と 5 の最小公倍数は 20"],
    },
    {
      cap: "両辺に 20 をかけると、左辺は 20÷4＝5 で 5(x−3)、右辺は 0.2x×20＝4x、−1×20＝−20 だね。",
      add: [
        arrow([lc, 84], [lc, 122], { id: "t1" }), txt(lc - 10, 110, "×20", { id: "t1l", size: 18, anchor: "end" }),
        arrow([rc, 76], [rc, 122], { id: "t2" }), txt(rc + 10, 106, "×20", { id: "t2l", size: 18, anchor: "start" }),
        ...A.els,
      ],
      eq: ["## 両辺を20倍する", "[[x−3|4]]×20 ＝ (0.2x−1)×20", "5(x−3) ＝ 4x − 20"],
    },
    {
      cap: "**ひっかけ**！ 分子の x−3 は **かっこ** をつけて 5(x−3) に。それに、−1 にも 20 をかけて −20 だよ。",
      hl: ["a0", "a3"],
      eq: ["// 5x−3 や 4x−1 にするのは {{まちがい}}"],
    },
    {
      cap: "かっこをはずすと 5x−15＝4x−20。−3 にも 5 をかけて、−15 になるよ。",
      add: B.els,
      eq: ["## かっこをはずす", "5x − 15 ＝ 4x − 20"],
    },
    {
      cap: "−15 を右辺へ、4x を左辺へ **移項** するよ。符号がかわって、5x−4x＝−20＋15。",
      add: [
        arrow([B.X[1], 218], [C.X[4], 266], { id: "m1" }),
        arrow([B.X[3], 218], [C.X[1], 266], { id: "m2" }),
        ...C.els,
      ],
      eq: ["## 移項する", "5x − 4x ＝ −20 ＋ 15"],
    },
    {
      cap: "左辺は x、右辺は −5。だから x＝−5 だね。",
      add: D.els,
      eq: ["x ＝ −5", "=> x＝−5"],
      fin: true,
    },
    {
      cap: "**確かめ**よう。x＝−5 を もとの式に代入すると、左辺も右辺も −2。等しいから 正しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝−5 を代入）", "左辺：[[−5−3|4]] ＝ [[−8|4]] ＝ −2", "右辺：0.2×(−5)−1 ＝ −1−1 ＝ −2", "// 左辺 ＝ 右辺 だから、x＝−5 で {{OK}}"],
    },
  ],
};
