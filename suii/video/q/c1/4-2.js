// c1 ④ 問2(1)：△OAP＝△OAB となる x軸上の点P（△OAB は 長方形で かこんで ひく。確かめは たてに切る）
import { P, seg, poly, txt, arrow, rt } from "../../dsl.js";

// ── 座標平面（4-1 と同じ：データの図と同じ 1目もり＝29、原点 (63.7, 350.8)）
const s = 29, ox = 63.7, oy = 350.8;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
const curve = (x0, x1, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, 16 / x); });

// ── 検算（2通り）：長方形からひく、と、B を通る たての線（x＝2）で切る。座標の公式（くつひも）とも合わせる
const A = [4, 4], B = [2, 8];
const rect = 4 * 8 - (4 * 4) / 2 - (2 * 4) / 2 - (2 * 8) / 2;        // 32 − 8 − 4 − 8
const cut = ((8 - 2) * 2) / 2 + ((8 - 2) * 2) / 2;                    // x＝2 は OA と (2, 2) で交わる
const shoe = Math.abs(A[0] * B[1] - B[0] * A[1]) / 2;
const OP = (12 * 2) / 4;
if (rect !== 12 || cut !== 12 || shoe !== 12 || OP !== 6 || (OP * A[1]) / 2 !== 12) throw new Error("4-2：計算が合いません");

const base = [
  arrow([26, oy], [417.5, oy], { w: 1.4 }), txt(411.5, 373, "x", { size: 17 }),
  arrow([ox, 388.5], [ox, 26], { w: 1.4 }), txt(49.7, 38, "y", { size: 17 }),
  P("O", ox, oy, "O", "sw", { dot: false }),
  poly(curve(16 / 11.15, 12.2), { close: false, id: "g1" }), txt(94.2, 45, "①", { size: 16 }),
  seg(pt(-0.06, -0.24), pt(2.8, 11.2), { id: "g2" }), txt(157.9, 45, "②", { size: 16 }),
  seg(pt(-0.2, -0.2), pt(11.2, 11.2), { id: "g3" }), txt(404.5, 45, "③", { size: 16 }),
  P("A", X(4), Y(4), "A", "s"), P("B", X(2), Y(8), "B", "e"),
];
const corner = ["kA", "kI", "kU", "lA", "lI", "lU"];

export default {
  key: "4-2",
  title: "面積が等しくなる点Pの座標",
  answer: "P(6, 0)",
  view: [0, 0, 444, 415],
  grid: { x: X(-1), y: Y(11), nx: 13, ny: 12, s },
  steps: [
    {
      cap: "問1 で a＝16、b＝4 だったね。x軸上の点P（x 座標は正）で、**△OAP と △OAB の面積が等しい**。P の座標は？",
      add: base,
    },
    {
      cap: "まず座標。A(4, 4)。B は①の上で x＝2 だから、y＝[[16|2]]＝8。**B(2, 8)** だね。",
      add: [
        seg(pt(4, 4), pt(4, 0), { id: "vA", dash: true, w: 1.4 }), txt(X(4), oy + 19, "4", { id: "t4x", size: 15 }),
        seg(pt(4, 4), pt(0, 4), { id: "hA", dash: true, w: 1.4 }), txt(ox - 11, Y(4) + 5, "4", { id: "t4y", size: 15 }),
        seg(pt(2, 8), pt(2, 0), { id: "vB", dash: true, w: 1.4 }), txt(X(2), oy + 19, "2", { id: "t2x", size: 15 }),
        seg(pt(2, 8), pt(0, 8), { id: "hB", dash: true, w: 1.4 }), txt(ox - 11, Y(8) + 5, "8", { id: "t8y", size: 15 }),
      ],
      eq: ["## 座標", "A(4, 4)　B(2, 8)"],
    },
    {
      cap: "先に **△OAB の面積**。でも 辺は どれも ななめで、底辺と高さが わかりにくいね。",
      add: [poly(["O", "A", "B"], { id: "tri", fill: "y", w: 0 }), poly(["O", "A", "B"], { id: "triL", w: 2.4 })],
    },
    {
      cap: "そこで、よこ 4・たて 8 の**長方形**で かこむよ。長方形は 4 × 8 ＝ 32 cm² だね。",
      hide: ["tri"],
      add: [poly([pt(0, 0), pt(4, 0), pt(4, 8), pt(0, 8)], { id: "rect", w: 2.6 })],
      eq: ["## △OAB の面積", "長方形　4 × 8 ＝ 32"],
    },
    {
      cap: "長方形から、まわりの **3つの直角三角形** ア・イ・ウ を ひけばいい。どれも 長方形の半分だね。",
      add: [
        poly(["O", pt(4, 0), "A"], { id: "kA", fill: "k", fo: 0.35, w: 0 }),
        poly(["A", pt(4, 8), "B"], { id: "kI", fill: "k", fo: 0.35, w: 0 }),
        poly(["B", pt(0, 8), "O"], { id: "kU", fill: "k", fo: 0.35, w: 0 }),
        txt(X(2.67), Y(1.33) + 6, "ア", { id: "lA", size: 16, c: "g" }),
        txt(X(3.33), Y(6.67) + 6, "イ", { id: "lI", size: 16, c: "g" }),
        txt(X(0.67), Y(5.33) + 6, "ウ", { id: "lU", size: 16, c: "g" }),
      ],
      together: true,
      eq: ["ア　4 × 4 ÷ 2 ＝ 8", "イ　2 × 4 ÷ 2 ＝ 4", "ウ　2 × 8 ÷ 2 ＝ 8"],
    },
    {
      cap: "△OAB ＝ 32 − 8 − 4 − 8 ＝ **12** cm² だよ。",
      add: [poly(["O", "A", "B"], { id: "fOAB", fill: "b" })],
      eq: ["△OAB ＝ 32 − 8 − 4 − 8 ＝ 12"],
    },
    {
      cap: "次は △OAP。P は x軸上だから、**OP を底辺**にすると、高さは A から x軸までの きょり。A の y 座標の **4** だよ。",
      hide: ["rect", ...corner],
      add: [
        seg(pt(4, 4), pt(4, 0), { id: "h4", c: "p", w: 3.6 }), rt(pt(4, 0), "A", pt(6, 0), { id: "r4", c: "p" }),
        txt(X(4) + 8, Y(2) + 5, "4", { id: "l4", size: 16, anchor: "start", c: "p" }),
      ],
      eqClear: true,
      eq: ["△OAB ＝ 12", "## △OAP", "底辺 OP、高さ 4", "[[1|2]] × OP × 4 ＝ 12"],
    },
    {
      cap: "2 × OP ＝ 12 だから **OP ＝ 6**。P の x 座標は正だから、**P(6, 0)** だよ。",
      add: [
        P("P", X(6), oy, "P", "s", { c: "a" }),
        poly(["O", "A", "P"], { id: "fOAP", fill: "a", fo: 0.22, w: 0 }), poly(["O", "A", "P"], { id: "OAPL", c: "a", w: 2.4 }),
      ],
      eq: ["2 × OP ＝ 12　　OP ＝ 6", "=> P(6, 0)"],
      fin: true,
    },
    {
      cap: "ここが**ひっかけ**！ 高さは OA の長さ ではなく、A から x軸に **垂直な** きょり（y 座標の 4）だよ。",
      hl: ["h4", "r4"],
      eq: ["// 高さ ＝ 底辺に垂直な きょり"],
    },
    {
      cap: "**確かめ**：△OAB を、B を通る たての線で 切ってみよう。OA と (2, 2) で交わるよ。たての辺は 8 − 2 ＝ 6。",
      clear: true,
      add: [
        P("E", X(2), Y(2), "E", "se"),
        poly(["B", "E", "O"], { id: "fL", fill: "b", w: 0 }),
        poly(["B", "E", "A"], { id: "fR", fill: "p", w: 0 }),
        poly(["O", "A", "B"], { id: "triL2", w: 2.2, keep: true }),
        seg("B", "E", { id: "BE", w: 2.6 }),
        txt(X(2) - 7, Y(5) + 5, "6", { id: "l6", size: 16, anchor: "end" }),
      ],
      eqClear: true,
      eq: ["## 確かめ（たてに切る）", "E(2, 2)　BE ＝ 8 − 2 ＝ 6"],
    },
    {
      cap: "BE を底辺にすると、高さは よこの きょりで、左も右も 2。6×2÷2 ＋ 6×2÷2 ＝ 12。△OAP も 6×4÷2 ＝ 12。同じだね！",
      add: [
        seg(pt(0, 0), pt(2, 0), { id: "wL", w: 3.4 }), txt(X(1), oy - 8, "2", { id: "l2a", size: 16 }),
        seg(pt(4, 4), pt(2, 4), { id: "wR", w: 3.4 }), txt(X(3), Y(4) - 8, "2", { id: "l2b", size: 16 }),
      ],
      eq: ["6 × 2 ÷ 2 ＋ 6 × 2 ÷ 2 ＝ 12 ✓", "△OAP ＝ 6 × 4 ÷ 2 ＝ 12 ✓"],
    },
  ],
};
