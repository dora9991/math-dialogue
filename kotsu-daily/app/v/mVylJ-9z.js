// 1/18 上級（④）：△OBP＝△OAB となる y軸上の点P、△APQ＝2×△OAB となる 直線③上の点Q（x＞6）の x 座標（答え 10）
//   データの sol の流れ：a＝12、B(2, 6) → △OAB＝16（正方形から 3つの直角三角形を ひく）→ P(0, 16) → △APQ＝△OPQ−△OPA。
//   P は データの図の 外（y＝16）なので、後半は 図を ちぢめて かく。確かめは「頂点P が同じ → 面積の比 ＝ OA：AQ」。
import { P, seg, poly, txt, arrow, rt, dot } from "../../../suii/video/dsl.js";

const r1 = (v) => Math.round(v * 10) / 10;
const area = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;

// ── 検算（2通り）
const a = 6 * 2, B = [2, a / 2], A = [6, 2], O = [0, 0];
const OAB = 6 * 6 - (2 * 6) / 2 - (4 * 4) / 2 - (6 * 2) / 2;
const p = OAB / ((1 / 2) * 2);                                     // [1/2]×p×2＝16
const t = (2 * OAB + (1 / 2) * p * 6) / ((1 / 2) * p);              // 8t − 48 ＝ 32
const Q = [t, t / 3];
if (a !== 12 || B[1] !== 6 || OAB !== 16 || area(O, A, B) !== 16 || p !== 16 || area(O, B, [0, p]) !== 16) throw new Error("1/18：△OAB・P が合わない");
if (t !== 10 || !(t > 6) || Math.abs(area(A, [0, p], Q) - 32) > 1e-9) throw new Error("1/18：Q が合わない");
if (Math.abs(area(O, [0, p], A) * ((t - 6) / 6) - 32) > 1e-9) throw new Error("1/18：面積の比の 確かめが 合わない");

// ── データの図（1目もり＝24、原点 (62, 266)）
const s = 24, ox = 62, oy = 266;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s), pt = (x, y) => [X(x), Y(y)];
const curve = (f, x0, x1, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return [f(x), x]; });
const hyp = (x0, x1, P2) => curve((x) => P2(x, 12 / x), x0, x1).map((v) => v[0]);
const base = [
  arrow([26, oy], [338, oy], { id: "ax", w: 1.3 }), txt(332, 288, "x", { id: "axl", size: 17 }),
  arrow([ox, 302], [ox, 26], { id: "ay", w: 1.3 }), txt(48, 38, "y", { id: "ayl", size: 17 }),
  txt(51, 284, "O", { id: "lO", size: 16 }),
  seg([52, 296], [140.4, 30.8], { id: "g2" }), txt(152, 41, "②", { id: "l2", size: 16 }),
  seg([26, 278], [338, 174], { id: "g3" }), txt(316.4, 174, "③", { id: "l3", size: 16 }),
  poly(hyp(1.225, 11.5, pt), { id: "g1", close: false }), txt(316.4, 233, "①", { id: "l1", size: 16 }),
  seg(pt(6, 2), pt(6, 0), { id: "dA1", dash: true, w: 1.1 }), seg(pt(6, 2), pt(0, 2), { id: "dA2", dash: true, w: 1.1 }), seg(pt(2, 6), pt(2, 0), { id: "dB", dash: true, w: 1.1 }),
  txt(206, 285, "6", { id: "t6", size: 15 }), txt(110, 285, "2", { id: "t2", size: 15 }), txt(48, 223, "2", { id: "t2y", size: 15 }),
  P("A", X(6), Y(2), "A", "n", { dx: 12, dy: 18, size: 17 }), P("B", X(2), Y(6), "B", "n", { dx: 14, dy: 6, size: 17 }),
];
const BIG = [...base.map((e) => e.id), "dB2", "t6y", "sq", "fOAB", "c1", "c2", "c3", "n1", "n2", "n3", "n16", "hB", "hB2"];

// ── ちぢめた図（1目もり＝16、原点 (110, 300)）。P(0, 16) まで 入る
const s2 = 16, ox2 = 110, oy2 = 300;
const x2 = (x) => r1(ox2 + x * s2), y2 = (y) => r1(oy2 - y * s2), q2 = (x, y) => [x2(x), y2(y)];
const small = [
  arrow([70, oy2], [330, oy2], { id: "sx", w: 1.3, c: "g" }), txt(324, oy2 + 20, "x", { id: "sxl", size: 17, c: "g" }),
  arrow([ox2, 322], [ox2, 10], { id: "sy", w: 1.3, c: "g" }), txt(ox2 - 14, 22, "y", { id: "syl", size: 17, c: "g" }),
  P("sO", ox2, oy2, "O", "sw", { dot: false, c: "g" }),
  seg(q2(-0.25, -0.75), q2(17 / 3, 17), { id: "s2", c: "k", w: 1.4 }), txt(x2(17 / 3) + 14, y2(17) + 12, "②", { id: "sl2", size: 15, c: "k" }),
  poly(hyp(12 / 17, 13, q2), { id: "s1", close: false, c: "k", w: 1.4 }), txt(x2(12.6) - 4, y2(12 / 12.6) - 10, "①", { id: "sl1", size: 15, c: "k" }),
  seg(q2(-1.8, -0.6), q2(13, 13 / 3), { id: "s3", c: "g", w: 2 }), txt(x2(13) - 4, y2(13 / 3) - 10, "③", { id: "sl3", size: 15, c: "g" }),
  P("sA", x2(6), y2(2), "A", "s", { c: "g" }), P("sB", x2(2), y2(6), "B", "e", { c: "k" }),
  P("sP", x2(0), y2(16), "P(0, 16)", "w", { c: "g" }),
];

export default {
  key: "2027-01-18-3",
  title: "面積が2倍になる点Q",
  answer: "10",
  view: [0, 0, 364, 328],
  steps: [
    {
      cap: "y軸上に △OBP＝△OAB となる点P、直線③上に △APQ が **△OAB の 2倍** になる点Q（x＞6）をとる。Q の x 座標を求めよう。",
      add: base,
    },
    {
      cap: "A(6, 2) は ①上だから a＝6×2＝**12**。B の y 座標は [[12|2]]＝6 で、**B(2, 6)** だね。",
      add: [seg(pt(2, 6), pt(0, 6), { id: "dB2", dash: true, w: 1.1 }), txt(48, Y(6) + 5, "6", { id: "t6y", size: 15 })],
      eq: ["## a と 点B", "a ＝ 6 × 2 ＝ 12　→　① y ＝ [[12|x]]", "B の y 座標 [[12|2]] ＝ 6　→　B(2, 6)"],
    },
    {
      cap: "△OAB は 辺が ななめで 底辺・高さが 見えにくい。O・A・B を かこむ **1辺 6 の正方形** を かこう。",
      add: [
        poly([pt(0, 0), pt(6, 0), pt(6, 6), pt(0, 6)], { id: "sq", w: 2.2 }),
        poly([pt(0, 0), pt(6, 2), pt(2, 6)], { id: "fOAB", fill: "y", fo: 0.4, w: 2.2, c: "y" }),
      ],
      eq: ["## △OAB の面積", "正方形 6 × 6 ＝ 36"],
    },
    {
      cap: "正方形から まわりの 3つの直角三角形（6・8・6）を ひくと、△OAB＝36−6−8−6＝**16 cm²** だよ。",
      add: [
        poly([pt(0, 0), pt(6, 0), pt(6, 2)], { id: "c1", fill: "p", fo: 0.3, w: 0 }),
        poly([pt(6, 2), pt(6, 6), pt(2, 6)], { id: "c2", fill: "p", fo: 0.3, w: 0 }),
        poly([pt(2, 6), pt(0, 6), pt(0, 0)], { id: "c3", fill: "p", fo: 0.3, w: 0 }),
        txt(X(4.3), Y(0.6) + 5, "6", { id: "n1", size: 15, c: "p" }), txt(X(4.7), Y(4.7) + 5, "8", { id: "n2", size: 15, c: "p" }), txt(X(0.6), Y(4.2) + 5, "6", { id: "n3", size: 15, c: "p" }),
        txt(X(2.67), Y(2.67) + 6, "16", { id: "n16", size: 17, c: "a" }),
      ],
      together: true,
      eq: ["− [[1|2]]×6×2 − [[1|2]]×4×4 − [[1|2]]×2×6", "＝ 36 − 6 − 8 − 6 ＝ 16 (cm²)"],
    },
    {
      cap: "△OBP は、y軸上の **OP を底辺** にすると、高さは B から y軸までの きょり＝**2**。[[1|2]]×p×2＝16 で p＝**16** だよ。",
      hide: ["c1", "c2", "c3", "n1", "n2", "n3", "sq"],
      add: [
        seg(pt(0, 6), pt(2, 6), { id: "hB", w: 3, c: "p" }), txt(X(1), Y(6) - 7, "2", { id: "hB2", size: 16, c: "p" }),
      ],
      eqClear: true,
      eq: ["// △OAB ＝ 16 cm²", "## 点P", "P(0, p) とすると", "△OBP ＝ [[1|2]] × p × 2 ＝ 16", "p ＝ 16　→　P(0, 16)"],
    },
    {
      cap: "P(0, 16) は 図の ずっと上。図を **ちぢめて** 見よう。OP＝16 cm が 長い底辺になるよ。",
      hide: BIG,
      add: [...small, seg("sO", "sP", { id: "OP", w: 4, c: "b" })],
    },
    {
      cap: "Q の x 座標を **t** とする（t＞6）。O、A、Q は この順に ③上に並ぶから、**△APQ ＝ △OPQ − △OPA** だね。",
      add: [
        P("Qg", x2(8.5), y2(8.5 / 3), "Q", "s"),
        poly(["sO", "sP", "Qg"], { id: "tOPQ", w: 2.2 }),
        poly(["sO", "sP", "sA"], { id: "tOPA", fill: "y", fo: 0.4, w: 0 }),
        poly(["sA", "sP", "Qg"], { id: "tAPQ", fill: "a", fo: 0.3, w: 0 }),
      ],
      eqClear: true,
      eq: ["// △OAB ＝ 16、P(0, 16)", "## 点Q の x 座標を t とする（t ＞ 6）", "△APQ ＝ △OPQ − △OPA"],
    },
    {
      cap: "**OP＝16 を底辺** にすると、高さは y軸からの 横の きょり＝x 座標。大きい △OPQ は 高さ **t** だよ。",
      hide: ["tOPA", "tAPQ"],
      add: [
        poly(["sO", "sP", "Qg"], { id: "fOPQ", fill: "p", fo: 0.3, w: 0 }),
        seg([ox2, y2(8.5 / 3)], "Qg", { id: "hQ", w: 2.6, c: "p", dash: true }), txt(x2(5), y2(8.5 / 3) - 7, "t", { id: "hQt", size: 17, c: "p" }),
      ],
      eq: ["△OPQ ＝ [[1|2]] × 16 × t ＝ 8t"],
    },
    {
      cap: "△OPA も OP＝16 を底辺にすると、高さは A の x 座標 **6**。だから △OPA＝48 cm² だね。",
      hide: ["fOPQ", "hQ", "hQt"],
      add: [
        poly(["sO", "sP", "sA"], { id: "fOPA", fill: "y", fo: 0.4, w: 0 }),
        seg([ox2, y2(2)], "sA", { id: "hA", w: 2.6, c: "p", dash: true }), txt(x2(3), y2(2) - 7, "6", { id: "hAt", size: 16, c: "p" }),
      ],
      eq: ["△OPA ＝ [[1|2]] × 16 × 6 ＝ 48"],
    },
    {
      cap: "△APQ は △OAB（16 cm²）の 2倍で **32 cm²**。8t − 48 ＝ 32 を解くと **t ＝ 10**。t＞6 に合うね。",
      hide: ["Qg", "tOPQ", "hA", "hAt"],
      add: [
        P("Q", x2(10), y2(10 / 3), "Q", "s", { c: "a" }),
        poly(["sA", "sP", "Q"], { id: "fAPQ", fill: "a", fo: 0.3, w: 2.2, c: "a" }),
        seg([x2(10), y2(10 / 3)], [x2(10), oy2], { id: "dQ", dash: true, w: 1.4, c: "a" }), txt(x2(10), oy2 + 18, "10", { id: "t10", size: 15, c: "a" }),
      ],
      eqClear: true,
      eq: ["## 方程式", "8t − 48 ＝ 16 × 2", "8t ＝ 80", "t ＝ 10（t ＞ 6 に合う）", "=> Q の x 座標は 10"],
      fin: true,
    },
    {
      cap: "**ひっかけ**：△APQ は △OAB の **2倍**。8t−48＝16 と すると t＝8 に なってしまうよ。高さは y軸からの **横の きょり** だね。",
      hl: ["fAPQ"],
      eq: ["// 8t − 48 ＝ 16 は まちがい（2倍を わすれている）"],
    },
    {
      cap: "**確かめ**：△OPA と △APQ は 頂点P が同じで、底辺 OA・AQ が ③の上。面積の比は OA：AQ＝6：4（x の差）。48×[[4|6]]＝32 ✓",
      hide: ["t10"],
      add: [
        seg("sO", "sA", { id: "bOA", w: 4.5, c: "y" }), seg("sA", "Q", { id: "bAQ", w: 4.5, c: "a" }),
        seg("sA", [x2(6), oy2], { id: "dA", dash: true, w: 1.4, c: "y" }),
        seg([ox2, oy2], [x2(6), oy2], { id: "xOA", w: 4.5, c: "y" }), seg([x2(6), oy2], [x2(10), oy2], { id: "xAQ", w: 4.5, c: "a" }),
        txt(x2(3), oy2 + 18, "6", { id: "r6", size: 15, c: "y" }), txt(x2(8), oy2 + 18, "4", { id: "r4", size: 15, c: "a" }),
      ],
      eqClear: true,
      eq: ["## 確かめ（底辺の比）", "OA：AQ ＝ (6 − 0)：(10 − 6) ＝ 6：4", "△APQ ＝ △OPA × [[4|6]] ＝ 48 × [[4|6]] ＝ 32", "32 ＝ 16 × 2 ✓"],
    },
    {
      cap: "**答案の書き方**。まず a と B、△OAB の面積、点P の座標を、式といっしょに書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "点A は①上なので a＝6×2＝12。B の y 座標は [[12|2]]＝6 で B(2, 6)。",
        "△OAB＝6×6−[[1|2]]×2×6−[[1|2]]×4×4−[[1|2]]×6×2＝16 (cm²)",
        "P(0, p) とすると、△OBP は 底辺OP、高さ2 なので [[1|2]]×p×2＝16、p＝16",
      ],
    },
    {
      cap: "次に「Q の x 座標を t とする」と書き、△OPQ − △OPA で 方程式。「t＞6 に合う」も 書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "点Q の x 座標を t とする（t＞6）。O、A、Q は この順に直線③上に並ぶので、△APQ＝△OPQ−△OPA",
        "[[1|2]]×16×t − [[1|2]]×16×6 ＝ 16×2",
        "8t − 48 ＝ 32、8t ＝ 80、t ＝ 10",
        "これは t ＞ 6 に合う。",
        "=> 答え　10",
      ],
    },
  ],
};
