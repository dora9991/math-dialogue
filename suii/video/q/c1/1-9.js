// c1 ① 問9：4(3x−5)＝7x＋10（かっこをはずして 移項して解く）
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
// 「＝」の位置を そろえて 行を置く
const rowAt = (id, xEq, iEq, y, toks, o) => { const a = row(id, 220, y, toks, o); return row(id, 220 + xEq - a.X[iEq], y, toks, o); };
const eqs = { t: "＝", g: 14 };                 // ＝ のまわりは広く
const nx = (t) => ({ t, g: 3 });               // 前の項に つづける項
// 下かっこ（かたまりを まとめる）
const r1 = (v) => Math.round(v * 10) / 10;
function ub(id, x1, x2, y, o = {}) {
  const h = 7, m = r1((x1 + x2) / 2);
  [x1, x2] = [r1(x1), r1(x2)];
  return path(`M${x1} ${y}Q${x1} ${y + h} ${x1 + h} ${y + h}L${m - h} ${y + h}Q${m} ${y + h} ${m} ${y + 2 * h}Q${m} ${y + h} ${m + h} ${y + h}L${x2 - h} ${y + h}Q${x2} ${y + h} ${x2} ${y}`, { id, ...o });
}

// ── 図 ─────────────────────────────
const E = rowAt("e", 210, 1, 62, ["4(3x−5)", eqs, { t: "7x", g: 14 }, nx("＋10")], { size: 34 });
const XE = E.X[1];
const A = rowAt("a", XE, 2, 150, ["12x", nx("−20"), eqs, { t: "7x", g: 14 }, nx("＋10")], { size: 32 });
const B = rowAt("b", XE, 2, 236, ["12x", nx("−7x"), eqs, { t: "10", g: 14 }, nx("＋20")], { size: 32 });
const C = row("c", 220, 302, ["5x", "＝", "30", { t: "→", g: 22 }, { t: "x", g: 22, c: "a" }, { t: "＝", c: "a" }, { t: "6", c: "a" }], { size: 30 });

export default {
  key: "1-9",
  title: "かっこをふくむ1次方程式",
  answer: "x＝6",
  view: [0, 0, 440, 322],
  steps: [
    {
      cap: "4(3x−5)＝7x＋10 を解くよ。まず **かっこをはずし**、次に **x の項を左辺、数の項を右辺** に集めよう。",
      add: E.els,
      together: true,
    },
    {
      cap: "左辺は 分配法則で、4×3x＝12x、4×(−5)＝−20。式は 12x−20＝7x＋10 になるね。",
      add: [ub("u0", E.L[0], E.R[0], 78), ...A.els],
      eq: ["## かっこをはずす", "4(3x−5) ＝ 12x − 20", "12x − 20 ＝ 7x ＋ 10"],
    },
    {
      cap: "**ひっかけ**！ 4 を 3x にだけ かけて 12x−5 と しないこと。−5 にも 4 をかけて −20 だよ。",
      hl: ["a1"],
      eq: ["// 4(3x−5) ＝ 12x{{−20}}（12x−5 ではない）"],
    },
    {
      cap: "−20 を右辺へ、7x を左辺へ **移項** するよ。移項すると **符号がかわる** から、12x−7x＝10＋20 だね。",
      add: [
        arrow([A.X[1], 160], [B.X[4], 210], { id: "m1" }),
        arrow([A.X[3], 160], [B.X[1], 210], { id: "m2" }),
        ...B.els,
      ],
      eq: ["## 移項する", "12x − 7x ＝ 10 ＋ 20"],
    },
    {
      cap: "まとめると 5x＝30。両辺を 5 でわって、x＝6 だよ。",
      add: C.els,
      eq: ["5x ＝ 30", "x ＝ 6", "=> x＝6"],
      fin: true,
    },
    {
      cap: "**確かめ**よう。x＝6 を もとの式に代入すると、左辺も右辺も 52。等しいから 正しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝6 を代入）", "左辺：4×(3×6−5) ＝ 4×13 ＝ 52", "右辺：7×6＋10 ＝ 42＋10 ＝ 52", "// 左辺 ＝ 右辺 だから、x＝6 で {{OK}}"],
    },
  ],
};
