// 1/24 上級（④）：y＝−2x と y＝a/x の交点 A・B、②上の点C。y軸上の点P で △ABP＝△ABC（答え 9）
//   O は AB のまん中 → △ABC＝2△OAC。△OAC は 1辺6の正方形から 3つの直角三角形をひく（27/2）→ △ABC＝27。
//   △ABP＝△OAP＋△OBP＝3/2 p × 2＝3p＝27 → p＝9。
import { P, seg, poly, txt, arrow, rt } from "../../../suii/video/dsl.js";

// ── 座標平面（データの図と同じ：原点 (187.5, 193.2)、1目もり＝19）
const s = 19, ox = 187.5, oy = 193.2;
const r1 = (v) => Math.round(v * 10) / 10;
const X = (x) => r1(ox + x * s), Y = (y) => r1(oy - y * s);
const pt = (x, y) => [X(x), Y(y)];
const curve = (x0, x1, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return pt(x, -18 / x); });

// ── 検算：A(−3,6)・a＝−18・B(3,−6)・C(−6,3)。△OAC（くつひも）＝27/2、正方形からひいても 27/2。△ABC＝27。3p＝27 → p＝9
const a = -3 * (-2 * -3);
const A0 = [-3, 6], B0 = [3, -6], C0 = [-6, 18 / 6];
const tri = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2;
const OAC = tri([0, 0], A0, C0), ABC = tri(A0, B0, C0), box = 36 - 9 - 9 / 2 - 9, p = ABC / 3;
if (a !== -18 || C0[1] !== -18 / -6 || OAC !== 13.5 || box !== 13.5 || ABC !== 27 || p !== 9 || tri(A0, B0, [0, p]) !== 27) throw new Error("1/24：計算が合いません");

const base = [
  arrow([26, oy], [349, oy], { w: 1.6 }), txt(343, oy + 21, "x", { size: 17 }),
  arrow([ox, 354.7], [ox, 2], { w: 1.6 }), txt(173.5, 12, "y", { size: 17 }),
  P("O", ox, oy, "O", "sw", { dot: false }),
  seg(pt(-4.389, 8.778), pt(4.247, -8.494), { id: "g1" }), txt(100.1, 38.6, "①", { size: 16 }),
  poly(curve(-8.5, -2.053), { close: false, id: "g2a" }), txt(35.5, 166.8, "②", { size: 16 }),
  poly(curve(2.142, 8.5), { close: false, id: "g2b" }),
  seg(pt(-3, 6), pt(-3, 0), { dash: true, w: 1.3 }), txt(X(-3), oy + 19, "−3", { size: 15 }),
  seg(pt(3, -6), pt(3, 0), { dash: true, w: 1.3 }), txt(X(3), oy + 19, "3", { size: 15 }),
  seg(pt(-6, 3), pt(-6, 0), { dash: true, w: 1.3 }), txt(X(-6), oy + 19, "−6", { size: 15 }),
  P("A", X(-3), Y(6), "A", "ne"), P("B", X(3), Y(-6), "B", "sw"), P("C", X(-6), Y(3), "C", "sw"),
];

// 正方形（x −6〜0、y 0〜6）の 4すみ
const S1 = pt(-6, 6), S2 = pt(0, 6), S3 = pt(-6, 0);

export default {
  key: "2027-01-24-3",
  title: "y軸上の点と面積",
  answer: "9",
  view: [0, -4, 375, 384],
  steps: [
    {
      cap: "①は y＝−2x、②は y＝[[a|x]]。y軸の 正の部分に 点P を **△ABP＝△ABC** と なるように とる。P の y 座標を 求めよう。",
      add: base,
    },
    {
      cap: "まず 座標。A は ①の上で x＝−3 だから y＝−2×(−3)＝6。A(−3, 6) を ②に 入れて a を 求めよう。",
      add: [seg("A", S2, { id: "hA", dash: true, w: 1.3 }), txt(ox - 6, Y(6) - 5, "6", { id: "l6", size: 15, anchor: "end" })],
      eq: ["## 点の座標", "A：y＝−2×(−3)＝6 → A(−3, 6)", "②：a＝(−3)×6＝−18 → y＝−[[18|x]]"],
    },
    {
      cap: "B は ①の上で x＝3 だから B(3, −6)。C は ②の上で x＝−6 だから y＝[[−18|−6]]＝3、C(−6, 3) だね。",
      add: [
        seg("B", pt(0, -6), { id: "hB", dash: true, w: 1.3 }), txt(ox - 6, Y(-6) + 5, "−6", { id: "lm6", size: 15, anchor: "end" }),
        seg("C", pt(0, 3), { id: "hC", dash: true, w: 1.3 }), txt(ox + 6, Y(3) + 5, "3", { id: "l3", size: 15, anchor: "start" }),
      ],
      eq: ["B：y＝−2×3＝−6 → B(3, −6)", "C：y＝[[−18|−6]]＝3 → C(−6, 3)"],
    },
    {
      cap: "A(−3, 6) と B(3, −6) は、O を はさんで 反対がわに 同じ きょり。だから **O は 線分AB の まん中の点** だよ。",
      hide: ["hC", "l3"],
      add: [
        poly(["A", "B", "C"], { id: "fABC", fill: "y", fo: 0.25, w: 2.4 }),
        seg("A", "O", { id: "tA", tick: 1, w: 0.1 }), seg("O", "B", { id: "tB", tick: 1, w: 0.1 }),
      ],
      eqClear: true,
      eq: ["## △ABC の面積", "O は 線分AB の まん中の点（OA＝OB）"],
    },
    {
      cap: "OC で 分けると、△OAC と △OBC は 底辺 OA＝OB、高さ（C から 直線AB まで）も 同じ。だから **面積が 等しい** ね。",
      add: [
        poly(["O", "A", "C"], { id: "fOAC", fill: "b", fo: 0.35, w: 0 }),
        poly(["O", "B", "C"], { id: "fOBC", fill: "p", fo: 0.35, w: 0 }),
        seg("O", "C", { id: "OC", w: 2.4 }),
      ],
      eq: ["△OBC ＝ △OAC", "△ABC ＝ △OAC × 2"],
    },
    {
      cap: "△OAC は 底辺と 高さが わかりにくい。**1辺 6 の正方形** で かこんで、まわりの 直角三角形を ひこう。",
      hide: ["fABC", "fOBC", "tA", "tB"],
      add: [poly([S1, S2, "O", S3], { id: "sq", w: 2.2 })],
      eq: ["## △OAC（正方形で かこむ）", "正方形 6 × 6 ＝ 36"],
    },
    {
      cap: "まわりの 直角三角形は [[1|2]]×3×6＝9、[[1|2]]×3×3＝[[9|2]]、[[1|2]]×6×3＝9。36 から ひくと [[27|2]] だね。",
      add: [
        poly(["O", S2, "A"], { id: "k1", fill: "k", fo: 0.35, w: 0 }), poly(["A", S1, "C"], { id: "k2", fill: "k", fo: 0.35, w: 0 }), poly(["C", S3, "O"], { id: "k3", fill: "k", fo: 0.35, w: 0 }),
        txt(170, 124, "9", { id: "a1", size: 15 }), txt(90, 99, "9/2", { id: "a2", size: 14 }), txt(108, 181, "9", { id: "a3", size: 15 }),
        txt(102, Y(6) - 6, "3", { id: "s1", size: 14, c: "k" }), txt(168, Y(6) - 6, "3", { id: "s2", size: 14, c: "k" }),
        txt(X(-6) - 8, 113, "3", { id: "s3", size: 14, anchor: "end", c: "k" }), txt(X(-6) - 8, 170, "3", { id: "s4", size: 14, anchor: "end", c: "k" }),
      ],
      eq: ["36 − [[1|2]]×3×6 − [[1|2]]×3×3 − [[1|2]]×6×3", "＝ 36 − 9 − [[9|2]] − 9 ＝ [[27|2]]"],
    },
    {
      cap: "△OAC＝[[27|2]] だから、△ABC は その 2倍で [[27|2]]×2＝**27 cm²** だよ。",
      hide: ["sq", "k1", "k2", "k3", "a1", "a2", "a3", "s1", "s2", "s3", "s4"],
      add: [poly(["A", "B", "C"], { id: "fABC2", fill: "y", fo: 0.25, w: 0 }), txt(128, 160, "27", { id: "l27", size: 17 })],
      eq: ["△ABC ＝ [[27|2]] × 2 ＝ 27 (cm²)"],
    },
    {
      cap: "次は △ABP。P(0, p) と おく（p＞0）。OP で 分けると △OAP と △OBP。どちらも **底辺を OP＝p** と みよう。",
      hide: ["fABC2", "l27", "fOAC", "OC", "l6"],
      add: [
        P("P", ox, Y(9), "P", "e"),
        poly(["A", "B", "P"], { id: "fABP", fill: "b", fo: 0.25, w: 2.4 }),
        seg("O", "P", { id: "OP", w: 3.4 }), txt(ox - 7, Y(7.5) + 5, "p", { id: "lp", size: 17, anchor: "end" }),
      ],
      eqClear: true,
      eq: ["## △ABP の面積", "P(0, p) とおく（p ＞ 0）", "△ABP ＝ △OAP ＋ △OBP"],
    },
    {
      cap: "高さは A と B から y軸までの きょりで、どちらも **3**。△OAP＝△OBP＝[[1|2]]×p×3 だよ。",
      hide: ["hA", "hB"],
      add: [
        seg("A", S2, { id: "hA3", w: 2.6 }), rt(S2, "A", "O", { id: "rA" }), txt((X(-3) + ox) / 2, Y(6) + 19, "3", { id: "h3a", size: 16 }),
        seg("B", pt(0, -6), { id: "hB3", w: 2.6 }), rt(pt(0, -6), "O", "B", { id: "rB" }), txt((X(3) + ox) / 2, Y(-6) - 7, "3", { id: "h3b", size: 16 }),
      ],
      eq: ["△OAP ＝ [[1|2]] × p × 3 ＝ [[3|2]]p", "△OBP ＝ [[1|2]] × p × 3 ＝ [[3|2]]p"],
    },
    {
      cap: "**ひっかけ**：A の x 座標は −3 だけど、高さは **きょり（長さ）** だから 3。−3 の まま 使わないでね。",
      hl: ["hA3", "h3a"],
      eq: ["// 底辺・高さは 長さ → いつも 正の数"],
    },
    {
      cap: "△ABP＝△ABC だから [[3|2]]p＋[[3|2]]p＝27。3p＝27 で **p＝9**。p＞0 に 合うね。",
      add: [txt(ox - 7, Y(9) + 5, "9", { id: "l9", size: 16, anchor: "end", c: "a" })],
      eqClear: true,
      eq: ["## 方程式（△ABP＝△ABC）", "[[3|2]]p ＋ [[3|2]]p ＝ 27", "3p ＝ 27　p ＝ 9（p ＞ 0 に合う）", "// 確かめ：[[1|2]]×9×3×2 ＝ 27 ＝ △ABC ✓", "=> P の y 座標は 9"],
      fin: true,
    },
    {
      cap: "**答案の書き方**。まず 座標と a、△OAC の 求め方、「O が AB の まん中」から △ABC を 書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "A は ①上の点なので y＝−2×(−3)＝6、A(−3, 6)。②に代入して a＝(−3)×6＝−18",
        "B(3, −6)、C の y 座標は [[−18|−6]]＝3 で C(−6, 3)",
        "△OAC＝6×6−9−[[9|2]]−9＝[[27|2]] (cm²)",
        "O は 線分AB の まん中の点なので △ABC＝[[27|2]]×2＝27 (cm²)",
      ],
    },
    {
      cap: "次に P(0, p) と おいて、△ABP を p で 表して 方程式を 解く。「p＞0 に 合う」も 書いてね。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "P(0, p) とする（p＞0）。△ABP＝△OAP＋△OBP で、どちらも 底辺 OP＝p、高さ 3 なので",
        "[[1|2]]×p×3＋[[1|2]]×p×3＝27",
        "3p＝27　p＝9　これは p＞0 に合う。",
        "=> 答え　9",
      ],
    },
  ],
};
