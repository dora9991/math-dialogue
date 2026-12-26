// c1 ⑤ 問1：直角三角形（8 cm・4 cm）を ℓ で回す → 円すいP、m で回す → 円柱から円すいを くりぬいた Q
//   軸の反対がわに 折り返した三角形（点線）で、回転体の 断面（切り口）を見せる。
import { P, seg, poly, txt, rt, ell, path } from "../../dsl.js";

// ── 図1（データと同じ 1 cm＝23。たて 8 cm＝184、よこ 4 cm＝92）。左が ℓ、右が m
const U = 23, by = 270, ty = by - 8 * U, R = 4 * U, ry = 24;
const Lx = 112, Mx = 350;
const f = (v) => Math.round(v * 10) / 10;
// 回す向きの矢印（データの図と同じ形。軸の下に）
const rot = (x, y, id) => [
  path(`M${f(x - 15)} ${y}A15 5 0 1 0 ${f(x + 10.5)} ${f(y - 3.5)}`, { id: id + "a", w: 1.2 }),
  poly([[f(x + 11.5), f(y - 4.5)], [f(x + 3.5), f(y - 6.5)], [f(x + 7.5), f(y + 0.5)]], { id: id + "h", fill: "g", fo: 1, w: 0 }),
];
// 寸法の点線（ゆるい弧）と字
const dim = (a, ctl, b, tx, ty2, s, id) => [
  path(`M${a[0]} ${a[1]}Q${ctl[0]} ${ctl[1]} ${b[0]} ${b[1]}`, { id: id + "p", w: 1, dash: "4 3" }),
  txt(tx, ty2, s, { id: id + "t", size: 15 }),
];
const front = (c, rx, o = {}) => ell(c, rx, ry, 180, 360, o);
const back = (c, rx, o = {}) => ell(c, rx, ry, 0, 180, { dash: true, ...o });

// 左の三角形（ℓ）：直角の頂点 L0、上 L8、右 L4。右の三角形（m）：m 上の頂点 M0、直角 M4、上 M8
const L0 = [Lx, by], L8 = [Lx, ty], L4 = [Lx + R, by], L4m = [Lx - R, by];
const M0 = [Mx, by], M4 = [Mx - R, by], M8 = [Mx - R, ty], M4m = [Mx + R, by], M8m = [Mx + R, ty], Mtop = [Mx, ty];

// ── 検算：P＝1/3×π×4²×8、Q＝π×4²×8 − P。断面を 細い輪切り（円板・円環）で たしても 同じになるか
const PI = Math.PI, integ = (g, a, b, n = 20000) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) s += g(a + (i + 0.5) * h) * h; return s; };
const vP = (16 * 8) / 3, vQ = 16 * 8 - vP;
const nP = integ((y) => PI * (4 - y / 2) ** 2, 0, 8) / PI;           // 高さ y の切り口：半径 4 − y/2 の円
const nQ = integ((y) => PI * (16 - (y / 2) ** 2), 0, 8) / PI;        // 高さ y の切り口：外 4・内 y/2 の円環
if (Math.abs(vP - 128 / 3) > 1e-9 || Math.abs(vQ - 256 / 3) > 1e-9 || Math.abs(nP - vP) > 1e-6 || Math.abs(nQ - vQ) > 1e-6 || Math.abs(vQ - 2 * vP) > 1e-9) throw new Error("5-1：計算が合いません");

const base = [
  txt(10, 20, "図1", { size: 16, anchor: "start" }),
  seg([Lx, 334], [Lx, 44], { id: "axL", w: 1.2 }), txt(Lx, 36, "ℓ", { size: 18 }),
  poly([L0, L8, L4], { id: "triL", w: 2 }), rt(L0, L8, L4, { id: "rtL" }),
  ...dim(L0, [Lx - 24, (by + ty) / 2], L8, Lx - 32, (by + ty) / 2 + 5, "8 cm", "d8L"),
  ...dim(L0, [Lx + R / 2, by + 20], L4, Lx + R / 2, by + 27, "4 cm", "d4L"),
  ...rot(Lx, 318, "rL"),
  seg([Mx, 334], [Mx, 44], { id: "axM", w: 1.2 }), txt(Mx, 36, "m", { size: 18 }),
  poly([M4, M8, M0], { id: "triM", w: 2 }), rt(M4, M8, M0, { id: "rtM" }),
  ...dim(M4, [Mx - R - 24, (by + ty) / 2], M8, Mx - R - 32, (by + ty) / 2 + 5, "8 cm", "d8M"),
  ...dim(M4, [Mx - R / 2, by + 20], M0, Mx - R / 2, by + 27, "4 cm", "d4M"),
  ...rot(Mx, 318, "rM"),
];

export default {
  key: "5-1",
  title: "直角三角形を回した立体PとQ",
  answer: "立体P [[128|3]]π cm³、立体Q [[256|3]]π cm³",
  view: [0, 0, 460, 350],
  steps: [
    {
      cap: "同じ直角三角形を、**ℓ を軸に** 回した立体P と、**m を軸に** 回した立体Q。体積を それぞれ求めよう。",
      add: base,
    },
    {
      cap: "まず P。三角形を ℓ の反対がわに **折り返す**（点線）と、立体を 軸で たてに切った 切り口だよ。とがった **円すい** だね。",
      hide: ["d8Lp", "d8Lt", "d4Lp", "d4Lt"],
      add: [
        poly([L8, L4m, L0], { id: "mirL", dash: true, w: 2 }),
        poly([L8, L4m, L4], { id: "coneP", fill: "b", fo: 0.2, w: 0 }),
        back(L0, R, { id: "ebL" }), front(L0, R, { id: "efL" }),
        txt(Lx - 66, 118, "立体P", { id: "nP", size: 16, c: "b" }),
      ],
    },
    {
      cap: "底面の半径は 4 cm、高さは 8 cm。円すいだから **[[1|3]] を かける**よ。[[1|3]] × π × 4² × 8 ＝ **[[128|3]]π** cm³。",
      add: [
        seg(L0, L4, { id: "radP", c: "p", w: 3.6 }), seg(L0, L8, { id: "hP", c: "p", w: 3.6 }),
        txt(Lx + 8, (by + ty) / 2 + 5, "8", { id: "l8P", size: 16, anchor: "start", c: "p" }),
        txt(Lx + R / 2 + 8, by - 8, "4", { id: "l4P", size: 16, c: "p" }),
      ],
      eq: ["## 立体P（円すい）", "半径 4 cm、高さ 8 cm", "[[1|3]] × π × 4^{2} × 8 ＝ [[128|3]]π", "=> P　[[128|3]]π cm³"],
    },
    {
      cap: "次は Q。m は 三角形の 下の頂点を 通るだけ。三角形を m の反対がわに **折り返す**（点線）と、切り口は こうなるよ。",
      add: [
        poly([M8m, M4m, M0], { id: "mirM", dash: true, w: 2 }),
        poly([M4, M8, M0], { id: "fM1", fill: "b", fo: 0.25, w: 0 }),
        poly([M4m, M8m, M0], { id: "fM2", fill: "b", fo: 0.25, w: 0 }),
      ],
      eqClear: true,
    },
    {
      cap: "8 cm の辺は、m から 4 cm はなれて回るから **円柱のかべ**。ななめの辺は、下の頂点を先にした **円すいの面** になるね。",
      hide: ["d4Mp", "d4Mt"],
      add: [
        back(M0, R, { id: "ebM" }), front(M0, R, { id: "efM" }),
        ell(Mtop, R, ry, 0, 360, { id: "etM" }),
        seg(M8, M0, { id: "inM1", dash: true }), seg(M8m, M0, { id: "inM2", dash: true }),
        txt(Mx + 64, 52, "立体Q", { id: "nQ", size: 16, c: "b" }),
      ],
    },
    {
      cap: "だから Q は、**円柱**（半径 4 cm・高さ 8 cm）から、**円すい**を くりぬいた形。まず円柱は π × 4² × 8 ＝ **128π**。",
      add: [
        poly([M4, M8, M8m, M4m], { id: "cylQ", fill: "y", fo: 0.3, w: 2.6 }),
        seg(M0, M4m, { id: "radQ", c: "p", w: 3.6 }), txt(Mx + R / 2 + 10, by - 8, "4", { id: "l4Q", size: 16, c: "p" }),
      ],
      eq: ["## 立体Q ＝ 円柱 − 円すい", "円柱　π × 4^{2} × 8 ＝ 128π"],
    },
    {
      cap: "くりぬいた円すいは、半径 4 cm・高さ 8 cm。**P と同じ大きさ** だから [[128|3]]π だね。",
      hide: ["cylQ"],
      add: [poly([M0, M8, M8m], { id: "holeQ", fill: "hatch", w: 2.4, c: "a" })],
      eq: ["円すい　[[1|3]] × π × 4^{2} × 8 ＝ [[128|3]]π"],
    },
    {
      cap: "Q ＝ 128π − [[128|3]]π ＝ [[384|3]]π − [[128|3]]π ＝ **[[256|3]]π** cm³ だよ。",
      hl: ["fM1", "fM2"],
      eq: ["128π − [[128|3]]π ＝ [[384|3]]π − [[128|3]]π ＝ [[256|3]]π", "=> Q　[[256|3]]π cm³"],
      fin: true,
    },
    {
      cap: "**確かめ**：P ＋ Q ＝ [[128|3]]π ＋ [[256|3]]π ＝ 128π で、ちょうど 円柱 1つぶん。Q は P の **2倍** だね。",
      eqClear: true,
      eq: ["## 確かめ", "P ＋ Q ＝ [[384|3]]π ＝ 128π ＝ 円柱 ✓", "円すいは 円柱の [[1|3]]、Q は 円柱の [[2|3]]"],
    },
  ],
};
