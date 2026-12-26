// c1 ④ 問2(2)：③（y＝x）上の点Q で △APQ＝3×△OAB（過程を書く問）
//   データの model どおり、Q(t, t) とおき、OP＝6 を底辺にして 場合分け（t＞4・t＜0）。確かめは AQ＝3AO。
import { P, seg, poly, txt, arrow, rt, dot } from "../../dsl.js";

// ── 座標平面（Q が 図の外まで 動くので、1目もり＝16 に ちぢめて 広く かく）。x・y は −10〜18
const s = 16, ox = 176, oy = 300;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
const curve = (x0, x1, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, 16 / x); });

// ── 検算（2通り）：model の場合分け、と、AQ＝3AO（③の上で A から 3倍）。座標の公式（くつひも）でも 36
const area = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
const A = [4, 4], Pp = [6, 0], O = [0, 0];
const t1 = (36 + 12) / 3, t2 = (12 - 36) / 3;                      // 3t−12＝36、12−3t＝36
const r = [4 + 4 * 3, 4 - 4 * 3];
if (area(O, A, [2, 8]) !== 12 || area(O, Pp, A) !== 12 || t1 !== 16 || t2 !== -8 || r[0] !== t1 || r[1] !== t2) throw new Error("4-3：計算が合いません");
if (area(A, Pp, [t1, t1]) !== 36 || area(A, Pp, [t2, t2]) !== 36) throw new Error("4-3：面積が 36 になりません");
for (let t = 0; t < 4; t += 0.25) if (area(A, Pp, [t, t]) >= 12 + 1e-9) throw new Error("4-3：O と A の間で 12 以上");

const base = [
  arrow([8, oy], [470, oy], { w: 1.4 }), txt(464, oy + 20, "x", { size: 17 }),
  arrow([ox, 472], [ox, 8], { w: 1.4 }), txt(ox - 14, 20, "y", { size: 17 }),
  P("O", ox, oy, "O", "sw", { dot: false }),
  poly(curve(16 / 17.5, 18), { close: false, id: "g1", c: "k" }), txt(X(17.4), Y(0.9) - 9, "①", { size: 16, c: "k" }),
  seg(pt(-0.1, -0.4), pt(4.375, 17.5), { id: "g2", c: "k" }), txt(X(4.375) + 12, Y(17.5) + 12, "②", { size: 16, c: "k" }),
  seg(pt(-10, -10), pt(17.7, 17.7), { id: "g3", w: 2.2 }), txt(X(17.7) - 18, Y(17.7) + 4, "③", { size: 16 }),
  P("A", X(4), Y(4), "A", "nw"), P("B", X(2), Y(8), "B", "w", { c: "k" }), P("P", X(6), oy, "P", "s"),
];
const Q1 = [16, 16], Q2 = [-8, -8];

export default {
  key: "4-3",
  title: "面積が3倍になる直線上の点",
  answer: "(16, 16)、(−8, −8)",
  view: [0, 0, 480, 480],
  grid: { x: X(-10), y: Y(18), nx: 28, ny: 28, s },
  steps: [
    {
      cap: "(1) で P(6, 0)、△OAB＝12 cm²。③上の点Q で **△APQ が △OAB の 3倍**。Q は 遠くまで動くので、図を ちぢめたよ。",
      add: base,
    },
    {
      cap: "目標は 12 × 3 ＝ **36** cm²。③は O と A(4, 4) を通るから **y＝x**。Q は **(t, t)** とおけるね。",
      hl: ["g3"],
      eq: ["## 目標", "△APQ ＝ 12 × 3 ＝ 36 (cm²)", "③：y ＝ x　→　Q(t, t) とおく"],
    },
    {
      cap: "x軸上の **OP＝6 を底辺** にするよ。△OPA は 高さ 4（A の y 座標）で、6 × 4 ÷ 2 ＝ **12**。",
      add: [poly(["O", "P", "A"], { id: "fOPA", fill: "y", fo: 0.45 }), txt(X(3.33), Y(1.33) + 6, "12", { id: "l12", size: 15, c: "g" })],
      eq: ["## OP ＝ 6 を底辺にする", "△OPA ＝ [[1|2]] × 6 × 4 ＝ 12"],
    },
    {
      cap: "［1］Q が **A より 右上**（t＞4）のとき。△APQ は、大きい △OPQ から △OPA を ひいた形だね。",
      add: [
        P("Qa", X(10), Y(10), "Q", "nw", { id: "Qa" }),
        poly(["A", "P", "Qa"], { id: "fAPQa", fill: "a", fo: 0.25, w: 0 }),
        poly(["O", "P", "Qa"], { id: "OPQa", w: 2.4 }),
        seg("A", "P", { id: "APa", c: "a", w: 2.4 }),
        seg("Qa", pt(10, 0), { id: "hQa", c: "p", w: 3, dash: true }), txt(X(10) + 7, Y(5) + 5, "t", { id: "ltA", size: 17, anchor: "start", c: "p" }),
      ],
      eqClear: true,
      eq: ["## ［1］t ＞ 4 のとき", "△APQ ＝ △OPQ − △OPA", "＝ [[1|2]] × 6 × t − 12 ＝ 3t − 12"],
    },
    {
      cap: "3t − 12 ＝ 36 を解くと、3t ＝ 48、**t ＝ 16**。t＞4 に合うね。**Q(16, 16)** だよ。",
      hide: ["Qa", "fAPQa", "OPQa", "APa", "hQa", "ltA"],
      add: [
        P("Q1", X(16), Y(16), "Q(16, 16)", "w", { c: "a" }),
        poly(["A", "P", "Q1"], { id: "fAPQ1", fill: "a", fo: 0.25, w: 0 }), poly(["A", "P", "Q1"], { id: "APQ1", c: "a", w: 2.4 }),
      ],
      eq: ["3t − 12 ＝ 36", "3t ＝ 48　　t ＝ 16（t ＞ 4 に合う）", "→ Q(16, 16)"],
    },
    {
      cap: "［2］Q が **O より 左下**（t＜0）。△APQ ＝ △OPA ＋ △OPQ。**ひっかけ**注意：高さは きょりだから **−t** だよ。",
      hide: ["fAPQ1", "APQ1"],
      add: [
        P("Qb", X(-5), Y(-5), "Q", "nw", { id: "Qb" }),
        poly(["O", "P", "Qb"], { id: "fOPQb", fill: "b", fo: 0.3 }),
        poly(["A", "P", "Qb"], { id: "APQb", c: "a", w: 2.4 }),
        seg("Qb", pt(-5, 0), { id: "hQb", c: "p", w: 3, dash: true }), txt(X(-5) - 7, Y(-2.5) + 5, "−t", { id: "ltB", size: 17, anchor: "end", c: "p" }),
      ],
      eqClear: true,
      eq: ["## ［2］t ＜ 0 のとき", "△APQ ＝ △OPA ＋ △OPQ", "＝ 12 ＋ [[1|2]] × 6 × (−t) ＝ 12 − 3t", "// t は負の数。高さ（きょり）は −t"],
    },
    {
      cap: "12 − 3t ＝ 36 を解くと、−3t ＝ 24、**t ＝ −8**。t＜0 に合うね。**Q(−8, −8)** だよ。",
      hide: ["Qb", "fOPQb", "APQb", "hQb", "ltB"],
      add: [
        P("Q2", X(-8), Y(-8), "Q(−8, −8)", "e", { c: "a" }),
        poly(["A", "P", "Q2"], { id: "fAPQ2", fill: "a", fo: 0.25, w: 0 }), poly(["A", "P", "Q2"], { id: "APQ2", c: "a", w: 2.4 }),
      ],
      eq: ["12 − 3t ＝ 36", "−3t ＝ 24　　t ＝ −8（t ＜ 0 に合う）", "→ Q(−8, −8)"],
    },
    {
      cap: "Q が **O と A の間** だと、△APQ は △OPA（12 cm²）の中に 入る。36 cm² には ならないね。",
      hide: ["fAPQ2", "APQ2"],
      add: [
        P("Qc", X(2), Y(2), "Q", "nw", { id: "Qc" }),
        poly(["A", "P", "Qc"], { id: "fAPQc", fill: "a", fo: 0.35 }),
      ],
      hl: ["fOPA"],
      eq: ["// O と A の間：△APQ ＜ 12 → 36 にならない"],
    },
    {
      cap: "だから 答えは **2つ**、(16, 16) と (−8, −8)。「すべて」なので、両方 書こうね。",
      hide: ["Qc", "fAPQc"],
      add: [
        poly(["A", "P", "Q1"], { id: "fin1", fill: "a", fo: 0.22, c: "a", w: 2 }),
        poly(["A", "P", "Q2"], { id: "fin2", fill: "a", fo: 0.22, c: "a", w: 2 }),
      ],
      together: true,
      eqClear: true,
      eq: ["## 答え", "=> (16, 16)、(−8, −8)"],
      fin: true,
    },
    {
      cap: "**確かめ**：底辺を③の上に とると、△APQ と △APO は 高さが同じ。だから AQ が AO の **3倍** なら いいね。",
      hide: ["fin1", "fin2", "l12"],
      add: [
        seg("P", pt(3, 3), { id: "hP", c: "p", w: 2.6 }), rt(pt(3, 3), "P", "A", { id: "rP", c: "p", s: 7 }),
      ],
      eqClear: true,
      eq: ["## 確かめ（別の見方）", "△APO ＝ 12、△APQ ＝ 36", "→ AQ が AO の 3倍"],
    },
    {
      cap: "A から O へは x も y も 4 へる。それを 3回で (−8, −8)、反対へ 3回で (16, 16)。同じ答えだね！",
      add: [
        arrow("A", pt(0.25, 0.25), { id: "s1", w: 3 }), arrow(pt(0, 0), pt(-3.75, -3.75), { id: "s2", w: 3 }), arrow(pt(-4, -4), pt(-7.75, -7.75), { id: "s3", w: 3 }),
        arrow("A", pt(7.75, 7.75), { id: "u1", w: 3 }), arrow(pt(8, 8), pt(11.75, 11.75), { id: "u2", w: 3 }), arrow(pt(12, 12), pt(15.75, 15.75), { id: "u3", w: 3 }),
        dot(X(-4), Y(-4), { id: "dm4" }), dot(X(8), Y(8), { id: "d8" }), dot(X(12), Y(12), { id: "d12" }),
      ],
      eq: ["4 − 4 × 3 ＝ −8　→ (−8, −8) ✓", "4 ＋ 4 × 3 ＝ 16　→ (16, 16) ✓"],
    },
    {
      cap: "**答案の書き方**。△APQ が 何 cm² か、Q を (t, t) とおくこと、分け方を 書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "(1)より P(6, 0)、△OAB ＝ 12 cm² なので、△APQ ＝ 12 × 3 ＝ 36 (cm²)",
        "直線③は 原点O と A(4, 4) を通るので y ＝ x である。点Q の座標を (t, t) とする。",
        "x軸上の OP ＝ 6 cm を底辺とする三角形に分けて考える。",
      ],
    },
    {
      cap: "［1］は △OPQ − △OPA で 式をつくる。「t＞4 に合う」と 書くのを 忘れずに。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "［1］Q が点A より右上にあるとき（t ＞ 4）",
        "△APQ ＝ △OPQ − △OPA ＝ [[1|2]] × 6 × t − [[1|2]] × 6 × 4 ＝ 3t − 12",
        "3t − 12 ＝ 36、t ＝ 16　これは t ＞ 4 に合う。",
      ],
    },
    {
      cap: "［2］は △OPA ＋ △OPQ。O と A の間が だめなことも 書いて、答えを 2つ 書こう。",
      eq: [
        "［2］Q が原点O より左下にあるとき（t ＜ 0）",
        "△APQ ＝ △OPA ＋ △OPQ ＝ 12 ＋ [[1|2]] × 6 × (−t) ＝ 12 − 3t",
        "12 − 3t ＝ 36、t ＝ −8　これは t ＜ 0 に合う。",
        "// Q が O と A の間のときは、△APQ ＜ 12 なので 36 にならない。",
        "=> 答え　(16, 16)、(−8, −8)",
      ],
    },
  ],
};
