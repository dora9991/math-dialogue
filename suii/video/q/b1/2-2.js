// b1 ② 問2：(2x＋a)/4−(x−1)/3＝a−2 の解が −5 のとき a の値（x＝−5 を代入して a の方程式に）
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
const eqs = { t: "＝", g: 14 };                 // ＝ のまわりは広く
const nx = (t) => ({ t, g: 3 });               // 前の項に つづける項

// ── 図 ─────────────────────────────
const E = row("e", 220, 90, [{ n: "2x＋a", d: "4" }, "−", { n: "x−1", d: "3" }, eqs, { t: "a−2", g: 14 }], { size: 32 });
const XE = E.X[3];
const F = rowAt("f", XE, 3, 176, [{ n: "−10＋a", d: "4" }, "−", { n: "−6", d: "3" }, eqs, { t: "a−2", g: 14 }], { size: 30 });
const G = rowAt("g", XE, 3, 256, [{ n: "−10＋a", d: "4" }, "＋", "2", eqs, { t: "a−2", g: 14 }], { size: 30 });
const P1 = rowAt("p", XE, 3, 178, ["−10", nx("＋a"), nx("＋8"), eqs, { t: "4a", g: 14 }, nx("−8")], { size: 30 });
const P2 = rowAt("q", XE, 2, 230, ["a", nx("−2"), eqs, { t: "4a", g: 14 }, nx("−8")], { size: 30 });
const P3 = rowAt("r", XE, 2, 302, ["a", nx("−4a"), eqs, { t: "−8", g: 14 }, nx("＋2")], { size: 30 });
const P4 = row("s", 220, 358, ["−3a", eqs, { t: "−6", g: 14 }, { t: "→", g: 24 }, { t: "a", g: 24, c: "a" }, { t: "＝", c: "a" }, { t: "2", c: "a" }], { size: 28 });

export default {
  key: "2-2",
  title: "解から文字の値を求める",
  answer: "a＝2",
  view: [0, 0, 440, 378],
  steps: [
    {
      cap: "この方程式の 解が −5。解とは、x に代入すると 式が成り立つ数だね。だから **x＝−5 を代入** すると、a の方程式になるよ。",
      add: [txt(220, 30, "解が x＝−5", { id: "sol", size: 18, bold: false, c: "g" }), ...E.els],
      together: true,
    },
    {
      cap: "x に (−5) を代入しよう。2x は 2×(−5)＝−10、x−1 は −5−1＝−6 になるね。",
      add: F.els,
      eq: ["## x＝−5 を代入する", "[[2×(−5)＋a|4]] − [[(−5)−1|3]] ＝ a−2", "[[−10＋a|4]] − [[−6|3]] ＝ a−2"],
    },
    {
      cap: "[[−6|3]]＝−2 だから、−[[−6|3]]＝−(−2)＝**＋2**。式は [[−10＋a|4]]＋2＝a−2 になるね。",
      add: G.els,
      eq: ["−[[−6|3]] ＝ −(−2) ＝ ＋2", "[[−10＋a|4]] ＋ 2 ＝ a−2"],
    },
    {
      cap: "分母を はらうため、**両辺に 4 をかける** よ。左辺は −10＋a＋8、右辺は 4a−8 だね。",
      clear: true,
      add: [txt(220, 140, "両辺に ×4", { id: "x4", size: 16, c: "k" }), ...P1.els],
      eq: ["## 両辺に 4 をかける", "−10＋a＋8 ＝ 4a−8"],
    },
    {
      cap: "**ひっかけ**！ ＋2 にも、右辺の −2 にも 4 をかけるよ。−10＋a＋2 や 4a−2 に しないように。",
      hl: ["p2", "p5"],
      eq: ["// 2×4 ＝ {{8}}、(a−2)×4 ＝ 4a−{{8}}"],
    },
    {
      cap: "左辺を まとめると a−2。−2 を右辺へ、4a を左辺へ **移項** すると、a−4a＝−8＋2 だよ。",
      add: [
        ...P2.els,
        arrow([P2.X[1], 240], [P3.X[4], 276], { id: "m1" }),
        arrow([P2.X[3], 240], [P3.X[1], 276], { id: "m2" }),
        ...P3.els,
      ],
      eq: ["## 移項する", "a − 2 ＝ 4a − 8", "a − 4a ＝ −8 ＋ 2"],
    },
    {
      cap: "まとめると −3a＝−6。両辺を −3 でわって、a＝2 だね。",
      add: P4.els,
      eq: ["−3a ＝ −6", "a ＝ 2", "=> a＝2"],
      fin: true,
    },
    {
      cap: "**確かめ**：a＝2、x＝−5 を もとの式に入れると、左辺は −2＋2＝0、右辺も 2−2＝0。成り立つね。",
      eqClear: true,
      eq: ["## 確かめ（a＝2、x＝−5 を代入）", "左辺：[[−10＋2|4]] − [[−5−1|3]] ＝ −2 ＋ 2 ＝ 0", "右辺：2 − 2 ＝ 0", "// 左辺 ＝ 右辺 だから、a＝2 で {{OK}}"],
    },
  ],
};
