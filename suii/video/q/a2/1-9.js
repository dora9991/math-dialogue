// a2 ① 問9：5(x＋3)＝2−(7−3x)（かっこの前の − に注意して、移項して解く）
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
// 「＝」の位置を そろえて 行を置く
const rowAt = (id, xEq, iEq, y, toks, o) => { const a = row(id, 220, y, toks, o); return row(id, 220 + xEq - a.X[iEq], y, toks, o); };

// ── 図 ─────────────────────────────
const E = row("e", 220, 62, ["5(x＋3)", "＝", "2", "−", "(7−3x)"], { size: 32 });
const XE = E.X[1];
const A = rowAt("a", XE, 2, 186, ["5x", { t: "＋15", g: 3 }, { t: "＝", g: 14 }, { t: "−5", g: 14 }, { t: "＋3x", g: 3 }], { size: 30 });
const B = rowAt("c", XE, 2, 272, ["5x", { t: "−3x", g: 3 }, { t: "＝", g: 14 }, { t: "−5", g: 14 }, { t: "−15", g: 3 }], { size: 30 });
const C = row("d", 220, 334, ["2x", "＝", "−20", { t: "→", g: 22 }, { t: "x", g: 22, c: "a" }, { t: "＝", c: "a" }, { t: "−10", c: "a" }], { size: 28 });

export default {
  key: "1-9",
  title: "かっこをふくむ1次方程式",
  answer: "x＝−10",
  view: [0, 0, 440, 352],
  steps: [
    {
      cap: "5(x＋3)＝2−(7−3x) を解くよ。まず **かっこをはずし**、次に **x の項を左辺、数の項を右辺** に集めよう。",
      add: E.els,
      together: true,
    },
    {
      cap: "左辺は 分配法則で 5x＋15。右辺の −(7−3x) は、かっこの中の **符号がぜんぶかわって** −7＋3x だよ。",
      add: [
        ub("u1", E.L[0], E.R[0], 78), txt(E.X[0], 122, "5x＋15", { id: "v1", size: 24 }),
        ub("u2", E.L[3], E.R[4], 78), txt((E.L[3] + E.R[4]) / 2, 122, "−7＋3x", { id: "v2", size: 24 }),
      ],
      eq: ["## かっこをはずす", "5(x＋3) ＝ 5x＋15", "−(7−3x) ＝ −7＋3x"],
    },
    {
      cap: "**ひっかけ**！ −(7−3x) を −7−3x にしてしまう まちがいが多いよ。−3x にも − がかかって ＋3x だね。",
      hl: ["v2"],
      eq: ["// −(7−3x) ＝ −7{{＋3x}}（−3x ではない）"],
    },
    {
      cap: "右辺の 2−7 を計算すると −5。式は 5x＋15＝−5＋3x になるね。",
      add: A.els,
      eq: ["## 整理する", "5x＋15 ＝ 2−7＋3x", "5x＋15 ＝ −5＋3x"],
    },
    {
      cap: "＋15 を右辺へ、＋3x を左辺へ **移項** するよ。移項すると **符号がかわる** ね。",
      add: [
        arrow([A.X[1], 196], [B.X[4], 246], { id: "m1" }),
        arrow([A.X[4], 196], [B.X[1], 246], { id: "m2" }),
        ...B.els,
      ],
      eq: ["## 移項する", "5x − 3x ＝ −5 − 15"],
    },
    {
      cap: "左辺も右辺も まとめると 2x＝−20。両辺を 2 でわって、x＝−10 だよ。",
      add: C.els,
      eq: ["2x ＝ −20", "x ＝ −10", "=> x＝−10"],
      fin: true,
    },
    {
      cap: "**確かめ**よう。x＝−10 を もとの式に代入すると、左辺も右辺も −35。等しいから 正しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝−10 を代入）", "左辺：5×(−10＋3) ＝ 5×(−7) ＝ −35", "右辺：2−{7−3×(−10)} ＝ 2−37 ＝ −35", "// 左辺 ＝ 右辺 だから、x＝−10 で {{OK}}"],
    },
  ],
};
