// c1 ① 問10：2.3x＋1.6＝0.9x−4（両辺を10倍して 整数の係数に。−4 も 10倍）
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
// 「項 項 ＝ 項 項」の行（項の間は せまく、＝ のまわりは広く）
const eqRow = (a, b, c, d) => [a, { t: b, g: 3 }, { t: "＝", g: 14 }, { t: c, g: 14 }, { t: d, g: 3 }];

// ── 図 ─────────────────────────────
const E = row("e", 220, 62, eqRow("2.3x", "＋1.6", "0.9x", "−4"), { size: 32 });
const XE = E.X[2], lc = (E.L[0] + E.R[1]) / 2, rc = (E.L[3] + E.R[4]) / 2;
const A = rowAt("a", XE, 2, 158, eqRow("23x", "＋16", "9x", "−40"), { size: 30 });
const B = rowAt("c", XE, 2, 244, eqRow("23x", "−9x", "−40", "−16"), { size: 30 });
const C = row("d", 220, 306, ["14x", "＝", "−56", { t: "→", g: 22 }, { t: "x", g: 22, c: "a" }, { t: "＝", c: "a" }, { t: "−4", c: "a" }], { size: 28 });

export default {
  key: "1-10",
  title: "小数をふくむ1次方程式",
  answer: "x＝−4",
  view: [0, 0, 440, 322],
  steps: [
    {
      cap: "2.3x＋1.6＝0.9x−4 を解くよ。小数のままだと 計算しにくいから、**両辺を10倍** して 整数にしよう。",
      add: E.els,
      together: true,
    },
    {
      cap: "両辺に 10 をかけると、23x＋16＝9x−40。**すべての項** に 10 をかけるのが ポイントだよ。",
      add: [
        arrow([lc, 76], [lc, 124], { id: "t1" }), txt(lc - 10, 106, "×10", { id: "t1l", size: 18, anchor: "end" }),
        arrow([rc, 76], [rc, 124], { id: "t2" }), txt(rc + 10, 106, "×10", { id: "t2l", size: 18, anchor: "start" }),
        ...A.els,
      ],
      eq: ["## 両辺を10倍する", "(2.3x＋1.6)×10 ＝ (0.9x−4)×10", "23x ＋ 16 ＝ 9x − 40"],
    },
    {
      cap: "**ひっかけ**！ −4 は 小数ではないので、10倍するのを 忘れやすいよ。−4×10＝**−40** だね。",
      hl: ["a4"],
      eq: ["// −4 も 10倍して {{−40}}（−4 のままは まちがい）"],
    },
    {
      cap: "＋16 を右辺へ、9x を左辺へ **移項** しよう。符号がかわって、23x−9x＝−40−16 だね。",
      add: [
        arrow([A.X[1], 168], [B.X[4], 218], { id: "m1" }),
        arrow([A.X[3], 168], [B.X[1], 218], { id: "m2" }),
        ...B.els,
      ],
      eq: ["## 移項する", "23x − 9x ＝ −40 − 16"],
    },
    {
      cap: "まとめると 14x＝−56。両辺を 14 でわって、x＝−4 だよ。",
      add: C.els,
      eq: ["14x ＝ −56", "x ＝ −4", "=> x＝−4"],
      fin: true,
    },
    {
      cap: "**確かめ**よう。x＝−4 を もとの式に代入すると、左辺も右辺も −7.6。等しいから 正しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝−4 を代入）", "左辺：2.3×(−4)＋1.6 ＝ −9.2＋1.6 ＝ −7.6", "右辺：0.9×(−4)−4 ＝ −3.6−4 ＝ −7.6", "// 左辺 ＝ 右辺 だから、x＝−4 で {{OK}}"],
    },
  ],
};
