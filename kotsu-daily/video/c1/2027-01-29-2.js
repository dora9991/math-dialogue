// 1/29 中級：正三角形ABC を DE で折り返して A が 辺BC 上の F に。∠BFD＝50° → あ（∠DEF）＝65°
//   ∠DFE＝∠A＝60° → 一直線で ∠EFC＝70° → △EFC で ∠FEC＝50° → ∠AEF＝130° → あ＝130÷2＝65°
import { P, seg, poly, ang, txt, geo, dirDeg } from "../../../suii/video/dsl.js";

// ── データの図（viewBox 0 0 274.4 250.2）と同じ座標。1辺 220 の正三角形。F は ∠BFD＝50° に なるよう 計算で置く ──
const B = [27.2, 220.8], C = [247.2, 220.8], S = C[0] - B[0];
const A = [(B[0] + C[0]) / 2, B[1] - (S * Math.sqrt(3)) / 2];
const sin = (d) => Math.sin((d * Math.PI) / 180);
const k = S / (sin(50) + sin(60));                       // △DBF（∠B＝60、∠BFD＝50、∠BDF＝70）で BD＋DF＝BD＋DA＝220
const F = [B[0] + k * sin(70), B[1]];
const D = geo.lerp(B, A, (k * sin(50)) / S);
const H = geo.mid(A, F), Hd = [H[0] + (F[1] - A[1]), H[1] - (F[0] - A[0])];   // 折り目 ＝ AF の 垂直二等分線
const E = geo.interLL(H, Hd, A, C);
const angAt = (at, p, q) => { let d = Math.abs(dirDeg(at, p) - dirDeg(at, q)); return d > 180 ? 360 - d : d; };
const near = (p, q, e = 0.3) => geo.dist(p, q) < e;
if (!near(A, [137.2, 30.3]) || !near(D, [78.8, 131.4]) || !near(E, [190, 121.7]) || !near(F, [153.9, 220.8])) throw new Error("1/29：データの図とずれている");
if (!near(geo.reflect(A, D, E), F, 1e-6) || Math.abs(angAt(F, B, D) - 50) > 1e-6) throw new Error("1/29：折り返しが ずれている");
// ── 答えを 2通りで確かめる：E の側（あ＝(180−50)÷2）と D の側（∠EDF＝(180−70)÷2、△DEF の和）
const efc = 180 - (50 + 60), fec = 180 - (efc + 60), aef = 180 - fec, ans = aef / 2;
const bdf = 180 - (60 + 50), edf = (180 - bdf) / 2;
if (ans !== 65 || Math.abs(angAt(E, D, F) - 65) > 1e-6 || 60 + ans + edf !== 180 || Math.abs(angAt(D, E, F) - 55) > 1e-6) throw new Error("1/29：答えが合わない");

// 点の名前（データの図の 文字の位置に そろえる）
const L = (id, p, lx, ly) => P(id, p[0], p[1], id, "n", { dot: false, dx: lx - p[0], dy: ly - p[1] + 6 });

export default {
  key: "2027-01-29-2",
  title: "正三角形の折り返し",
  answer: "65°",
  view: [-2, 0, 278, 252],
  steps: [
    {
      cap: "正三角形ABC を、線分DE を 折り目にして 折り返すと、頂点A が 辺BC 上の 点F に 重なったよ。∠BFD＝50° のとき、**あ**（∠DEF）を求めよう。",
      add: [
        L("A", A, 137.2, 18.3), L("B", B, 15.2, 226.8), L("C", C, 259.2, 226.8), L("D", D, 65.8, 129.4), L("E", E, 203, 119.7), L("F", F, 153.9, 234.8),
        seg("A", "D", { dash: "5 4", w: 1.6 }), seg("A", "E", { dash: "5 4", w: 1.6 }),
        seg("D", "B", { w: 1.6 }), seg("B", "C", { w: 1.6 }), seg("C", "E", { w: 1.6 }),
        poly(["D", "F", "E"], { w: 1.8 }),
        ang("F", "B", "D", { r: 22, w: 1.3, l: "50°", lr: 38 }),
        ang("E", "D", "F", { id: "aQ", r: 20, w: 1.3, l: "あ", lr: 33, size: 15 }),
      ],
    },
    {
      cap: "正三角形の 角は どれも **60°**。折り返すと △ADE と △FDE は ぴったり重なるから、**∠DFE ＝ ∠DAE ＝ 60°** だよ。",
      add: [
        poly(["A", "D", "E"], { id: "t0", fill: "y", fo: 0.18, w: 0 }), poly(["F", "D", "E"], { id: "t1", fill: "y", fo: 0.18, w: 0 }),
        ang("A", "D", "E", { id: "aA", r: 22, c: "p", fill: "p", m: 1, l: "60°", lr: 40 }),
        ang("F", "D", "E", { id: "aF", r: 22, c: "p", fill: "p", m: 1, l: "60°", lr: 40 }),
      ],
      eq: ["## ① 折り返し（重なる角は等しい）", "∠DFE ＝ ∠DAE ＝ 60°"],
    },
    {
      cap: "点F の ところは **一直線 BFC**（180°）。180° から 50° と 60° を ひいて、∠EFC ＝ **70°** だね。",
      hide: ["t0", "t1"],
      add: [seg("B", "C", { id: "bc", c: "b", w: 3, o: 0.5 }), ang("F", "E", "C", { id: "aF2", r: 24, c: "b", fill: "b", l: "70°", lr: 40 })],
      eq: ["## ② 一直線 BFC", "∠EFC ＝ 180° − (50° ＋ 60°) ＝ 70°"],
    },
    {
      cap: "次に **三角形EFC**。∠C ＝ 60°（正三角形の角）だから、内角の和 180° から ∠FEC ＝ 180° − (70° ＋ 60°) ＝ **50°**。",
      hide: ["bc"],
      add: [poly(["E", "F", "C"], { id: "tE", fill: "b", fo: 0.2, w: 0 }), ang("C", "E", "F", { id: "aC", r: 22, c: "y", l: "60°", lr: 38 }),
        ang("E", "F", "C", { id: "aE1", r: 20, c: "b", fill: "b", l: "50°", lr: 36 })],
      eq: ["## ③ 三角形EFC", "∠FEC ＝ 180° − (70° ＋ 60°) ＝ 50°"],
    },
    {
      cap: "点E の ところも **一直線 AEC**。∠AEF ＝ 180° − 50° ＝ **130°**。この 130° を 折り目DE が 分けているよ。",
      hide: ["tE", "aQ"],
      add: [ang("E", "A", "F", { id: "aE2", r: 34, c: "y", w: 2.4, l: "130°", lr: 50 })],
      eqClear: true,
      eq: ["// ∠DFE ＝ 60°、∠EFC ＝ 70°、∠FEC ＝ 50°", "## ④ 一直線 AEC", "∠AEF ＝ 180° − 50° ＝ 130°"],
    },
    {
      cap: "折り返すと **∠AED ＝ ∠FED**。130° を ちょうど 半分に するから、あ ＝ 130° ÷ 2 ＝ **65°** だよ。",
      hide: ["aE2"],
      add: [ang("E", "A", "D", { id: "aE3", r: 22, c: "p", m: 1, l: "65°", lr: 40 }), ang("E", "D", "F", { id: "ans", r: 20, c: "a", w: 3, fill: "a", m: 1, l: "65°", lr: 38 })],
      eq: ["## ⑤ 折り返し", "あ ＝ ∠FED ＝ ∠AED ＝ 130° ÷ 2", "＝ 65°", "=> あ ＝ 65°"],
      fin: true,
    },
    {
      cap: "**ひっかけ**：130° を そのまま あ に しないでね。折り目DE の **両がわ** に 同じ大きさの角が あるから、半分 だよ。",
      hl: ["aE3", "ans"],
      eq: ["// あ ＝ 130° は まちがい"],
    },
    {
      cap: "**確かめ**：D の側も 同じように。△DBF で ∠BDF ＝ 70°、∠ADF ＝ 110° だから ∠EDF ＝ 55°。△DEF は 60° ＋ 65° ＋ 55° ＝ 180°。合うね！",
      hide: ["aE3", "aF2", "aC", "aE1"],
      add: [poly(["D", "E", "F"], { id: "tD", fill: "y", fo: 0.18, w: 0 }), ang("D", "E", "F", { id: "aD", r: 22, c: "b", fill: "b", l: "55°", lr: 40 })],
      eqClear: true,
      eq: ["## 確かめ（D の側から）", "∠BDF ＝ 180° − (60° ＋ 50°) ＝ 70°", "∠EDF ＝ (180° − 70°) ÷ 2 ＝ 55°", "60° ＋ 65° ＋ 55° ＝ 180° ✓"],
    },
  ],
};
