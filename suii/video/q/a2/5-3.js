// a2 ⑤ 問3：直方体を 平面APQR で切った、点E をふくむ立体の体積（過程を書く問）
//   たての辺 7, 5, 2, 4 → ななめに向かい合う辺の和が どちらも 9 → 上に 2, 4, 7, 5 の立体をのせると 高さ9 の直方体 → その半分。
//   ※ データの図の向き（おく 0.81 倍・42.5°）だと、平面APQR が ちょうど真横から見えて、A・R・P・Q が一直線に重なる。
//     そこで steps[0] はデータの図のまま、steps[1] から おくゆきを 0.5 倍・40° にした図（向き・名前・長さは同じ）で説明する。
import { P, seg, poly, txt, dot, oblique, solid } from "../../dsl.js";

const V = {
  A: [0, 0, 7], B: [6, 0, 7], C: [6, 4, 7], D: [0, 4, 7],
  E: [0, 0, 0], F: [6, 0, 0], G: [6, 4, 0], H: [0, 4, 0],
};
const BP = 2, CQ = 5, DR = 3;
const P3 = [6, 0, 7 - BP], Q3 = [6, 4, 7 - CQ], R3 = [0, 4, 7 - DR];

// ── 検算：平面 z＝7−x/3−3y/4 が A・P・Q・R を通る。体積を 数値積分でも出して 108。残りの立体は 60
const hz = (x, y) => 7 - x / 3 - (3 * y) / 4;
for (const p of [V.A, P3, Q3, R3]) if (Math.abs(hz(p[0], p[1]) - p[2]) > 1e-9) throw new Error("5-3：切り口が平面になりません");
let num = 0; const n = 200;
for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) num += hz(((i + 0.5) * 6) / n, ((j + 0.5) * 4) / n) * (6 / n) * (4 / n);
const AE = 7, PF = 7 - BP, QG = 7 - CQ, RH = 7 - DR;
if (Math.abs(num - 108) > 1e-6 || AE + QG !== 9 || PF + RH !== 9 || (6 * 4 * 9) / 2 !== 108 || (6 * 4 * (0 + CQ)) / 2 !== 60 || 108 + 60 !== 6 * 4 * 7) throw new Error("5-3：計算が合いません");

// ── steps[0]：データの図（1cm＝34。おく 20.4・18.7）。id は d〜
const prD = ([x, y, z]) => [Math.round((60 + 34 * x + 20.4 * y) * 10) / 10, Math.round((372 - 34 * z - 18.7 * y) * 10) / 10];
const dBox = solid(prD, V,
  [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "E"], ["B", "F"], ["C", "G"], ["E", "F"], ["F", "G"]],
  [["D", "H"], ["H", "E"], ["H", "G"]],
  { lp: { A: "w", B: "e", C: "ne", D: "nw", E: "sw", F: "se", G: "e", H: "w" } });
const dP = prD(P3), dQ = prD(Q3), dR = prD(R3);
const dEls = [
  ...dBox.els.map((e) => (e.t === "pt" ? { ...e, id: "d" + e.id } : { ...e, a: "d" + e.a, b: "d" + e.b, id: "d" + e.a + e.b })),
  P("dP", dP[0], dP[1], "P", "w"), P("dQ", dQ[0], dQ[1], "Q", "w"), P("dR", dR[0], dR[1], "R", "w"),
  txt(198, 153, "6 cm", { id: "dl1", size: 15 }), txt(30, 258, "7 cm", { id: "dl2", size: 15 }), txt(75, 98, "4 cm", { id: "dl3", size: 15 }),
  txt(288, 173, "2 cm", { id: "dl4", size: 15 }), txt(370, 149, "5 cm", { id: "dl5", size: 15 }), txt(161, 115, "3 cm", { id: "dl6", size: 15 }),
];
const D_IDS = dEls.map((e) => e.id);

// ── steps[1]〜：おくゆき 0.5 倍・40° の図（1cm＝30）。辺は P・Q・R で 上下に分けておく（あとで上だけ消す）
const ob = oblique(90, 372, 0.5, 40);
const pr = (p) => ob(p.map((v) => v * 30));
const box = solid(pr, { ...V, P: P3, Q: Q3, R: R3 },
  [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "E"], ["B", "P"], ["P", "F"], ["C", "Q"], ["Q", "G"], ["E", "F"], ["F", "G"]],
  [["D", "R"], ["R", "H"], ["H", "E"], ["H", "G"]],
  { lp: { A: "w", B: "e", C: "ne", D: "nw", E: "sw", F: "se", G: "e", H: "w", P: "sw", Q: "e", R: "sw" }, seg: { c: "g" }, pt: { c: "g" } });
const boxEls = box.els.map((e) => (e.t === "seg" ? { ...e, id: "e" + e.a + e.b } : e));
const q = box.pt;
const A9 = pr([0, 0, 9]), P9 = pr([6, 0, 9]), Q9 = pr([6, 4, 9]), R9 = pr([0, 4, 9]);
const UPPER = ["eAB", "eBC", "eCD", "eDA", "eBP", "eCQ", "eDR", "B", "C", "D", "l6", "l4", "l2", "l5", "l3"];

export default {
  key: "5-3",
  title: "平面で切った立体の体積",
  answer: "108 cm³",
  view: [0, 30, 410, 372],
  steps: [
    {
      cap: "直方体を、4点 A、P、Q、R を通る平面で 2つに切るよ。**点E をふくむほう**の体積を求めよう。",
      add: dEls,
    },
    {
      cap: "切り口が見やすいように、少し向きを変えた図で考えるよ。頂点の名前と 長さは 同じだよ。",
      hide: D_IDS,
      add: [
        ...boxEls,
        dot(q.P[0], q.P[1], { id: "pP", c: "g" }), dot(q.Q[0], q.Q[1], { id: "pQ", c: "g" }), dot(q.R[0], q.R[1], { id: "pR", c: "g" }),
        txt(210, 178, "6 cm", { id: "l6", size: 15, c: "g" }), txt(60, 272, "7 cm", { id: "l7", size: 15, c: "g" }), txt(101, 132, "4 cm", { id: "l4", size: 15, anchor: "end", c: "g" }),
        txt(276, 197, "2 cm", { id: "l2", size: 15, anchor: "start", c: "g" }), txt(322, 203, "5 cm", { id: "l5", size: 15, anchor: "start", c: "g" }),
        txt(142, 151, "3 cm", { id: "l3", size: 15, anchor: "start", c: "g" }),
      ],
    },
    {
      cap: "切り口は **四角形APQR**。QR と RA は うしろがわの面にあるから 点線だね。",
      add: [
        poly(["A", "P", "Q", "R"], { id: "cut", fill: "y", fo: 0.45, w: 0 }),
        seg("A", "P", { id: "cAP", w: 2.4 }), seg("P", "Q", { id: "cPQ", w: 2.4 }),
        seg("Q", "R", { id: "cQR", w: 2.4, dash: true }), seg("R", "A", { id: "cRA", w: 2.4, dash: true }),
      ],
    },
    {
      cap: "点E をふくむ立体は、切り口より**下**の部分。底面が 長方形EFGH で、たての辺が 4本ある立体だよ。",
      add: [
        poly(["A", "P", "F", "E"], { id: "low1", fill: "b", fo: 0.3, w: 0 }),
        poly(["P", "Q", "G", "F"], { id: "low2", fill: "b", fo: 0.3, w: 0 }),
      ],
    },
    {
      cap: "たての辺の長さは、AE＝7、PF＝7−2＝5、QG＝7−5＝2、RH＝7−3＝4 (cm) だね。",
      add: [
        seg("A", "E", { id: "vAE", w: 3.4 }), seg("P", "F", { id: "vPF", w: 3.4 }),
        seg("Q", "G", { id: "vQG", w: 3.4 }), seg("R", "H", { id: "vRH", w: 3.4, dash: true }),
        txt(q.P[0] + 6, 302, "5", { id: "n5", size: 17, anchor: "start" }),
        txt(q.Q[0] + 6, 309, "2", { id: "n2", size: 17, anchor: "start" }),
        txt(q.R[0] + 6, 280, "4", { id: "n4", size: 17, anchor: "start" }),
      ],
      eq: ["## たての辺", "AE ＝ 7", "PF ＝ 7 − 2 ＝ 5", "QG ＝ 7 − 5 ＝ 2", "RH ＝ 7 − 3 ＝ 4"],
    },
    {
      cap: "ななめに向かい合う辺を たすと、AE＋QG＝7＋2＝**9**、PF＋RH＝5＋4＝**9**。どちらも同じになるね！",
      hl: ["vAE", "vQG"],
      eq: ["## 向かい合う辺の和", "AE ＋ QG ＝ 7 ＋ 2 ＝ 9", "PF ＋ RH ＝ 5 ＋ 4 ＝ 9"],
    },
    {
      cap: "そこで 上に、たての辺が 2、4、7、5 の立体を のせよう。7 の上に 2、5 の上に 4、2 の上に 7、4 の上に 5 だよ。",
      hide: UPPER,
      add: [
        poly(["A", A9, P9, "P"], { id: "up1", fill: "p", fo: 0.22, w: 0 }),
        poly(["P", P9, Q9, "Q"], { id: "up2", fill: "p", fo: 0.22, w: 0 }),
        poly([A9, P9, Q9, R9], { id: "up3", fill: "p", fo: 0.22, w: 0 }),
        seg("A", A9, { id: "u1", c: "p" }), seg("P", P9, { id: "u2", c: "p" }), seg("Q", Q9, { id: "u3", c: "p" }), seg("R", R9, { id: "u4", c: "p", dash: true }),
        seg(A9, P9, { id: "u5", c: "p" }), seg(P9, Q9, { id: "u6", c: "p" }), seg(Q9, R9, { id: "u7", c: "p" }), seg(R9, A9, { id: "u8", c: "p" }),
        txt(q.A[0] - 8, 137, "2", { id: "m2", size: 17, anchor: "end", c: "p" }),
        txt(q.P[0] + 6, 167, "4", { id: "m4", size: 17, anchor: "start", c: "p" }),
        txt(q.Q[0] + 6, 173, "7", { id: "m7", size: 17, anchor: "start", c: "p" }),
        txt(q.R[0] + 6, 143, "5", { id: "m5", size: 17, anchor: "start", c: "p" }),
        txt(180, 395, "6 cm", { id: "b6", size: 15, c: "g" }), txt(300, 364, "4 cm", { id: "b4", size: 15, anchor: "start", c: "g" }),
      ],
    },
    {
      cap: "すると、たての辺は **どこも 9 cm**。底面が 6×4、高さ 9 cm の**直方体**ができたね！",
      add: [
        seg([348, q.G[1]], [348, Q9[1]], { id: "k9", c: "a", w: 2 }),
        seg([342, q.G[1]], [354, q.G[1]], { id: "k9a", c: "a", w: 2 }), seg([342, Q9[1]], [354, Q9[1]], { id: "k9b", c: "a", w: 2 }),
        txt(358, 203, "9 cm", { id: "l9", size: 16, anchor: "start", c: "a" }),
      ],
      eqClear: true,
      eq: ["## 2つ合わせると", "たての辺は どれも 7＋2＝5＋4＝9 (cm)", "→ 底面 6×4、高さ 9 cm の直方体", "6 × 4 × 9 ＝ 216"],
    },
    {
      cap: "上の立体は、E をふくむ立体を さかさまにして 鏡にうつした形。大きさは同じだから、求める体積は **半分** だよ。",
      eq: ["// 上の立体 ＝ E をふくむ立体を さかさまにして 鏡にうつした形（体積は同じ）", "## 体積", "216 ÷ 2 ＝ 108", "=> 108 cm³"],
      fin: true,
    },
    {
      cap: "**確かめ**：残りの B をふくむ立体も、上からの長さ 0、2、5、3 で 0＋5＝2＋3＝5。6×4×5÷2＝60。108＋60＝168 は もとの直方体の体積だね。",
      eq: ["## 確かめ", "B をふくむ立体 ＝ 6 × 4 × 5 ÷ 2 ＝ 60", "108 ＋ 60 ＝ 168 ＝ 6 × 4 × 7 ✓"],
    },
    {
      cap: "**答案の書き方**。まず、E をふくむ立体の たての辺の長さを、計算の式もつけて書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "点E をふくむ立体は、底面が長方形EFGH で、たての辺の長さが",
        "AE＝7 cm、PF＝7−2＝5 (cm)、QG＝7−5＝2 (cm)、RH＝7−3＝4 (cm)",
        "の立体である。",
      ],
    },
    {
      cap: "次に、2つ重ねると 高さ 9 cm の直方体になることを書いて、その半分を計算しよう。",
      eq: [
        "## 答案の書き方（2）",
        "この立体と 同じ大きさの立体を、上下さかさまに（鏡にうつした向きで）重ねる。AE の上に QG、PF の上に RH、QG の上に AE、RH の上に PF がくるようにする。",
        "たての辺は どれも 7＋2＝5＋4＝9 (cm) になり、底面 6×4、高さ 9 cm の直方体ができる。",
        "よって、求める体積は その半分で",
        "6 × 4 × 9 ÷ 2 ＝ 108 (cm³)",
        "=> 答え　108 cm³",
      ],
    },
  ],
};
