// b1 ① 問6：(x+4)/3＋(2x−7)/6（通分して分子をまとめる。分母は はらわない）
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
const part = (r, id, from, to) => r.els.filter((e) => { const k = +e.id.slice(id.length).match(/^\d+/)[0]; return k >= from && k <= to; });

// ── 図 ─────────────────────────────
const E = row("e", 220, 86, [{ n: "x＋4", d: "3" }, "＋", { n: "2x−7", d: "6" }], { size: 36 });
const F = row("f", 220, 184, [{ n: "2(x＋4)", d: "6" }, "＋", { n: "2x−7", d: "6" }], { size: 32 });
const G = row("g", 220, 290, [{ n: "2x＋8＋2x−7", d: "6" }, "＝", { n: "4x＋1", d: "6", c: "a" }], { size: 32 });

export default {
  key: "1-6",
  title: "分数の形の式のたし算",
  answer: "[[4x＋1|6]]",
  view: [0, 0, 440, 322],
  steps: [
    {
      cap: "[[x＋4|3]]＋[[2x−7|6]] を計算するよ。分母が 3 と 6 で ちがうから、**通分** して 分母を 6 にそろえよう。",
      add: E.els,
      together: true,
    },
    {
      cap: "[[x＋4|3]] の 分母と分子に 2 をかけて [[2(x＋4)|6]]。分子は **かっこ** をつけて、まるごと 2倍するよ。",
      add: [arrow([E.X[0], 112], [F.X[0], 144], { id: "t1" }), txt(Math.min(E.X[0], F.X[0]) - 12, 134, "×2", { id: "t1l", size: 18, anchor: "end" }), ...F.els],
      eq: ["## 通分する", "[[x＋4|3]] ＝ [[2(x＋4)|6]]"],
    },
    {
      cap: "分母がそろったら、分子どうしを たす。2(x＋4)＝2x＋8 だから、分子は 2x＋8＋2x−7 だね。",
      add: [ub("u", F.L[0], F.R[2], 212), ...part(G, "g", 0, 0)],
      eq: ["## 分子をまとめる", "[[2(x＋4)＋(2x−7)|6]] ＝ [[2x＋8＋2x−7|6]]"],
    },
    {
      cap: "x の項は 2x＋2x＝4x、数の項は 8−7＝1。だから [[4x＋1|6]] になるね。",
      add: part(G, "g", 1, 2),
      eq: ["＝ [[4x＋1|6]]"],
    },
    {
      cap: "**ひっかけ**！ 分子を 2x＋4 にしない（4 にも 2 をかける）。それに、方程式ではないから 6 をかけて 分母を はらってはダメ。",
      hl: ["f0n"],
      eq: ["// 2(x＋4) ＝ 2x＋{{8}}　／　4x＋1 だけにするのは {{まちがい}}"],
    },
    {
      cap: "答えは [[4x＋1|6]] だよ。",
      eq: ["=> [[4x＋1|6]]"],
      fin: true,
    },
    {
      cap: "**確かめ**：x＝2 を入れてみよう。もとの式は [[6|3]]＋[[−3|6]]＝2−[[1|2]]＝[[3|2]]、答えは [[9|6]]＝[[3|2]]。同じだね。",
      eq: ["## 確かめ（x＝2 を入れる）", "もとの式：[[2＋4|3]] ＋ [[4−7|6]] ＝ 2 − [[1|2]] ＝ [[3|2]]", "答えの式：[[8＋1|6]] ＝ [[9|6]] ＝ [[3|2]]　{{OK}}"],
    },
  ],
};
