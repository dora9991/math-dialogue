// 1/31 上級（⑤）：1辺6 cm の立方体の展開図。P は辺HI の中点。組み立てたときの 三角すい C-F-N-P の体積（答え 18 cm³）
//   組み立てると C＝G、H＝L、N＝K → △CFN＝△GFK（直角二等辺、18 cm²）。HI（＝LI）は 面FGLK に垂直 → P と面の きょり 3 cm。
//   1/3×18×3＝18。確かめ：四角すい P-FGLK（1/3×36×3＝36）の 半分。
//   立方体の図は、面FGLK を 手前に した 斜投影（展開図の 正方形FGLK と 同じ向き：F 左上・G 右上・K 左下・L 右下）。
import { P, seg, poly, txt, arc, rt, dot, oblique } from "../../../suii/video/dsl.js";

// ── 展開図（データの図と同じ：1辺 50）
const N2 = { A: [95, 45], B: [145, 45], C: [45, 95], D: [95, 95], E: [145, 95], F: [195, 95], G: [245, 95], H: [45, 145], I: [95, 145], J: [145, 145], K: [195, 145], L: [245, 145], M: [95, 195], N: [145, 195] };
const NL = { A: [-11, -9], B: [11, -9], C: [-11, -9], D: [-11, -9], E: [11, -9], F: [0, -12], G: [11, -9], H: [-11, 10], I: [-8, 12], J: [11, 10], K: [0, 12], L: [11, 10], M: [-11, 10], N: [11, 10] };
const SQ = [["A", "B", "E", "D"], ["C", "D", "I", "H"], ["D", "E", "J", "I"], ["E", "F", "K", "J"], ["F", "G", "L", "K"], ["I", "J", "N", "M"]];
const net = [
  ...Object.keys(N2).map((k) => P("n" + k, N2[k][0], N2[k][1], k, "n", { dot: false, dx: NL[k][0], dy: NL[k][1] + 6 })),
  ...SQ.map((q, i) => poly(q.map((k) => "n" + k), { id: "sq" + i, w: 1.8 })),
  P("nP", 70, 145, "P", "n", { dx: 0, dy: 19, r: 3.2 }), txt(120, 38, "6 cm", { size: 14 }),
];

// ── 組み立てた 立方体（1辺＝1。x 右・y おく・z 上）。展開図の 点が どこに くるか
const V3 = { F: [0, 0, 1], G: [1, 0, 1], K: [0, 0, 0], L: [1, 0, 0], E: [0, 1, 1], D: [1, 1, 1], J: [0, 1, 0], I: [1, 1, 0] };
const SAME = { A: "G", B: "F", C: "G", H: "L", M: "L", N: "K" };
const at = (k) => V3[SAME[k] || k];
const P3 = at("H").map((v, i) => (v + at("I")[i]) / 2);

// ── 検算：展開図の 6つの正方形が、立方体の 6つの面に 1つずつ（4すみが 面の上で 1周）なる。体積は 行列式で 18、四角すいの半分でも 18
{
  const faces = new Set();
  for (const q of SQ) {
    const p = q.map(at), axis = [0, 1, 2].find((i) => p.every((v) => v[i] === p[0][i]));
    if (axis === undefined) throw new Error("1/31：展開図の面が 立方体の面に なりません");
    for (let i = 0; i < 4; i++) { const u = p[i], w = p[(i + 1) % 4]; if (Math.abs(u[0] - w[0]) + Math.abs(u[1] - w[1]) + Math.abs(u[2] - w[2]) !== 1) throw new Error("1/31：展開図の辺が 立方体の辺に なりません"); }
    faces.add(axis + ":" + p[0][axis]);
  }
  const c6 = (v) => v.map((x) => x * 6), sub = (u, w) => u.map((x, i) => x - w[i]);
  const [o, u, v, w] = [c6(at("F")), c6(at("C")), c6(at("N")), c6(P3)].map((x, i, arr) => (i ? sub(x, arr[0]) : x));
  const vol = Math.abs(u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0])) / 6;
  if (faces.size !== 6 || at("C") !== V3.G || at("N") !== V3.K || at("H") !== V3.L || Math.abs(vol - 18) > 1e-9 || (1 / 3) * 18 * 3 !== 18 || (1 / 3) * 36 * 3 / 2 !== 18 || P3[1] * 6 !== 3 || o.length !== 3) throw new Error("1/31：計算が合いません");
}

// ── 立方体の図（1辺 90、おく 0.5 倍・40°）
const ob = oblique(300, 255, 0.5, 40);
const q = Object.fromEntries(Object.entries(V3).map(([k, v]) => [k, ob(v.map((x) => x * 90))]));
const pP = ob(P3.map((x) => x * 90));
const C_VIS = [["F", "G"], ["G", "L"], ["L", "K"], ["K", "F"], ["F", "E"], ["E", "D"], ["D", "G"], ["D", "I"], ["I", "L"]], C_HID = [["K", "J"], ["J", "I"], ["J", "E"]];
const cube = [
  P("cF", ...q.F, "F", "nw", { dot: false, size: 16, c: "g" }), P("cG", ...q.G, "G・C", "e", { dot: false, size: 16, dx: 8, dy: 13, c: "g" }),
  P("cK", ...q.K, "K・N", "sw", { dot: false, size: 16, c: "g" }), P("cL", ...q.L, "L・H", "sw", { dot: false, size: 16, c: "g" }),
  P("cE", ...q.E, "E", "nw", { dot: false, size: 15, c: "k" }), P("cD", ...q.D, "D", "ne", { dot: false, size: 15, c: "k" }),
  P("cI", ...q.I, "I", "e", { dot: false, size: 16, c: "g" }), P("cJ", ...q.J, "", "n", { dot: false }),
  ...C_VIS.map(([a, b]) => seg("c" + a, "c" + b, { id: "ce" + a + b, w: 2, c: "g" })),
  ...C_HID.map(([a, b]) => seg("c" + a, "c" + b, { id: "ce" + a + b, w: 1.6, dash: true, c: "g" })),
  poly(["cF", "cG", "cL", "cK"], { id: "cfront", fill: "b", fo: 0.16, w: 0 }),
];

export default {
  key: "2027-01-31-3",
  title: "展開図から三角すい",
  answer: "18 cm³",
  view: [20, 26, 428, 262],
  steps: [
    {
      cap: "1辺 6 cm の 立方体の 展開図。P は 辺HI の 中点。組み立てたとき、4点 C、F、N、P を 頂点とする **三角すいの体積** を 求めよう。",
      add: net,
    },
    {
      cap: "まず 組み立てて 重なる点を さがそう。横に ならんだ 4つの正方形は ぐるっと 1周して、**辺CH と 辺GL が 重なる**。C＝G、H＝L だね。",
      add: [seg("nC", "nH", { id: "eCH", c: "p", w: 4.5 }), seg("nG", "nL", { id: "eGL", c: "p", w: 4.5 }), dot(...N2.C, { id: "dC", c: "p", r: 5 }), dot(...N2.G, { id: "dG", c: "p", r: 5 })],
      eq: ["## 重なる点", "辺CH と 辺GL が 重なる", "→ C ＝ G、H ＝ L"],
    },
    {
      cap: "下の 正方形IJNM は、J の まわりで 折ると **辺JN が 辺JK に 重なる**。だから N＝K だよ。",
      add: [seg("nJ", "nN", { id: "eJN", c: "n", w: 4.5 }), seg("nJ", "nK", { id: "eJK", c: "n", w: 4.5 }), arc("nJ", 38, 272, 358, { id: "aJ", c: "n", dash: "4 4", w: 1.8 }), dot(...N2.N, { id: "dN", c: "n", r: 5 }), dot(...N2.K, { id: "dK", c: "n", r: 5 })],
      eq: ["辺JN と 辺JK が 重なる", "→ N ＝ K"],
    },
    {
      cap: "だから C、F、N は、正方形FGLK の 頂点 G、F、K と 同じ 位置。三角すいの 面 △CFN は **△GFK** と 同じだね。",
      add: [poly(["nG", "nF", "nK"], { id: "tNet", fill: "y", fo: 0.45, w: 2.4, c: "y" })],
      eq: ["## △CFN", "C ＝ G、N ＝ K なので", "△CFN ＝ △GFK（正方形FGLK の 半分）"],
    },
    {
      cap: "組み立てた 立方体で 見よう。正方形FGLK を **手前の面** に すると こう なる。点の 名前の「G・C」は G と C が 重なる 点だよ。",
      add: [...cube, poly(["nF", "nG", "nL", "nK"], { id: "nfront", fill: "b", fo: 0.16, w: 0 })],
    },
    {
      cap: "△GFK は 直角を はさむ 2辺が 6 cm の 直角三角形。面積は [[1|2]]×6×6＝**18 cm²** だね。これを 底面に しよう。",
      add: [
        poly(["cG", "cF", "cK"], { id: "tCube", fill: "y", fo: 0.45, w: 2.6, c: "y" }), rt("cF", "cG", "cK", { id: "rF", s: 12 }),
        txt(345, 159, "6", { id: "l6a", size: 16 }), txt(292, 215, "6", { id: "l6b", size: 16, anchor: "end" }),
      ],
      eqClear: true,
      eq: ["## 底面 △CFN（＝△GFK）", "[[1|2]] × 6 × 6 ＝ 18 (cm²)"],
    },
    {
      cap: "H は L と 重なるから、辺HI は L から 面FGLK に **垂直に** のびる 辺。P は その 中点だから、面との きょりは 6÷2＝**3 cm**。",
      add: [
        seg("nH", "nI", { id: "eHI", c: "a", w: 4.5 }),
        seg("cL", pP, { id: "hLP", c: "a", w: 4.5 }), dot(...pP, { id: "cPd", c: "g", r: 4 }), txt(pP[0] + 9, pP[1] + 4, "P", { id: "cPl", size: 17, anchor: "start", c: "g" }),
        txt(pP[0] - 4, pP[1] + 22, "3", { id: "l3", size: 16, anchor: "start", c: "a" }),
      ],
      eq: ["## 高さ", "辺HI（＝辺LI）は 面FGLK に 垂直", "P は 中点 → 6 ÷ 2 ＝ 3 (cm)"],
    },
    {
      cap: "三角すいの 体積は [[1|3]]×底面積×高さ。[[1|3]]×18×3＝**18 cm³** だよ。",
      add: [seg(pP, "cG", { id: "pG", w: 2.2 }), seg(pP, "cF", { id: "pF", w: 2.2, dash: true }), seg(pP, "cK", { id: "pK", w: 2.2, dash: true })],
      eq: ["## 体積", "[[1|3]] × 18 × 3 ＝ 18", "=> 18 cm³"],
      fin: true,
    },
    {
      cap: "**ひっかけ**：展開図の 上で C、F、N を そのまま 結んだ 大きな 三角形で 考えないでね。先に **重なる点** を 見つけよう。",
      add: [poly(["nC", "nF", "nN"], { id: "bad", w: 2, dash: true, c: "k" }), txt(128, 140, "×", { id: "badx", size: 30, c: "k" })],
      eq: ["// 展開図の △CFN は 組み立てると この形に ならない"],
    },
    {
      cap: "**確かめ**：正方形FGLK を 底面とする 四角すい P-FGLK は [[1|3]]×36×3＝36。対角線GK で 分けた 半分が この三角すいで、36÷2＝18。",
      hide: ["bad", "badx"],
      add: [poly(["cF", "cG", "cL", "cK"], { id: "sqP", fill: "p", fo: 0.2, w: 0 })],
      eqClear: true,
      eq: ["## 確かめ（四角すい P-FGLK の 半分）", "[[1|3]] × (6 × 6) × 3 ＝ 36", "36 ÷ 2 ＝ 18 ✓"],
    },
    {
      cap: "**答案の書き方**。まず、組み立てて 重なる点と、底面 △CFN の 面積を 書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "組み立てると、辺CH と 辺GL が重なるので C は G と、H は L と重なる。",
        "辺JN と 辺JK が重なるので N は K と重なる。",
        "よって △CFN は △GFK と同じで、面積は [[1|2]]×6×6＝18 (cm²)",
      ],
    },
    {
      cap: "次に、高さが 3 cm に なる わけを 書いて、体積を 計算しよう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "H は L と重なるので、辺HI は 面FGLK に垂直な辺になる。",
        "P は 辺HI の中点なので、P と 面FGLK の きょりは 6÷2＝3 (cm)",
        "体積は [[1|3]]×18×3＝18 (cm³)",
        "=> 答え　18 cm³",
      ],
    },
  ],
};
