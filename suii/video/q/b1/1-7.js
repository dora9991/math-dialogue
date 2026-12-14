// b1 ① 問7：x＝−5/6 のとき 3−8x の値（かっこをつけて代入、負の数をひく）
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
const part = (r, id, from, to) => r.els.filter((e) => { const k = +e.id.slice(id.length).match(/^\d+/)[0]; return k >= from && k <= to; });

// ── 図 ─────────────────────────────
const C = row("c", 186, 52, ["x", "＝", { s: "−", n: "5", d: "6" }], { size: 26 });
const E = row("e", 220, 124, ["3", "−", "8x"], { size: 40 });
const F = row("f", 220, 196, ["3", "−", "8", "×", { t: "(", k: 1.55 }, { s: "−", n: "5", d: "6" }, { t: ")", k: 1.55 }], { size: 32 });
const V = row("v", (F.L[2] + F.R[6]) / 2, 270, [{ s: "−", n: "20", d: "3" }], { size: 26 });
const G = row("g", 220, 336, ["3", "＋", { n: "20", d: "3" }, "＝", { n: "9", d: "3" }, "＋", { n: "20", d: "3" }, "＝", { n: "29", d: "3", c: "a" }], { size: 30 });

export default {
  key: "1-7",
  title: "負の分数を代入した式の値",
  answer: "[[29|3]]",
  view: [0, 0, 440, 360],
  steps: [
    {
      cap: "x＝−[[5|6]] のとき、3−8x の値を求めるよ。x のところに −[[5|6]] を **代入** しよう。",
      add: [...C.els, txt(C.R[2] + 10, 52, "のとき", { id: "c9", size: 20, anchor: "start", bold: false, c: "g" }), ...E.els],
      together: true,
    },
    {
      cap: "8x は 8×x のこと。負の数を代入するときは **かっこ** をつけて、8×(−[[5|6]]) と書くよ。",
      add: F.els,
      eq: ["## 代入する", "3 − 8x ＝ 3 − 8×(−[[5|6]])"],
    },
    {
      cap: "かけ算が先。8×(−[[5|6]]) は −[[40|6]]。2 で約分して **−[[20|3]]** だね。",
      add: [ub("u", F.L[2], F.R[6], 220), ...V.els],
      eq: ["8×(−[[5|6]]) ＝ −[[40|6]] ＝ −[[20|3]]"],
    },
    {
      cap: "3−(−[[20|3]]) は、**負の数をひく ＝ 正の数をたす** から、3＋[[20|3]] になるね。",
      add: part(G, "g", 0, 2),
      eq: ["## ひき算", "3 − (−[[20|3]]) ＝ 3 ＋ [[20|3]]"],
    },
    {
      cap: "**ひっかけ**！ 3−8 を先に計算しないこと。3−8x は 3−(8×x) だよ。それに、3−[[20|3]] と 符号を まちがえないように。",
      hl: ["g1"],
      eq: ["// 3−8x は 3−(8×x)。−(−[[20|3]]) ＝ {{＋}}[[20|3]]"],
    },
    {
      cap: "3＝[[9|3]] として分母をそろえると、[[9|3]]＋[[20|3]]＝[[29|3]] だね。",
      add: part(G, "g", 3, 8),
      eq: ["＝ [[9|3]] ＋ [[20|3]]", "＝ [[29|3]]", "=> [[29|3]]"],
      fin: true,
    },
  ],
};
