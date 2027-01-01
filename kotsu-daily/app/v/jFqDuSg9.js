// 1/9 初級：−3(2x−5)−4(1−3x)（分配法則。うしろのかっこには −4 をかける）
import { seg, path, txt } from "../../../suii/video/dsl.js";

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
const part = (r, id, from, to) => r.els.filter((e) => { const k = +e.id.slice(id.length).match(/^\d+/)[0]; return k >= from && k <= to; });
const r1 = (v) => Math.round(v * 10) / 10;
// 2つの字を むすぶ弧（y0 から yt の向きへ ふくらむ）。分配法則の「かける」矢じるしの かわり
const bow = (id, x1, x2, y0, yt, c) => { [x1, x2] = [r1(x1), r1(x2)]; return path(`M${x1} ${y0}C${x1} ${yt} ${x2} ${yt} ${x2} ${y0}`, { id, c }); };
const tick = (id, x, y) => path(`M${r1(x - 4)} ${y - 6}L${r1(x)} ${y}L${r1(x + 4)} ${y - 6}`, { id, c: "b", w: 2 });   // 弧の先の 小さな矢じり

// ── 答えを JS で確かめる（いくつかの x で、もとの式 と 6x＋11 が 同じ値）──
for (const x of [-2, 0, 1, 3, 7]) if (-3 * (2 * x - 5) - 4 * (1 - 3 * x) !== 6 * x + 11) throw new Error("答えが合わない");

// ── 図 ─────────────────────────────
const sm = 1;   // かっこの中は つめる
const E = row("e", 220, 92, ["−3", { t: "(", g: 0 }, { t: "2x", g: sm }, { t: "−5", g: sm }, { t: ")", g: sm }, { t: "−4", g: 26 }, { t: "(", g: 0 }, { t: "1", g: sm }, { t: "−3x", g: sm }, { t: ")", g: sm }], { size: 34 });
const top = 92 - 34 * 0.82;   // 弧の出はじめ（字の上）
const A = row("a", 220, 182, ["−6x", { t: "＋15", g: 4 }, { t: "−4", g: 26 }, { t: "＋12x", g: 4 }], { size: 32 });
const B = row("b", 220, 272, [{ t: "＝", c: "a" }, { t: "6x", c: "a", g: 14 }, { t: "＋11", c: "a", g: 4 }], { size: 34 });
const ul = (id, i, c) => seg([A.L[i] + 2, 194], [A.R[i] - 2, 194], { id, c, w: 3, keep: true });

export default {
  key: "2027-01-09-1",
  title: "うしろのかっこに注意",
  answer: "6x＋11",
  view: [0, 0, 440, 300],
  steps: [
    {
      cap: "−3(2x−5)−4(1−3x) を計算するよ。まず **分配法則** で、2つの かっこを はずそう。",
      add: E.els,
      together: true,
      eq: ["## かっこをはずす", "// a(b＋c) ＝ ab＋ac（かっこの中の どの項にも かける）"],
    },
    {
      cap: "前の かっこは **−3** を 2x にも −5 にも かける。−3×2x＝−6x、−3×(−5)＝**＋15** だね。",
      add: [bow("b1", E.X[0], E.X[2], top, top - 34), tick("b1t", E.X[2], top), bow("b2", E.X[0], E.X[3], top, top - 50), tick("b2t", E.X[3], top), ...part(A, "a", 0, 1)],
      eq: ["−3(2x−5) ＝ −6x ＋ 15"],
    },
    {
      cap: "うしろの かっこには **−4** を かけるよ。−4×1＝−4、−4×(−3x)＝**＋12x** だね。",
      add: [bow("b3", E.X[5], E.X[7], top, top - 34), tick("b3t", E.X[7], top), bow("b4", E.X[5], E.X[8], top, top - 50), tick("b4t", E.X[8], top), ...part(A, "a", 2, 3)],
      eq: ["−4(1−3x) ＝ −4 ＋ 12x"],
    },
    {
      cap: "ここが**ひっかけ**！ −4×(−3x) を −12x に しないでね。**負×負＝正** だから ＋12x だよ。",
      hl: ["a3"],
      eq: ["// −4×(−3x) ＝ {{＋12x}}（−12x ではない）"],
    },
    {
      cap: "あとは **x の項どうし**（−6x と ＋12x）、**数の項どうし**（＋15 と −4）を まとめよう。",
      add: [ul("u0", 0, "p"), ul("u3", 3, "p"), ul("u1", 1, "n"), ul("u2", 2, "n"), seg([112, 222], [136, 222], { id: "kx", c: "p", w: 3, keep: true }), txt(142, 228, "x の項", { id: "lx", size: 16, c: "p", anchor: "start", keep: true }), seg([248, 222], [272, 222], { id: "kn", c: "n", w: 3, keep: true }), txt(278, 228, "数の項", { id: "ln", size: 16, c: "n", anchor: "start", keep: true }), ...B.els],
      eqClear: true,
      eq: ["## まとめる", "−6x ＋ 15 − 4 ＋ 12x", "＝ (−6＋12)x ＋ (15−4)", "＝ 6x ＋ 11", "=> 6x＋11"],
      fin: true,
    },
    {
      cap: "**確かめ**：x＝1 を入れてみよう。もとの式も 6x＋11 も **17** になるね。答えは x の項を 先に書くよ。",
      eqClear: true,
      eq: ["## 確かめ（x＝1 を入れる）", "−3×(2−5) − 4×(1−3) ＝ 9 ＋ 8 ＝ 17", "6×1 ＋ 11 ＝ 17　{{OK}}"],
    },
  ],
};
