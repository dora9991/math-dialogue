// 1/28 上級（⑤）：円すいの容器（半径9・高さ8）の水を 半径6の円柱にうつし、半径6の鉄の球を入れる → 水の深さ（答え 14 cm）
//   水 216π → 深さ 6 cm（球の高さ 12 より低い）。球 288π。全部しずむとして (216π＋288π)÷36π＝14 ≧ 12 → 合う。
//   確かめ：球の分だけ 288π÷36π＝8 cm 上がる → 6＋8＝14。
import { P, seg, poly, txt, ell, circ, dot } from "../../../suii/video/dsl.js";

// ── データの図と同じ（1 cm＝10）。円すい：頂点 (132,190)、底面の中心 (132,110)。円柱：底の中心 (316,190)、上の中心 (316,38)
const U = 10, K = { x: 132, top: 110, ap: 190, rx: 9 * U, ry: 16 }, Cy = { x: 316, bot: 190, top: 38, rx: 6 * U, ry: 12 }, S0 = [316, 130];
const ep = (cx, cy, rx, ry, a) => [Math.round((cx + rx * Math.cos((a * Math.PI) / 180)) * 10) / 10, Math.round((cy - ry * Math.sin((a * Math.PI) / 180)) * 10) / 10];
const arcPts = (cx, cy, rx, ry, a0, a1, n = 36) => Array.from({ length: n + 1 }, (_, i) => ep(cx, cy, rx, ry, a0 + ((a1 - a0) * i) / n));
// 円柱の水（深さ h cm）：側面の長方形 ＋ 底の手前半分 ＋ 水面の おく半分
const waterPts = (h) => { const L = Cy.bot - h * U; return [[Cy.x - Cy.rx, L], ...arcPts(Cy.x, Cy.bot, Cy.rx, Cy.ry, 180, 360), ...arcPts(Cy.x, L, Cy.rx, Cy.ry, 0, 180)]; };
const W = "#7cc4f0";
const water = (h, id) => [
  poly(waterPts(h), { id, fill: W, fo: 0.38, w: 0 }),
  ell([Cy.x, Cy.bot - h * U], Cy.rx, Cy.ry, 0, 360, { id: id + "s", c: W, w: 2 }),
];
const dim = (x, y1, y2, label, id, c = "b") => [
  seg([x, y1], [x, y2], { id: id + "a", c, w: 1.6 }), seg([x - 5, y1], [x + 5, y1], { id: id + "b", c, w: 1.6 }), seg([x - 5, y2], [x + 5, y2], { id: id + "c", c, w: 1.6 }),
  txt(x + 7, (y1 + y2) / 2 + 5, label, { id: id + "t", size: 15, anchor: "start", c }),
];

// ── 検算
const vWater = (1 / 3) * 81 * 8, base = 36, vBall = (4 / 3) * 216;           // π を はぶいた 体積
const h0 = vWater / base, h = (vWater + vBall) / base;
if (vWater !== 216 || h0 !== 6 || vBall !== 288 || h !== 14 || !(h >= 12) || h0 + vBall / base !== 14 || S0[1] + 6 * U !== Cy.bot) throw new Error("1/28：計算が合いません");

const fig = [
  // 図1：円すい
  ell([K.x, K.top], K.rx, K.ry, 0, 360, { w: 1.6 }),
  seg([K.x, K.ap], [K.x - K.rx, K.top], { w: 1.7 }), seg([K.x, K.ap], [K.x + K.rx, K.top], { w: 1.7 }),
  seg([K.x, K.top], [K.x + K.rx, K.top], { dash: true, w: 1.2 }), seg([K.x, K.ap], [K.x, K.top], { dash: true, w: 1.2 }),
  dot(K.x, K.top, { r: 2.4 }),
  txt(177, 89, "9 cm", { size: 14 }), txt(113, 155, "8 cm", { size: 14 }), txt(132, 210, "図1", { size: 15 }),
  // 図2：円柱と球
  ell([Cy.x, Cy.bot], Cy.rx, Cy.ry, 180, 360, { w: 1.6 }), ell([Cy.x, Cy.bot], Cy.rx, Cy.ry, 0, 180, { w: 1.6, dash: true }),
  seg([Cy.x - Cy.rx, Cy.bot], [Cy.x - Cy.rx, Cy.top], { w: 1.7 }), seg([Cy.x + Cy.rx, Cy.bot], [Cy.x + Cy.rx, Cy.top], { w: 1.7 }),
  ell([Cy.x, Cy.top], Cy.rx, Cy.ry, 0, 360, { w: 1.4 }),
  circ(S0, 6 * U, { id: "sph", w: 1.6 }), seg(S0, [S0[0] + 6 * U, S0[1]], { id: "sr", dash: true, w: 1.2 }), dot(S0[0], S0[1], { id: "sc", r: 2.4 }),
  txt(346, 125, "6 cm", { id: "sl", size: 14 }), txt(316, 220, "図2", { size: 15 }),
];

export default {
  key: "2027-01-28-3",
  title: "円すいの水と鉄の球",
  answer: "14 cm",
  view: [24, 22, 420, 204],
  steps: [
    {
      cap: "円すいの容器（図1）の 水を 全部、底面の 半径 6 cm の 円柱の容器（図2）に うつし、半径 6 cm の 鉄の球を 入れる。**水の深さ** は？",
      add: fig,
    },
    {
      cap: "まず 水の 体積。円すいは [[1|3]]×底面積×高さ だから、[[1|3]]×π×9^{2}×8＝**216π** だね。",
      add: [poly([[K.x, K.ap], ...arcPts(K.x, K.top, K.rx, K.ry, 0, 180)], { id: "wc", fill: W, fo: 0.4, w: 0 })],
      eq: ["## 水の体積（図1）", "[[1|3]] × π × 9^{2} × 8 ＝ 216π (cm³)"],
    },
    {
      cap: "この水を 円柱に うつす。底面積は π×6^{2}＝36π だから、深さは 216π÷36π＝**6 cm** だよ。",
      hide: ["wc", "sph", "sr", "sc", "sl"],
      add: [...water(6, "w6"), ...dim(390, Cy.bot, Cy.bot - 6 * U, "6 cm", "d6")],
      eq: ["## 円柱に うつす", "底面積 π × 6^{2} ＝ 36π", "深さ 216π ÷ 36π ＝ 6 (cm)"],
    },
    {
      cap: "球の 高さ（直径）は 12 cm。深さ 6 cm より 高いから、上が 水から 出そう…？ でも 球を 入れると **水面が 上がる** よ。",
      add: [circ(S0, 6 * U, { id: "sph2", w: 2.2 }), seg(S0, [S0[0] + 6 * U, S0[1]], { id: "sr2", dash: true, w: 1.2 }), txt(346, 125, "6", { id: "sl2", size: 15 }),
        ...dim(246, Cy.bot, Cy.bot - 12 * U, "", "d12", "p"), txt(240, 155, "12 cm", { id: "d12x", size: 15, anchor: "end", c: "p" })],
      eqClear: true,
      eq: ["## 球の高さ", "6 × 2 ＝ 12 (cm)", "// 6 cm ＜ 12 cm …球の上は 水から 出る？"],
    },
    {
      cap: "そこで「球が 水の中に **全部 しずむ**」と 考えて 深さを 出そう。あとで 本当に しずむか 確かめるよ。",
      eq: ["## 考え方", "球が 全部 しずむと する", "→ 深さを 出して、12 cm 以上か 確かめる"],
    },
    {
      cap: "球の 体積は [[4|3]]π×6^{3}＝**288π**。水と 球を 合わせると 216π＋288π＝504π だね。",
      eqClear: true,
      eq: ["## 球の体積", "[[4|3]] × π × 6^{3} ＝ 288π (cm³)", "水 ＋ 球 ＝ 216π ＋ 288π ＝ 504π"],
    },
    {
      cap: "全部 しずむなら、水面より 下は 水と 球で いっぱい。深さは 504π÷36π＝**14 cm** だよ。",
      hide: ["w6", "w6s", "d6a", "d6b", "d6c", "d6t"],
      add: [...water(14, "w14"), ...dim(390, Cy.bot, Cy.bot - 14 * U, "14 cm", "d14", "a")],
      eq: ["深さ 504π ÷ 36π ＝ 14 (cm)"],
    },
    {
      cap: "14 cm は 球の 高さ 12 cm より 高い。だから 球は 本当に 全部 しずんでいて、問題に 合う。答えは **14 cm**。",
      hl: ["d14t", "d12x"],
      eq: ["// 14 ＞ 12 → 球は 全部 しずむ（合う）", "=> 14 cm"],
      fin: true,
    },
    {
      cap: "**確かめ**：球の 体積 288π の 分だけ 水面が 上がる。288π÷36π＝8 cm 上がって、6＋8＝14 cm。同じだね！",
      hide: ["d12a", "d12b", "d12c", "d12t", "d12x"],
      add: [...dim(246, Cy.bot - 6 * U, Cy.bot - 14 * U, "", "d8", "n"), txt(240, 76, "＋8 cm", { id: "d8x", size: 15, anchor: "end", c: "n" })],
      eqClear: true,
      eq: ["## 確かめ", "上がる 高さ 288π ÷ 36π ＝ 8 (cm)", "6 ＋ 8 ＝ 14 ✓"],
    },
    {
      cap: "**ひっかけ**：はじめの 深さ 6 cm だけ 見て「球の 上半分が 出る」と しないでね。最後に 12 cm と くらべて 確かめよう。",
      eq: ["// 深さが 12 cm より 低く 出たら、球の 一部が 水から 出ている（この 計算は 使えない）"],
    },
    {
      cap: "**答案の書き方**。まず 水と 球の 体積、うつした ときの 深さを 書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "円すいの容器の水の体積は [[1|3]]×π×9^{2}×8＝216π (cm³)",
        "円柱の容器にうつすと、深さは 216π÷(π×6^{2})＝6 (cm) で、球の高さ 12 cm より低い。",
        "鉄の球の体積は [[4|3]]π×6^{3}＝288π (cm³)",
      ],
    },
    {
      cap: "「全部 しずむと すると」と 書いて 深さを 出し、12 cm と くらべて「問題に 合う」と 書けば 完成だよ。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "球が水の中に全部しずむとすると、水と球の体積の合計は 216π＋288π＝504π (cm³) で、水の深さは",
        "504π÷(π×6^{2})＝14 (cm)",
        "これは 球の高さ 12 cm より高いので、球は全部しずんでいて、問題に合う。",
        "=> 答え　14 cm",
      ],
    },
  ],
};
