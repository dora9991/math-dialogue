// 1/18 初級：756 に できるだけ小さい自然数を かけて ある自然数の2乗に（素因数分解して、どの素数も 偶数個に）
import { seg, path, circ, txt } from "../../../suii/video/dsl.js";

// ── 式をトークンごとに置く道具 ──────────────
const CW = { "×": 0.62, "＝": 1, "²": 0.36, "³": 0.36, "⁴": 0.36 };
const tw = (s, z) => [...s].reduce((a, ch) => a + (CW[ch] ?? 0.58) * z, 0);
function row(id, cx, y, toks, o = {}) {
  const z = o.size || 24, gap = o.gap ?? z * 0.25;
  const T = toks.map((t) => (typeof t === "string" ? { t } : t));
  const W = T.map((t) => tw(t.t, z)), G = T.map((t, i) => (i === 0 ? 0 : t.g ?? gap));
  let x = cx - (W.reduce((a, b) => a + b, 0) + G.reduce((a, b) => a + b, 0)) / 2;
  const els = [], X = [];
  T.forEach((t, i) => {
    const cc = t.c || o.c ? { c: t.c || o.c } : {};
    x += G[i]; X.push(x + W[i] / 2);
    els.push(txt(X[i], y, t.t, { size: z, id: `${id}${i}`, ...cc }));
    x += W[i];
  });
  return { els, X };
}
const r1 = (v) => Math.round(v * 10) / 10;
// 下かっこ（ペアを まとめる）
function ub(id, x1, x2, y, o = {}) {
  const h = 5, m = r1((x1 + x2) / 2);
  [x1, x2] = [r1(x1), r1(x2)];
  return path(`M${x1} ${y}Q${x1} ${y + h} ${x1 + h} ${y + h}L${m - h} ${y + h}Q${m} ${y + h} ${m} ${y + 2 * h}Q${m} ${y + h} ${m + h} ${y + h}L${x2 - h} ${y + h}Q${x2} ${y + h} ${x2} ${y}`, { id, ...o });
}

// ── すだれ算（JS で わって 作る）と 答えの確かめ ──
const divs = [2, 2, 3, 3, 3], nums = divs.reduce((a, d) => (a[a.length - 1] % d ? NaN : a.push(a[a.length - 1] / d), a), [756]);
if (nums.join() !== "756,378,189,63,21,7") throw new Error("すだれ算が合わない");
const k = 3 * 7, sq = 756 * k, rt = Math.round(Math.sqrt(sq));
if (k !== 21 || sq !== 15876 || rt * rt !== sq || rt !== 2 * 9 * 7) throw new Error("答えが合わない");
for (let m = 1; m < 21; m++) { const s = Math.round(Math.sqrt(756 * m)); if (s * s === 756 * m) throw new Error("21 より 小さい数で 2乗に なってしまう"); }

// ── 図 ─────────────────────────────
const DX = 40, BX = 60, NX = 102, NR = 142, Y = (i) => 108 + 38 * i;
const stepEls = (i) => [
  txt(DX, Y(i), String(divs[i]), { id: "dv" + i, size: 24 }),
  seg([BX, Y(i) - 22], [BX, Y(i) + 10], { id: "kv" + i, c: "g" }),
  seg([BX, Y(i) + 10], [NR, Y(i) + 10], { id: "kh" + i, c: "g" }),
  txt(NX, Y(i + 1), String(nums[i + 1]), { id: "n" + (i + 1), size: 24 }),
];
const RX = 302;   // 右がわの まん中
const F = row("f", RX, 214, ["2", "×", "2", "×", "3", "×", "3", { t: "×", g: 12 }, { t: "3", g: 12 }, { t: "×", g: 12 }, { t: "7", g: 12 }], { size: 24, gap: 8 });

export default {
  key: "2027-01-18-1",
  title: "2乗の数にするには",
  answer: "21",
  view: [0, 0, 440, 316],
  steps: [
    {
      cap: "756 に できるだけ小さい 自然数を かけて、ある自然数の **2乗** に したい。**素因数分解** すると しくみが 見えるよ。",
      add: [txt(220, 44, "756 × □ ＝ (ある自然数)²", { size: 24 })],
      eq: ["## 2乗の数の しくみ"],
    },
    {
      cap: "たとえば 36＝6×6 は、2×2×3×3。2乗の数を 素因数分解すると、どの素数も **2個ずつ（偶数個）** に なるよ。",
      eq: ["36 ＝ 6×6 ＝ (2×3)×(2×3)", "＝ 2×2×3×3", "// どの素数も 偶数個ずつ"],
    },
    {
      cap: "756 を 小さい素数で 順に わろう。2 で 2回、3 で 3回 わると、最後に 7 が 残るよ。",
      add: [txt(NX, Y(0), "756", { id: "n0", size: 24 }), ...[0, 1, 2, 3, 4].flatMap(stepEls)],
      eqClear: true,
      eq: ["## 756 を 素因数分解", "756÷2＝378、378÷2＝189", "189÷3＝63、63÷3＝21、21÷3＝7"],
    },
    {
      cap: "わった数と 最後の 7 を かけ合わせると 756。756＝2²×3³×7 だね。",
      add: [txt(RX, 130, "756 ＝ 2²×3³×7", { id: "r1", size: 26 }), ...F.els],
      eq: ["756 ＝ 2^{2}×3^{3}×7"],
    },
    {
      cap: "同じ素数で **ペア** を 作ると、2 は 2個で OK。3 は 1個、7 も 1個 あまって、ペアが ない ね。",
      add: [ub("u1", F.X[0] - 8, F.X[2] + 8, 226, { c: "b" }), ub("u2", F.X[4] - 8, F.X[6] + 8, 226, { c: "b" }), txt((F.X[0] + F.X[2]) / 2, 256, "ペア", { id: "pa1", size: 14, c: "b" }), txt((F.X[4] + F.X[6]) / 2, 256, "ペア", { id: "pa2", size: 14, c: "b" }),
        circ([F.X[8], 206], 14, { id: "c3", c: "n" }), circ([F.X[10], 206], 14, { id: "c7", c: "n" }), txt(RX, 286, "3 と 7 の 相手が たりない", { id: "tt", size: 16, c: "n" })],
      eq: ["// 2 → 2個 ○、3 → 3個（1個 あまる）、7 → 1個"],
    },
    {
      cap: "だから 3 と 7 を 1個ずつ かければいい。3×7＝**21**。3 だけ や 7 だけ では たりないよ。",
      hide: ["tt"],
      add: [txt(RX, 290, "× 3 × 7 ＝ × 21", { id: "ans", size: 24, c: "a" })],
      eq: ["## かける数", "3 × 7 ＝ 21", "756×21 ＝ 2^{2}×3^{4}×7^{2}", "=> 21"],
      fin: true,
    },
    {
      cap: "**確かめ**：756×21＝15876＝126×126。ちゃんと 126 の 2乗に なったね！",
      eqClear: true,
      eq: ["## 確かめ", "756 × 21 ＝ 15876", "(2×3^{2}×7)^{2} ＝ 126^{2} ＝ 15876　{{OK}}"],
    },
  ],
};
