// b1 ① 問5：2(8x−3)−6(3x−5)（うしろのかっこには −6 をかける）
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
// 下かっこ（かたまりを まとめる）
const r1 = (v) => Math.round(v * 10) / 10;
function ub(id, x1, x2, y, o = {}) {
  const h = 7, m = r1((x1 + x2) / 2);
  [x1, x2] = [r1(x1), r1(x2)];
  return path(`M${x1} ${y}Q${x1} ${y + h} ${x1 + h} ${y + h}L${m - h} ${y + h}Q${m} ${y + h} ${m} ${y + 2 * h}Q${m} ${y + h} ${m + h} ${y + h}L${x2 - h} ${y + h}Q${x2} ${y + h} ${x2} ${y}`, { id, ...o });
}

// ── 図 ─────────────────────────────
const E = row("e", 220, 76, ["2(8x−3)", { t: "−6(3x−5)", g: 6 }], { size: 36 });
const G = row("g", 220, 206, ["16x", { t: "−6", g: 6 }, { t: "−18x", g: 6 }, { t: "＋30", g: 6 }], { size: 30 });
const K = row("k", 220, 272, ["＝", { t: "−2x＋24", c: "a" }], { size: 32 });
// 同じ種類の項に 下線（x の項＝緑、数の項＝紫）
const under = (id, i, c) => seg([G.L[i] + 2, 216], [G.R[i] - 2, 216], { id, c, w: 3, keep: true });

export default {
  key: "1-5",
  title: "かっこをふくむ式の計算",
  answer: "−2x＋24",
  view: [0, 0, 440, 296],
  steps: [
    {
      cap: "2(8x−3)−6(3x−5) を計算するよ。まず **分配法則** で かっこをはずそう。うしろのかっこには **−6** をかけるよ。",
      add: E.els,
      together: true,
    },
    {
      cap: "前のかっこは 2 をかける。2×8x＝16x、2×(−3)＝−6 で、16x−6 だね。",
      add: [ub("u0", E.L[0], E.R[0], 94), txt(E.X[0], 140, "16x−6", { id: "v0", size: 26 })],
      eq: ["## かっこをはずす", "2(8x−3) ＝ 16x−6"],
    },
    {
      cap: "うしろは −6 をかける。−6×3x＝−18x、そして −6×(−5)＝**＋30** で、−18x＋30 だよ。",
      add: [ub("u1", E.L[1], E.R[1], 94), txt(E.X[1], 140, "−18x＋30", { id: "v1", size: 26 })],
      eq: ["−6(3x−5) ＝ −18x＋30"],
    },
    {
      cap: "**ひっかけ**！ −6×(−5) を −30 にしてしまう人が多いよ。負×負＝**正** だね。",
      hl: ["v1"],
      eq: ["// −6×(−5) ＝ {{＋30}}（−30 ではない）"],
    },
    {
      cap: "ならべると 16x−6−18x＋30。**x の項どうし**（緑の線）、**数の項どうし**（紫の線）をまとめよう。",
      add: [...G.els, under("w0", 0, "b"), under("w2", 2, "b"), under("w1", 1, "p"), under("w3", 3, "p")],
      eq: ["## まとめる", "16x−6−18x＋30"],
    },
    {
      cap: "16x−18x＝−2x、−6＋30＝24。だから 答えは −2x＋24 だね。",
      add: K.els,
      eq: ["＝ (16−18)x ＋ (−6＋30)", "＝ −2x＋24", "=> −2x＋24"],
      fin: true,
    },
    {
      cap: "**確かめ**：x＝1 を入れてみよう。もとの式は 2×5−6×(−2)＝22、答えの式も −2＋24＝22。同じになったね。",
      eq: ["## 確かめ（x＝1 を入れる）", "もとの式：2×5 − 6×(−2) ＝ 10＋12 ＝ 22", "答えの式：−2×1＋24 ＝ 22　{{OK}}"],
    },
  ],
};
