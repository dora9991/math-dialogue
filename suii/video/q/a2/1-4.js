// a2 ① 問4：8×(5/6−9/8)÷7（通分 → わり算を逆数のかけ算に）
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
const E = row("e", 220, 80, ["8", "×", { t: "(", k: 1.55 }, { n: "5", d: "6" }, "−", { n: "9", d: "8" }, { t: ")", k: 1.55 }, "÷", "7"], { size: 34 });
const pm = (E.L[2] + E.R[6]) / 2;

export default {
  key: "1-4",
  title: "かっこの中を通分する計算",
  answer: "−[[1|3]]",
  view: [0, 0, 440, 300],
  steps: [
    {
      cap: "8×([[5|6]]−[[9|8]])÷7 を計算するよ。まず **かっこの中** から。分母がちがうので、**通分**しよう。",
      add: E.els,
      together: true,
    },
    {
      cap: "6 と 8 の最小公倍数は 24。[[5|6]]＝[[20|24]]、[[9|8]]＝[[27|24]] だね。",
      add: [
        ...row("a", E.X[3], 150, [{ n: "20", d: "24" }], { size: 24 }).els,
        txt(E.X[4], 150, "−", { id: "am", size: 24 }),
        ...row("b", E.X[5], 150, [{ n: "27", d: "24" }], { size: 24 }).els,
      ],
      eq: ["## かっこの中（通分）", "[[5|6]] − [[9|8]] ＝ [[20|24]] − [[27|24]]"],
    },
    {
      cap: "20−27＝−7 だから、かっこの中は −[[7|24]] になるよ。27 の方が大きいので、**負の数**だね。",
      add: [ub("u", E.L[2], E.R[6], 172), ...row("c", pm, 226, [{ s: "−", n: "7", d: "24" }], { size: 26 }).els],
      eq: ["＝ −[[7|24]]"],
    },
    {
      cap: "**ひっかけ**！ ここで − を落として [[7|24]] にしてしまう人が多いよ。符号は最後まで書いておこう。",
      hl: ["c0s", "c0n", "c0b", "c0d"],
      eq: ["// 20 − 27 ＝ {{−7}}（− をわすれない）"],
    },
    {
      cap: "次に、**÷7 は ×[[1|7]]** になおすと、ぜんぶ かけ算になるよ。",
      eq: ["## かけ算にそろえる", "8 × (−[[7|24]]) ÷ 7", "＝ 8 × (−[[7|24]]) × [[1|7]]"],
    },
    {
      cap: "負の数が1つだから、答えの符号は −。8 と 24、7 と 7 で約分すると −[[1|3]] だね。",
      add: row("f", 220, 282, ["8", "×", { t: "(", k: 1.5 }, { s: "−", n: "7", d: "24" }, { t: ")", k: 1.5 }, "×", { n: "1", d: "7" }, "＝", { s: "−", n: "1", d: "3", c: "a" }], { size: 26 }).els,
      eq: ["＝ −[[8×7|24×7]]", "＝ −[[1|3]]", "=> −[[1|3]]"],
      fin: true,
    },
  ],
};
