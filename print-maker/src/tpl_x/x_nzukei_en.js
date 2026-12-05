/* ================================================================
   x_nzukei_en.js — 中学入試の図形：円・おうぎ形（面積・まわりの長さ）
   共通の道具は src/js/tpl_hoshu.js の NZ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { I_PI, num, pv, piNote, region } = NZ;

  /* ---- 葉っぱ形：正方形の中の 2 つの四分円の重なり ---- */
  T({ id: 'nzukei_en_leaf', unit: 'nzukei', sub: 'en', level: 2, name: '葉っぱ形（正方形と 2 つの四分円）', kw: '中学入試 葉っぱ形 レンズ形 四分円 正方形 0.57 面積 円',
    instr: I_PI, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const s = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 20]);
      const A = [0, 0], B = [5, 0], C = [5, 5], D = [0, 5];
      const leaf = DK.arcPts(A, 5, 0, 90, 20).concat(DK.arcPts(C, 5, 180, 270, 20));
      const objs = [region(leaf), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), DK.arc(A, 5, 0, 90), DK.arc(C, 5, 180, 270), DK.dim(A, B, `${s} cm`, 0.7)];
      const q4 = pv(F(s * s, 4), 0), ans = pv(F(s * s, 2), -s * s);
      return { q: `右の図は，1 辺が ${s} cm の正方形 ABCD の中に，頂点 A，C を中心とする半径 ${s} cm の四分円（円の $\\frac{1}{4}$）をかいたものです。色のついた部分の面積を求めなさい。`,
        a: `$${num(ans)}$ cm²`,
        e: `【考え方】四分円 2 つを重ねると，正方形より「色のついた部分（葉っぱ形）」の分だけ多くなる。\n四分円 1 つの面積は $${s}\\times ${s}\\times 3.14\\div 4=${num(q4)}$（cm²）\n葉っぱ形 ＝ 四分円 × 2 − 正方形 だから\n$${num(q4)}\\times 2-${s}\\times ${s}=${num(ans)}$（cm²）\n${piNote(F(s * s, 2), -s * s, 'cm²')}`,
        fig: exFit(objs, [], 0.8, 170) };
    } });
})();
