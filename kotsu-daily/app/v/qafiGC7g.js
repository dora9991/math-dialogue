// 1/10 上級（⑤空間図形）：三角柱を 平面PQR で切った、頂点E をふくむ立体の体積（答え 96 cm³）
//   データの sol どおり：面DEF から 高さ 2 cm で 底面に平行に切る → 下は 三角柱（48）、上は P を頂点とし 台形GQRH を底面とする 四角すい（48）。
//   G・H は 辺BE・CF 上の 高さ 2 cm の点（データの sol には 名前が ないので、動画で 名前を つけた）。
import { P, seg, poly, txt, rt } from "../../../suii/video/dsl.js";

// ── 立体の点（x：右、y：おく、z：上。単位 cm）。DE＝6、EF＝8、AD＝10、∠DEF＝90°
const V = {
  A: [0, 0, 10], B: [6, 0, 10], C: [6, 8, 10], D: [0, 0, 0], E: [6, 0, 0], F: [6, 8, 0],
  P: [0, 0, 2], Q: [6, 0, 7], R: [6, 8, 3], G: [6, 0, 2], H: [6, 8, 2],
};

// ── 検算（2通り）：sol の 三角柱＋四角すい と、切り口の平面の高さを 数値積分した体積
{
  const base = (6 * 8) / 2, prism = base * 2, trap = ((7 - 2 + (3 - 2)) * 8) / 2, pyr = (trap * 6) / 3;
  const hz = (x, y) => 2 + (5 / 6) * x + (-4 / 8) * y;                           // 平面 PQR の高さ（D を原点）
  for (const k of ["P", "Q", "R"]) if (Math.abs(hz(V[k][0], V[k][1]) - V[k][2]) > 1e-9) throw new Error("1/10：P・Q・R が平面に のらない");
  let num = 0; const n = 600;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = ((i + 0.5) * 6) / n, y = ((j + 0.5) * 8) / n; if (y <= (8 / 6) * x) num += hz(x, y) * (6 / n) * (8 / n); }
  if (base !== 24 || prism !== 48 || trap !== 24 || pyr !== 48 || prism + pyr !== 96 || Math.abs(num - 96) > 0.3 || (base * (2 + 7 + 3)) / 3 !== 96) throw new Error("1/10：計算が合いません");
}

// ── データの図（1 cm＝15、おく 8.25・9.3）を 1.4倍。D を (56, 372) に
const K = 1.4, OX = 56, OY = 372;
const pr = ([x, y, z]) => [Math.round((OX + K * (15 * x + 8.25 * y)) * 10) / 10, Math.round((OY - K * (15 * z + 9.3 * y)) * 10) / 10];
const q = Object.fromEntries(Object.entries(V).map(([k, v]) => [k, pr(v)]));
const lab = (k, dx, dy, o = {}) => P(k, q[k][0], q[k][1], k, "n", { dx, dy, size: 17, dot: false, ...o });
const mid = (a, b) => [(q[a][0] + q[b][0]) / 2, (q[a][1] + q[b][1]) / 2];
const m = { DE: mid("D", "E"), EF: mid("E", "F"), AD: mid("A", "D"), DP: mid("D", "P"), EQ: mid("E", "Q"), FR: mid("F", "R"), GQ: mid("G", "Q"), HR: mid("H", "R"), GH: mid("G", "H"), PG: mid("P", "G") };

const baseEls = [
  seg("A", "B", { id: "eAB" }), seg("B", "C"), seg("C", "A"), seg("A", "D"), seg("B", "E"), seg("C", "F"), seg("D", "E"), seg("E", "F"),
  seg("D", "F", { dash: true }),
  seg("P", "Q", { w: 1.6 }), seg("Q", "R", { w: 1.6 }), seg("R", "P", { w: 1.6, dash: true }),
  txt(m.DE[0], m.DE[1] + 19, "6 cm", { size: 15 }), txt(m.EF[0] + 30, m.EF[1] + 11, "8 cm", { size: 15 }), txt(m.AD[0] - 30, m.AD[1] - 14, "10 cm", { size: 15 }),
];
// 面BEFC の上の 台形GQRH を、正面から見た 小さな図（左上のあいた所。1 cm＝10）
const iG = [18, 112], iQ = [18, 62], iH = [98, 112], iR = [98, 102];
const inset = [
  txt(58, 46, "面BEFC の上", { id: "iT", size: 14, c: "y" }),
  poly([iG, iQ, iR, iH], { id: "iTr", fill: "y", fo: 0.35, w: 2.2, c: "y" }),
  P("iG", iG[0], iG[1], "G", "sw", { c: "y" }), P("iQ", iQ[0], iQ[1], "Q", "w", { c: "y" }), P("iH", iH[0], iH[1], "H", "se", { c: "y" }), P("iR", iR[0], iR[1], "R", "ne", { c: "y" }),
  rt(iG, iH, iQ, { id: "iRt", c: "y", s: 8 }),
  txt(24, 92, "5", { id: "t5", size: 16, anchor: "start", c: "y" }), txt(104, 112, "1", { id: "t1", size: 15, anchor: "start", c: "y" }), txt(58, 128, "8", { id: "t8", size: 16, c: "y" }),
];
const INSET = ["iT", "iTr", "iG", "iQ", "iH", "iR", "iRt", "t5", "t1", "t8"];
const pts = [
  lab("A", -14, 4), lab("B", 5, -8), lab("C", 12, -4), lab("D", -14, 16), lab("E", 2, 24), lab("F", 15, 14),
  lab("P", -15, 6, { dot: true }), lab("Q", -13, -4, { dot: true }), lab("R", 15, 6, { dot: true }),
];

export default {
  key: "2027-01-10-3",
  title: "三角柱を平面で切る",
  answer: "96 cm³",
  view: [0, 28, 300, 384],
  steps: [
    {
      cap: "三角柱を、3点 P・Q・R を通る平面で 2つに切るよ。**頂点E をふくむ立体** の 体積を 求めよう。",
      add: [...pts.slice(0, 6), ...baseEls, ...pts.slice(6)],
      eq: ["## 求めるもの", "頂点E をふくむ 立体の 体積"],
    },
    {
      cap: "E をふくむのは、切り口 PQR より **下** の部分。たての辺は DP＝2、EQ＝7、FR＝3 (cm) だね。",
      add: [
        poly(["P", "Q", "R"], { id: "cut", fill: "y", fo: 0.4, w: 0 }),
        poly(["D", "E", "Q", "P"], { id: "low1", fill: "b", fo: 0.25, w: 0 }),
        poly(["E", "F", "R", "Q"], { id: "low2", fill: "b", fo: 0.25, w: 0 }),
        txt(m.DP[0] - 9, m.DP[1] + 6, "2", { id: "n2", size: 17, anchor: "end" }),
        txt(m.EQ[0] - 8, m.EQ[1] + 20, "7", { id: "n7", size: 17, anchor: "end" }),
        txt(m.FR[0] + 9, m.FR[1] + 4, "3", { id: "n3", size: 17, anchor: "start" }),
      ],
      eq: ["## E をふくむ立体", "底面 △DEF（∠DEF＝90°）", "DP＝2　EQ＝7　FR＝3 (cm)"],
    },
    {
      cap: "このままでは 形が むずかしい。そこで、面DEF から **高さ 2 cm** の所で、面DEF に **平行** に 切ってみよう。",
      hide: ["low1", "low2", "cut", "n3"],
      add: [
        P("G", q.G[0], q.G[1], "G", "e", { dx: 7, dy: 12, size: 17 }), P("H", q.H[0], q.H[1], "H", "e", { dx: 8, dy: 10, size: 17 }),
        poly(["P", "G", "H"], { id: "mid", fill: "p", fo: 0.3, w: 0 }),
        seg("P", "G", { id: "PG", w: 2.4 }), seg("G", "H", { id: "GH", w: 2.4 }), seg("H", "P", { id: "HP", w: 2.4, dash: true }),
      ],
      eqClear: true,
      eq: ["## 考え方", "高さ 2 cm の所で、面DEF に平行に 切る", "// 辺BE・CF 上の 高さ 2 cm の点を G・H とする", "下 → 三角柱　　上 → 四角すい"],
    },
    {
      cap: "下の部分は、底面が △DEF、高さ 2 cm の **三角柱**。△DEF＝[[1|2]]×6×8＝24 だから、24×2＝**48** cm³ だよ。",
      add: [
        poly(["D", "E", "G", "P"], { id: "pr1", fill: "b", fo: 0.35, w: 0 }),
        poly(["E", "F", "H", "G"], { id: "pr2", fill: "b", fo: 0.35, w: 0 }),
      ],
      hl: ["n2"],
      eqClear: true,
      eq: ["## 下：三角柱 DEF-PGH", "底面 △DEF ＝ [[1|2]]×6×8 ＝ 24 (cm²)", "24 × 2 ＝ 48 (cm³)"],
    },
    {
      cap: "上の部分は、**点P を頂点** として、面BEFC の上の 四角形GQRH を 底面とする **四角すい** だよ。",
      hide: ["pr1", "pr2", "mid"],
      add: [
        poly(["G", "Q", "R", "H"], { id: "trap", fill: "y", fo: 0.45, w: 2.4, c: "y" }),
        poly(["P", "G", "Q"], { id: "py1", fill: "p", fo: 0.3, w: 0 }),
        poly(["P", "Q", "R"], { id: "py2", fill: "p", fo: 0.2, w: 0 }),
        seg("P", "Q", { id: "pPQ", c: "p", w: 2.4 }), seg("P", "R", { id: "pPR", c: "p", w: 2.4, dash: true }),
      ],
      eq: ["## 上：四角すい P-GQRH"],
    },
    {
      cap: "底面の 四角形GQRH は、GQ と HR が 平行な **台形**。GQ＝7−2＝5、HR＝3−2＝1、その間は GH＝EF＝8 だね。",
      hide: ["n7"],
      add: inset,
      hl: ["trap"],
      eq: ["底面（台形）GQ＝7−2＝5　HR＝3−2＝1", "(5 ＋ 1) × 8 ÷ 2 ＝ 24 (cm²)"],
    },
    {
      cap: "四角すいの **高さ** は、P から 面BEFC までの きょり。PG は GQ にも GH にも 垂直だから、高さは PG＝DE＝**6** cm。",
      hide: ["pPQ", "pPR", "py1", "py2"],
      add: [
        seg("P", "G", { id: "h6", c: "a", w: 3.4 }), txt(m.PG[0] - 4, m.PG[1] - 8, "6", { id: "l6", size: 17, c: "a" }),
        rt("G", "P", "Q", { id: "rq", c: "a", s: 12 }), rt("G", "P", "H", { id: "rh", c: "a", s: 12 }),
      ],
      eq: ["高さ PG ＝ DE ＝ 6（PG ⊥ 面BEFC）", "[[1|3]] × 24 × 6 ＝ 48 (cm³)"],
    },
    {
      cap: "**ひっかけ**：すいの体積は [[1|3]] を かけるのを 忘れずに。高さも 台形の辺の 5 ではなく、面までの きょり 6 だよ。",
      hl: ["h6"],
      eq: ["// 角すい ＝ [[1|3]] × 底面積 × 高さ"],
    },
    {
      cap: "E をふくむ立体は、三角柱 48 と 四角すい 48 を あわせて、48＋48＝**96 cm³** だよ。",
      add: [
        poly(["D", "E", "G", "P"], { id: "fin1", fill: "b", fo: 0.3, w: 0 }), poly(["E", "F", "H", "G"], { id: "fin2", fill: "b", fo: 0.3, w: 0 }),
        poly(["P", "G", "Q"], { id: "fin3", fill: "p", fo: 0.3, w: 0 }),
      ],
      together: true,
      eqClear: true,
      eq: ["## 体積", "三角柱 48 ＋ 四角すい 48", "＝ 96", "=> 96 cm³"],
      fin: true,
    },
    {
      cap: "**確かめ**（参考）：三角柱を ななめに切った 立体は「底面積 ×（たての辺の平均）」でも 求められるよ。同じ 96 だね！",
      add: [txt(m.DP[0] - 9, m.DP[1] + 6, "2", { id: "n2", size: 17, anchor: "end", c: "a" }), txt(m.EQ[0] - 8, m.EQ[1] + 20, "7", { id: "n7", size: 17, anchor: "end", c: "a" }), txt(q.F[0] + 9, q.F[1] - 13, "3", { id: "n3r", size: 17, anchor: "start", c: "a" })],
      hide: [...INSET, "l6", "rq", "rh"],
      eqClear: true,
      eq: ["## 確かめ（参考）", "24 × (2 ＋ 7 ＋ 3) ÷ 3", "＝ 24 × 4 ＝ 96 ✓"],
    },
    {
      cap: "**答案の書き方**（1）。どこで 2つに 分けるかを 書いて、下の 三角柱の 体積を 求めよう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "頂点E をふくむ立体を、面DEF から高さ 2 cm の所で、面DEF に平行な平面で 2つに分ける（辺BE・CF との交点を G・H とする）。",
        "下の部分は、底面が △DEF、高さ 2 cm の三角柱なので",
        "[[1|2]] × 6 × 8 × 2 ＝ 48 (cm³)",
      ],
    },
    {
      cap: "（2）上の 四角すいの 底面（台形）と 高さを 書いて 体積を 求め、2つを たして 答えだよ。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "上の部分は、点P を頂点とし、台形GQRH を底面とする四角すい。GQ＝7−2＝5 (cm)、HR＝3−2＝1 (cm)、GH＝8 cm なので",
        "底面積は (5＋1)×8÷2 ＝ 24 (cm²)",
        "DE は面BEFC に垂直なので、高さは DE＝6 cm",
        "[[1|3]] × 24 × 6 ＝ 48 (cm³)",
        "よって 48 ＋ 48 ＝ 96 (cm³)",
        "=> 答え　96 cm³",
      ],
    },
  ],
};
