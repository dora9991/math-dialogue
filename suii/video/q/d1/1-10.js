// d1 ① 問10：(3/4)x−1/2＝(1/6)x＋3（両辺を 12 倍して 分母をはらう）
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
const E = row("e", 220, 72, [{ n: "3", d: "4" }, { t: "x", g: 2 }, "−", { n: "1", d: "2" }, eqs, { n: "1", d: "6", g: 14 }, { t: "x", g: 2 }, "＋", "3"], { size: 32 });
const XE = E.X[4], lc = (E.L[0] + E.R[3]) / 2, rc = (E.L[5] + E.R[8]) / 2;
const A = rowAt("a", XE, 2, 176, ["9x", nx("−6"), eqs, { t: "2x", g: 14 }, nx("＋36")], { size: 30 });
const B = rowAt("b", XE, 2, 258, ["9x", nx("−2x"), eqs, { t: "36", g: 14 }, nx("＋6")], { size: 30 });
const C = rowAt("c", XE, 1, 330, ["7x", "＝", "42", { t: "→", g: 22 }, { t: "x", g: 22, c: "a" }, { t: "＝", c: "a" }, { t: "6", c: "a" }], { size: 28 });

// 答えの検算（データの正解 x＝6）：左辺・右辺とも 4
const x = 6;
if ((3 / 4) * x - 1 / 2 !== 4 || (1 / 6) * x + 3 !== 4) throw new Error("答えが合わない");

export default {
  key: "1-10",
  title: "分数の係数をふくむ1次方程式",
  answer: "x＝6",
  view: [0, 0, 440, 352],
  steps: [
    {
      cap: "[[3|4]]x−[[1|2]]＝[[1|6]]x＋3 を解くよ。分数が あると 計算しにくいから、両辺に 同じ数を かけて **分母を はらおう**。",
      add: E.els,
      together: true,
    },
    {
      cap: "分母は 4、2、6。この 最小公倍数の **12** を 両辺に かければ、分数が ぜんぶ 消えるよ。",
      eq: ["## 何倍する？", "4、2、6 の最小公倍数 → 12"],
    },
    {
      cap: "12×[[3|4]]x＝9x、12×[[1|2]]＝6、12×[[1|6]]x＝2x、12×3＝36。だから 9x−6＝2x＋36 だね。",
      add: [
        arrow([lc, 96], [lc, 146], { id: "t1" }), txt(lc - 10, 128, "×12", { id: "t1l", size: 18, anchor: "end" }),
        arrow([rc, 96], [rc, 146], { id: "t2" }), txt(rc + 10, 128, "×12", { id: "t2l", size: 18, anchor: "start" }),
        ...A.els,
      ],
      eq: ["## 両辺を 12 倍する", "([[3|4]]x − [[1|2]])×12 ＝ ([[1|6]]x ＋ 3)×12", "9x − 6 ＝ 2x ＋ 36"],
    },
    {
      cap: "**ひっかけ**！ 分数の項だけでなく、右辺の **3 にも 12 を かける** よ。3 のままに すると まちがいだね。",
      hl: ["a4"],
      eq: ["// 3 × 12 ＝ {{36}}（3 のままは まちがい）"],
    },
    {
      cap: "−6 を右辺へ、2x を左辺へ **移項** するよ。符号が かわって、9x−2x＝36＋6。",
      add: [
        arrow([A.X[1], 188], [B.X[4], 230], { id: "m1" }),
        arrow([A.X[3], 188], [B.X[1], 230], { id: "m2" }),
        ...B.els,
      ],
      eq: ["## 移項する", "9x − 2x ＝ 36 ＋ 6"],
    },
    {
      cap: "まとめると 7x＝42。両辺を 7 で わって、x＝6 だよ。",
      add: C.els,
      eq: ["7x ＝ 42", "x ＝ 6", "=> x＝6"],
      fin: true,
    },
    {
      cap: "**確かめ**よう。x＝6 を もとの式に代入すると、左辺も右辺も 4。等しいから 正しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝6 を代入）", "左辺：[[3|4]]×6 − [[1|2]] ＝ [[9|2]] − [[1|2]] ＝ 4", "右辺：[[1|6]]×6 ＋ 3 ＝ 1 ＋ 3 ＝ 4", "// 左辺 ＝ 右辺 だから、x＝6 で {{OK}}"],
    },
  ],
};
