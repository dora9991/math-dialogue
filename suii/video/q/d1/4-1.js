// d1 ④ 問1：a＝15 のとき、反比例 y＝a/x と 長方形の辺BC・辺CD の交点 P・Q の座標
//   辺BC 上 → x＝6、辺CD 上 → y＝4。反比例は x×y＝a。
import { P, seg, poly, txt, arrow } from "../../dsl.js";

// ── 座標平面（データの図と同じ：1目もり＝1cm＝42、原点は (68, 336.8)）
const s = 42, ox = 68, oy = 336.8;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
// 反比例 y＝a/x のグラフ（y＝7.4 の所から x＝8.1 まで。なめらかになるよう x を等比で とる）
const curve = (a, n = 80) => { const x0 = a / 7.4, x1 = 8.1; return Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, a / x); }); };
// 図の中の分数（横線のまん中が (x, y)）。id＋"n"/"b"/"d" の 3つの要素
const frac = (x, y, n, d, id, o = {}) => {
  const w = Math.max(String(n).length, String(d).length) * 8.5 + 5;
  return [txt(x, y - 4, String(n), { size: 14, ...o, id: id + "n" }), seg([x - w / 2, y], [x + w / 2, y], { w: 1.3, ...o, id: id + "b" }), txt(x, y + 15, String(d), { size: 14, ...o, id: id + "d" })];
};

// ── 検算：P は x＝6 → y＝15/6＝5/2、Q は y＝4 → x＝15/4。どちらも x×y＝15、辺の上（0〜4・3〜6）にある
const a = 15, yP = a / 6, xQ = a / 4;
if (yP !== 2.5 || xQ !== 3.75 || 6 * yP !== a || xQ * 4 !== a || !(yP > 0 && yP < 4) || !(xQ > 3 && xQ < 6)) throw new Error("4-1：計算が合いません");

// ── steps[0]：データの図（グラフは a＝17 ほどの形でかいてある）
const base = [
  arrow([26, oy], [412.4, oy], { w: 1.4 }), txt(406, 358, "x", { size: 17 }),
  arrow([ox, 378.8], [ox, 26], { w: 1.4 }), txt(54, 37, "y", { size: 17 }),
  P("O", ox, oy, "O", "sw", { dot: false }),
  poly(["A", "B", "C", "D"]),
  poly(curve(17), { close: false, id: "g17" }),
  P("A", X(3), Y(0), "A", "s"), P("B", X(6), Y(0), "B", "s"),
  P("C", X(6), Y(4), "C", "ne", { dot: false }), P("D", X(3), Y(4), "D", "nw", { dot: false }),
  P("P", X(6), Y(17 / 6), "P", "ne"), P("Q", X(17 / 4), Y(4), "Q", "n"),
];

export default {
  key: "4-1",
  title: "反比例のグラフと長方形の交点",
  answer: "P(6, [[5|2]])　Q([[15|4]], 4)",
  view: [0, 0, 440, 405],
  grid: { x: 26, y: 42.8, nx: 9, ny: 8, s },
  steps: [
    {
      cap: "長方形ABCD と 反比例 y＝[[a|x]] のグラフ。P は辺BC 上、Q は辺CD 上の交点だよ。**a＝15 のとき**、P と Q の座標を求めよう。",
      add: base,
    },
    {
      cap: "まず辺の上の点の特ちょう。辺BC 上の点は **x 座標が いつも 6**、辺CD 上の点は **y 座標が いつも 4** だよ。",
      add: [
        seg("B", "C", { id: "BC", w: 4.5 }), txt(X(6) + 10, Y(1.8), "x＝6", { id: "tx6", size: 15, anchor: "start" }),
        seg("C", "D", { id: "CD", w: 4.5, c: "p" }),
        seg("D", pt(0, 4), { id: "hD", dash: true, w: 1.4, c: "k" }), txt(52, Y(4) + 5, "4", { id: "t4", size: 15, c: "g" }),
      ],
      eq: ["## 長方形ABCD", "A(3, 0)　B(6, 0)　C(6, 4)　D(3, 4)", "辺BC 上 → x ＝ 6", "辺CD 上 → y ＝ 4"],
    },
    {
      cap: "a＝15 だから、グラフの式は y＝[[15|x]]。この曲線を かくと、P と Q は この位置になるよ。",
      hide: ["g17", "P", "Q"],
      add: [
        poly(curve(15), { id: "g15", close: false, c: "g", w: 2.2 }),
        P("P1", X(6), Y(yP), "P", "ne", { c: "g" }), P("Q1", X(xQ), Y(4), "Q", "n", { c: "g" }),
      ],
      eqClear: true,
      eq: ["## a ＝ 15 のとき", "y ＝ [[15|x]]"],
    },
    {
      cap: "P は辺BC 上だから **x＝6**。y＝[[15|x]] に x＝6 を代入して、y＝[[15|6]]＝[[5|2]] だね。",
      hl: ["P1", "BC"],
      add: [seg("P1", pt(0, yP), { id: "hP", dash: true, w: 1.4 }), ...frac(46, Y(yP), 5, 2, "fP")],
      eqClear: true,
      eq: ["## 点P（x ＝ 6 を代入）", "y ＝ [[15|6]] ＝ [[5|2]]　→　P(6, [[5|2]])"],
    },
    {
      cap: "Q は辺CD 上だから **y＝4**。4＝[[15|x]] の x を求めよう。反比例は **x × y ＝ 15** だから、x × 4＝15 だよ。",
      hl: ["Q1", "CD"],
      add: [seg("Q1", pt(xQ, 0), { id: "vQ", dash: true, w: 1.4 })],
      eq: ["## 点Q（y ＝ 4 を代入）", "4 ＝ [[15|x]]　→　x × 4 ＝ 15"],
    },
    {
      cap: "x は 15 を 4 で わった数。x＝15÷4＝[[15|4]] だから、Q([[15|4]], 4) だね。",
      add: [...frac(X(xQ), oy + 22, 15, 4, "fQ")],
      eq: ["x ＝ 15 ÷ 4 ＝ [[15|4]]　→　Q([[15|4]], 4)"],
    },
    {
      cap: "ここが**ひっかけ**！ 4÷15 にしないでね。「x を 4 倍すると 15」だから、15 を 4 で わるんだよ。",
      eqClear: true,
      eq: ["## ひっかけ注意", "x ＝ 4 ÷ 15 は まちがい", "x × y ＝ a　→　x ＝ a ÷ y ＝ 15 ÷ 4"],
    },
    {
      cap: "答えは P(6, [[5|2]])、Q([[15|4]], 4) だよ。",
      add: [P("Pa", X(6), Y(yP), "", "ne", { c: "a", r: 4.5 }), P("Qa", X(xQ), Y(4), "", "n", { c: "a", r: 4.5 })],
      eqClear: true,
      eq: ["## 答え", "=> P(6, [[5|2]])　Q([[15|4]], 4)"],
      fin: true,
    },
    {
      cap: "**確かめ**：x × y が 15 になるかな。P は 6×[[5|2]]＝15、Q は [[15|4]]×4＝15。どちらも合うね！",
      eq: ["## 確かめ", "P：6 × [[5|2]] ＝ 15 ✓", "Q：[[15|4]] × 4 ＝ 15 ✓", "// [[5|2]] ＝ 2.5 は 0〜4、[[15|4]] ＝ 3.75 は 3〜6 の間 → 辺の上 ✓"],
    },
  ],
};
