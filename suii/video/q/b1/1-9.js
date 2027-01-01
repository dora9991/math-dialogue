// b1 ① 問9：4(x−7)＝3(3x＋4)（かっこをはずして移項、負の数でわる）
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
const part = (r, id, from, to) => r.els.filter((e) => { const k = +e.id.slice(id.length).match(/^\d+/)[0]; return k >= from && k <= to; });

// ── 図 ─────────────────────────────
const E = row("e", 220, 62, ["4(x−7)", "＝", "3(3x＋4)"], { size: 34 });
const XE = E.X[1];
const A = rowAt("a", XE, 2, 186, ["4x", { t: "−28", g: 3 }, { t: "＝", g: 14 }, { t: "9x", g: 14 }, { t: "＋12", g: 3 }], { size: 30 });
const B = rowAt("c", XE, 2, 272, ["4x", { t: "−9x", g: 3 }, { t: "＝", g: 14 }, { t: "12", g: 14 }, { t: "＋28", g: 3 }], { size: 30 });
const C = row("d", 220, 334, ["−5x", { t: "＝", g: 14 }, { t: "40", g: 14 }, { t: "→", g: 24 }, { t: "x", g: 24, c: "a" }, { t: "＝", c: "a" }, { t: "−8", c: "a" }], { size: 28 });

export default {
  key: "1-9",
  title: "かっこをふくむ1次方程式",
  answer: "x＝−8",
  view: [0, 0, 440, 352],
  steps: [
    {
      cap: "4(x−7)＝3(3x＋4) を解くよ。まず **かっこをはずし**、次に **x の項を左辺、数の項を右辺** に集めよう。",
      add: E.els,
      together: true,
    },
    {
      cap: "分配法則で、左辺は 4x−28、右辺は 9x＋12。4×(−7)＝**−28** の符号に 気をつけよう。",
      add: [
        ub("u1", E.L[0], E.R[0], 78), txt(E.X[0], 122, "4x−28", { id: "v1", size: 24 }),
        ub("u2", E.L[2], E.R[2], 78), txt(E.X[2], 122, "9x＋12", { id: "v2", size: 24 }),
      ],
      eq: ["## かっこをはずす", "4(x−7) ＝ 4x−28", "3(3x＋4) ＝ 9x＋12"],
    },
    {
      cap: "かっこをはずした式は 4x−28＝9x＋12 になるね。",
      add: A.els,
      eq: ["4x − 28 ＝ 9x ＋ 12"],
    },
    {
      cap: "−28 を右辺へ、9x を左辺へ **移項** するよ。移項すると **符号がかわる** ね。",
      add: [
        arrow([A.X[1], 196], [B.X[4], 246], { id: "m1" }),
        arrow([A.X[3], 196], [B.X[1], 246], { id: "m2" }),
        ...B.els,
      ],
      eq: ["## 移項する", "4x − 9x ＝ 12 ＋ 28"],
    },
    {
      cap: "まとめると、左辺は 4x−9x＝−5x、右辺は 12＋28＝40。−5x＝40 だね。",
      add: part(C, "d", 0, 2),
      eq: ["−5x ＝ 40"],
    },
    {
      cap: "両辺を **−5** でわるよ。**ひっかけ**：− をわすれて x＝8 としないように。正÷負＝負 で、x＝−8 だね。",
      add: part(C, "d", 3, 6),
      eq: ["x ＝ 40 ÷ (−5) ＝ −8", "// −5 で わる（5 でわるのは {{まちがい}}）", "=> x＝−8"],
      fin: true,
    },
    {
      cap: "**確かめ**よう。x＝−8 を もとの式に代入すると、左辺も右辺も −60。等しいから 正しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝−8 を代入）", "左辺：4×(−8−7) ＝ 4×(−15) ＝ −60", "右辺：3×{3×(−8)＋4} ＝ 3×(−20) ＝ −60", "// 左辺 ＝ 右辺 だから、x＝−8 で {{OK}}"],
    },
  ],
};
