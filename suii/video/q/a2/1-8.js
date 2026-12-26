// a2 ① 問8：120cm の板2枚と a cm の板3枚を b cm ずつ重ねてつなぐ（4択）
import { seg, poly, arrow, txt } from "../../dsl.js";

// 板の図（横から見た図）：120cm → 130、a cm → 85、重なり b → 22 の長さでかく
const LEN = [130, 130, 85, 85, 85], LAB = ["120cm", "120cm", "a cm", "a cm", "a cm"], OV = 22, H = 28;
const xs = [];
LEN.reduce((x, w) => { xs.push(x); return x + w - OV; }, 17);
const yTop = (i) => (i % 2 ? 92 : 64);                           // 上下に ずらして重ねる
const boards = LEN.map((w, i) => poly([[xs[i], yTop(i)], [xs[i] + w, yTop(i)], [xs[i] + w, yTop(i) + H], [xs[i], yTop(i) + H]], { id: "b" + i, c: "g" }));
// 名前は、板の 重なっていない所の まん中に
const blabs = LEN.map((w, i) => txt(xs[i] + (i ? OV : 0) / 2 + w / 2 - (i < 4 ? OV : 0) / 2, yTop(i) + 20, LAB[i], { id: "bl" + i, size: 16, c: "g" }));
const ov = [1, 2, 3, 4].map((i) => [xs[i], xs[i] + OV]);         // 重なりの x の範囲
const X0 = xs[0], X1 = xs[4] + LEN[4];                           // 長い板の 左はし・右はし
const DY = 176;                                                  // 全体の長さの線

export default {
  key: "1-8",
  title: "重ねてつないだ板の長さ",
  answer: "2（240＋3a−4b）",
  view: [0, 0, 460, 222],
  steps: [
    {
      cap: "120cm の板 2枚と、a cm の板 3枚を、少しずつ重ねて つなぐよ。横から見た図に かくと、こうなるね。",
      add: [
        ...boards, ...blabs,
        seg([X0, 92], [X0, DY + 8], { id: "g0", dash: true, c: "k" }),
        seg([X1, 92], [X1, DY + 8], { id: "g1", dash: true, c: "k" }),
        arrow([(X0 + X1) / 2, DY], [X0, DY], { id: "d0", c: "g" }),
        arrow([(X0 + X1) / 2, DY], [X1, DY], { id: "d1", c: "g" }),
        txt((X0 + X1) / 2, DY + 24, "長い板の長さは？", { id: "dl", size: 17, c: "g" }),
      ],
      together: true,
    },
    {
      cap: "まず、5枚の板の長さを ぜんぶ たすと、120×2＋a×3＝240＋3a だね。",
      hl: ["b0", "b1", "b2", "b3", "b4"],
      eq: ["## 板の長さの合計", "120×2 ＋ a×3 ＝ 240＋3a"],
    },
    {
      cap: "でも、重なった部分は **2回 数えている**ね。つなぎ目 1か所ごとに、b cm ずつ ひかないといけないよ。",
      add: ov.flatMap(([a, b], k) => [
        poly([[a, 58], [b, 58], [b, 126], [a, 126]], { id: "o" + k, fill: "y", fo: 0.5, w: 0, c: "y" }),
        txt((a + b) / 2, 146, "b", { id: "ob" + k, size: 18 }),
      ]),
      together: true,
      eq: ["## つなぎ目の分をひく", "// つなぎ目 1か所で b cm 短くなる"],
    },
    {
      cap: "つなぎ目は いくつかな？ 板が 5枚だと、つなぎ目は 5−1＝**4か所** だね。",
      add: ov.map(([a, b], k) => txt((a + b) / 2, 48, "①②③④"[k], { id: "on" + k, size: 19 })),
      eq: ["つなぎ目の数 ＝ 5 − 1 ＝ 4（か所）"],
    },
    {
      cap: "**ひっかけ**！ 板の枚数と同じ 5か所や、a cm の板の数の 3か所と まちがえやすいよ。図で 数えて確かめよう。",
      hl: ["on0", "on1", "on2", "on3"],
      eq: ["// 板 5枚 → つなぎ目は {{4か所}}（5か所ではない）"],
    },
    {
      cap: "だから、長い板の長さは、240＋3a から 4か所分の 4b をひいて、240＋3a−4b になるよ。",
      hide: ["dl"],
      add: [txt((X0 + X1) / 2, DY + 26, "240＋3a−4b", { id: "ans", size: 24, c: "a" })],
      eq: ["## 長い板の長さ", "(240＋3a) − b×4 ＝ 240＋3a−4b"],
    },
    {
      cap: "選択肢を見よう。1 は つなぎ目が 3か所、3 は 5か所、4 は 120cm の板が 1枚分だけ。正しいのは **2** だね。",
      eq: ["## 選択肢を確かめる", "1　240＋3a−3b　×（3か所）", "2　240＋3a−4b　{{○}}", "3　240＋3a−5b　×（5か所）", "4　120＋3a−4b　×（120 が1枚分）", "=> 2（240＋3a−4b）"],
      fin: true,
    },
  ],
};
