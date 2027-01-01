// 1/16 初級：比例式 (x＋4):6＝(2x−3):9（外側の積＝内側の積）
import { path, txt, arrow } from "../../../suii/video/dsl.js";

// ── 式をトークンごとに置く道具 ──────────────
// 文字列＝ふつうの字。{t,g,c}＝字・前のすきま・色
const CW = { "(": 0.36, ")": 0.36, ":": 0.3, "＋": 1, "＝": 1, "−": 0.62, "→": 1 };
const tw = (s, z) => [...s].reduce((a, ch) => a + (CW[ch] ?? 0.58) * z, 0);
function row(id, cx, y, toks, o = {}) {
  const z = o.size || 30, gap = o.gap ?? z * 0.32;
  const T = toks.map((t) => (typeof t === "string" ? { t } : t));
  const W = T.map((t) => tw(t.t, z)), G = T.map((t, i) => (i === 0 ? 0 : t.g ?? gap));
  let x = cx - (W.reduce((a, b) => a + b, 0) + G.reduce((a, b) => a + b, 0)) / 2;
  const els = [], X = [];
  T.forEach((t, i) => {
    const cc = t.c || o.c ? { c: t.c || o.c } : {};
    x += G[i]; X.push(x + W[i] / 2);
    els.push(txt(X[i], y, t.t, { size: z, id: `${id}${i}`, ...cc }));
    x += W[i];
  });
  return { els, X };
}
const rowAt = (id, xEq, iEq, y, toks, o) => { const a = row(id, 220, y, toks, o); return row(id, 220 + xEq - a.X[iEq], y, toks, o); };
const eqs = { t: "＝", g: 14 }, nx = (t) => ({ t, g: 3 }), af = (t) => ({ t, g: 14 });
const r1 = (v) => Math.round(v * 10) / 10;
// 2つの項を むすぶ弧（y0 から yt の向きへ ふくらむ）
const bow = (id, x1, x2, y0, yt, c) => { [x1, x2] = [r1(x1), r1(x2)]; return path(`M${x1} ${y0}C${x1} ${yt} ${x2} ${yt} ${x2} ${y0}`, { id, c }); };

// ── 答えを JS で 2通りに確かめる ──
const x = (-18 - 36) / (9 - 12);
if (x !== 18 || 9 * (x + 4) !== 6 * (2 * x - 3) || (x + 4) / 6 !== (2 * x - 3) / 9) throw new Error("答えが合わない");

// ── 図 ─────────────────────────────
const E = row("e", 220, 104, ["(x＋4)", { t: ":", g: 6 }, { t: "6", g: 6 }, { t: "＝", g: 16 }, { t: "(2x−3)", g: 16 }, { t: ":", g: 6 }, { t: "9", g: 6 }], { size: 36 });
const XE = E.X[3];
const A = rowAt("a", XE, 1, 210, ["9(x＋4)", eqs, af("6(2x−3)")], { size: 28 });
const B = rowAt("b", XE, 2, 262, ["9x", nx("＋36"), eqs, af("12x"), nx("−18")], { size: 28 });
const C = rowAt("c", XE, 2, 340, ["9x", nx("−12x"), eqs, af("−18"), nx("−36")], { size: 28 });
const D = row("d", 220, 398, ["−3x", "＝", "−54", { t: "→", g: 22 }, { t: "x", g: 22, c: "a" }, { t: "＝", c: "a" }, { t: "18", c: "a" }], { size: 28 });

export default {
  key: "2027-01-16-1",
  title: "外項の積と内項の積",
  answer: "x＝18",
  view: [0, 0, 440, 416],
  steps: [
    {
      cap: "比例式 (x＋4):6＝(2x−3):9 を満たす x を求めるよ。比例式では **外側の積 ＝ 内側の積** が使えるね。",
      add: E.els,
      together: true,
      eq: ["## 比例式の性質", "a:b ＝ c:d　ならば　a×d ＝ b×c"],
    },
    {
      cap: "外側は (x＋4) と 9、内側は 6 と (2x−3)。だから 9(x＋4)＝6(2x−3) という 方程式になるよ。",
      add: [
        bow("o", E.X[0], E.X[6], 70, 26, "b"), txt((E.X[0] + E.X[6]) / 2, 30, "外側", { id: "ot", size: 15, c: "b" }),
        bow("i", E.X[2], E.X[4], 116, 156, "p"), txt((E.X[2] + E.X[4]) / 2, 168, "内側", { id: "it", size: 15, c: "p" }),
        ...A.els,
      ],
      eq: ["## 外側の積 ＝ 内側の積", "9(x＋4) ＝ 6(2x−3)"],
    },
    {
      cap: "かっこを はずすと 9x＋36＝12x−18。**ひっかけ**：かっこは **まるごと** かけるよ。9x＋4 や 12x−3 に しないでね。",
      add: B.els,
      eq: ["9x ＋ 36 ＝ 12x − 18", "// 9×4 ＝ {{36}}、6×(−3) ＝ {{−18}} も わすれずに"],
    },
    {
      cap: "36 を右辺へ、12x を左辺へ **移項** すると、符号が かわって 9x−12x＝−18−36 だね。",
      add: [arrow([B.X[1], 272], [C.X[4], 314], { id: "m1" }), arrow([B.X[3], 272], [C.X[1], 314], { id: "m2" }), ...C.els],
      eqClear: true,
      eq: ["// 9(x＋4) ＝ 6(2x−3)", "## 移項する", "9x − 12x ＝ −18 − 36"],
    },
    {
      cap: "まとめると −3x＝−54。両辺を −3 で わって x＝**18**。負÷負 は 正 だよ。",
      add: D.els,
      eq: ["−3x ＝ −54", "x ＝ (−54) ÷ (−3) ＝ 18", "=> x＝18"],
      fin: true,
    },
    {
      cap: "**確かめ**：x＝18 なら 22:6 と 33:9。どちらも かんたんにすると **11:3** で 等しいね。",
      eqClear: true,
      eq: ["## 確かめ（x＝18 を代入）", "(18＋4):6 ＝ 22:6 ＝ 11:3", "(2×18−3):9 ＝ 33:9 ＝ 11:3", "// 比が 等しいから {{OK}}"],
    },
  ],
};
