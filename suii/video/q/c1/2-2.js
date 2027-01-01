// c1 ② 問2：(4x−1)/9＝(x＋2)/6＋1/4（9・6・4 の最小公倍数 36 を両辺にかけて 分母をはらう）
import { seg, txt, arrow } from "../../dsl.js";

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

// ── 図 ─────────────────────────────
const E = rowAt("e", 186, 1, 64, [{ n: "4x−1", d: "9" }, eqs, { n: "x＋2", d: "6", g: 14 }, "＋", { n: "1", d: "4" }], { size: 34 });
const XE = E.X[1], lc = E.X[0], rc = (E.L[2] + E.R[4]) / 2;
const A = rowAt("a", XE, 1, 152, ["4(4x−1)", eqs, { t: "6(x＋2)", g: 14 }, nx("＋9")], { size: 30 });
const B = rowAt("b", XE, 2, 210, ["16x", nx("−4"), eqs, { t: "6x", g: 14 }, nx("＋21")], { size: 30 });
const C = rowAt("c", XE, 2, 292, ["16x", nx("−6x"), eqs, { t: "21", g: 14 }, nx("＋4")], { size: 30 });
const D = row("d", 220, 356, ["10x", "＝", "25", { t: "→", g: 22 }, { t: "x", g: 22, c: "a" }, { t: "＝", c: "a" }, { n: "5", d: "2", c: "a" }], { size: 30 });

export default {
  key: "2-2",
  title: "分数をふくむ1次方程式",
  answer: "x＝[[5|2]]",
  view: [0, 0, 440, 384],
  steps: [
    {
      cap: "[[4x−1|9]]＝[[x＋2|6]]＋[[1|4]] を解くよ。分母が 3つ あるね。両辺に 同じ数をかけて **分母をはらおう**。",
      add: E.els,
      together: true,
    },
    {
      cap: "9、6、4 の **最小公倍数** を求めよう。9＝3×3、6＝2×3、4＝2×2 だから、2×2×3×3＝**36** だね。",
      eq: ["## 何倍する？", "9 ＝ 3×3、6 ＝ 2×3、4 ＝ 2×2", "最小公倍数 ＝ 2×2×3×3 ＝ 36"],
    },
    {
      cap: "両辺に 36 をかけると、36÷9＝4、36÷6＝6、36÷4＝9。4(4x−1)＝6(x＋2)＋9 になるよ。",
      add: [
        arrow([lc, 88], [lc, 122], { id: "t1" }), txt(lc - 10, 112, "×36", { id: "t1l", size: 18, anchor: "end" }),
        arrow([rc, 88], [rc, 122], { id: "t2" }), txt(rc + 10, 112, "×36", { id: "t2l", size: 18, anchor: "start" }),
        ...A.els,
      ],
      eq: ["## 両辺を36倍する", "[[4x−1|9]]×36 ＝ ([[x＋2|6]]＋[[1|4]])×36", "4(4x−1) ＝ 6(x＋2) ＋ 9"],
    },
    {
      cap: "**ひっかけ**！ [[1|4]] にも 36 をかけて **9** だよ。それに、分子には **かっこ** をつけて 4(4x−1) とするよ。",
      hl: ["a3", "a0"],
      eq: ["// [[1|4]]×36 ＝ {{9}}（1 や [[1|4]] のままは まちがい）"],
    },
    {
      cap: "かっこをはずすと 16x−4＝6x＋12＋9。右辺の 12＋9 を まとめて、16x−4＝6x＋21 だね。",
      add: B.els,
      eq: ["## かっこをはずす", "16x − 4 ＝ 6x ＋ 12 ＋ 9", "16x − 4 ＝ 6x ＋ 21"],
    },
    {
      cap: "−4 を右辺へ、6x を左辺へ **移項** するよ。符号がかわって、16x−6x＝21＋4。",
      add: [
        arrow([B.X[1], 220], [C.X[4], 266], { id: "m1" }),
        arrow([B.X[3], 220], [C.X[1], 266], { id: "m2" }),
        ...C.els,
      ],
      eq: ["## 移項する", "16x − 6x ＝ 21 ＋ 4"],
    },
    {
      cap: "まとめると 10x＝25。両辺を 10 でわって、x＝[[25|10]]＝[[5|2]]。**約分** を 忘れずに。",
      add: D.els,
      eq: ["10x ＝ 25", "x ＝ [[25|10]] ＝ [[5|2]]", "=> x＝[[5|2]]"],
      fin: true,
    },
    {
      cap: "**確かめ**よう。x＝[[5|2]] を もとの式に代入すると、左辺も右辺も 1。等しいから 正しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝[[5|2]] を代入）", "左辺：4x−1 ＝ 10−1 ＝ 9 → [[9|9]] ＝ 1", "右辺：x＋2 ＝ [[9|2]] → [[9|2]]÷6 ＝ [[3|4]]", "[[3|4]] ＋ [[1|4]] ＝ 1", "// 左辺 ＝ 右辺 だから、x＝[[5|2]] で {{OK}}"],
    },
  ],
};
