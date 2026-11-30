// a2 ④ 問2：△ABC の面積（長方形でかこんで ひく → OA＝OB で 2倍。確かめは たてに切る）
import { P, seg, poly, txt, arrow, rt } from "../../dsl.js";

// ── 座標平面（1目もり＝1cm＝24）。x は −9〜9、y は −6〜11（4-1 と同じ図）
const s = 24, ox = 228, oy = 276;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
const curve = (x0, x1, n = 70) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, 24 / x); });

// ── 検算（2通り）：長方形からひく → 2倍、と、たての線で切る。座標の公式（くつひも）とも合わせる
const A = [6, 4], B = [-6, -4], C = [24 / 8, 8];
const OAC = 6 * 8 - (6 * 4) / 2 - (3 * 4) / 2 - (3 * 8) / 2;          // 48 − 12 − 6 − 12
const cut = ((8 - 2) * 9) / 2 + ((8 - 2) * 3) / 2;                    // C を通る たての線（x＝3）で切る。AB と (3, 2) で交わる
const shoe = Math.abs(A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])) / 2;
if (C[0] !== 3 || OAC !== 18 || OAC * 2 !== 36 || cut !== 36 || shoe !== 36 || (2 / 3) * 3 !== 2) throw new Error("4-2：計算が合いません");
const tH = (3 * 3 + 8 * 2) / 13, Hf = [3 * tH, 2 * tH];               // C から 直線AB への垂線の足（高さ）

const base = [
  arrow([4, oy], [456, oy], { w: 1.6 }), txt(447, oy + 21, "x", { size: 17 }),
  arrow([ox, 428], [ox, 4], { w: 1.6 }), txt(ox - 15, 17, "y", { size: 17 }),
  P("O", ox, oy, "O", "se", { dot: false }),
  seg(pt(-9, -6), pt(9, 6), { id: "g1" }), txt(X(8.1), Y(6.8), "①", { size: 17 }),
  poly(curve(24 / 11, 9), { close: false, id: "g2a" }), txt(X(3.4), Y(10.4), "②", { size: 17 }),
  poly(curve(-4, -9), { close: false, id: "g2b" }), txt(X(-8.2), Y(-1.9), "②", { size: 17 }),
  seg(pt(6, 4), pt(6, 0), { dash: true, w: 1.4 }), txt(X(6), oy + 19, "6", { size: 15 }),
  seg(pt(-6, -4), pt(-6, 0), { dash: true, w: 1.4 }), txt(X(-6), oy - 8, "−6", { size: 15 }),
  seg(pt(3, 8), pt(0, 8), { dash: true, w: 1.4 }), txt(ox - 12, Y(8) + 5, "8", { size: 15 }),
  P("A", X(6), Y(4), "A", "n"), P("B", X(-6), Y(-4), "B", "s"), P("C", X(3), Y(8), "C", "e"),
];
const corner = ["kA", "kI", "kU", "lA", "lI", "lU"];

export default {
  key: "4-2",
  title: "座標平面の三角形の面積",
  answer: "36 cm²",
  view: [0, 0, 460, 432],
  grid: { x: 12, y: 12, nx: 18, ny: 17, s },
  steps: [
    {
      cap: "①は y＝[[2|3]]x、②は y＝[[24|x]]（問1 で a＝24）。**△ABC の面積**を求めるよ。1目もりは 1cm だよ。",
      add: base,
    },
    {
      cap: "まず座標。A は ①の上で (6, 4)。B も ①の上で、y＝[[2|3]]×(−6)＝−4 だから (−6, −4) だね。",
      add: [
        seg(pt(6, 4), pt(0, 4), { id: "hA", dash: true, w: 1.4 }), txt(ox - 12, Y(4) + 5, "4", { id: "t4", size: 15 }),
        seg(pt(-6, -4), pt(0, -4), { id: "hB", dash: true, w: 1.4 }), txt(ox + 17, Y(-4) + 5, "−4", { id: "tm4", size: 15 }),
      ],
      eq: ["## 座標", "A(6, 4)　B(−6, −4)"],
    },
    {
      cap: "C は ②の上で y＝8。8＝[[24|x]] だから x＝24÷8＝3。C(3, 8) だよ。",
      add: [seg(pt(3, 8), pt(3, 0), { id: "vC", dash: true, w: 1.4 }), txt(X(3), oy + 19, "3", { id: "t3", size: 15 })],
      eq: ["C：8＝[[24|x]] → x＝3　C(3, 8)"],
    },
    {
      cap: "△ABC の 辺は どれも ななめ。このままだと、底辺と高さが わかりにくいね。",
      add: [poly(["A", "B", "C"], { id: "tri", fill: "y", w: 2.4 })],
    },
    {
      cap: "原点 O は 辺AB の上にあるよ。OC をひいて、**△OAC と △OBC** に分けよう。",
      add: [seg("O", "C", { id: "OC", w: 2.4 })],
      hide: ["tri"],
      eq: ["## 2つに分ける", "△ABC ＝ △OAC ＋ △OBC"],
    },
    {
      cap: "△OAC を、よこ 6・たて 8 の**長方形**で かこむよ。長方形は 6×8＝48 cm² だね。",
      add: [poly([pt(0, 0), pt(6, 0), pt(6, 8), pt(0, 8)], { id: "rect", w: 2.6 })],
      eq: ["## △OAC", "長方形　6 × 8 ＝ 48"],
    },
    {
      cap: "長方形から、まわりの **3つの直角三角形** ア・イ・ウ を ひけばいい。どれも 長方形の半分だね。",
      add: [
        poly(["O", pt(6, 0), "A"], { id: "kA", fill: "k", fo: 0.35, w: 0 }),
        poly(["A", pt(6, 8), "C"], { id: "kI", fill: "k", fo: 0.35, w: 0 }),
        poly(["C", pt(0, 8), "O"], { id: "kU", fill: "k", fo: 0.35, w: 0 }),
        txt(X(4), Y(1.33) + 6, "ア", { id: "lA", size: 16, c: "g" }),
        txt(X(5), Y(6.67) + 6, "イ", { id: "lI", size: 16, c: "g" }),
        txt(X(1), Y(5.33) + 6, "ウ", { id: "lU", size: 16, c: "g" }),
      ],
      together: true,
      eq: ["ア　6 × 4 ÷ 2 ＝ 12", "イ　3 × 4 ÷ 2 ＝ 6", "ウ　3 × 8 ÷ 2 ＝ 12"],
    },
    {
      cap: "△OAC ＝ 48 − 12 − 6 − 12 ＝ **18** cm² だよ。",
      add: [poly(["O", "A", "C"], { id: "fOAC", fill: "b", w: 0 })],
      eq: ["△OAC ＝ 48 − 12 − 6 − 12 ＝ 18"],
    },
    {
      cap: "A(6, 4) と B(−6, −4) は、O について ちょうど反対がわ。だから **OA＝OB** だよ。",
      hide: ["rect", ...corner],
      add: [seg("O", "A", { id: "mA", tick: 1, w: 2.4 }), seg("O", "B", { id: "mB", tick: 1, w: 2.4 })],
      eq: ["## △OBC", "OA ＝ OB"],
    },
    {
      cap: "△OAC と △OBC は、底辺 OA＝OB で、高さ（C から 直線AB まで）が共通。だから面積も **同じ 18** だよ。",
      add: [
        poly(["O", "B", "C"], { id: "fOBC", fill: "p", w: 0 }),
        seg("C", Hf, { id: "hC", dash: true, c: "p", w: 2 }), rt(Hf, "A", "C", { id: "rH", c: "p" }),
      ],
      eq: ["△OBC ＝ △OAC ＝ 18"],
    },
    {
      cap: "△ABC ＝ 18 × 2 ＝ **36 cm²** だね。",
      hl: ["fOAC", "fOBC"],
      eq: ["## △ABC", "18 × 2 ＝ 36", "=> 36 cm²"],
      fin: true,
    },
    {
      cap: "**確かめ**：C を通る、y軸に平行な線で 切ってみよう。直線AB と (3, 2) で交わるよ。CE ＝ 8 − 2 ＝ 6。",
      clear: true,
      add: [
        P("E", X(3), Y(2), "E", "se"),
        poly(["C", "E", "B"], { id: "fL", fill: "b", w: 0 }),
        poly(["C", "E", "A"], { id: "fR", fill: "p", w: 0 }),
        seg("C", "E", { id: "CE", w: 2.6 }),
        txt(X(3) - 8, Y(5) + 5, "6", { id: "l6", size: 16, anchor: "end" }),
      ],
      eqClear: true,
      eq: ["## 確かめ（たてに切る）", "E(3, 2)　CE ＝ 8 − 2 ＝ 6"],
    },
    {
      cap: "CE を底辺にすると、高さは よこの きょり。左は 9、右は 3。6×9÷2 ＋ 6×3÷2 ＝ 27 ＋ 9 ＝ 36。同じだね！",
      add: [
        seg("E", pt(3, -4), { id: "ex", dash: true, w: 1.6 }),
        seg("B", pt(3, -4), { id: "w9", dash: true, w: 1.6 }), rt(pt(3, -4), "B", "E", { id: "r9" }),
        txt(X(-1.5), Y(-4) + 19, "9", { id: "l9", size: 16 }),
        seg(pt(3, 4), "A", { id: "w3", dash: true, w: 1.6 }), rt(pt(3, 4), "C", "A", { id: "r3" }),
        txt(X(4.5), Y(4) - 7, "3", { id: "l3", size: 16 }),
      ],
      eq: ["6 × 9 ÷ 2 ＋ 6 × 3 ÷ 2", "＝ 27 ＋ 9 ＝ 36 ✓"],
    },
  ],
};
