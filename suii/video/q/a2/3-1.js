// a2 ③ 問1：りんご・みかんの重さを x で表す（りんご 5/2 x kg、みかん 4x kg）
import { seg, poly, path, txt } from "../../dsl.js";

// ── テープ図（ぶどう x kg ＝ 長さ L）──
const L = 64, X0 = 110, BH = 30;
const yG = 52, yR = 132, yM = 214;                   // ぶどう・りんご・みかん の帯の上の y
const kR = 2.5, kM = 1.6, wR = L * kR, wM = wR * kM;
if (Math.abs(wM - 4 * L) > 1e-9) throw new Error("みかん は 4x のはず");
const bar = (y, w, fill, o = {}) => poly([[X0, y], [X0 + w, y], [X0 + w, y + BH], [X0, y + BH]], { fill, ...o });
const name = (y, s, o = {}) => txt(X0 - 10, y + BH / 2 + 6, s, { size: 16, anchor: "end", ...o });
const tick = (x, y, o = {}) => seg([x, y], [x, y + BH], { dash: "3 3", w: 1.6, ...o });
const brace = (x1, x2, y, s, o = {}) => [path(`M${x1} ${y - 6}L${x1} ${y}L${x2} ${y}L${x2} ${y - 6}`, { id: o.id, c: o.c }), txt((x1 + x2) / 2, y + 18, s, { size: o.size || 14, c: o.c, id: o.id ? o.id + "t" : undefined })];

export default {
  key: "3-1",
  title: "りんごとみかんの重さを式に",
  answer: "りんご [[5|2]]x kg、みかん 4x kg",
  view: [0, 10, 460, 300],
  steps: [
    {
      cap: "ぶどうを **x kg** 買う予定。りんごは ぶどうの **2.5倍**、みかんは **りんごの 1.6倍** の重さだよ。テープ図で考えよう。",
      add: [name(yG, "ぶどう"), bar(yG, L, "p"), txt(X0 + L + 8, yG + BH / 2 + 6, "x kg", { size: 16, anchor: "start" }),
        name(yR, "りんご"), name(yM, "みかん")],
    },
    {
      cap: "りんごは ぶどう x kg の **2.5倍**。x が 2つと、半分だね。式は x × 2.5 ＝ 2.5x。",
      add: [bar(yR, wR, "a", { id: "bR" }), tick(X0 + L, yR, { id: "t1" }), tick(X0 + 2 * L, yR, { id: "t2" }),
        txt(X0 + L / 2, yR + BH / 2 + 6, "x", { size: 15, id: "u1" }), txt(X0 + 1.5 * L, yR + BH / 2 + 6, "x", { size: 15, id: "u2" }),
        txt(X0 + wR + 8, yR + BH / 2 + 6, "2.5x kg", { size: 16, anchor: "start", id: "lR" })],
      eq: ["## りんご（ぶどうの 2.5倍）", "x × 2.5 ＝ 2.5x"],
    },
    {
      cap: "小数 2.5 は 分数で [[5|2]]。だから りんごは **[[5|2]]x kg**（2.5x と同じ重さ）。あとの計算は分数の方がらくだよ。",
      eq: ["＝ [[5|2]]x", "// 2.5 ＝ [[25|10]] ＝ [[5|2]]"],
    },
    {
      cap: "みかんは **りんごの 1.6倍**。りんご 1つ分に、さらに 0.6倍分をたした長さだね。",
      add: [bar(yM, wM, "y", { id: "bM" }), ...brace(X0, X0 + wR, yM + BH + 8, "りんご 1つ分", { id: "bm1" }), ...brace(X0 + wR, X0 + wM, yM + BH + 8, "0.6倍", { id: "bm2" }),
        seg([X0 + wR, yR + BH], [X0 + wR, yM], { dash: "2 4", c: "k", id: "gd" })],
      eq: ["## みかん（りんごの 1.6倍）", "[[5|2]]x × 1.6"],
    },
    {
      cap: "1.6 ＝ [[8|5]]。[[5|2]] × [[8|5]] ＝ 4 だから、みかんは **4x kg**。ちょうど ぶどう 4つ分だね。",
      add: [tick(X0 + L, yM, { id: "m1" }), tick(X0 + 2 * L, yM, { id: "m2" }), tick(X0 + 3 * L, yM, { id: "m3" }),
        ...[0, 1, 2, 3].map((i) => txt(X0 + (i + 0.5) * L, yM + BH / 2 + 6, "x", { size: 15, id: "mx" + i })),
        txt(X0 + wM + 8, yM + BH / 2 + 6, "4x kg", { size: 16, anchor: "start", c: "a", id: "lM" })],
      eq: ["＝ [[5|2]]x × [[8|5]]", "＝ 4x"],
    },
    {
      cap: "**ひっかけ**：みかんは「ぶどうの1.6倍」じゃなくて「**りんごの**1.6倍」。x × 1.6 ＝ 1.6x にしないでね。",
      hl: ["bm1"],
      eq: ["// x × 1.6 ＝ 1.6x は まちがい"],
    },
    {
      cap: "答えは、りんご [[5|2]]x kg、みかん 4x kg だよ。",
      add: [txt(X0 + wR + 8, yR + BH / 2 + 6, "2.5x kg", { size: 16, anchor: "start", c: "a", id: "lR2" })],
      hide: ["lR"],
      eq: ["=> りんご [[5|2]]x kg　みかん 4x kg"],
      fin: true,
    },
    {
      cap: "確かめ：たとえば x ＝ 10 なら、りんご 25 kg、みかん 40 kg。25 × 1.6 ＝ 40 で、ちゃんと りんごの1.6倍だね。",
      eq: ["// x＝10 → りんご [[5|2]]×10＝25、みかん 4×10＝40", "// 25 × 1.6 ＝ 40 ✓"],
    },
  ],
};
