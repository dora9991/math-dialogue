// 1/20 初級：0.15x−0.4＝0.35x＋1.2（小数第2位まで → 両辺を 100倍。0.4 や 1.2 も 100倍）
import { txt, arrow } from "../../../suii/video/dsl.js";

// ── 式をトークンごとに置く道具 ──────────────
// 文字列＝ふつうの字。{t,g,c}＝字・前のすきま・色
const CW = { ".": 0.3, "＋": 1, "＝": 1, "−": 0.62, "→": 1 };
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
const rowAt = (id, xEq, iEq, y, toks, o) => { const a = row(id, 220, y, toks, o); return row(id, 220 + xEq - a.X[iEq], y, toks, o); };
const eqRow = (a, b, c, d) => [a, { t: b, g: 3 }, { t: "＝", g: 14 }, { t: c, g: 14 }, { t: d, g: 3 }];

// ── 答えを JS で 2通りに確かめる（整数にして解く／小数のまま代入）──
const x = (120 + 40) / (15 - 35);
const L1 = 0.15 * x - 0.4, R1 = 0.35 * x + 1.2;
if (x !== -8 || Math.abs(L1 - -1.6) > 1e-9 || Math.abs(R1 - -1.6) > 1e-9) throw new Error("答えが合わない");

// ── 図 ─────────────────────────────
const E = row("e", 220, 62, eqRow("0.15x", "−0.4", "0.35x", "＋1.2"), { size: 32 });
const XE = E.X[2], lc = (E.L[0] + E.R[1]) / 2, rc = (E.L[3] + E.R[4]) / 2;
const A = rowAt("a", XE, 2, 158, eqRow("15x", "−40", "35x", "＋120"), { size: 30 });
const B = rowAt("b", XE, 2, 244, eqRow("15x", "−35x", "120", "＋40"), { size: 30 });
const C = row("c", 220, 306, ["−20x", "＝", "160", { t: "→", g: 22 }, { t: "x", g: 22, c: "a" }, { t: "＝", c: "a" }, { t: "−8", c: "a" }], { size: 28 });

export default {
  key: "2027-01-20-1",
  title: "小数第2位の方程式",
  answer: "x＝−8",
  view: [0, 0, 440, 322],
  steps: [
    {
      cap: "0.15x−0.4＝0.35x＋1.2 を解くよ。小数第2位まで あるから、**両辺を 100倍** して 整数に しよう。",
      add: E.els,
      together: true,
      eq: ["## 何倍する？", "// 10倍 では 0.15x → 1.5x で まだ 小数"],
    },
    {
      cap: "両辺に 100 を かけると、15x−40＝35x＋120。**すべての項** に 100 を かけるのが ポイントだよ。",
      add: [
        arrow([lc, 76], [lc, 124], { id: "t1" }), txt(lc - 10, 106, "×100", { id: "t1l", size: 18, anchor: "end" }),
        arrow([rc, 76], [rc, 124], { id: "t2" }), txt(rc + 10, 106, "×100", { id: "t2l", size: 18, anchor: "start" }),
        ...A.els,
      ],
      eq: ["## 両辺を 100倍する", "(0.15x−0.4)×100 ＝ (0.35x＋1.2)×100", "15x − 40 ＝ 35x ＋ 120"],
    },
    {
      cap: "**ひっかけ**！ 0.4×100 は 4 では なく **40**、1.2×100 は **120** だよ。x の項だけ 100倍する まちがいも 多いよ。",
      hl: ["a1", "a4"],
      eq: ["// 0.4×100 ＝ {{40}}、1.2×100 ＝ {{120}}"],
    },
    {
      cap: "−40 を右辺へ、35x を左辺へ **移項** しよう。符号が かわって、15x−35x＝120＋40 だね。",
      add: [arrow([A.X[1], 168], [B.X[4], 218], { id: "m1" }), arrow([A.X[3], 168], [B.X[1], 218], { id: "m2" }), ...B.els],
      eqClear: true,
      eq: ["// 100倍して 15x − 40 ＝ 35x ＋ 120", "## 移項する", "15x − 35x ＝ 120 ＋ 40"],
    },
    {
      cap: "まとめると −20x＝160。両辺を −20 で わって x＝**−8** だよ。",
      add: C.els,
      eq: ["−20x ＝ 160", "x ＝ 160 ÷ (−20) ＝ −8", "=> x＝−8"],
      fin: true,
    },
    {
      cap: "**確かめ**：x＝−8 を もとの式に 代入すると、左辺も 右辺も −1.6。等しいから 正しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝−8 を代入）", "左辺：0.15×(−8)−0.4 ＝ −1.2−0.4 ＝ −1.6", "右辺：0.35×(−8)＋1.2 ＝ −2.8＋1.2 ＝ −1.6", "// 左辺 ＝ 右辺 だから {{OK}}"],
    },
  ],
};
