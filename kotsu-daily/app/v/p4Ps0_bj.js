// 1/27 上級（④）：A(0,6)・B(12,0)、線分AB上の点P で △OAP：△OBP＝1：2。y＝a/x が P と Q（x＝8）を通る → △OPQ（答え 12 cm²）
//   △OAB＝36 → △OAP＝12・△OBP＝24。底辺OA（高さ＝Pのx座標）・底辺OB（高さ＝Pのy座標）で P(4,4)。a＝16、Q(8,2)。
//   △OPQ＝△OAB−△OAP−△OBQ＝36−12−12＝12。確かめ：△OBP−△OBQ＝24−12＝12。
import { P, seg, poly, txt, arrow, rt } from "../../../suii/video/dsl.js";

// ── 座標平面（データの図と同じ：原点 (52.4, 210.8)、1目もり＝22）
const s = 22, ox = 52.4, oy = 210.8;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
const hyp = (a, x0, x1, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, a / x); });

// ── 検算：P(4,4)・Q(8,2) が 線分AB（y＝6−x/2）上、a＝16。△OPQ（くつひも）＝12
const OAB = (12 * 6) / 2, OAP = OAB / 3, OBP = (OAB * 2) / 3;
const p = (2 * OAP) / 6, qy = (2 * OBP) / 12, a = p * qy, Qy = a / 8;
const onAB = (x, y) => Math.abs(y - (6 - x / 2)) < 1e-9;
const tri = (u, v, w) => Math.abs((v[0] - u[0]) * (w[1] - u[1]) - (w[0] - u[0]) * (v[1] - u[1])) / 2;
const OPQ = tri([0, 0], [p, qy], [8, Qy]);
if (p !== 4 || qy !== 4 || a !== 16 || Qy !== 2 || !onAB(p, qy) || !onAB(8, Qy) || OPQ !== 12 || OAB - OAP - (12 * Qy) / 2 !== 12 || OBP - (12 * Qy) / 2 !== 12) throw new Error("1/27：計算が合いません");

const base = [
  arrow([26, oy], [364.8, oy], { w: 1.6 }), txt(358.8, oy + 21, "x", { size: 17 }),
  arrow([ox, 237.2], [ox, 26], { w: 1.6 }), txt(38.4, 37, "y", { size: 17 }),
  P("O", ox, oy, "O", "sw", { dot: false }),
  poly(hyp(16, 1.95, 14.2), { close: false, id: "cur" }),
  seg(pt(0, 6), pt(12, 0), { id: "AB" }),
  P("A", X(0), Y(6), "A", "e", { dx: 12, dy: 3 }), P("B", X(12), Y(0), "B", "n", { dy: -8 }),
  P("P", X(4), Y(4), "P", "ne"), P("Q", X(8), Y(2), "Q", "ne"),
  seg("Q", pt(8, 0), { dash: true, w: 1.3 }),
  txt(X(12), oy + 19, "12", { size: 15 }), txt(X(8), oy + 19, "8", { size: 15 }), txt(ox - 13, Y(6) + 5, "6", { size: 15 }),
];

export default {
  key: "2027-01-27-3",
  title: "線分ABとグラフの交点",
  answer: "12 cm²",
  view: [0, 16, 392, 240],
  steps: [
    {
      cap: "線分AB上の点P で △OAP：△OBP＝1：2。反比例 y＝[[a|x]] は P と Q（x 座標 8）を 通る。**△OPQ の面積** を 求めよう。",
      add: base,
    },
    {
      cap: "まず △OAB＝[[1|2]]×12×6＝36。OP で 分けた △OAP と △OBP が 1：2 だから、△OAP＝12、△OBP＝24 だね。",
      add: [
        poly(["O", "A", "P"], { id: "fOAP", fill: "b", fo: 0.35, w: 0 }), poly(["O", "P", "B"], { id: "fOBP", fill: "p", fo: 0.35, w: 0 }),
        seg("O", "P", { id: "OP", w: 2.4 }),
        txt(X(1.1), Y(4.5) + 5, "12", { id: "l12", size: 16 }), txt(X(5.4), Y(1.3) + 5, "24", { id: "l24", size: 16 }),
      ],
      eq: ["## 面積を 1：2 に 分ける", "△OAB ＝ [[1|2]] × 12 × 6 ＝ 36", "△OAP ＝ 36 × [[1|3]] ＝ 12", "△OBP ＝ 36 × [[2|3]] ＝ 24"],
    },
    {
      cap: "P(p, q) と おくよ。△OAP は 底辺を **OA＝6** と みると、高さは P から y軸までの きょり。P の **x 座標 p** だね。",
      add: [seg("P", pt(0, 4), { id: "hp", w: 3 }), rt(pt(0, 4), "O", "P", { id: "rp" }), txt(X(2), Y(4) + 19, "p", { id: "lp", size: 17 })],
      hl: ["fOAP"],
      eqClear: true,
      eq: ["## 点P の座標", "P(p, q) とする", "△OAP：[[1|2]] × 6 × p ＝ 12　p ＝ 4"],
    },
    {
      cap: "△OBP は 底辺を **OB＝12** と みると、高さは P の **y 座標 q**。[[1|2]]×12×q＝24 で q＝4。**P(4, 4)** だね。",
      add: [seg("P", pt(4, 0), { id: "hq", w: 3 }), rt(pt(4, 0), "O", "P", { id: "rq" }), txt(X(4) + 7, Y(2) + 5, "q", { id: "lq", size: 17, anchor: "start" }), txt(X(4), oy + 19, "4", { id: "x4", size: 15 })],
      hl: ["fOBP"],
      eq: ["△OBP：[[1|2]] × 12 × q ＝ 24　q ＝ 4", "→ P(4, 4)"],
    },
    {
      cap: "反比例のグラフが P(4, 4) を 通るから a＝4×4＝16。Q の y 座標は [[16|8]]＝2 で、**Q(8, 2)** だね。",
      add: [txt(ox - 13, Y(4) + 5, "4", { id: "y4", size: 15 }), seg("Q", pt(0, 2), { id: "hQ", dash: true, w: 1.3 }), txt(ox - 13, Y(2) + 5, "2", { id: "y2", size: 15 })],
      eq: ["## 反比例の式と 点Q", "a ＝ 4 × 4 ＝ 16 → y ＝ [[16|x]]", "Q：y ＝ [[16|8]] ＝ 2 → Q(8, 2)"],
    },
    {
      cap: "線分AB の上に A、P、Q、B の 順に ならぶ。△OPQ は、△OAB から △OAP と △OBQ を ひけば いいね。",
      hide: ["fOBP", "l24", "hp", "rp", "lp", "hq", "rq", "lq"],
      add: [poly(["O", "P", "Q"], { id: "fOPQ", fill: "y", fo: 0.4, w: 2.4 }), poly(["O", "Q", "B"], { id: "fOQB", fill: "k", fo: 0.4, w: 0 }), seg("O", "Q", { id: "OQ", w: 2.4 })],
      eqClear: true,
      eq: ["## △OPQ の面積", "△OPQ ＝ △OAB − △OAP − △OBQ"],
    },
    {
      cap: "△OBQ は 底辺 OB＝12、高さは Q の y 座標 2。[[1|2]]×12×2＝**12** だよ。",
      add: [seg("Q", pt(8, 0), { id: "hQ2", w: 3 }), txt(X(10), Y(0.45) + 5, "12", { id: "l12b", size: 16 })],
      hl: ["fOQB"],
      eq: ["△OBQ ＝ [[1|2]] × 12 × 2 ＝ 12"],
    },
    {
      cap: "だから △OPQ＝36−12−12＝**12 cm²** だね。",
      add: [txt(X(4.6), Y(2.4) + 5, "12", { id: "l12c", size: 17, c: "a" })],
      eq: ["36 − 12 − 12 ＝ 12", "=> 12 cm²"],
      fin: true,
    },
    {
      cap: "**ひっかけ**：△OAP の 高さを P の y 座標に しないでね。底辺 OA は y軸の上 だから、高さは **よこの きょり**＝x 座標 だよ。",
      add: [seg("P", pt(0, 4), { id: "hp2", w: 3, c: "n" }), rt(pt(0, 4), "O", "P", { id: "rp2", c: "n" })],
      hl: ["hp2"],
      eq: ["// 底辺が y軸上 → 高さは x 座標　底辺が x軸上 → 高さは y 座標"],
    },
    {
      cap: "**確かめ**：△OPQ は △OBP から △OBQ を ひいても 出る。24−12＝12。同じに なったね！",
      hide: ["hp2", "rp2"],
      hl: ["fOPQ"],
      eq: ["## 確かめ", "△OBP − △OBQ ＝ 24 − 12 ＝ 12 ✓"],
    },
    {
      cap: "**答案の書き方**。まず 面積の 比から △OAP・△OBP を 出し、P(p, q) と おいて p、q を 求めよう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "△OAB＝[[1|2]]×12×6＝36 (cm²)。△OAP：△OBP＝1：2 なので △OAP＝12、△OBP＝24",
        "P(p, q) とする。△OAP は 底辺 OA＝6、高さ p なので [[1|2]]×6×p＝12　p＝4",
        "△OBP は 底辺 OB＝12、高さ q なので [[1|2]]×12×q＝24　q＝4",
      ],
    },
    {
      cap: "次に a と Q の 座標を 出し、「A、P、Q、B の 順に 並ぶ」と 書いて、ひき算で △OPQ を 求めよう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "P(4, 4) を通るので a＝4×4＝16。Q の y 座標は [[16|8]]＝2",
        "△OBQ＝[[1|2]]×12×2＝12 (cm²)",
        "A、P、Q、B の順に並ぶので △OPQ＝△OAB−△OAP−△OBQ＝36−12−12＝12 (cm²)",
        "=> 答え　12 cm²",
      ],
    },
  ],
};
