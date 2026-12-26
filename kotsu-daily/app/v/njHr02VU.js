// 1/22 初級：半径 3 cm の 円柱（高さ 10 cm）と 円すい（高さ 4 cm）を 合わせた えんぴつの形の 体積（答え 102π cm³）
import { seg, poly, path, ell, txt, dot } from "../../../suii/video/dsl.js";

// ── データの図（viewBox 0 0 379.6 215.8）と 同じ座標。1 cm ＝ 18 ──
const U = 18, r = 3, hCyl = 10, hCone = 4;
const C1 = [87.2, 92.6], C2 = [C1[0] + hCyl * U, 92.6], T = [C2[0] + hCone * U, 92.6];   // 左の底面の中心・合わせ目の中心・円すいの頂点
const RY = r * U, RX = 18;                                                               // 底面の円（たて 54、よこ 18 の だ円に 見える）
const top1 = [C1[0], C1[1] - RY], bot1 = [C1[0], C1[1] + RY], top2 = [C2[0], C2[1] - RY], bot2 = [C2[0], C2[1] + RY];
if (Math.abs(C2[0] - 267.2) > 1e-9 || Math.abs(T[0] - 339.2) > 1e-9 || Math.abs(top1[1] - 38.6) > 1e-9 || Math.abs(bot1[1] - 146.6) > 1e-9) throw new Error("1/22：図が データと ずれている");

// ── 検算（π の 係数で）：底面積 9、円柱 90、円すい 12、合計 102。数値でも 円すいを 輪切りに して たしてみる ──
const base = r * r, vCyl = base * hCyl, vCone = (base * hCone) / 3;
let slices = 0; const n = 20000;
for (let i = 0; i < n; i++) { const h = ((i + 0.5) * hCone) / n, rr = r * (1 - h / hCone); slices += rr * rr * (hCone / n); }
if (base !== 9 || vCyl !== 90 || vCone !== 12 || vCyl + vCone !== 102 || Math.abs(slices - 12) > 1e-6) throw new Error("1/22：計算が 合いません");

const front = (c, o = {}) => ell(c, RX, RY, 90, 270, o);                 // 左半分（実線）
const back = (c, o = {}) => ell(c, RX, RY, 270, 90, { dash: true, w: 1.3, ...o }); // 右半分（点線）
const cylD = `M${top1[0]} ${top1[1]}L${top2[0]} ${top2[1]}L${bot2[0]} ${bot2[1]}L${bot1[0]} ${bot1[1]}A${RX} ${RY} 0 0 1 ${top1[0]} ${top1[1]}Z`;
const tick = (x, o = {}) => seg([x, 163.7], [x, 172.7], { w: 1.2, ...o });

export default {
  key: "2027-01-22-1",
  title: "えんぴつの形の体積",
  answer: "102π cm³",
  view: [0, 0, 380, 216],
  steps: [
    {
      cap: "えんぴつの形の立体だね。底面の半径 3 cm の **円柱** と、同じ底面の **円すい** を 合わせた形。体積を求めよう。",
      add: [
        front(C1), back(C1), front(C2), back(C2),
        seg(top1, top2), seg(bot1, bot2), seg(top2, T), seg(bot2, T),
        seg(C1, top1, { dash: true, w: 1.2 }), dot(C1[0], C1[1], { r: 2.6 }), txt(37.2, 72, "3 cm", { size: 18 }),
        seg(C2, T, { dash: true, w: 1.2 }), dot(C2[0], C2[1], { r: 2.6 }),
        seg([C1[0], 152], [C1[0], 174.5], { dash: true, w: 1 }), seg([C2[0], 152], [C2[0], 174.5], { dash: true, w: 1 }), seg([T[0], 98], [T[0], 174.5], { dash: true, w: 1 }),
        seg([C1[0], 168.2], [C2[0], 168.2], { w: 1.2 }), tick(C1[0]), tick(C2[0]), txt(177.2, 191, "10 cm", { size: 18 }),
        seg([C2[0], 168.2], [T[0], 168.2], { w: 1.2 }), tick(T[0]), txt(303.2, 191, "4 cm", { size: 18 }),
      ],
    },
    {
      cap: "知っている立体に **分けて** 考えよう。左が 円柱（高さ 10 cm）、右が 円すい（高さ 4 cm）。2つの体積を たせば いいね。",
      add: [
        path(cylD, { id: "fCyl", fill: "b", fo: 0.2, w: 0 }),
        poly([top2, T, bot2], { id: "fCone", fill: "p", fo: 0.28, w: 0 }),
        txt(177.2, 80, "円柱", { id: "nCyl", size: 18, c: "b" }),
        txt(314, 46, "円すい", { id: "nCone", size: 16, c: "p", anchor: "start" }),
      ],
      together: true,
      eq: ["## 2つに 分ける", "体積 ＝ 円柱 ＋ 円すい"],
    },
    {
      cap: "どちらも 底面は 半径 3 cm の 円。**底面積** は π × 3² ＝ **9π** cm² だよ。",
      add: [ell(C2, RX, RY, 0, 360, { id: "bs", fill: "y", fo: 0.35, c: "y", w: 2.4 })],
      eq: ["## 底面積（半径 3 cm）", "π × 3^{2} ＝ 9π (cm²)"],
    },
    {
      cap: "円柱の体積は **底面積 × 高さ**。9π × 10 ＝ **90π** cm³ だね。",
      hide: ["bs"],
      add: [path(cylD, { id: "oCyl", c: "y", w: 3 })],
      hl: ["nCyl"],
      eq: ["## 円柱（高さ 10 cm）", "9π × 10 ＝ 90π (cm³)"],
    },
    {
      cap: "円すいの体積は **[[1|3]] × 底面積 × 高さ**。[[1|3]] × 9π × 4 ＝ **12π** cm³ だよ。",
      hide: ["oCyl"],
      add: [poly([top2, T, bot2], { id: "oCone", c: "y", w: 3 })],
      hl: ["nCone"],
      eq: ["## 円すい（高さ 4 cm）", "[[1|3]] × 9π × 4 ＝ 12π (cm³)"],
    },
    {
      cap: "ここが**ひっかけ**！ [[1|3]] を わすれると 9π × 4 ＝ 36π で まちがい。円すいは、同じ底面・同じ高さの 円柱の [[1|3]] だよ。",
      hl: ["oCone"],
      eq: ["// [[1|3]] を わすれて 9π × 4 ＝ 36π は まちがい"],
    },
    {
      cap: "2つを たして 90π ＋ 12π ＝ **102π** cm³。π は 文字と 同じように あつかって まとめよう。",
      add: [
        path(`M${top1[0]} ${top1[1]}L${top2[0]} ${top2[1]}L${T[0]} ${T[1]}L${bot2[0]} ${bot2[1]}L${bot1[0]} ${bot1[1]}A${RX} ${RY} 0 0 1 ${top1[0]} ${top1[1]}Z`, { id: "all", c: "a", w: 3 }),
      ],
      hide: ["oCone"],
      eq: ["## 合わせる", "90π ＋ 12π ＝ 102π", "=> 102π cm³"],
      fin: true,
    },
  ],
};
