// d1 ⑤ 問2：6 を入力 → P＝A、Q＝D。頂点E がわの三角柱（△AER）を取りのぞく。次に 3 を入力 → AP＝3。
//   辺AD をふくむ立体は △APR（底辺 AP＝3・高さ 6）を底面とする 三角柱 → 9×6＝54
import { P, seg, poly, txt, rt, solid } from "../../dsl.js";

// ── 立方体 ABCD-EFGH（1辺 6 cm）。データの図と同じ向き・縮尺（1cm＝36、おく 1cm で 右へ 18・上へ 15.12）
const r1 = (v) => Math.round(v * 10) / 10;
const pr = ([x, y, z]) => [r1(51.2 + 36 * x + 18 * y), r1(357.9 - 36 * z - (90.7 / 6) * y)];
const V = { A: [0, 0, 6], B: [6, 0, 6], C: [6, 6, 6], D: [0, 6, 6], E: [0, 0, 0], F: [6, 0, 0], G: [6, 6, 0], H: [0, 6, 0] };
const cube = solid(pr, V,
  [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "E"], ["B", "F"], ["C", "G"], ["E", "F"], ["F", "G"]],
  [["D", "H"], ["H", "E"], ["H", "G"]],
  { lp: { A: "w", B: "e", C: "ne", D: "nw", E: "sw", F: "se", G: "e", H: "nw" } });
const cubeEls = cube.els.map((e) => (e.t === "seg" ? { ...e, id: "e" + e.a + e.b } : e));
const P0 = pr([1.2, 0, 6]), Q0 = pr([1.2, 6, 6]), R = pr([4, 0, 0]), S = pr([4, 6, 0]);
const P2 = pr([3, 0, 6]), Q2 = pr([3, 6, 6]), K = pr([4, 0, 6]);   // K：R から 直線AB へ おろした垂線の足（図では名前なし）

// ── 検算：取りのぞく三角柱 4×6÷2×6＝72。残り 144。△APR＝3×6÷2＝9（くつひもの公式でも）、体積 54。右の立体 (3＋2)×6÷2×6＝90、54＋90＝144
const shoe = (Q) => Math.abs(Q.reduce((u, p, i) => { const q = Q[(i + 1) % Q.length]; return u + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const rem = 216 - (4 * 6) / 2 * 6, tri = shoe([[0, 6], [3, 6], [4, 0]]), vol = tri * 6, other = ((3 + 2) * 6) / 2 * 6;
if (rem !== 144 || tri !== 9 || (3 * 6) / 2 !== 9 || vol !== 54 || other !== 90 || vol + other !== rem || K[0] !== R[0]) throw new Error("5-2：計算が合いません");

const GONE = ["eAE", "eEF", "eHE", "eDH", "eHG", "E", "H", "gF", "gB", "lGone", "cut1", "cAR", "cDS", "pA", "pD", "lER"];

export default {
  key: "5-2",
  title: "2回切った立体の体積",
  answer: "54 cm³",
  view: [0, 20, 430, 370],
  steps: [
    {
      cap: "まず **6 を入力**して切り、頂点E をふくむ立体を取りのぞく。次に **3 を入力**して もう一度切る。辺AD をふくむ立体の体積は？",
      add: [
        ...cubeEls,
        P("P0", P0[0], P0[1], "P", "s"), P("Q0", Q0[0], Q0[1], "Q", "n"), seg("P0", "Q0", { id: "ePQ0" }),
        P("R", R[0], R[1], "R", "s"), P("S", S[0], S[1], "S", "n"), seg("R", "S", { id: "eRS", dash: true }),
      ],
    },
    {
      cap: "6 を入力すると BP＝CQ＝6 cm。だから **P は A に、Q は D に** 重なるよ。切り口は 長方形ADSR だね。",
      hide: ["P0", "Q0", "ePQ0"],
      add: [
        P("pA", cube.pt.A[0], cube.pt.A[1], "P", "s"), P("pD", cube.pt.D[0], cube.pt.D[1], "Q", "ne"),
        poly(["A", "D", "S", "R"], { id: "cut1", fill: "y", fo: 0.4, w: 0 }),
        seg("A", "R", { id: "cAR", w: 2.4 }), seg("D", "S", { id: "cDS", w: 2.4, dash: true }),
      ],
      eq: ["## 6 を入力", "BP ＝ CQ ＝ 6 → P は A、Q は D", "切り口は 長方形ADSR"],
    },
    {
      cap: "頂点E をふくむのは、△AER を底面とする **三角柱**（ER＝6−2＝4 cm）。これを 取りのぞくよ。",
      add: [
        poly(["A", "E", "R"], { id: "gF", fill: "k", fo: 0.5, w: 0 }),
        poly(["D", "H", "S"], { id: "gB", fill: "k", fo: 0.2, w: 0 }),
        txt(123, 378, "4 cm", { id: "lER", size: 14 }),
        txt(84, 318, "取りのぞく", { id: "lGone", size: 14, c: "g" }),
      ],
      eq: ["頂点E がわ（△AER の三角柱）を取りのぞく"],
    },
    {
      cap: "残った立体は こんな形。前の面が 四角形ABFR の 立体だよ。",
      hide: GONE,
      add: [
        seg("A", "R", { id: "kAR", c: "g" }), seg("D", "S", { id: "kDS", c: "g", dash: true }),
        seg("R", "F", { id: "kRF", c: "g" }), seg("S", "G", { id: "kSG", c: "g", dash: true }),
        txt(231, 378, "2 cm", { id: "lRF", size: 14, c: "g" }),
      ],
    },
    {
      cap: "次に **3 を入力**。BP＝CQ＝3 cm だから、AP＝DQ＝6−3＝**3 cm**。PQ と RS を通る平面で、もう一度切るよ。",
      add: [
        P("P2", P2[0], P2[1], "P", "s", { c: "g" }), P("Q2", Q2[0], Q2[1], "Q", "n", { c: "g" }), seg("P2", "Q2", { id: "ePQ2", c: "g" }),
        poly(["P2", "Q2", "S", "R"], { id: "cut2", fill: "y", fo: 0.4, w: 0 }),
        seg("P2", "R", { id: "cPR", w: 2.4 }), seg("Q2", "S", { id: "cQS", w: 2.4, dash: true }),
        txt(105, 134, "3 cm", { id: "lAP", size: 14 }), txt(207, 161, "3 cm", { id: "lPB", size: 14 }),
      ],
      eqClear: true,
      eq: ["## 3 を入力", "BP ＝ CQ ＝ 3 cm", "AP ＝ DQ ＝ 6 − 3 ＝ 3 (cm)"],
    },
    {
      cap: "辺AD をふくむのは、切り口より**左がわ**。前の面 △APR と うしろの面 △DQS が 同じ形の、**三角柱**だよ。",
      hide: ["cut2", "lPB"],
      add: [
        poly(["A", "P2", "R"], { id: "fF", fill: "p", fo: 0.3, w: 0 }),
        poly(["A", "P2", "Q2", "D"], { id: "fT", fill: "p", fo: 0.3, w: 0 }),
        poly(["D", "Q2", "S"], { id: "fB", fill: "p", fo: 0.15, w: 0 }),
      ],
      together: true,
      eq: ["## 辺AD をふくむ立体", "△APR を底面、AD ＝ 6 cm を高さ とする三角柱"],
    },
    {
      cap: "△APR の面積。底辺を AP＝3 cm にすると、高さは R から 直線AB までの きょり。立方体の高さと同じ **6 cm** だよ。",
      hl: ["fF"],
      add: [
        seg("R", K, { id: "hR", dash: true, w: 2, c: "a" }), rt(K, "A", "R", { id: "rK", c: "a" }),
        txt(203, 262, "6 cm", { id: "l6", size: 14, anchor: "start", c: "a" }),
      ],
      eqClear: true,
      eq: ["## △APR", "底辺 AP ＝ 3、高さ ＝ 6", "3 × 6 ÷ 2 ＝ 9 (cm²)", "// R は P の真下ではないけれど、高さは 6 cm"],
    },
    {
      cap: "三角柱の体積 ＝ 底面積 × 高さ。高さは 辺AD の 6 cm だから、9 × 6 ＝ **54 cm³** だよ。",
      hl: ["fF", "fT", "fB"],
      eq: ["## 体積", "9 × 6 ＝ 54", "=> 54 cm³"],
      fin: true,
    },
    {
      cap: "**確かめ**：右の立体は 台形PBFR が底面で (3＋2)×6÷2×6＝90。54＋90＝144＝216−72 で合うね。",
      eqClear: true,
      eq: ["## 確かめ", "取りのぞいた三角柱　4 × 6 ÷ 2 × 6 ＝ 72", "右の立体　(3 ＋ 2) × 6 ÷ 2 × 6 ＝ 90", "54 ＋ 90 ＝ 144 ＝ 216 − 72 ✓"],
    },
  ],
};
