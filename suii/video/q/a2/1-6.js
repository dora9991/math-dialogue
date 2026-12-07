// a2 ① 問6：(4x−3)/6＋1/2(x−1)（通分して分子をまとめる。分母は はらわない）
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
const E = row("e", 220, 82, [{ n: "4x−3", d: "6" }, "＋", { n: "1", d: "2" }, { t: "(x−1)", g: 4 }], { size: 34 });
const F = row("f", 220, 168, [{ n: "4x−3", d: "6" }, "＋", { n: "3(x−1)", d: "6" }], { size: 30 });

export default {
  key: "1-6",
  title: "分数の形の式のたし算",
  answer: "[[7x−6|6]]",
  view: [0, 0, 440, 290],
  steps: [
    {
      cap: "[[4x−3|6]]＋[[1|2]](x−1) を計算するよ。分母が 6 と 2 でちがうから、**通分**して 分母を 6 にそろえよう。",
      add: E.els,
      together: true,
    },
    {
      cap: "[[1|2]](x−1) は [[x−1|2]] と同じ。分母と分子に 3 をかけると、[[3(x−1)|6]] になるね。",
      add: F.els,
      eq: ["## 通分する", "[[1|2]](x−1) ＝ [[x−1|2]] ＝ [[3(x−1)|6]]"],
    },
    {
      cap: "分母がそろったら、分子どうしをたす。3(x−1) は 3x−3。**−1 にも 3 をかける**のを忘れずに。",
      add: [ub("u", F.L[0], F.R[2], 196), ...row("v", 220, 262, [{ n: "7x−6", d: "6" }], { size: 30 }).els],
      eq: ["## 分子をまとめる", "[[4x−3|6]] ＋ [[3(x−1)|6]] ＝ [[4x−3＋3x−3|6]]", "＝ [[7x−6|6]]"],
    },
    {
      cap: "**ひっかけ**！ これは方程式ではないから、6 をかけて分母を はらってはダメ。7x−6 だけにすると まちがいだよ。",
      eq: ["// ＝ のない式は、分母を はらえない（7x−6 だけは {{まちがい}}）"],
    },
    {
      cap: "答えは [[7x−6|6]] だね。[[7|6]]x−1 と書いても同じだよ。",
      add: row("w", 220, 262, [{ n: "7x−6", d: "6" }], { size: 30, c: "a" }).els,
      eq: ["=> [[7x−6|6]]", "// [[7|6]]x − 1 と書いてもよい"],
      fin: true,
    },
  ],
};
