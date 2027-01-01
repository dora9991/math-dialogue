// a2 ⑤ 問2：四角形AEHR を 直線AE を軸に1回転 → 円柱（半径4・高さ4）＋ 円すい（半径4・高さ3）
import { P, seg, poly, txt, rt, ell, path, arrow, solid } from "../../dsl.js";

// ── 直方体 ABCD-EFGH（AB＝6、AD＝4、AE＝7）。データの図と同じ向き・同じ縮尺（1cm＝34）
const ox = 60, oy = 372;
const pr = ([x, y, z]) => [Math.round((ox + 34 * x + 20.4 * y) * 10) / 10, Math.round((oy - 34 * z - 18.7 * y) * 10) / 10];
const V = {
  A: [0, 0, 7], B: [6, 0, 7], C: [6, 4, 7], D: [0, 4, 7],
  E: [0, 0, 0], F: [6, 0, 0], G: [6, 4, 0], H: [0, 4, 0],
};
const BP = 2, CQ = 5, DR = 3;
const box = solid(pr, V,
  [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "E"], ["B", "F"], ["C", "G"], ["E", "F"], ["F", "G"]],
  [["D", "H"], ["H", "E"], ["H", "G"]],
  { lp: { A: "w", B: "e", C: "ne", D: "nw", E: "sw", F: "se", G: "e", H: "w" } });
const pP = pr([6, 0, 7 - BP]), pQ = pr([6, 4, 7 - CQ]), pR = pr([0, 4, 7 - DR]);
const tag = (pre, els) => els.map((e, i) => (e.id ? e : { ...e, id: pre + i }));
const baseEls = tag("bx", [
  ...box.els,
  P("P", pP[0], pP[1], "P", "w"), P("Q", pQ[0], pQ[1], "Q", "w"), P("R", pR[0], pR[1], "R", "sw"),
  txt(198, 153, "6 cm", { size: 15 }), txt(30, 258, "7 cm", { size: 15 }), txt(75, 98, "4 cm", { size: 15 }),
  txt(288, 173, "2 cm", { size: 15 }), txt(370, 149, "5 cm", { size: 15 }), txt(161, 115, "3 cm", { size: 15 }),
]);
const BOX = baseEls.map((e) => e.id);

// ── 検算：RH＝4、円柱 π×4²×4＝64π、円すい 1/3×π×4²×3＝16π → 80π。高さ7の円柱 112π − すき間 32π でも 80π
const RH = 7 - DR, cyl = 16 * RH, cone = (16 * (7 - RH)) / 3;
if (RH !== 4 || cyl !== 64 || cone !== 16 || cyl + cone !== 80 || 16 * 7 - (16 * 3 - cone) !== 80) throw new Error("5-2：計算が合いません");

// ── 正面から見た図と、回転体（1cm＝30）。軸は x＝205 のたての線
const U = 30, cx = 205;
const A2 = [cx, 110], E2 = [cx, 320], H2 = [cx + 4 * U, 320], R2 = [cx + 4 * U, 320 - 4 * U], M2 = [cx, 320 - 4 * U];
const H2m = [cx - 4 * U, 320], R2m = [cx - 4 * U, 320 - 4 * U];
const rx = 4 * U, ry = 30;
const f = (v) => Math.round(v * 10) / 10;
const cylSide = `M${R2m[0]} ${R2m[1]}L${H2m[0]} ${H2m[1]}A${rx} ${ry} 0 0 0 ${H2[0]} ${H2[1]}L${R2[0]} ${R2[1]}A${rx} ${ry} 0 0 1 ${R2m[0]} ${R2m[1]}Z`;
const coneSide = `M${A2[0]} ${A2[1]}L${R2m[0]} ${R2m[1]}A${rx} ${ry} 0 0 0 ${R2[0]} ${R2[1]}Z`;
// 回す向きの矢印（軸のまわりの、小さな楕円の手前半分）
const ra = 36, rb = 10, ay = 78, t1 = (338 * Math.PI) / 180;
const aEnd = [f(cx + ra * Math.cos(t1)), f(ay - rb * Math.sin(t1))];

export default {
  key: "5-2",
  title: "四角形を回転させた立体の体積",
  answer: "80π cm³",
  view: [0, 30, 410, 372],
  steps: [
    {
      cap: "直方体 ABCD-EFGH。四角形 **AEHR** を、直線AE を軸にして 1回転させた立体の体積を求めるよ。",
      add: baseEls,
    },
    {
      cap: "四角形 AEHR は、左がわの面 AEHD の中にあるよ。AR は うしろがわなので点線だね。",
      add: [
        poly(["A", "E", "H", "R"], { id: "fq", fill: "y", fo: 0.4, w: 0 }),
        seg("A", "R", { id: "AR", dash: true, w: 2.4 }),
        seg("R", "H", { id: "RH", dash: true, w: 3 }), seg("H", "E", { id: "HE", dash: true, w: 3 }), seg("A", "E", { id: "AE", w: 3 }),
      ],
      eq: ["## 四角形AEHR", "AE ＝ 7 cm、EH ＝ AD ＝ 4 cm"],
    },
    {
      cap: "R は辺DH の上で、DR＝3 cm。だから **RH ＝ 7 − 3 ＝ 4 cm** だよ。",
      hl: ["RH"],
      add: [txt(pR[0] + 8, (pR[1] + 297.2) / 2 + 5, "4 cm", { id: "lRH", size: 15, anchor: "start" })],
      eq: ["RH ＝ DH − DR ＝ 7 − 3 ＝ 4 (cm)"],
    },
    {
      cap: "四角形 AEHR を 取り出して、正面から見るよ。AE と RH は平行（どちらも たて）、EH は AE に垂直。**台形**だね。",
      hide: [...BOX, "fq", "AR", "RH", "HE", "AE", "lRH"],
      add: [
        seg([cx, 42], [cx, 392], { id: "axis", c: "k", w: 1.6, dash: "10 4 2 4" }),
        poly([A2, E2, H2, R2], { id: "tz", fill: "y", fo: 0.4, w: 2.4, c: "g" }),
        P("A2", A2[0], A2[1], "A", "ne", { dot: false }), P("E2", E2[0], E2[1], "E", "sw", { dot: false }),
        P("H2", H2[0], H2[1], "H", "se", { dot: false }), P("R2", R2[0], R2[1], "R", "ne", { dot: false }),
        rt(E2, A2, H2, { id: "rE", c: "g" }), rt(H2, E2, R2, { id: "rH", c: "g" }),
        txt(cx - 10, 220, "7 cm", { id: "l7", size: 15, anchor: "end", c: "g" }),
        txt(cx + 2 * U, 312, "4 cm", { id: "lEH", size: 15, c: "g" }),
        txt(R2[0] + 8, 265, "4 cm", { id: "lRH2", size: 15, anchor: "start", c: "g" }),
      ],
      eqClear: true,
      eq: ["## 正面から見ると", "AE ＝ 7、EH ＝ 4、RH ＝ 4 (cm)"],
    },
    {
      cap: "AE を軸に 1回転させると… 下は**円柱**、上は**円すい**。この2つを合わせた立体になるよ。",
      add: [
        path(cylSide, { id: "fcyl", fill: "b" }),
        path(coneSide, { id: "fcone", fill: "p" }),
        poly([A2, E2, H2, R2], { id: "tzL", w: 2, c: "g" }),
        seg(R2m, H2m, { id: "sl" }), seg(A2, R2m, { id: "cl" }),
        ell(E2, rx, ry, 180, 360, { id: "eb1" }), ell(E2, rx, ry, 0, 180, { id: "eb2", dash: true }),
        ell(M2, rx, ry, 180, 360, { id: "em1" }), ell(M2, rx, ry, 0, 180, { id: "em2", dash: true }),
        ell([cx, ay], ra, rb, 200, 338, { id: "rot", c: "a" }), arrow([aEnd[0] - 9, aEnd[1] + 6], [aEnd[0] + 3, aEnd[1] - 1], { id: "rotA", c: "a" }),
      ],
      hide: ["tz"],
      eq: ["## できる立体", "円柱（下）＋ 円すい（上）"],
    },
    {
      cap: "**円柱**：半径は EH の 4 cm、高さは RH の 4 cm。π × 4² × 4 ＝ **64π** cm³ だよ。",
      hl: ["fcyl"],
      add: [seg(E2, H2, { id: "rad1", w: 3 })],
      eq: ["## 円柱（下の部分）", "半径 4、高さ 4", "π × 4^{2} × 4 ＝ 64π"],
    },
    {
      cap: "**円すい**：底面の半径は 4 cm。高さは AE から RH をひいて、7 − 4 ＝ **3 cm** だね。",
      hide: ["l7"],
      add: [
        seg(A2, M2, { id: "hc", c: "a", w: 3.4 }),
        txt(cx - 10, 152, "3 cm", { id: "l3", size: 15, anchor: "end", c: "a" }),
        txt(cx - 10, 270, "4 cm", { id: "l4", size: 15, anchor: "end", c: "g" }),
        seg(M2, R2, { id: "rad2", dash: true, w: 2.4 }),
      ],
      eq: ["## 円すい（上の部分）", "半径 4、高さ ＝ 7 − 4 ＝ 3"],
    },
    {
      cap: "円すいの体積は [[1|3]] × π × 4² × 3 ＝ **16π** cm³。[[1|3]] を かけるのを忘れずに！",
      hl: ["fcone"],
      eq: ["[[1|3]] × π × 4^{2} × 3 ＝ 16π"],
    },
    {
      cap: "合わせて、64π ＋ 16π ＝ **80π cm³** だよ。",
      hl: ["fcyl", "fcone"],
      eqClear: true,
      eq: ["## 体積", "円柱 64π ＋ 円すい 16π", "＝ 80π", "=> 80π cm³"],
      fin: true,
    },
    {
      cap: "**確かめ**：高さ 7 cm の円柱 112π から、上の すき間（円柱 48π − 円すい 16π ＝ 32π）を ひいても 80π。",
      add: [
        seg(R2m, [R2m[0], A2[1]], { id: "k1", c: "k", dash: true }), seg(R2, [R2[0], A2[1]], { id: "k2", c: "k", dash: true }),
        ell(A2, rx, ry, 0, 360, { id: "k3", c: "k", dash: true }),
        poly([A2, R2, [R2[0], A2[1]]], { id: "g1", fill: "hatch", w: 0 }),
        poly([A2, R2m, [R2m[0], A2[1]]], { id: "g2", fill: "hatch", w: 0 }),
      ],
      eq: ["## 確かめ", "π × 4^{2} × 7 ＝ 112π", "すき間 ＝ 48π − 16π ＝ 32π", "112π − 32π ＝ 80π ✓"],
    },
  ],
};
