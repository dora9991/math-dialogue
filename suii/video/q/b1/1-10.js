// b1 ① 問10：比例式 x:2＝(x＋7):5（外側の積＝内側の積）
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
// 2つの項を むすぶ弧（y0 から yt の向きへ ふくらむ）
const bow = (id, x1, x2, y0, yt, c) => { [x1, x2] = [r1(x1), r1(x2)]; return path(`M${x1} ${y0}C${x1} ${yt} ${x2} ${yt} ${x2} ${y0}`, { id, c }); };

// ── 図 ─────────────────────────────
const E = row("e", 220, 98, ["x", ":", "2", "＝", "(x＋7)", ":", "5"], { size: 38 });
const XE = E.X[3];
const A = rowAt("a", XE, 1, 214, ["5x", eqs, { t: "2x", g: 14 }, nx("＋14")], { size: 30 });
const B = rowAt("b", XE, 2, 274, ["5x", nx("−2x"), eqs, { t: "14", g: 14 }], { size: 30 });
const C = row("c", 220, 336, ["3x", eqs, { t: "14", g: 14 }, { t: "→", g: 24 }, { t: "x", g: 24, c: "a" }, { t: "＝", c: "a" }, { n: "14", d: "3", c: "a" }], { size: 28 });

export default {
  key: "1-10",
  title: "比例式を解く",
  answer: "x＝[[14|3]]",
  view: [0, 0, 440, 362],
  steps: [
    {
      cap: "比例式 x:2＝(x＋7):5 を満たす x を求めるよ。比例式では、**外側の積 ＝ 内側の積** が使えるね。",
      add: E.els,
      together: true,
      eq: ["## 比例式の性質", "a:b ＝ c:d　ならば　a×d ＝ b×c"],
    },
    {
      cap: "外側は x と 5、内側は 2 と (x＋7)。だから x×5＝2×(x＋7) という 方程式になるよ。",
      add: [
        bow("o", E.X[0], E.X[6], 62, 22, "b"), txt((E.X[0] + E.X[6]) / 2, 25, "外側", { id: "ot", size: 15, c: "b" }),
        bow("i", E.X[2], E.X[4], 110, 150, "p"), txt((E.X[2] + E.X[4]) / 2, 162, "内側", { id: "it", size: 15, c: "p" }),
      ],
      eq: ["## 外側の積 ＝ 内側の積", "x × 5 ＝ 2 × (x＋7)"],
    },
    {
      cap: "5x＝2(x＋7)。**ひっかけ**！ (x＋7) は まるごと 2倍するから、2x＋7 ではなく **2x＋14** だよ。",
      add: A.els,
      eq: ["5x ＝ 2(x＋7)", "5x ＝ 2x ＋ 14", "// 2(x＋7) ＝ 2x＋{{14}}（2x＋7 ではない）"],
    },
    {
      cap: "2x を左辺へ **移項** すると、符号がかわって 5x−2x＝14。まとめると 3x＝14 だね。",
      add: [arrow([A.X[2], 222], [B.X[1] + 6, 245], { id: "m1" }), ...B.els],
      eq: ["## 移項する", "5x − 2x ＝ 14", "3x ＝ 14"],
    },
    {
      cap: "両辺を 3 でわって x＝[[14|3]]。わり切れないから、**分数のまま** 答えるよ。",
      add: C.els,
      eq: ["x ＝ [[14|3]]", "=> x＝[[14|3]]"],
      fin: true,
    },
    {
      cap: "**確かめ**：比の値（前÷後ろ）を くらべよう。x:2 は [[14|3]]÷2＝[[7|3]]、(x＋7):5 は [[35|3]]÷5＝[[7|3]]。等しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝[[14|3]] を代入）", "x：2 → [[14|3]] ÷ 2 ＝ [[7|3]]", "(x＋7)：5 → [[35|3]] ÷ 5 ＝ [[7|3]]", "// x＋7 ＝ [[14|3]]＋[[21|3]] ＝ [[35|3]]。比の値が等しいから {{OK}}"],
    },
  ],
};
