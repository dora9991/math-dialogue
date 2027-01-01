// 1/25 上級（⑤）：直方体ABCD-EFGH（AB＝6、AD＝5、AE＝8）の 三角すいACFH の体積（答え 80 cm³）
//   直方体 240 から、4すみの三角すい B-ACF、D-ACH、E-AFH、G-CFH（どれも 1/3×(1/2×6×5)×8＝40）をひく。
//   4つの三角すいの「直方体の面の部分」は、見える3つの面（上・前・右）を ちょうど分けあう → 見える面だけ 色分けする。
import { P, seg, poly, txt, dot } from "../../../suii/video/dsl.js";

// ── データの図と同じ 斜投影（1 cm＝22、おく 1 cm で 右へ 12.1・上へ 13.64）
const V = { A: [0, 0, 8], B: [6, 0, 8], C: [6, 5, 8], D: [0, 5, 8], E: [0, 0, 0], F: [6, 0, 0], G: [6, 5, 0], H: [0, 5, 0] };
const pr = ([x, y, z]) => [Math.round((45.8 + 22 * x + 12.1 * y) * 10) / 10, Math.round((290 - 22 * z - 13.64 * y) * 10) / 10];
const q = Object.fromEntries(Object.entries(V).map(([k, v]) => [k, pr(v)]));

// ── 検算：データの図の頂点の位置と一致。三角すいACFH を 座標（行列式）で出して 80。4すみは どれも 40
const want = { A: [45.8, 114], B: [177.8, 114], C: [238.3, 45.8], D: [106.3, 45.8], E: [45.8, 290], F: [177.8, 290], G: [238.3, 221.8], H: [106.3, 221.8] };
for (const k in want) if (Math.abs(q[k][0] - want[k][0]) > 0.11 || Math.abs(q[k][1] - want[k][1]) > 0.11) throw new Error("1/25：図の頂点が データとずれています " + k);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const vol = (o, a, b, c) => { const [u, v, w] = [sub(a, o), sub(b, o), sub(c, o)]; return Math.abs(u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0])) / 6; };
const corner = [vol(V.B, V.A, V.C, V.F), vol(V.D, V.A, V.C, V.H), vol(V.E, V.A, V.F, V.H), vol(V.G, V.C, V.F, V.H)];
if (vol(V.A, V.C, V.F, V.H) !== 80 || corner.some((c) => c !== 40) || (1 / 3) * ((6 * 5) / 2) * 8 !== 40 || 6 * 5 * 8 - 4 * 40 !== 80 || 240 / 3 !== 80) throw new Error("1/25：計算が合いません");

// 頂点の名前（データの図の 文字の中心に そろえる）
const LBL = { A: [-12, -6], B: [10, -10], C: [11, -8], D: [-10, -10], E: [-12, 9], F: [10, 11], G: [12, 6], H: [-13, -5] };
const pts = Object.keys(V).map((k) => P(k, q[k][0], q[k][1], k, "n", { dot: false, dx: LBL[k][0], dy: LBL[k][1] + 6, size: 17 }));
const E1 = [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "E"], ["B", "F"], ["C", "G"], ["E", "F"], ["F", "G"]];
const E0 = [["D", "H"], ["H", "E"], ["H", "G"]];
const base = [
  ...pts,
  ...E1.map(([a, b]) => seg(a, b, { w: 1.8 })), ...E0.map(([a, b]) => seg(a, b, { w: 1.8, dash: true })),
  seg("A", "C", { id: "tAC", w: 1.5 }), seg("A", "F", { id: "tAF", w: 1.5 }), seg("C", "F", { id: "tCF", w: 1.5 }),
  seg("A", "H", { id: "tAH", w: 1.5, dash: true }), seg("C", "H", { id: "tCH", w: 1.5, dash: true }), seg("F", "H", { id: "tFH", w: 1.5, dash: true }),
  txt(111.8, 308, "6 cm", { size: 14 }), txt(228.1, 265, "5 cm", { size: 14 }), txt(21.8, 207, "8 cm", { size: 14 }),
];
const face = (ps, c, id) => poly(ps, { id, fill: c, fo: 0.42, w: 0 });

export default {
  key: "2027-01-25-3",
  title: "直方体の中の三角すい",
  answer: "80 cm³",
  view: [0, 18, 286, 302],
  steps: [
    {
      cap: "AB＝6、AD＝5、AE＝8 cm の 直方体。4つの頂点 A、C、F、H を 結んで できる **三角すいACFH** の 体積を 求めよう。",
      add: base,
    },
    {
      cap: "三角すいACFH の 6本の辺は、どれも 直方体の 面の 対角線。底面も 高さも 見つけにくい 形だね。",
      add: [
        face(["A", "C", "F"], "y", "fACF"),
        seg("A", "C", { id: "yAC", c: "y", w: 3 }), seg("A", "F", { id: "yAF", c: "y", w: 3 }), seg("C", "F", { id: "yCF", c: "y", w: 3 }),
        seg("A", "H", { id: "yAH", c: "y", w: 3, dash: true }), seg("C", "H", { id: "yCH", c: "y", w: 3, dash: true }), seg("F", "H", { id: "yFH", c: "y", w: 3, dash: true }),
      ],
      eq: ["## 三角すいACFH", "辺は 6本とも 面の対角線", "→ 底面と 高さが わかりにくい"],
    },
    {
      cap: "そこで 逆に 考えよう。直方体から、4すみ B、D、E、G の **4つの三角すい** を 取りのぞくと、三角すいACFH が 残るよ。",
      hide: ["fACF"],
      add: ["B", "D", "E", "G"].map((k) => dot(q[k][0], q[k][1], { id: "c" + k, c: "p", r: 6 })),
      eqClear: true,
      eq: ["## 考え方", "三角すいACFH", "＝ 直方体 − 4すみの 三角すい 4つ"],
    },
    {
      cap: "頂点B の 三角すい B-ACF は、底面を 直角三角形ABC（6 と 5）、高さを BF＝8 と みると、[[1|3]]×([[1|2]]×6×5)×8＝**40**。",
      add: [face(["A", "B", "C"], "b", "bTop"), face(["A", "B", "F"], "b", "bFront"), face(["B", "C", "F"], "b", "bRight"), seg("B", "F", { id: "hBF", w: 3.4 })],
      hl: ["bTop", "hBF"],
      eqClear: true,
      eq: ["## 4すみの三角すい", "B-ACF：[[1|3]]×([[1|2]]×6×5)×8 ＝ 40"],
    },
    {
      cap: "頂点D の D-ACH も、底面 △ACD は 直角を はさむ辺が 6 と 5、高さ DH＝8。だから 同じ **40** だね。",
      add: [face(["A", "C", "D"], "p", "dTop"), seg("D", "H", { id: "hDH", w: 3.4, dash: true })],
      eq: ["D-ACH：[[1|3]]×([[1|2]]×6×5)×8 ＝ 40"],
    },
    {
      cap: "頂点E の E-AFH、頂点G の G-CFH も、直角を はさむ 3つの辺が 6、5、8。どれも **40** だよ。",
      add: [face(["A", "E", "F"], "y", "eFront"), face(["C", "F", "G"], "n", "gRight")],
      eq: ["E-AFH：40　　G-CFH：40"],
    },
    {
      cap: "直方体の 体積は 6×5×8＝240。4つの 三角すいを ひいて 残るのが 三角すいACFH。240−40×4＝**80 cm³** だね。",
      hide: ["cB", "cD", "cE", "cG", "bTop", "bFront", "bRight", "dTop", "eFront", "gRight", "hBF", "hDH"],
      add: [face(["A", "C", "F"], "a", "fACF2")],
      hl: ["yAC", "yAF", "yCF", "yAH", "yCH", "yFH"],
      eqClear: true,
      eq: ["## 体積", "直方体　6 × 5 × 8 ＝ 240", "240 − 40 × 4 ＝ 80", "=> 80 cm³"],
      fin: true,
    },
    {
      cap: "**ひっかけ**：すいの 体積は [[1|3]] を かけるよ。わすれると 1つ 120 で、240−120×4 は マイナス。おかしいと 気づけるね。",
      eq: ["// 三角すい ＝ [[1|3]] × 底面積 × 高さ"],
    },
    {
      cap: "**確かめ**：1つの三角すい 40 は 直方体 240 の [[1|6]]。4つで [[4|6]] だから、残りは 240 の [[1|3]] で 80。合うね！",
      eq: ["## 確かめ", "40 ＝ 240 × [[1|6]]", "240 × (1 − [[4|6]]) ＝ 240 × [[1|3]] ＝ 80 ✓"],
    },
    {
      cap: "**答案の書き方**。まず、どんな 三角すいを 取りのぞくかを 書いて、1つの 体積を 計算しよう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "三角すいACFH は、直方体から 三角すい B-ACF、D-ACH、E-AFH、G-CFH を 取りのぞいた 立体である。",
        "B-ACF は 底面 △ABC＝[[1|2]]×6×5＝15 (cm²)、高さ BF＝8 cm なので",
        "[[1|3]]×15×8＝40 (cm³)",
      ],
    },
    {
      cap: "ほかの 3つも 同じ 体積に なる わけを 書いて、直方体から ひこう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "ほかの 3つも、直角を はさむ 3辺が 6 cm、5 cm、8 cm なので、体積は どれも 40 cm³",
        "直方体の体積は 6×5×8＝240 (cm³)",
        "よって 240−40×4＝80 (cm³)",
        "=> 答え　80 cm³",
      ],
    },
  ],
};
