// d1 ② 問2：比例式 (4x＋3/2)：1.2＝(5x＋5)：2（外側の積＝内側の積）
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
// 「＝」の位置を そろえて 行を置く
const rowAt = (id, xEq, iEq, y, toks, o) => { const a = row(id, 220, y, toks, o); return row(id, 220 + xEq - a.X[iEq], y, toks, o); };
// 行の一部（i0〜i1 番めのトークン）だけを取り出す
const part = (R, id, i0, i1) => R.els.filter((e) => { const i = +e.id.slice(id.length).match(/^\d+/)[0]; return i >= i0 && i <= i1; });

const eqs = { t: "＝", g: 14 };                 // ＝ のまわりは広く
const nx = (t) => ({ t, g: 3 });               // 前の項に つづける項

// ── 図 ─────────────────────────────
const col = { t: ":", g: 6 }, aft = (t) => ({ t, g: 6 });   // ：のまわり
const E = row("e", 220, 96, [{ t: "(", k: 1.55 }, "4x", { t: "＋", g: 5 }, { n: "3", d: "2", g: 5 }, { t: ")", k: 1.55 }, col, aft("1.2"), { t: "＝", g: 12 }, { t: "(5x＋5)", g: 12 }, col, aft("2")], { size: 28 });
const XE = E.X[7];
const pA = (E.L[0] + E.R[4]) / 2, pB = E.X[6], pC = E.X[8], pD = E.X[10];   // a・b・c・d の まん中
// 外側どうし（上の弧）・内側どうし（下の弧）
const outer = path(`M${r1(pA)} 52Q${r1((pA + pD) / 2)} 14 ${r1(pD)} 52`, { id: "ou", c: "b", w: 2.4 });
const inner = path(`M${r1(pB)} 110Q${r1((pB + pC) / 2)} 150 ${r1(pC)} 110`, { id: "in", c: "p", w: 2.4 });
const A = rowAt("a", XE, 6, 200, ["2", { t: "(", k: 1.55, g: 2 }, "4x", "＋", { n: "3", d: "2" }, { t: ")", k: 1.55 }, eqs, { t: "1.2(5x＋5)", g: 14 }], { size: 30 });
const B = rowAt("b", XE, 2, 270, ["8x", nx("＋3"), eqs, { t: "6x", g: 14 }, nx("＋6")], { size: 30 });
const C = row("c", 220, 340, ["2x", "＝", "3", { t: "→", g: 22 }, { t: "x", g: 22, c: "a" }, { t: "＝", c: "a" }, { n: "3", d: "2", c: "a" }], { size: 28 });

// 答えの検算（データの正解 x＝3/2）：外側の積と内側の積が 15 で等しい
const x = 3 / 2, a = 4 * x + 3 / 2, b = 1.2, c = 5 * x + 5, d = 2;
if (Math.abs(a * d - b * c) > 1e-12 || Math.abs(a * d - 15) > 1e-12) throw new Error("答えが合わない");

export default {
  key: "2-2",
  title: "比例式を解く",
  answer: "x＝[[3|2]]",
  view: [0, 0, 440, 364],
  steps: [
    {
      cap: "比例式 (4x＋[[3|2]])：1.2＝(5x＋5)：2 を解くよ。比例式は、**外側の積 ＝ 内側の積** を 使って 方程式に なおそう。",
      add: E.els,
      together: true,
    },
    {
      cap: "a：b＝c：d なら ad＝bc。**外側どうし** (4x＋[[3|2]]) と 2、**内側どうし** 1.2 と (5x＋5) を かけるよ。",
      add: [outer, txt((pA + pD) / 2, 24, "外側", { id: "out", size: 16 }), inner, txt((pB + pC) / 2, 152, "内側", { id: "int", size: 16, c: "p" })],
      eq: ["## 比例式の性質", "a：b ＝ c：d ならば ad ＝ bc"],
    },
    {
      cap: "外側の積は 2(4x＋[[3|2]])、内側の積は 1.2(5x＋5)。これが 等しいから、2(4x＋[[3|2]])＝1.2(5x＋5) だね。",
      add: A.els,
      eq: ["## 方程式に なおす", "2(4x＋[[3|2]]) ＝ 1.2(5x＋5)"],
    },
    {
      cap: "**ひっかけ**！ (4x＋[[3|2]])×1.2 のように、左どうしを かけるのは まちがい。かけるのは 外側どうし・内側どうし だよ。",
      hl: ["ou", "in"],
      eq: ["// (4x＋[[3|2]])×1.2 ＝ (5x＋5)×2 は {{まちがい}}"],
    },
    {
      cap: "かっこを はずす。2×4x＝8x、2×[[3|2]]＝3。右辺は 1.2×5x＝6x、1.2×5＝6。だから 8x＋3＝6x＋6 だね。",
      add: B.els,
      eq: ["## かっこをはずす", "8x ＋ 3 ＝ 6x ＋ 6"],
    },
    {
      cap: "＋3 を右辺へ、6x を左辺へ **移項** して 8x−6x＝6−3。2x＝3 だから、両辺を 2 で わって x＝[[3|2]] だよ。",
      add: C.els,
      eq: ["## 移項する", "8x − 6x ＝ 6 − 3", "2x ＝ 3", "x ＝ [[3|2]]", "=> x＝[[3|2]]"],
      fin: true,
    },
    {
      cap: "**確かめ**よう。x＝[[3|2]] なら 4x＋[[3|2]]＝7.5、5x＋5＝12.5。外側の積も 内側の積も 15 で 等しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝[[3|2]] を代入）", "4×[[3|2]]＋[[3|2]] ＝ 7.5、5×[[3|2]]＋5 ＝ 12.5", "7.5：1.2 ＝ 12.5：2 で", "外側の積：7.5 × 2 ＝ 15", "内側の積：1.2 × 12.5 ＝ 15　{{OK}}"],
    },
  ],
};
