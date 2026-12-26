// d1 ① 問9：6(x−4)＝9(2x＋1)（かっこをはずして 移項。−12 でわる）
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
// 行の一部（i0〜i1 番めのトークン）だけを取り出す
const part = (R, id, i0, i1) => R.els.filter((e) => { const i = +e.id.slice(id.length).match(/^\d+/)[0]; return i >= i0 && i <= i1; });

const eqs = { t: "＝", g: 14 };                 // ＝ のまわりは広く
const nx = (t) => ({ t, g: 3 });               // 前の項に つづける項

// ── 図 ─────────────────────────────
const E = row("e", 220, 60, ["6(x−4)", "＝", "9(2x＋1)"], { size: 34 });
const XE = E.X[1];
const A = rowAt("a", XE, 2, 176, ["6x", nx("−24"), eqs, { t: "18x", g: 14 }, nx("＋9")], { size: 30 });
const B = rowAt("b", XE, 2, 258, ["6x", nx("−18x"), eqs, { t: "9", g: 14 }, nx("＋24")], { size: 30 });
const C = row("c", 220, 330, ["−12x", "＝", "33", { t: "→", g: 22 }, { t: "x", g: 22, c: "a" }, { t: "＝", c: "a" }, { s: "−", n: "11", d: "4", c: "a" }], { size: 28 });

// 答えの検算（データの正解 x＝−11/4）：分数で 両辺を計算する（左辺・右辺とも −81/2）
const x = [-11, 4];                               // x ＝ −11/4（分子, 分母）
const L = [6 * (x[0] - 4 * x[1]), x[1]], R = [9 * (2 * x[0] + x[1]), x[1]];
if (L[0] * R[1] !== R[0] * L[1] || L[0] / L[1] !== -81 / 2) throw new Error("答えが合わない");

export default {
  key: "1-9",
  title: "かっこをふくむ1次方程式",
  answer: "x＝−[[11|4]]",
  view: [0, 0, 440, 362],
  steps: [
    {
      cap: "6(x−4)＝9(2x＋1) を解くよ。まず **かっこをはずし**、次に **x の項を左辺、数の項を右辺** に集めよう。",
      add: E.els,
      together: true,
    },
    {
      cap: "分配法則で かっこを はずす。左辺は 6x−24、右辺は 18x＋9 だね。",
      add: [
        ub("u1", E.L[0], E.R[0], 74), txt(E.X[0], 118, "6x−24", { id: "v1", size: 24 }),
        ub("u2", E.L[2], E.R[2], 74), txt(E.X[2], 118, "18x＋9", { id: "v2", size: 24 }),
      ],
      eq: ["## かっこをはずす", "6(x−4) ＝ 6x − 24", "9(2x＋1) ＝ 18x ＋ 9"],
    },
    {
      cap: "式は 6x−24＝18x＋9。−4 にも 6 を、＋1 にも 9 を かけるのを 忘れないでね。",
      add: A.els,
      eq: ["6x − 24 ＝ 18x ＋ 9"],
    },
    {
      cap: "−24 を右辺へ、18x を左辺へ **移項** するよ。移項すると **符号がかわる** ね。",
      add: [
        arrow([A.X[1], 188], [B.X[4], 230], { id: "m1" }),
        arrow([A.X[3], 188], [B.X[1], 230], { id: "m2" }),
        ...B.els,
      ],
      eq: ["## 移項する", "6x − 18x ＝ 9 ＋ 24"],
    },
    {
      cap: "左辺は 6x−18x＝−12x、右辺は 9＋24＝33。だから −12x＝33 だね。",
      add: part(C, "c", 0, 2),
      eq: ["−12x ＝ 33"],
    },
    {
      cap: "両辺を **−12** で わると、x＝33÷(−12)＝−[[33|12]]。3 で 約分して、x＝−[[11|4]] だよ。",
      add: part(C, "c", 3, 6),
      eq: ["x ＝ 33 ÷ (−12) ＝ −[[33|12]]", "x ＝ −[[11|4]]", "=> x＝−[[11|4]]"],
      fin: true,
    },
    {
      cap: "**ひっかけ**！ −12 で わるから、答えは 負の数。それに、わる数と わられる数を 逆にして −[[12|33]] にしないでね。",
      hl: ["c0", "c2"],
      eq: ["// ＋[[11|4]] や −[[12|33]] は {{まちがい}}"],
    },
    {
      cap: "**確かめ**よう。x＝−[[11|4]] を もとの式に代入すると、左辺も右辺も −[[81|2]]。等しいから 正しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝−[[11|4]] を代入）", "左辺：6×(−[[11|4]]−4) ＝ 6×(−[[27|4]]) ＝ −[[81|2]]", "右辺：9×(−[[11|2]]＋1) ＝ 9×(−[[9|2]]) ＝ −[[81|2]]", "// 左辺 ＝ 右辺 だから、x＝−[[11|4]] で {{OK}}"],
    },
  ],
};
