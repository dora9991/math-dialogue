// d1 ② 問3：正方形の中の 半円と円の一部。2つの弧にはさまれた 斜線部分の面積（20.52 cm²）
import { P, seg, poly, arc, path, rt, txt, geo } from "../../dsl.js";

// ── データの図（viewBox 0 0 358.6 362.8）と同じ座標。1 cm ＝ 21 ──
const K = 21;
const A = [53.3, 49.1], B = [53.3, 301.1], C = [305.3, 301.1], D = [305.3, 49.1];
const M = geo.mid(A, B), N = geo.mid(D, C);                // 辺AB、DC の中点
const O = geo.mid(M, N), E = geo.mid(A, D);                // 正方形の中心（半円の中心）、辺AD の中点
const R = 6 * K;                                            // 半円の半径 ＝ 円Dの半径 ＝ 6 cm
const f = (p) => `${geo.f(p[0])} ${geo.f(p[1])}`;
// 2つの弧にはさまれた部分（E → 半円の弧 → N → 円Dの弧 → E）
const lens = `M${f(E)}A${R} ${R} 0 0 1 ${f(N)}A${R} ${R} 0 0 1 ${f(E)}Z`;
const segO = `M${f(E)}A${R} ${R} 0 0 1 ${f(N)}Z`;          // 弦EN と 半円の弧 の間
const segD = `M${f(N)}A${R} ${R} 0 0 1 ${f(E)}Z`;          // 弦EN と 円Dの弧 の間

// ── 確かめ：2つの弧が E と N で交わる／面積を 2通りに計算 ／ 方眼で数えた面積と くらべる ──
const near = (a, b) => geo.dist(a, b) < 1e-6;
const [X1, X2] = geo.interCC(O, R, D, R);
if (!((near(X1, E) && near(X2, N)) || (near(X1, N) && near(X2, E))) || Math.abs(geo.dist(A, D) - 12 * K) > 1e-6) throw new Error("図がずれている");
const fan = (6 * 6 * 3.14) / 4, sq = 6 * 6, tri = (6 * 6) / 2;
const ans1 = fan * 2 - sq, ans2 = (fan - tri) * 2;
let cnt = 0; const st = 0.02;                               // cm で 0.02 きざみに数える（円周率は本当の値）
for (let x = st / 2; x < 6; x += st) for (let y = st / 2; y < 6; y += st) if (Math.hypot(x, y) <= 6 && Math.hypot(6 - x, 6 - y) <= 6) cnt++;
if (Math.abs(ans1 - 20.52) > 1e-9 || Math.abs(ans2 - 20.52) > 1e-9 || Math.abs(cnt * st * st - (18 * Math.PI - 36)) > 0.05) throw new Error("答えが合わない");

// 点の名前（データの図の 文字の位置に そろえる）
const L = (id, p, lx, ly, o = {}) => P(id, p[0], p[1], id, "n", { dot: false, dx: lx - p[0], dy: ly - p[1] + 6, ...o });

export default {
  key: "2-3",
  title: "2つの弧にはさまれた面積",
  answer: "20.52 cm²",
  view: [0, 22, 360, 312],
  steps: [
    {
      cap: "1辺12 cmの正方形に、MN を直径とする **半円** と、D を中心とする **半径6 cmの円の一部** をかいたよ。斜線部分の面積を求めよう。",
      add: [
        path(lens, { fill: "hatch", w: 0 }),
        L("A", A, 41.3, 40.1), L("B", B, 41.3, 310.1), L("C", C, 317.3, 310.1), L("D", D, 317.3, 40.1), L("M", M, 39.3, 175.1), L("N", N, 319.3, 175.1),
        poly(["A", "B", "C", "D"]), seg("M", "N"),
        arc(O, R, 0, 180), arc("D", R, 180, 270),
        txt(179.3, 323, "12 cm", { size: 15 }),
      ],
    },
    {
      cap: "正方形の中心を **O**、辺AD の中点を **E** とするよ。O は 半円の中心。半円の弧と 円Dの弧は、**E と N で交わる** よ。",
      add: [P("O", O[0], O[1], "O", "s", { c: "b" }), P("E", E[0], E[1], "E", "n", { c: "b" })],
      eq: ["## 点の名前", "O：正方形の中心（半円の中心）", "E：辺AD の中点"],
    },
    {
      cap: "半円の半径は 12 ÷ 2 ＝ **6 cm** で、OE ＝ ON ＝ 6 cm。円Dも DE ＝ DN ＝ 6 cm。だから **OEDN は 1辺6 cmの正方形** だね。",
      add: [
        poly(["O", "E", "D", "N"], { id: "sq", c: "b", w: 3 }),
        txt(173, 117, "6 cm", { size: 14, anchor: "end", c: "b" }), txt(242, 195, "6 cm", { size: 14, c: "b" }),
        txt(242, 42, "6 cm", { size: 14, c: "b" }), txt(311, 117, "6 cm", { size: 14, anchor: "start", c: "b" }),
      ],
      eq: ["## 正方形 OEDN", "OE ＝ ON ＝ 12 ÷ 2 ＝ 6（半円の半径）", "DE ＝ DN ＝ 6（円Dの半径）"],
    },
    {
      cap: "斜線部分は、2つの **おうぎ形の重なり** だよ。1つめは、O が中心の おうぎ形 OEN（半径6 cm、中心角90°）。",
      add: [arc("O", R, 0, 90, { id: "fO", fill: "y", c: "y", w: 3 }), rt("O", "E", "N", { id: "rO", c: "y" })],
      eq: ["## 考え方：2つのおうぎ形", "おうぎ形 OEN（中心 O、90°）"],
    },
    {
      cap: "2つめは、D が中心の おうぎ形 DNE（半径6 cm、中心角90°）。斜線部分は、2つの おうぎ形の **両方に入っている** ね。",
      add: [arc("D", R, 180, 270, { id: "fD", fill: "p", c: "p", w: 3 }), rt("D", "E", "N", { id: "rD", c: "p" })],
      eq: ["おうぎ形 DNE（中心 D、90°）"],
    },
    {
      cap: "2つの おうぎ形を たすと、正方形OEDN を ちょうど おおったうえに、**斜線部分だけ 2回** 数えているよ。だから、たした分から 正方形をひけばいい。",
      hl: ["sq"],
      eq: ["おうぎ形 ＋ おうぎ形 ＝ 正方形 ＋ 斜線部分", "→ 斜線部分 ＝ おうぎ形 × 2 − 正方形"],
    },
    {
      cap: "おうぎ形1つは、半径6 cmの円の [[1|4]]（中心角90°）。6 × 6 × 3.14 ÷ 4 ＝ **28.26 cm²**。2つで 56.52 cm² だね。",
      hl: ["fO", "fD"],
      eqClear: true,
      eq: ["## 計算", "おうぎ形　6 × 6 × 3.14 ÷ 4 ＝ 28.26", "2つで　28.26 × 2 ＝ 56.52"],
    },
    {
      cap: "正方形OEDN は 6 × 6 ＝ 36 cm²。56.52 − 36 ＝ **20.52 cm²** が、斜線部分の面積だよ。",
      add: [path(lens, { id: "ans", c: "a", w: 3.2 })],
      eq: ["正方形　6 × 6 ＝ 36", "斜線部分　56.52 − 36 ＝ 20.52", "=> 20.52 cm²"],
      fin: true,
    },
    {
      cap: "**ひっかけ**：半径は 12 cm ではなく **6 cm**（12 cm は 直径 MN）。おうぎ形は 半円の半分だから ÷2 ではなく **÷4** だよ。",
      hl: ["rO", "rD"],
      eq: ["// 半径 12 や ÷2 は まちがい（半径 6・中心角 90° → ÷4）"],
    },
    {
      cap: "確かめ：EとN を線で結ぶと、斜線部分は 2つに分かれるよ。右上の半分は、おうぎ形 OEN から **三角形 OEN** をひいた形だね。",
      hide: ["fO", "fD", "rO", "rD", "ans"],
      add: [poly(["O", "E", "N"], { id: "tri", fill: "y", c: "y", w: 2 }), path(segO, { id: "sgO", fill: "a", fo: 0.25, c: "a", w: 2.4 })],
      eqClear: true,
      eq: ["## 確かめ（べつの求め方）", "おうぎ形 − 三角形 OEN", "28.26 − 6 × 6 ÷ 2 ＝ 28.26 − 18 ＝ 10.26"],
    },
    {
      cap: "左下の半分も、おうぎ形 DNE から 三角形 DNE をひいた 同じ形。だから 10.26 × 2 ＝ **20.52 cm²**。さっきの答えと 同じだね！",
      add: [path(segD, { id: "sgD", fill: "a", fo: 0.25, c: "a", w: 2.4 })],
      eq: ["10.26 × 2 ＝ 20.52 ✓"],
    },
  ],
};
