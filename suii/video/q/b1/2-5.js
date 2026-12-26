// b1 ② 問4(2)：差の最大 A・和の絶対値の最大 B・積の最大 C と、大きい順（C＞A＞B）
import { P, seg, path, arrow, poly, txt } from "../../dsl.js";

// ── 数直線（(1) と同じ。1目もり 25。0 は x＝280）──
const NUMS = [-6, -3, -1, 0, 2, 4];
const U = 25, X0 = 280, LY = 60;
const nx = (n) => X0 + U * n;
const fmtN = (v) => (v < 0 ? "−" + -v : String(v));
const nid = (n) => (n < 0 ? "m" + -n : "p" + n);
const ticks = [];
for (let n = -10; n <= 6; n++) ticks.push(seg([nx(n), LY - 5], [nx(n), LY + 5], { w: 1.4 }));
// かっこ（dir＝−1：上むき（文字は上）、dir＝1：下むき（文字は下））
const brace = (x1, x2, y, dir, s, o = {}) => [
  path(`M${x1} ${y - dir * 6}L${x1} ${y}L${x2} ${y}L${x2} ${y - dir * 6}`, { id: o.id, c: o.c }),
  txt((x1 + x2) / 2, dir > 0 ? y + 18 : y - 7, s, { size: o.size || 15, c: o.c, id: o.id ? o.id + "t" : undefined }),
];

// ── 答えを 全部の組で確かめる ──
const pairs = [];
for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) pairs.push([NUMS[i], NUMS[j]]);
const A = Math.max(...pairs.map(([a, b]) => Math.abs(a - b)));
const B = Math.max(...pairs.map(([a, b]) => Math.abs(a + b)));
const C = Math.max(...pairs.map(([a, b]) => a * b));
if (A !== 10 || B !== 9 || C !== 18 || !(C > A && A > B)) throw new Error("答えが合わない");

// ── 大きい順の棒（1 ＝ 14）──
const BX = 96, BU = 14, BH = 26;
const bar = (y, v, name, col, id) => [
  txt(BX - 14, y + BH / 2 + 6, name, { size: 18, anchor: "end", c: col, id: id + "n" }),
  poly([[BX, y], [BX + v * BU, y], [BX + v * BU, y + BH], [BX, y + BH]], { fill: col, c: col, id }),
  txt(BX + v * BU + 8, y + BH / 2 + 6, String(v), { size: 18, anchor: "start", c: col, id: id + "v" }),
];

export default {
  key: "2-5",
  title: "差・和の絶対値・積の最大",
  answer: "A 10　B 9　C 18　大きい順 C＞A＞B（5）",
  view: [0, 10, 460, 340],
  steps: [
    {
      cap: "同じ6つの数から2つ選ぶよ。**A**（差の最大）、**B**（和の絶対値の最大）、**C**（積の最大）を求めて、大きい順に並べよう。",
      add: [
        seg([nx(-10.6), LY], [nx(6.6), LY], { w: 2 }), arrow([nx(6.4), LY], [nx(6.9), LY], { w: 2 }), ...ticks,
        ...NUMS.map((n) => P(nid(n), nx(n), LY, fmtN(n), "s", { size: 17, dy: 26 })),
      ],
    },
    {
      cap: "**A：差** を大きくするには、いちばん大きい数 − いちばん小さい数。数直線では、いちばん **はなれた2点の間の長さ** だよ。",
      add: [...brace(nx(-6), nx(4), 36, -1, "4 − (−6) ＝ 10", { id: "bA", c: "a", size: 16 })],
      eq: ["## A：差のもっとも大きい値", "4 − (−6) ＝ 4 ＋ 6", "＝ 10"],
    },
    {
      cap: "**ひっかけ**：4 − (−6) を 4 − 6 ＝ −2 にしないでね。**負の数をひく** のは、正の数をたすのと同じだよ。",
      hl: ["bA"],
      eq: ["// − (−6) ＝ ＋6（4 − 6 ＝ −2 は まちがい）"],
    },
    {
      cap: "**B：和の絶対値**。正と負をたすと 打ち消し合うから、**同じ符号どうし** をたそう。負どうしなら (−6)＋(−3) ＝ −9。",
      add: [
        arrow([nx(0), 118], [nx(-6), 118], { id: "b1", c: "p", w: 2.4 }), txt(nx(-3), 110, "−6", { id: "b1t", size: 15, c: "p" }),
        arrow([nx(-6), 118], [nx(-9), 118], { id: "b2", c: "p", w: 2.4 }), txt(nx(-7.5), 110, "−3", { id: "b2t", size: 15, c: "p" }),
        txt(nx(-9) - 6, 124, "−9", { id: "b3t", size: 17, c: "p", anchor: "end" }),
        ...brace(nx(-9), nx(0), 132, 1, "絶対値 9", { id: "bB", c: "p" }),
      ],
      eqClear: true,
      eq: ["## B：和の絶対値のもっとも大きい値", "負どうし：(−6)＋(−3) ＝ −9 → 9"],
    },
    {
      cap: "正どうしなら 2 ＋ 4 ＝ 6 で、絶対値は 6。9 と 6 をくらべて、**B ＝ 9** だね。",
      add: [
        arrow([nx(0), 182], [nx(2), 182], { id: "b4", c: "b", w: 2.4 }), txt(nx(1), 174, "2", { id: "b4t", size: 15, c: "b" }),
        arrow([nx(2), 182], [nx(6), 182], { id: "b5", c: "b", w: 2.4 }), txt(nx(4), 174, "4", { id: "b5t", size: 15, c: "b" }),
        txt(nx(6) + 6, 188, "6", { id: "b6t", size: 17, c: "b", anchor: "start" }),
      ],
      eq: ["正どうし：2＋4 ＝ 6 → 6", "B ＝ 9"],
    },
    {
      cap: "**C：積** を大きくするには、積を **正の数** にしたい。それは **同じ符号どうし**。負 × 負 も 正になるよ！",
      add: [txt(230, 238, "(−6) × (−3) ＝ 18", { id: "c1", size: 20, c: "p" }), txt(230, 270, "2 × 4 ＝ 8", { id: "c2", size: 20, c: "b" })],
      eqClear: true,
      eq: ["## C：積のもっとも大きい値", "負どうし：(−6)×(−3) ＝ 18", "正どうし：2×4 ＝ 8", "C ＝ 18"],
    },
    {
      cap: "**ひっかけ**：正の数どうしの 2 × 4 ＝ 8 だけ見て、C ＝ 8 にしないでね。**負 × 負** の方が大きいよ。",
      hl: ["c1"],
      eq: ["// 負 × 負 を わすれない"],
    },
    {
      cap: "3つを くらべよう。C ＝ 18、A ＝ 10、B ＝ 9。大きい順に **C ＞ A ＞ B** だね。選択肢では **5** だよ。",
      clear: true,
      add: [...bar(118, C, "C", "a", "rC"), ...bar(166, A, "A", "b", "rA"), ...bar(214, B, "B", "p", "rB")],
      eqClear: true,
      eq: ["## 大きい順", "C（18）＞ A（10）＞ B（9）", "=> A＝10　B＝9　C＝18", "=> C ＞ A ＞ B（5）"],
      fin: true,
    },
    {
      cap: "不等号は **開いている方が大きい**。3つでも C ＞ A ＞ B と、同じ向きに続けて書けるよ。A と B は 1 しか ちがわないから注意してね。",
      hl: ["rA", "rB"],
      eq: ["// A − B ＝ 10 − 9 ＝ 1"],
    },
  ],
};
