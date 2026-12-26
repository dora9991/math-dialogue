// 1/21 初級：10人の 本の冊数 7,3,12,5,8,3,10,6,4,9 の 中央値（偶数個 → まん中の 2つの 平均。答え 6.5冊）
import { poly, txt, seg, arrow, path } from "../../../suii/video/dsl.js";

// ── データと 検算：小さい順 → 5番目と 6番目の 平均。平均値・最頻値も 出しておく ──
const DATA = [7, 3, 12, 5, 8, 3, 10, 6, 4, 9];
const SORTED = [...DATA].sort((a, b) => a - b);
const med = (SORTED[4] + SORTED[5]) / 2, mean = DATA.reduce((s, v) => s + v, 0) / DATA.length;
const wrong = (DATA[4] + DATA[5]) / 2;   // 並べかえずに まん中の 2つを 使った まちがい
if (DATA.length !== 10 || SORTED.join() !== "3,3,4,5,6,7,8,9,10,12" || med !== 6.5 || mean !== 6.7 || wrong !== 5.5) throw new Error("1/21：計算が 合いません");

// ── カード（1つ 38×38、44 ずつ ならべる） ──
const W = 38, PITCH = 44, X0 = 12;
const bx = (i) => X0 + i * PITCH;
const box = (i, y, o = {}) => poly([[bx(i), y], [bx(i) + W, y], [bx(i) + W, y + W], [bx(i), y + W]], { w: 1.6, ...o });
const num = (i, y, v, o = {}) => txt(bx(i) + W / 2, y + 27, String(v), { size: 20, ...o });
const Y1 = 36, Y2 = 122;                                  // 上の段（もとの順）・下の段（小さい順）
const MIDX = (bx(4) + W + bx(5)) / 2;                     // 5番目と 6番目の あいだ

export default {
  key: "2027-01-21-1",
  title: "10人の中央値",
  answer: "6.5冊",
  view: [0, 0, 460, 230],
  steps: [
    {
      cap: "10人が 借りた 本の冊数の **中央値** を求めるよ。中央値は、データを **小さい順に** 並べたときの まん中の値だよ。",
      add: [
        txt(X0, 26, "借りた冊数（もとの順）", { size: 15, anchor: "start" }),
        ...DATA.map((v, i) => box(i, Y1)), ...DATA.map((v, i) => num(i, Y1, v)),
      ],
      together: true,
      eq: ["## 中央値 ＝ まん中の値", "// データを 小さい順に 並べてから"],
    },
    {
      cap: "まず **小さい順に** 並べかえよう。3 が 2つ あるのを 落とさないでね。並べたら 10個 あるか 数えて 確かめよう。",
      add: [
        txt(X0, 112, "小さい順に 並べる", { size: 15, anchor: "start", c: "b" }),
        ...SORTED.map((v, i) => box(i, Y2, { id: "s" + i })), ...SORTED.map((v, i) => num(i, Y2, v, { c: "g", id: "n" + i })),
        ...SORTED.map((v, i) => txt(bx(i) + W / 2, 180, String(i + 1), { size: 14, c: "k", id: "o" + i })),
      ],
      together: true,
      eq: ["## 小さい順", "3, 3, 4, 5, 6, 7, 8, 9, 10, 12", "// 下の 小さな数字は 何番目か"],
    },
    {
      cap: "データは **10個（偶数個）**。まん中で 5個ずつに 分けると、まん中に ちょうど 1つの値は ないね。",
      add: [
        seg([MIDX, Y2 - 8], [MIDX, 186], { id: "mid", dash: true, w: 2.4 }),
        path(`M${bx(0)} 190L${bx(0)} 196L${bx(4) + W} 196L${bx(4) + W} 190`, { id: "brL", w: 1.6 }),
        path(`M${bx(5)} 190L${bx(5)} 196L${bx(9) + W} 196L${bx(9) + W} 190`, { id: "brR", w: 1.6 }),
        txt((bx(0) + bx(4) + W) / 2, 218, "5個", { size: 16, id: "h1" }), txt((bx(5) + bx(9) + W) / 2, 218, "5個", { size: 16, id: "h2" }),
      ],
      eq: ["10個 → 5個 ＋ 5個"],
    },
    {
      cap: "偶数個の ときは、まん中の 2つ、**5番目と 6番目の 平均** が 中央値だよ。5番目は 6、6番目は 7 だね。",
      add: [
        poly([[bx(4), Y2], [bx(5) + W, Y2], [bx(5) + W, Y2 + W], [bx(4), Y2 + W]], { id: "two", fill: "y", fo: 0.3, w: 0 }),
      ],
      hl: ["s4", "s5"],
      eq: ["## 5番目と 6番目の 平均", "(6 ＋ 7) ÷ 2", "＝ 13 ÷ 2", "＝ 6.5"],
    },
    {
      cap: "ここが**ひっかけ**！ 並べかえないで、もとの順の まん中の 8 と 3 を 使うと 5.5。これは まちがいだよ。",
      add: [
        poly([[bx(4), Y1], [bx(5) + W, Y1], [bx(5) + W, Y1 + W], [bx(4), Y1 + W]], { id: "bad", fill: "k", fo: 0.35, w: 0 }),
        txt(bx(9) + W, Y1 - 10, "(8＋3)÷2 は まちがい", { id: "badt", size: 15, c: "k", anchor: "end" }),
      ],
      eq: ["// 並べかえずに (8 ＋ 3) ÷ 2 ＝ 5.5 は まちがい"],
    },
    {
      cap: "中央値は **6.5冊**。データに ない値に なっても いいんだよ。ちなみに 平均値は 67÷10＝6.7冊、最頻値は 3冊 だね。",
      hide: ["bad", "badt"],
      add: [
        arrow([MIDX, 84], [MIDX, Y2 - 10], { id: "ar", c: "a", w: 2.6 }),
        txt(MIDX + 10, 101, "中央値 6.5", { id: "ansT", size: 17, c: "a", anchor: "start" }),
      ],
      eq: ["=> 中央値 6.5冊", "// 平均値 67 ÷ 10 ＝ 6.7（冊）、最頻値 3冊"],
      fin: true,
    },
  ],
};
