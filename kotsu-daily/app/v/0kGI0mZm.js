// 1/15 上級（④比例と反比例）：長方形ABCD を 線分PQ で 1：2 に分ける 反比例 y＝a/x（答え a＝16）
//   P([[a|2]], 2)、Q([[a|6]], 6) → 四角形APQD は 高さ 4 の台形 ＝ [[4|3]]a − 8。全体 40 の [[1|3]] → a＝16。
//   ※ データの図の グラフは a＝19.5 で かいてある（P の x 座標 9.75）。a は わからない数なので、最初は そのまま。確かめで a＝16 の グラフを 赤で かく。
import { P, seg, poly, txt, arrow } from "../../../suii/video/dsl.js";

// ── 座標平面（データの図と同じ：1目もり＝20、原点は (50, 214)）
const s = 20, ox = 50, oy = 214, aF = 19.5;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
const curve = (k, x0, x1, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 * Math.pow(x1 / x0, i / n); return pt(x, k / x); });

// ── 検算（2通り）：sol の 台形の式 と、座標の公式（くつひも）で 2つの四角形の面積
{
  const shoe = (Q) => Math.abs(Q.reduce((u, p, i) => { const q = Q[(i + 1) % Q.length]; return u + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const a0 = ((40 / 3 + 8) * 3) / 4;
  const Pa = [a0 / 2, 2], Qa = [a0 / 6, 6];
  const s1 = shoe([[2, 2], Pa, Qa, [2, 6]]), s2 = shoe([Pa, [12, 2], [12, 6], Qa]);
  const trap = (a) => ((a / 2 - 2 + a / 6 - 2) * 4) / 2;
  if (Math.abs(a0 - 16) > 1e-9 || Math.abs(s1 - 40 / 3) > 1e-9 || Math.abs(s2 - 80 / 3) > 1e-9 || Math.abs(s2 - 2 * s1) > 1e-9 || Math.abs(trap(16) - s1) > 1e-9 || Math.abs(trap(9) - (12 - 8)) > 1e-9) throw new Error("1/15：計算が合いません");
  if (!(a0 > 12 && a0 < 24 && Pa[0] > 2 && Pa[0] < 12 && Qa[0] > 2 && Qa[0] < 12)) throw new Error("1/15：P・Q が 辺の上に ない");
  if (X(aF / 2) !== 245 || X(aF / 6) !== 115) throw new Error("1/15：図の P・Q が データと ちがう");
}

const A = pt(2, 2), B = pt(12, 2), C = pt(12, 6), D = pt(2, 6), Pp = pt(aF / 2, 2), Qp = pt(aF / 6, 6);
const P2 = pt(8, 2), Q2 = pt(8 / 3, 6);
const base = [
  arrow([26, oy], [334, oy], { w: 1.4 }), txt(328, 236, "x", { size: 17 }),
  arrow([ox, 238], [ox, 26], { w: 1.4 }), txt(36, 38, "y", { size: 17 }),
  P("O", ox, oy, "O", "n", { dot: false, dx: -11, dy: 18 }),
  poly(curve(aF, 2.1, 14.2), { close: false, id: "g" }),
  poly([A, B, C, D], { id: "rect", w: 1.8 }),
  seg(A, pt(2, 0), { dash: true, w: 1.2 }), seg(B, pt(12, 0), { dash: true, w: 1.2 }), seg(A, pt(0, 2), { dash: true, w: 1.2 }), seg(D, pt(0, 6), { dash: true, w: 1.2 }),
  txt(90, 233, "2", { size: 14 }), txt(290, 233, "12", { size: 14 }), txt(37, 179, "2", { size: 14 }), txt(37, 99, "6", { size: 14 }),
  P("A", A[0], A[1], "A", "n", { dx: -12, dy: 18, size: 17, r: 2.8 }), P("B", B[0], B[1], "B", "n", { dx: 12, dy: 18, size: 17, r: 2.8 }),
  P("C", C[0], C[1], "C", "n", { dx: 12, dy: -6, size: 17, r: 2.8 }), P("D", D[0], D[1], "D", "n", { dx: -12, dy: -6, size: 17, r: 2.8 }),
  P("P", Pp[0], Pp[1], "P", "n", { dx: 0, dy: 20, size: 17, r: 2.8 }), P("Q", Qp[0], Qp[1], "Q", "n", { dx: 0, dy: -8, size: 17, r: 2.8 }),
];

export default {
  key: "2027-01-15-3",
  title: "長方形と反比例のグラフ",
  answer: "a＝16",
  view: [10, 20, 344, 230],
  grid: { x: X(0), y: Y(9), nx: 14, ny: 9, s },
  steps: [
    {
      cap: "反比例 y＝[[a|x]] の グラフが、辺AB と P、辺DC と Q で 交わる。**APQD：PBCQ＝1：2** の とき、a の値を 求めよう。",
      add: base,
      eq: ["## 求めるもの", "四角形APQD：四角形PBCQ ＝ 1：2", "のときの a"],
    },
    {
      cap: "P は 辺AB の上だから、y 座標は 2。y＝[[a|x]] に 入れると 2＝[[a|x]] で x＝[[a|2]]。P([[a|2]], 2) だよ。",
      add: [seg("P", [Pp[0], oy], { id: "pd", dash: true, w: 1.4, c: "b" }), txt(Pp[0], 233, "a/2", { id: "pl", size: 15, c: "b" })],
      hl: ["P"],
      eqClear: true,
      eq: ["## P・Q の座標を a で表す", "P：y＝2 → x＝[[a|2]]　P([[a|2]], 2)"],
    },
    {
      cap: "Q は 辺DC の上で、y 座標は 6。6＝[[a|x]] から x＝[[a|6]]。Q([[a|6]], 6) だね。",
      add: [seg("Q", [Qp[0], oy], { id: "qd", dash: true, w: 1.4, c: "b" }), txt(Qp[0] + 3, 233, "a/6", { id: "ql", size: 15, c: "b" })],
      hl: ["Q"],
      eq: ["Q：y＝6 → x＝[[a|6]]　Q([[a|6]], 6)"],
    },
    {
      cap: "すると AP＝[[a|2]]−2、DQ＝[[a|6]]−2。よこの長さは「右の x 座標 − 左の x 座標」で 求めるよ。",
      add: [
        seg("A", "P", { id: "AP", c: "p", w: 4 }), txt((A[0] + Pp[0]) / 2, A[1] + 19, "a/2 − 2", { id: "apl", size: 15, c: "p" }),
        seg("D", "Q", { id: "DQ", c: "p", w: 4 }), txt(D[0] - 6, D[1] - 22, "a/6 − 2", { id: "dql", size: 15, c: "p", anchor: "end" }), seg([D[0] - 4, D[1] - 20], [(D[0] + Qp[0]) / 2, D[1] - 3], { id: "dqa", c: "p", w: 1.4 }),
      ],
      eqClear: true,
      eq: ["## 長さ", "AP ＝ [[a|2]] − 2", "DQ ＝ [[a|6]] − 2"],
    },
    {
      cap: "AP と DQ は 平行だから、四角形APQD は 高さ 6−2＝4 の **台形**。面積は (AP＋DQ)×4÷2 だよ。",
      add: [
        poly(["A", "P", "Q", "D"], { id: "fT", fill: "p", fo: 0.3, w: 0 }), seg("P", "Q", { id: "PQ", w: 2.4 }),
        txt(A[0] - 8, (A[1] + D[1]) / 2 + 6, "4", { id: "l4", size: 17, anchor: "end" }),
      ],
      eq: ["## 四角形APQD（台形）", "高さ 6 − 2 ＝ 4", "(AP ＋ DQ) × 4 ÷ 2"],
    },
    {
      cap: "[[a|2]]＋[[a|6]]＝[[3a|6]]＋[[a|6]]＝[[2a|3]] だから、面積は ([[2a|3]]−4)×4÷2＝**[[4|3]]a−8** だね。",
      eq: ["＝ ([[a|2]] − 2 ＋ [[a|6]] − 2) × 4 ÷ 2", "＝ ([[2a|3]] − 4) × 2", "＝ [[4|3]]a − 8 (cm²)"],
    },
    {
      cap: "長方形ABCD は よこ 10、たて 4 で 40 cm²。比が 1：2 だから、APQD は 全体の [[1|3]] で [[40|3]] cm² だよ。",
      add: [poly(["P", "B", "C", "Q"], { id: "fR", fill: "b", fo: 0.25, w: 0 }), txt(X(4), Y(3.4) + 6, "1", { id: "r1", size: 20, c: "p" }), txt(X(9.4), Y(4.4) + 6, "2", { id: "r2", size: 20, c: "b" })],
      eqClear: true,
      eq: ["## 面積の比", "長方形ABCD ＝ 10 × 4 ＝ 40 (cm²)", "APQD ＝ 40 × [[1|3]] ＝ [[40|3]] (cm²)"],
    },
    {
      cap: "**ひっかけ**：1：2 は「全体を 3つに 分けた 1つ分」。APQD は 全体の [[1|2]] では ないよ。",
      hl: ["fT"],
      eq: ["// 1：2 → APQD は 全体の [[1|1＋2]] ＝ [[1|3]]"],
    },
    {
      cap: "方程式 [[4|3]]a−8＝[[40|3]] を 解こう。両辺に 3 を かけて 4a−24＝40、a＝**16**。12＜a＜24 に 合うね。",
      eqClear: true,
      eq: ["## 方程式", "[[4|3]]a − 8 ＝ [[40|3]]", "4a − 24 ＝ 40", "4a ＝ 64　　a ＝ 16", "// 12 ＜ a ＜ 24 に合う"],
    },
    {
      cap: "確かめ：a＝16 の グラフ（赤）だと P(8, 2)、Q([[8|3]], 6)。AP＝6、DQ＝[[2|3]] で 台形は [[40|3]]、残りは [[80|3]]。1：2 だね！",
      hide: ["g", "P", "Q", "pd", "pl", "qd", "ql", "AP", "apl", "DQ", "dql", "dqa", "fT", "PQ", "fR", "r1", "r2", "l4"],
      add: [
        poly(curve(16, 16 / 9, 14), { close: false, id: "g16", c: "a", w: 2.4 }),
        poly([A, P2, Q2, D], { id: "fT2", fill: "p", fo: 0.3, w: 0 }), poly([P2, B, C, Q2], { id: "fR2", fill: "b", fo: 0.25, w: 0 }), seg(P2, Q2, { id: "PQ2", c: "a", w: 2.4 }),
        P("P2", P2[0], P2[1], "P", "n", { dx: 0, dy: 20, size: 17, c: "a" }), P("Q2", Q2[0], Q2[1], "Q", "n", { dx: 4, dy: -8, size: 17, c: "a" }),
        txt(P2[0], 233, "8", { id: "p8", size: 15, c: "a" }),
      ],
      eqClear: true,
      eq: ["## 確かめ（a＝16）", "P(8, 2)　Q([[8|3]], 6)", "AP ＝ 6、DQ ＝ [[2|3]]", "APQD ＝ (6 ＋ [[2|3]]) × 4 ÷ 2 ＝ [[40|3]]", "PBCQ ＝ 40 − [[40|3]] ＝ [[80|3]]　→ 1：2 ✓", "=> a ＝ 16"],
      fin: true,
    },
    {
      cap: "**答案の書き方**（1）。P・Q の 座標を a で 表し、台形の 面積を a の式で 書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "点P は辺AB 上にあるので y 座標は 2、x 座標は [[a|2]]。点Q は辺DC 上にあるので y 座標は 6、x 座標は [[a|6]]。",
        "AP＝[[a|2]]−2 (cm)、DQ＝[[a|6]]−2 (cm) で、AP と DQ は平行なので、四角形APQD は 高さ 4 cm の台形。",
        "面積は ([[a|2]]−2＋[[a|6]]−2)×4÷2 ＝ [[4|3]]a−8 (cm²)",
      ],
    },
    {
      cap: "（2）全体の [[1|3]] に なることから 方程式を 立てて 解き、「12＜a＜24 に合う」と 書いて 答えだよ。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "長方形ABCD は 10×4＝40 (cm²) で、面積の比が 1：2 なので、四角形APQD は 40×[[1|3]]＝[[40|3]] (cm²)",
        "[[4|3]]a − 8 ＝ [[40|3]]",
        "4a − 24 ＝ 40　　4a ＝ 64",
        "a ＝ 16　これは 12＜a＜24 に合う。",
        "=> 答え　a＝16",
      ],
    },
  ],
};
