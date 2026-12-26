// c1 ① 問5：4(2x−3)−(5x−8)（かっこの前の − は、中の符号を ぜんぶ かえる）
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
const E = row("e", 220, 76, ["4(2x−3)", "−", "(5x−8)"], { size: 38 });
const m2 = (E.L[1] + E.R[2]) / 2;
// ならべた式：x の項は むらさき、数の項は 緑（色を すぐ見せる）
const A = row("a", 220, 212, ["8x", { t: "−12", g: 4 }, { t: "−5x", g: 4 }, { t: "＋8", g: 4 }], { size: 32 });
A.els.forEach((e, i) => { if (i % 2 === 0) e.c = "p"; e.keep = true; });
const C = row("c", 220, 276, ["＝", { t: "3x", c: "a" }, { t: "−4", c: "a", g: 4 }], { size: 32 });

export default {
  key: "1-5",
  title: "かっこの前に − がある式の計算",
  answer: "3x−4",
  view: [0, 0, 440, 300],
  steps: [
    {
      cap: "4(2x−3)−(5x−8) を計算するよ。まず **かっこをはずして**、それから 同じ種類の項を まとめよう。",
      add: E.els,
      together: true,
    },
    {
      cap: "4(2x−3) は 分配法則で、4×2x＝8x、4×(−3)＝−12。**−3 にも 4 をかける** よ。",
      add: [ub("u0", E.L[0], E.R[0], 94), txt(E.X[0], 140, "8x−12", { id: "v0", size: 26 })],
      eq: ["## かっこをはずす", "4(2x−3) ＝ 8x − 12"],
    },
    {
      cap: "−(5x−8) は、かっこの中の **符号を ぜんぶ かえて** はずすよ。−5x＋8 だね。",
      add: [ub("u1", E.L[1], E.R[2], 94), txt(m2, 140, "−5x＋8", { id: "v1", size: 26 })],
      eq: ["−(5x−8) ＝ −5x ＋ 8"],
    },
    {
      cap: "**ひっかけ**！ −5x−8 と しては ダメ。−(5x−8) は (−1)×(5x−8) だから、−8 も −1 倍されて ＋8 になるよ。",
      hl: ["v1"],
      eq: ["// −(5x−8) ＝ −5x{{＋8}}（−8 ではない）"],
    },
    {
      cap: "ならべると 8x−12−5x＋8。**x の項どうし**（8x と −5x）、**数の項どうし**（−12 と ＋8）を まとめよう。",
      add: A.els,
      eq: ["## まとめる", "8x − 12 − 5x ＋ 8", "＝ (8−5)x ＋ (−12＋8)"],
    },
    {
      cap: "8x−5x＝3x、−12＋8＝−4。答えは 3x−4 だよ。",
      add: C.els,
      eq: ["＝ 3x − 4", "=> 3x−4"],
      fin: true,
    },
  ],
};
