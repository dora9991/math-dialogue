// c1 ⑤ 問2：台形ABCD を、E（EC＝1 cm）を通る直線 n で回す → 右がわは 左がわに ふくまれる → 円柱 − 円すい
//   右がわの三角形を n の反対がわに 折り返して（点線）、左がわの中に 入ることを 見せる。
import { P, seg, poly, txt, rt, ell, path } from "../../dsl.js";

// ── 図2（データと同じ 1 cm＝27、B (80, 296)）。n は x＝188
const U = 27, nx = 188, by = 296, ty = 80;
const A = [80, ty], B = [80, by], C = [215, by], D = [107, ty], E = [nx, by], F = [107, by];
const G = [nx, by - 2 * U], H = [nx, ty];
const mx = (p) => [2 * nx - p[0], p[1]];                     // n について 折り返す
const Am = mx(A), Bm = mx(B), Dm = mx(D), Cm = mx(C);
const ry = 27, ry3 = 20;
const front = (c, rx, o = {}) => ell(c, rx, ry, 180, 360, o);
const back = (c, rx, o = {}) => ell(c, rx, ry, 0, 180, { dash: true, ...o });

// ── 検算：G は CD 上（EG＝2）。左がわ ＝ 円柱 128π − 円すい 18π ＝ 110π。
//    軸から r の所の 高さ：左 2＋2r（r≦3）・8（3≦r≦4）、右 2−2r（r≦1）→ 右 ≦ 左 で ふくまれる。
//    体積を 細い円筒（2πr × 高さ × dr）で たしても 110π。
{
  const onCD = Math.abs((G[0] - C[0]) * (D[1] - C[1]) - (D[0] - C[0]) * (G[1] - C[1])) < 1e-9;
  const L = (r) => (r <= 3 ? 2 + 2 * r : r <= 4 ? 8 : 0), Rt = (r) => (r <= 1 ? 2 - 2 * r : 0);
  let inside = true, v = 0; const n = 40000;
  for (let i = 0; i < n; i++) { const r = ((i + 0.5) * 4) / n; if (Rt(r) > L(r) + 1e-12) inside = false; v += 2 * r * Math.max(L(r), Rt(r)) * (4 / n); }
  const cyl = 16 * 8, cone = (9 * 6) / 3;
  if (!onCD || (by - G[1]) / U !== 2 || !inside || cyl - cone !== 110 || Math.abs(v - 110) > 1e-3) throw new Error("5-2：計算が合いません");
}

const base = [
  txt(10, 20, "図2", { size: 16, anchor: "start" }),
  seg([nx, 379.7], [nx, 36.8], { id: "axn", w: 1.2 }), txt(nx, 30, "n", { size: 18 }),
  path("M173 365.7A15 5 0 1 0 198.5 362.2", { w: 1.2 }), poly([[199.5, 361.2], [191.5, 359.2], [195.5, 366.2]], { fill: "g", fo: 1, w: 0 }),
  poly([A, B, C, D], { id: "trap", w: 2 }), seg(D, F, { id: "DF", w: 1.4 }),
  rt(B, A, C), rt(F, D, C), rt(E, H, C, { s: 8 }),
  P("A", A[0], A[1], "A", "nw"), P("B", B[0], B[1], "B", "sw"), P("D", D[0], D[1], "D", "ne"), P("C", C[0], C[1], "C", "e"), P("E", E[0], E[1], "E", "sw", { dot: false }),
  path("M80 80Q93.5 66 107 80", { id: "d1p", w: 1, dash: "4 3" }), txt(93.5, 68, "1 cm", { id: "d1t", size: 15 }),
  path("M80 296Q56 188 80 80", { id: "d8p", w: 1, dash: "4 3" }), txt(48, 193, "8 cm", { id: "d8t", size: 15 }),
  path("M80 296Q147.5 364 215 296", { id: "d5p", w: 1, dash: "4 3" }), txt(123.2, 343, "5 cm", { id: "d5t", size: 15 }),
  path("M188 296Q201.5 308 215 296", { id: "dEp", w: 1, dash: "4 3" }), seg([201.5, 302], [221, 317.6], { id: "dEl", w: 0.9 }), txt(231.5, 331, "1 cm", { id: "dEt", size: 15 }),
];

export default {
  key: "5-2",
  title: "台形を中の直線で回した立体",
  answer: "110π cm³",
  view: [0, 0, 330, 400],
  steps: [
    {
      cap: "台形ABCD を、E を通る直線 n を軸に 1回転させるよ。こんどは 軸 n が 台形の **中を 通る** のが ポイントだね。",
      add: base,
    },
    {
      cap: "n と 辺CD の交点を G とするよ。CD は、よこに 1 cm 進むと たてに 8÷4＝**2 cm** 上がる。EC＝1 だから **EG＝2 cm**。",
      add: [P("G", G[0], G[1], "G", "e"), seg(E, G, { id: "EG", c: "p", w: 3.6 }), txt(nx - 6, by - U + 5, "2", { id: "l2", size: 16, anchor: "end", c: "p" })],
      eq: ["## 点G（n と CD の交点）", "CD：よこ 1 cm で たて 8 ÷ 4 ＝ 2 cm", "EG ＝ 2 × 1 ＝ 2 (cm)"],
    },
    {
      cap: "n で 台形を 左と右に 分けるよ。左は 五角形ABEGD、右は 三角形GEC。どちらも n のまわりを 回るね。",
      add: [
        poly([A, B, E, G, D], { id: "fL", fill: "b", fo: 0.3, w: 0 }),
        poly([G, E, C], { id: "fR", fill: "p", fo: 0.35, w: 0 }),
      ],
      together: true,
    },
    {
      cap: "右がわを n の反対がわに **折り返して** みよう（点線）。C は B から 3 cm の所に くる。左がわの中に **すっぽり 入る** ね！",
      add: [
        poly([G, E, Cm], { id: "mirR", fill: "p", fo: 0.35, dash: true, w: 2.2, c: "p" }),
        P("Cm", Cm[0], Cm[1], "C'", "sw", { c: "p" }),
      ],
      hide: ["l2"],
      hl: ["fL"],
    },
    {
      cap: "だから、右がわを回した 円すいは、左がわを回した立体の **中に ふくまれる**。体積は **左がわだけ** 考えれば いいね。",
      hl: ["mirR"],
      eq: ["## 考え方", "右がわの立体は、左がわの立体に ふくまれる", "→ 左がわ（五角形ABEGD）だけ 考える"],
    },
    {
      cap: "左がわを回すと、半径 4 cm の **円柱** から、上に 口が開いた **円すい** を くりぬいた形。左がわも 折り返すと 切り口が見えるよ。",
      hide: ["fR", "mirR", "Cm", "d1p", "d1t", "d5p", "d5t", "dEp", "dEl", "dEt", "EG"],
      add: [
        poly([Am, Bm, E, G, Dm], { id: "mirL", fill: "b", fo: 0.3, dash: true, w: 2 }),
        back(E, 4 * U, { id: "eb" }), front(E, 4 * U, { id: "ef" }),
        ell(H, 4 * U, ry, 0, 360, { id: "et" }), ell(H, 3 * U, ry3, 0, 360, { id: "eh" }),
        P("H", H[0], H[1], "H", "n", { dot: false }),
      ],
      eqClear: true,
      eq: ["## 左がわの立体", "円柱 − 円すい（くりぬく）"],
    },
    {
      cap: "**円柱**：半径は BE ＝ 5 − 1 ＝ 4 cm、高さは AB ＝ 8 cm。π × 4² × 8 ＝ **128π** だよ。",
      add: [
        poly([A, B, Bm, Am], { id: "cyl", fill: "y", fo: 0.3, w: 2.6 }),
        seg(B, E, { id: "rBE", c: "p", w: 3.6 }), txt((B[0] + E[0]) / 2, by - 8, "4", { id: "l4", size: 16, c: "p" }),
      ],
      eq: ["円柱　π × 4^{2} × 8 ＝ 128π"],
    },
    {
      cap: "**くりぬく円すい**：半径は DH ＝ 4 − 1 ＝ 3 cm、高さは HG ＝ 8 − 2 ＝ 6 cm。[[1|3]] × π × 3² × 6 ＝ **18π**。",
      hide: ["cyl", "rBE", "l4"],
      add: [
        poly([D, H, G], { id: "hole1", fill: "hatch", w: 0 }), poly([Dm, H, G], { id: "hole2", fill: "hatch", w: 0 }),
        poly([D, G, Dm], { id: "holeL", c: "a", w: 2.4 }),
        seg(D, H, { id: "rDH", c: "p", w: 3.6 }), txt((D[0] + H[0]) / 2, ty + 20, "3", { id: "l3", size: 16, c: "p" }),
        seg(H, G, { id: "hHG", c: "p", w: 3.6 }), txt(nx + 7, (ty + G[1]) / 2 + 5, "6", { id: "l6", size: 16, anchor: "start", c: "p" }),
      ],
      eq: ["円すい　半径 3、高さ 6", "[[1|3]] × π × 3^{2} × 6 ＝ 18π"],
    },
    {
      cap: "体積は 128π − 18π ＝ **110π cm³** だよ。",
      hl: ["fL", "mirL"],
      eq: ["128π − 18π ＝ 110π", "=> 110π cm³"],
      fin: true,
    },
    {
      cap: "ここが**ひっかけ**！ 右がわの円すい（[[1|3]]×π×1²×2）を さらに たさないでね。もう 左がわの中に 入っているよ。",
      add: [poly([G, E, Cm], { id: "mirR2", fill: "p", fo: 0.45, dash: true, w: 2.2, c: "p" })],
      hl: ["mirR2"],
      eq: ["// 右がわは ふくまれる → たさない"],
    },
  ],
};
