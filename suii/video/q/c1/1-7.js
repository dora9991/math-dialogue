// c1 ① 問7：a＝−5 のとき 2a−a² の値（負の数は かっこをつけて代入。(−5)²＝25）
import { seg, path, txt, arrow } from "../../dsl.js";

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
const E = row("e", 220, 92, ["2a", "−", "a²"], { size: 40 });
const F = row("f", 196, 178, ["2×(−5)", "−", "(−5)²"], { size: 32 });
const VY = 250;                                   // 値の行
const RX = F.R[2] + 22;                           // 「＝ −35」の左はし

export default {
  key: "1-7",
  title: "負の数を代入した式の値",
  answer: "−35",
  view: [0, 0, 440, 272],
  steps: [
    {
      cap: "a＝−5 のとき、2a−a² の値を求めるよ。a のところに −5 を **代入** しよう。",
      add: [txt(220, 32, "a ＝ −5 のとき", { size: 20, bold: false }), ...E.els],
      together: true,
    },
    {
      cap: "負の数を代入するときは、**かっこをつけて** (−5) と入れるよ。2a は 2×(−5)、a² は (−5)² だね。",
      add: [arrow([E.X[0], 102], [F.X[0], 146], { id: "s0" }), arrow([E.X[2], 102], [F.X[2], 146], { id: "s2" }), ...F.els],
      eq: ["## 代入する", "2a − a^{2} ＝ 2×(−5) − (−5)^{2}"],
    },
    {
      cap: "2×(−5)＝−10。(−5)² は (−5)×(−5) で、負×負＝正 だから 25 だね。",
      add: [
        ub("u0", F.L[0], F.R[0], 194), txt(F.X[0], VY, "−10", { id: "v0", size: 30 }),
        ub("u2", F.L[2], F.R[2], 194), txt(F.X[2], VY, "25", { id: "v2", size: 30 }),
        txt(F.X[1], VY, "−", { id: "v1", size: 30 }),
      ],
      eq: ["2×(−5) ＝ −10", "(−5)^{2} ＝ (−5)×(−5) ＝ 25"],
    },
    {
      cap: "**ひっかけ**！ かっこをつけずに −5² と書くと −25 になって、−10−(−25)＝15 と まちがえるよ。",
      hl: ["v2", "f2"],
      eq: ["// (−5)^{2} ＝ {{25}}（−5^{2} ＝ −25 とは ちがう）"],
    },
    {
      cap: "最後に −10 から 25 をひいて、−10−25＝−35。答えは −35 だよ。",
      add: [txt(RX, VY, "＝", { id: "w0", size: 30, anchor: "start" }), txt(RX + 40, VY, "−35", { id: "w1", size: 30, anchor: "start", c: "a" })],
      eq: ["## 計算する", "−10 − 25 ＝ −35", "=> −35"],
      fin: true,
    },
  ],
};
