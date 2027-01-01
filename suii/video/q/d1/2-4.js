// d1 ② 問4(1)：コインのゲーム。10回投げて 表が3回のときの得点（−9点）
import { seg, path, arrow, circ, txt } from "../../dsl.js";

// ── 答えを 計算で確かめる ──
const NT = 10, NH = 3, NB = NT - NH;                   // 投げた回数・表・裏
const score = 4 * NH + -3 * NB;
const oneByOne = [...Array(NH).fill(4), ...Array(NB).fill(-3)].reduce((s, v) => s + v, 0);
if (NB !== 7 || score !== -9 || oneByOne !== -9 || -3 * NT + 7 * NH !== -9) throw new Error("答えが合わない");

// ── コイン（表＝緑、裏＝紫）──
const CR = 17;
const coin = (x, y, s, o = {}) => [circ([x, y], CR, { fill: o.c || "g", fo: 0.1, ...o }), txt(x, y + 6, s, { size: 16, ...(o.c ? { c: o.c } : {}), ...(o.id ? { id: o.id + "t" } : {}) })];
const CY = 104, cxs = (i) => 42 + 44 * i;
const coins = [];
for (let i = 0; i < NT; i++) {
  const h = i < NH;
  coins.push(...coin(cxs(i), CY, h ? "表" : "裏", { c: h ? "b" : "p", id: "k" + i }), txt(cxs(i), CY + 38, h ? "+4" : "−3", { size: 15, c: h ? "b" : "p", id: "s" + i }));
}
// かっこ（下むき・文字は下）
const brace = (x1, x2, y, s, o = {}) => [
  path(`M${x1} ${y - 6}L${x1} ${y}L${x2} ${y}L${x2} ${y - 6}`, { id: o.id, c: o.c }),
  txt((x1 + x2) / 2, y + 19, s, { size: 15, c: o.c, id: o.id ? o.id + "t" : undefined }),
];

// ── 数直線（1目もり 15。0 は x＝225）──
const U = 15, X0 = 225, LY = 270;
const nx = (n) => X0 + U * n;
const ticks = [];
for (let n = -12; n <= 14; n++) ticks.push(seg([nx(n), LY - (n % 5 ? 4 : 7)], [nx(n), LY + (n % 5 ? 4 : 7)], { w: n % 5 ? 1.2 : 1.6 }));
const A1 = 244, A2 = 216;                              // 矢印の高さ

export default {
  key: "2-4",
  title: "コインのゲームの得点",
  answer: "−9点",
  view: [0, 8, 480, 300],
  steps: [
    {
      cap: "コインを投げて、**表なら +4点**、**裏なら −3点** を たしていくゲーム。10回投げて 表が3回のとき、得点は何点かな？",
      add: [
        ...coin(48, 36, "表"), txt(74, 42, "が出たら　+4 点", { size: 17, anchor: "start" }),
        ...coin(268, 36, "裏"), txt(294, 42, "が出たら　−3 点", { size: 17, anchor: "start" }),
      ],
    },
    {
      cap: "10回のうち 表が3回。だから **裏は 10 − 3 ＝ 7回** だね。順番は関係ないから、表を先にならべたよ。",
      add: [...coins, ...brace(cxs(0) - CR, cxs(NH - 1) + CR, CY + 52, "表 3回", { id: "bH", c: "b" }), ...brace(cxs(NH) - CR, cxs(NT - 1) + CR, CY + 52, "裏 7回", { id: "bB", c: "p" })],
      together: true,
      eq: ["## 表と裏の回数", "表 3回", "裏 10 − 3 ＝ 7（回）"],
    },
    {
      cap: "**ひっかけ**：問題に書いてあるのは 表の回数だけ。裏の回数は **10 − 3** で 自分で出そう。",
      hl: ["bB"],
      eq: ["// 裏も 3回…は まちがい"],
    },
    {
      cap: "まず **表の得点**。+4点 が 3回 だから、(+4) × 3 ＝ **+12点**。数直線で 0 から右へ 12 進むよ。",
      add: [
        seg([nx(-12.6), LY], [nx(14.6), LY], { w: 2 }), arrow([nx(14.3), LY], [nx(14.9), LY], { w: 2 }), ...ticks, txt(nx(0), LY + 24, "0", { size: 16 }),
        arrow([nx(0), A1], [nx(12), A1], { id: "aH", c: "b", w: 2.6 }), txt(nx(6), A1 - 8, "+12", { id: "aHt", size: 16, c: "b" }), txt(nx(12), LY + 24, "12", { id: "l12", size: 15, c: "b" }),
      ],
      eqClear: true,
      eq: ["## 表の得点", "(+4) × 3 ＝ +12（点）"],
    },
    {
      cap: "つぎは **裏の得点**。−3点 が 7回 だから、(−3) × 7 ＝ **−21点**。12 から 左へ 21 もどるよ。",
      add: [arrow([nx(12), A2], [nx(-9), A2], { id: "aB", c: "p", w: 2.6 }), txt(nx(1.5), A2 - 8, "−21", { id: "aBt", size: 16, c: "p" }), seg([nx(12), A1], [nx(12), A2], { dash: "2 3", c: "k", w: 1.4 })],
      eq: ["## 裏の得点", "(−3) × 7 ＝ −21（点）"],
    },
    {
      cap: "2つを たすと、(+12) ＋ (−21) ＝ **−9点**。得点が マイナスに なることもあるんだね。",
      add: [seg([nx(-9), A2], [nx(-9), LY], { dash: "2 3", c: "a", w: 1.6 }), circ([nx(-9), LY], 5, { c: "a", fill: "a", fo: 1, id: "ans" }), txt(nx(-9), LY + 24, "−9", { size: 17, c: "a" })],
      eq: ["## 得点", "(+12) ＋ (−21) ＝ −9", "=> −9 点"],
      fin: true,
    },
    {
      cap: "**ひっかけ**：12 ＋ 21 ＝ 33 としないでね。裏は **−3点** だから、21点 **へる** よ。",
      hl: ["aB"],
      eq: ["// 12 ＋ 21 ＝ 33 は まちがい"],
    },
    {
      cap: "確かめ：1回ずつ たしても、4＋4＋4 で 12、そこから 3 を 7回 ひくと 12 − 21 ＝ −9。同じだね！",
      hl: ["ans"],
      eq: ["// 確かめ：(+4)＋(+4)＋(+4)＋(−3)×7", "// ＝ 12 − 21 ＝ −9 ✓"],
    },
  ],
};
