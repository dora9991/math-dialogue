// 1/10 初級：4(x−3)−(7x−6)＝2(x＋7)（かっこの前の − は、中の 両方の項の 符号を かえる）
import { seg, path, txt, arrow } from "../../../suii/video/dsl.js";

// ── 式をトークンごとに置く道具 ──────────────
// 文字列＝ふつうの字。{t,g,c}＝字・前のすきま・色
const CW = { "(": 0.36, ")": 0.36, ".": 0.3, "＋": 1, "＝": 1, "−": 0.62 };
const tw = (s, z) => [...s].reduce((a, ch) => a + (CW[ch] ?? 0.58) * z, 0);
function row(id, cx, y, toks, o = {}) {
  const z = o.size || 30, gap = o.gap ?? z * 0.32;
  const T = toks.map((t) => (typeof t === "string" ? { t } : t));
  const W = T.map((t) => tw(t.t, z)), G = T.map((t, i) => (i === 0 ? 0 : t.g ?? gap));
  let x = cx - (W.reduce((a, b) => a + b, 0) + G.reduce((a, b) => a + b, 0)) / 2;
  const els = [], X = [], L = [], R = [];
  T.forEach((t, i) => {
    const cc = t.c || o.c ? { c: t.c || o.c } : {};
    x += G[i]; X.push(x + W[i] / 2); L.push(x); R.push(x + W[i]);
    els.push(txt(X[i], y, t.t, { size: z, id: `${id}${i}`, ...cc }));
    x += W[i];
  });
  return { els, X, L, R };
}
// 「＝」の位置を そろえて 行を置く
const rowAt = (id, xEq, iEq, y, toks, o) => { const a = row(id, 220, y, toks, o); return row(id, 220 + xEq - a.X[iEq], y, toks, o); };
const eqs = { t: "＝", g: 14 }, nx = (t) => ({ t, g: 3 }), af = (t) => ({ t, g: 14 });
// 下かっこ（かたまりを まとめる）
const r1 = (v) => Math.round(v * 10) / 10;
function ub(id, x1, x2, y, o = {}) {
  const h = 6, m = r1((x1 + x2) / 2);
  [x1, x2] = [r1(x1), r1(x2)];
  return path(`M${x1} ${y}Q${x1} ${y + h} ${x1 + h} ${y + h}L${m - h} ${y + h}Q${m} ${y + h} ${m} ${y + 2 * h}Q${m} ${y + h} ${m + h} ${y + h}L${x2 - h} ${y + h}Q${x2} ${y + h} ${x2} ${y}`, { id, ...o });
}

// ── 答えを JS で確かめる ──
const lhs = (x) => 4 * (x - 3) - (7 * x - 6), rhs = (x) => 2 * (x + 7);
if (lhs(-4) !== 6 || rhs(-4) !== 6 || (14 + 6) / (-3 - 2) !== -4) throw new Error("答えが合わない");

// ── 図 ─────────────────────────────
const E = rowAt("e", 268, 2, 58, ["4(x−3)", { t: "−(7x−6)", g: 8 }, eqs, af("2(x＋7)")], { size: 30 });
const XE = E.X[2];
const A = rowAt("a", XE, 2, 132, ["4x−12", { t: "−7x＋6", g: 8 }, eqs, af("2x＋14")], { size: 28 });
const B = rowAt("b", XE, 2, 204, ["−3x", nx("−6"), eqs, af("2x"), nx("＋14")], { size: 28 });
const C = rowAt("c", XE, 2, 272, ["−3x", nx("−2x"), eqs, af("14"), nx("＋6")], { size: 28 });
const D = row("d", 220, 336, ["−5x", "＝", "20", { t: "→", g: 22 }, { t: "x", g: 22, c: "a" }, { t: "＝", c: "a" }, { t: "−4", c: "a" }], { size: 28 });
const U = (i) => ub("u" + i, E.L[i] + 2, E.R[i] - 2, 70);

export default {
  key: "2027-01-10-1",
  title: "マイナスのかっこを外す",
  answer: "x＝−4",
  view: [0, 0, 440, 360],
  steps: [
    {
      cap: "4(x−3)−(7x−6)＝2(x＋7) を解くよ。まず **かっこをはずし**、それから **移項** しよう。",
      add: E.els,
      together: true,
      eq: ["## ① かっこをはずす"],
    },
    {
      cap: "左辺の 4(x−3) は 4x−12、右辺の 2(x＋7) は 2x＋14 だね。",
      add: [U(0), U(3), A.els[0], A.els[2], A.els[3]],
      eq: ["4(x−3) ＝ 4x − 12", "2(x＋7) ＝ 2x ＋ 14"],
    },
    {
      cap: "−(7x−6) は **−1 をかける** のと同じ。かっこの中の **両方の項** の 符号が かわって、−7x＋6 だよ。",
      add: [U(1), A.els[1]],
      eq: ["−(7x−6) ＝ −7x ＋ 6"],
    },
    {
      cap: "ここが**ひっかけ**！ −7x−6 と しないでね。−6 にも − が かかるから、−(−6)＝**＋6** だよ。",
      hl: ["a1"],
      eq: ["// −(−6) ＝ {{＋6}}（−7x−6 は まちがい）"],
    },
    {
      cap: "左辺を まとめると −3x−6＝2x＋14。−6 と 2x を **移項** すると、符号が かわるね。",
      add: [...B.els, arrow([B.X[1], 214], [C.X[4], 248], { id: "m1" }), arrow([B.X[3], 214], [C.X[1], 248], { id: "m2" }), ...C.els],
      eqClear: true,
      eq: ["## ② まとめて 移項する", "4x − 12 − 7x ＋ 6 ＝ 2x ＋ 14", "−3x − 6 ＝ 2x ＋ 14", "−3x − 2x ＝ 14 ＋ 6"],
    },
    {
      cap: "まとめて −5x＝20。両辺を **−5** で わると x＝−4。正÷負 だから 答えは 負の数だよ。",
      add: D.els,
      eq: ["−5x ＝ 20", "x ＝ 20 ÷ (−5) ＝ −4", "=> x＝−4"],
      fin: true,
    },
    {
      cap: "**確かめ**：x＝−4 を もとの式に 代入すると、左辺も 右辺も 6。等しいから 正しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝−4 を代入）", "左辺：4×(−7) − (−28−6) ＝ −28 ＋ 34 ＝ 6", "右辺：2×(−4＋7) ＝ 2×3 ＝ 6", "// 左辺 ＝ 右辺 だから {{OK}}"],
    },
  ],
};
