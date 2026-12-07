// c1 ⑤ 問3：台形ABCD を、F（FC＝3 cm）を通る直線 k で回す（過程を書く問）
//   右がわの三角形を k の反対がわに 折り返すと（点線）、AB より外に はみ出す → 左がわの立体 ＋ はみ出した部分。
import { P, seg, poly, txt, rt, ell, path } from "../../dsl.js";

// ── 図3（データと同じ 1 cm＝27、B (80, 296)）。k は x＝134
const U = 27, kx = 134, by = 296, ty = 80;
const A = [80, ty], B = [80, by], C = [215, by], D = [107, ty], Fd = [107, by], F = [kx, by];
const G = [kx, by - 6 * U], H = [kx, ty], J = [kx, by - 2 * U];
const mx = (p) => [2 * kx - p[0], p[1]];                       // k について 折り返す
const Cm = mx(C), Am = mx(A), Bm = mx(B), Dm = mx(D);
const I = [80, by - 2 * U], Im = mx(I);                          // 折り返した 辺GC' と AB の交点 I（BI＝2 cm）
const k4 = 0.25;                                                 // 円を ななめに見た 楕円の たて／よこ
const front = (c, rx, o = {}) => ell(c, rx, rx * k4, 180, 360, o);
const back = (c, rx, o = {}) => ell(c, rx, rx * k4, 0, 180, { dash: true, ...o });

// ── 検算（2通り）：model（左 94/3π ＋ はみ出し 14/3π）と、細い円筒（2πr × 高さ × dr）で たした体積。
//    軸から r の所の 高さ：左 6＋2r（r≦1）・8（1≦r≦2）、右 6−2r（r≦3）。重なりは max をとる。
{
  const onCD = (p) => Math.abs((p[0] - C[0]) * (D[1] - C[1]) - (D[0] - C[0]) * (p[1] - C[1])) < 1e-9;
  const onGCm = Math.abs((I[0] - G[0]) * (Cm[1] - G[1]) - (Cm[0] - G[0]) * (I[1] - G[1])) < 1e-9;
  const L = (r) => (r <= 1 ? 6 + 2 * r : r <= 2 ? 8 : 0), Rt = (r) => (r <= 3 ? 6 - 2 * r : 0);
  let v = 0; const n = 60000;
  for (let i = 0; i < n; i++) { const r = ((i + 0.5) * 3) / n; v += 2 * r * Math.max(L(r), Rt(r)) * (3 / n); }
  const left = 32 - 2 / 3, cone = 18, inner = 8 + 16 / 3, out = cone - inner;
  const ok = onCD(G) && onCD(Im) && onGCm && (by - G[1]) / U === 6 && (by - I[1]) / U === 2 && Math.abs(left - 94 / 3) < 1e-9 && Math.abs(inner - 40 / 3) < 1e-9 && Math.abs(out - 14 / 3) < 1e-9 && Math.abs(left + out - 36) < 1e-9 && Math.abs(v - 36) < 1e-3 && Math.abs(left + cone - inner - 36) < 1e-9;
  if (!ok) throw new Error("5-3：計算が合いません");
}

const base = [
  txt(10, 20, "図3", { size: 16, anchor: "start" }),
  seg([kx, 379.7], [kx, 36.8], { id: "axk", w: 1.2 }), txt(kx, 30, "k", { size: 18 }),
  path("M119 365.7A15 5 0 1 0 144.5 362.2", { w: 1.2 }), poly([[145.5, 361.2], [137.5, 359.2], [141.5, 366.2]], { fill: "g", fo: 1, w: 0 }),
  poly([A, B, C, D], { id: "trap", w: 2 }), seg(D, Fd, { id: "DF", w: 1.4 }),
  rt(B, A, C), rt(Fd, D, C), rt(F, H, C, { s: 8 }),
  P("A", A[0], A[1], "A", "nw"), P("B", B[0], B[1], "B", "sw"), P("D", D[0], D[1], "D", "ne"), P("C", C[0], C[1], "C", "se"), P("F", F[0], F[1], "F", "sw", { dot: false }),
  path("M80 80Q93.5 66 107 80", { id: "d1p", w: 1, dash: "4 3" }), txt(93.5, 68, "1 cm", { id: "d1t", size: 15 }),
  path("M80 296Q56 188 80 80", { id: "d8p", w: 1, dash: "4 3" }), txt(48, 193, "8 cm", { id: "d8t", size: 15 }),
  path("M80 296Q147.5 364 215 296", { id: "d5p", w: 1, dash: "4 3" }), txt(102.9, 332, "5 cm", { id: "d5t", size: 15 }),
  path("M134 296Q174.5 282 215 296", { id: "d3p", w: 1, dash: "4 3" }), txt(174.5, 283, "3 cm", { id: "d3t", size: 15 }),
];
const DIMS = ["d1p", "d1t", "d8p", "d8t", "d5p", "d5t", "d3p", "d3t"];

export default {
  key: "5-3",
  title: "回すと外にはみ出す回転体",
  answer: "36π cm³",
  view: [0, 0, 300, 400],
  steps: [
    {
      cap: "こんどは FC＝3 cm の点F を通る 直線 k が軸。台形ABCD を k のまわりに 1回転させた立体の体積を求めよう。",
      add: base,
    },
    {
      cap: "k と CD の交点を G。CD は よこ 1 cm で たて 2 cm 上がるから **FG＝2×3＝6 cm**。BF＝5−3＝**2 cm**。k で 左と右に 分けるよ。",
      add: [
        P("G", G[0], G[1], "G", "e"),
        poly([A, B, F, G, D], { id: "fL", fill: "b", fo: 0.3, w: 0 }),
        poly([G, F, C], { id: "fR", fill: "p", fo: 0.35, w: 0 }),
        seg(F, G, { id: "FG", c: "p", w: 3.2 }), txt(kx + 7, by - 3 * U + 5, "6", { id: "l6", size: 16, anchor: "start", c: "p" }),
        txt((B[0] + F[0]) / 2, by - 8, "2", { id: "lBF", size: 16, c: "p" }),
      ],
      eq: ["## 長さ", "FG ＝ 2 × 3 ＝ 6 (cm)　BF ＝ 5 − 3 ＝ 2 (cm)", "左：五角形ABFGD　右：三角形GFC"],
    },
    {
      cap: "右がわを k の反対がわに **折り返す**（点線）と… C は B より 1 cm 外に 出る。こんどは AB より外に **はみ出す** ね！",
      hide: ["lBF", "d5p", "d5t", "d8p", "d8t"],
      add: [
        poly([G, F, Cm], { id: "mirR", fill: "p", fo: 0.3, dash: true, w: 2.2, c: "p" }),
        P("Cm", Cm[0], Cm[1], "C'", "sw", { c: "p" }),
      ],
      hl: ["fL"],
    },
    {
      cap: "はみ出すのは、AB の外の 小さな三角形。GC' と AB の交点を I とすると、BI ＝ 2 × (3 − 2) ＝ **2 cm** だよ。",
      add: [
        P("I", I[0], I[1], "I", "w", { c: "a" }),
        poly([B, Cm, I], { id: "outL", fill: "hatch", c: "a", w: 2.2 }),
      ],
      eqClear: true,
      eq: ["## 考え方", "体積 ＝ 左がわの立体 ＋ はみ出した部分", "BI ＝ 2 × (3 − 2) ＝ 2 (cm)"],
    },
    {
      cap: "できる立体は、上に 小さな くぼみ がある 半径 2 cm の円柱の 下に、**すそ** が 広がった形。すそが はみ出した部分 だよ。",
      hide: ["fR", "mirR", "Cm", "outL", "l6", "FG", ...DIMS.filter((d) => !/^d[58]/.test(d))],
      add: [
        poly([D, A, I, Cm, F, G], { id: "xsL", fill: "b", fo: 0.25, w: 0 }),
        poly([Dm, Am, Im, C, F, G], { id: "xsR", fill: "b", fo: 0.25, w: 0 }),
        poly([I, Cm], { id: "sk1", close: false, w: 2 }), poly([Dm, Am, Im], { id: "sk2", close: false, w: 2, dash: true }),
        back(F, 3 * U, { id: "e3b" }), front(F, 3 * U, { id: "e3f" }),
        back(J, 2 * U, { id: "e2b" }), front(J, 2 * U, { id: "e2f" }),
        seg(A, I, { id: "wl" }), seg(Am, Im, { id: "wr" }),
        ell(H, 2 * U, 2 * U * k4, 0, 360, { id: "etop" }), ell(H, U, U * k4, 0, 360, { id: "ehole" }),
        seg(D, G, { id: "c1", dash: true }), seg(Dm, G, { id: "c2", dash: true }),
      ],
    },
    {
      cap: "〈左がわ〉は、半径 2 cm・高さ 8 cm の **円柱** から、半径 1 cm・高さ 8−6＝2 cm の **円すい** を くりぬいた形。",
      hide: ["e3b", "e3f", "e2b", "e2f", "etop", "ehole", "sk1", "sk2", "wl", "wr", "c1", "c2", "xsL", "xsR"],
      add: [
        poly([A, B, Bm, Am], { id: "cyl", fill: "y", fo: 0.35, w: 2.4 }),
        poly([D, H, G], { id: "h1", fill: "hatch", w: 0 }), poly([Dm, H, G], { id: "h2", fill: "hatch", w: 0 }),
        poly([D, G, Dm], { id: "hL", c: "a", w: 2 }),
        txt((B[0] + F[0]) / 2, by - 8, "2", { id: "l2r", size: 16, c: "p" }),
        txt((D[0] + H[0]) / 2, ty + 18, "1", { id: "l1r", size: 15, c: "p" }),
        txt(kx + 6, (ty + G[1]) / 2 + 5, "2", { id: "l2h", size: 15, anchor: "start", c: "p" }),
      ],
      eqClear: true,
      eq: ["## 〈左がわ〉五角形ABFGD", "π × 2^{2} × 8 − [[1|3]] × π × 1^{2} × 2", "＝ 32π − [[2|3]]π ＝ [[94|3]]π"],
    },
    {
      cap: "〈右がわ〉三角形GFC は、半径 3 cm・高さ 6 cm の**円すい**で 18π。でも 軸から 2 cm より内がわは、左がわの立体と **重なる** よ。",
      hide: ["cyl", "h1", "h2", "hL", "l2r", "l1r", "l2h"],
      add: [
        poly([G, F, C], { id: "cR", fill: "p", fo: 0.35, w: 2.2, c: "p" }),
        poly([G, F, Cm], { id: "cRm", fill: "p", fo: 0.2, dash: true, w: 2, c: "p" }),
        txt(kx + 7, by - 3 * U + 5, "6", { id: "l6b", size: 16, anchor: "start", c: "p" }),
      ],
      eq: ["## 〈右がわ〉三角形GFC", "円すい　[[1|3]] × π × 3^{2} × 6 ＝ 18π"],
    },
    {
      cap: "重なる 内がわ（2 cm まで）は、半径 2 cm・高さ 2 cm の**円柱** と、その上の 半径 2 cm・高さ 4 cm の**円すい** だね。",
      hide: ["l6b"],
      add: [
        poly([F, Bm, Im, J], { id: "inC", fill: "y", fo: 0.5, w: 2, c: "y" }),
        poly([J, Im, G], { id: "inT", fill: "b", fo: 0.45, w: 2 }),
        txt(Bm[0] + 6, by - U + 5, "2", { id: "lin2", size: 15, anchor: "start", c: "p" }),
        txt(kx - 6, (J[1] + G[1]) / 2 + 5, "4", { id: "lin4", size: 15, anchor: "end", c: "p" }),
      ],
      eqClear: true,
      eq: ["## 重なる内がわ", "π × 2^{2} × 2 ＋ [[1|3]] × π × 2^{2} × 4", "＝ 8π ＋ [[16|3]]π ＝ [[40|3]]π"],
    },
    {
      cap: "はみ出した部分は、円すい 18π から 内がわを ひいて、18π − [[40|3]]π ＝ **[[14|3]]π** だよ。",
      add: [
        poly([Bm, C, Im], { id: "outR", fill: "hatch", c: "a", w: 2.2 }),
        poly([B, Cm, I], { id: "outL2", fill: "hatch", c: "a", w: 2.2 }),
      ],
      eq: ["## はみ出した部分", "18π − [[40|3]]π ＝ [[54|3]]π − [[40|3]]π ＝ [[14|3]]π"],
    },
    {
      cap: "体積は、左がわ [[94|3]]π ＋ はみ出した部分 [[14|3]]π ＝ [[108|3]]π ＝ **36π cm³** だよ。",
      hide: ["cR", "cRm", "inC", "inT", "lin2", "lin4"],
      add: [
        poly([D, A, I, Cm, F, G], { id: "unL", fill: "b", fo: 0.22, w: 0 }),
        poly([Dm, Am, Im, C, F, G], { id: "unR", fill: "b", fo: 0.22, w: 0 }),
        poly([Dm, Am, Im], { id: "unRl", close: false, dash: true, w: 2 }),
      ],
      eqClear: true,
      eq: ["## 体積", "[[94|3]]π ＋ [[14|3]]π ＝ [[108|3]]π ＝ 36π", "=> 36π cm³"],
      fin: true,
    },
    {
      cap: "ここが**ひっかけ**！ 左 [[94|3]]π と 右 18π を そのまま たすと、重なり [[40|3]]π を **2回** 数えてしまう。ひけば 36π で 合うね。",
      hl: ["outR", "outL2"],
      eq: ["// [[94|3]]π ＋ 18π は ×（重なりを 2回 数える）", "## 確かめ", "[[94|3]]π ＋ 18π − [[40|3]]π ＝ [[108|3]]π ＝ 36π ✓"],
    },
    {
      cap: "**答案の書き方**。G・FG・BF を書いてから、〈左がわ〉の立体の形と 体積を 書こう。",
      eqClear: true,
      eq: [
        "## 答案の書き方（1）",
        "辺CD は、よこに 1 cm 進むと たてに 8 ÷ 4 ＝ 2 (cm) 上がる。",
        "直線k と辺CD の交点を G とすると、FG ＝ 2 × 3 ＝ 6 (cm)、BF ＝ 5 − 3 ＝ 2 (cm)",
        "〈左がわ〉半径 2 cm・高さ 8 cm の円柱から、半径 1 cm・高さ 2 cm の円すいを くりぬいた立体",
        "π × 2^{2} × 8 − [[1|3]] × π × 1^{2} × 2 ＝ [[94|3]]π (cm³)",
      ],
    },
    {
      cap: "〈右がわ〉は「内がわは 左がわに ふくまれる」と書いて、はみ出した部分だけを計算。最後に たして 答えだよ。",
      eqClear: true,
      eq: [
        "## 答案の書き方（2）",
        "〈右がわ〉半径 3 cm・高さ 6 cm の円すい。軸から 2 cm より内がわは 左がわの立体に ふくまれる。",
        "軸から 2 cm の所の高さは 2 × (3 − 2) ＝ 2 (cm)。内がわは 半径 2 cm・高さ 2 cm の円柱と 半径 2 cm・高さ 4 cm の円すい",
        "はみ出した部分 ＝ 18π − (8π ＋ [[16|3]]π) ＝ [[14|3]]π (cm³)",
        "よって [[94|3]]π ＋ [[14|3]]π ＝ 36π (cm³)",
        "=> 答え　36π cm³",
      ],
    },
  ],
};
