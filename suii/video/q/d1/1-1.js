// d1 ① 問1：40から50までの整数のうち、素数をすべて答える（1つずつ ふるいにかける）
import { seg, poly, circ, txt } from "../../dsl.js";

// ── 40〜50 のマス（上の段 40〜45、下の段 46〜50）──────────────
const CWD = 62, CH = 54, X0 = 34, TOP = [30, 142];
const pos = (n) => (n <= 45 ? { c: n - 40, r: 0 } : { c: n - 46, r: 1 });
const cx = (n) => X0 + CWD * pos(n).c + CWD / 2;
const top = (n) => TOP[pos(n).r];
const cy = (n) => top(n) + CH / 2;
const NUMS = [];
for (let n = 40; n <= 50; n++) NUMS.push(n);
const cell = (n) => poly([[cx(n) - CWD / 2, top(n)], [cx(n) + CWD / 2, top(n)], [cx(n) + CWD / 2, top(n) + CH], [cx(n) - CWD / 2, top(n) + CH]], { id: "b" + n, c: "g", w: 1.6 });
const num = (n) => txt(cx(n), cy(n) + 9, String(n), { id: "n" + n, size: 26, c: "g" });
// 消す印（ななめの線）と、その下の わけ
const cross = (n) => seg([cx(n) - 22, cy(n) + 19], [cx(n) + 22, cy(n) - 19], { id: "x" + n, c: "p", w: 3 });
const why = (n, s) => txt(cx(n), top(n) + CH + 22, s, { id: "w" + n, size: 15, c: "p" });
const ok = (n) => circ([cx(n), cy(n)], 23, { id: "o" + n, c: "a", w: 2.8 });

// 答えの検算（データの正解 41, 43, 47）
const isPrime = (n) => n > 1 && [...Array(n).keys()].slice(2).every((d) => n % d);
if (NUMS.filter(isPrime).join(",") !== "41,43,47") throw new Error("答えが合わない");

const EVEN = [40, 42, 44, 46, 48, 50];

export default {
  key: "1-1",
  title: "40から50までの素数",
  answer: "41、43、47",
  view: [0, 0, 440, 246],
  steps: [
    {
      cap: "40から50までの整数から、**素数** を すべて さがすよ。素数は、1 と その数自身のほかに 約数がない数だね。",
      add: [...NUMS.map(cell), ...NUMS.map(num)],
      together: true,
      eq: ["// 素数：約数が 1 と その数自身 だけ の数"],
    },
    {
      cap: "まず **2の倍数**（偶数）を 消そう。40、42、44、46、48、50 は 2 でわりきれるから、素数ではないね。",
      add: EVEN.flatMap((n) => [cross(n), why(n, "2×" + n / 2)]),
      eq: ["## ① 2 の倍数を消す", "40, 42, 44, 46, 48, 50"],
    },
    {
      cap: "のこりは 41、43、45、47、49。45 は 一の位が 5 だから **5の倍数**。45＝5×9 で、素数ではないよ。",
      add: [cross(45), why(45, "5×9")],
      eq: ["## ② のこりを 3・5・7 でわってみる", "45 ＝ 5 × 9"],
    },
    {
      cap: "**ひっかけ**！ 49 は 素数に見えるけど、49＝7×7。7 でわりきれるから、素数ではないよ。",
      add: [cross(49), why(49, "7×7")],
      eq: ["49 ＝ 7 × 7　← {{素数ではない}}"],
    },
    {
      cap: "のこった 41、43、47 を 確かめよう。3 でわっても 7 でわっても、あまりが出る。2 や 5 でも わりきれないね。",
      hl: ["n41", "n43", "n47"],
      eq: ["## ③ のこりを確かめる", "41 ÷ 3 ＝ 13 あまり 2、41 ÷ 7 ＝ 5 あまり 6", "43 ÷ 3 ＝ 14 あまり 1、43 ÷ 7 ＝ 6 あまり 1", "47 ÷ 3 ＝ 15 あまり 2、47 ÷ 7 ＝ 6 あまり 5"],
    },
    {
      cap: "41、43、47 は、1 と その数自身でしか わりきれない。だから、素数は **41、43、47** の 3つ だね。",
      add: [ok(41), ok(43), ok(47)],
      eq: ["=> 41、43、47"],
      fin: true,
    },
  ],
};
