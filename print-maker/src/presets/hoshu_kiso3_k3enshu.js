/* ================================================================
   基礎がため 中3：円 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ。（図が大きいので，しあげは付けない）書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso3', SUB = 'enshu';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '基礎がため 中3・円', units: ['enshu'] }, o));

  P(1, { name: '円 ステップ①　円周角と中心角', title: '円 ステップ①　円周角と中心角',
    memo: '中心角から円周角を求める → 円周角から中心角を求める。図を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso3_enshu_cen2ins' }, { block: 'kiso3_enshu_ins2cen' }] });
  P(2, { name: '円 ステップ②　同じ弧・直径', title: '円 ステップ②　同じ弧・直径',
    memo: '同じ弧に対する円周角は等しい → 直径に対する円周角は 90°。',
    blocks: [{ block: 'kiso3_enshu_same_arc' }, { block: 'kiso3_enshu_diameter' }] });
  P(3, { name: '円 ステップ③　弧の長さ・円周角の定理の逆', title: '円 ステップ③　弧の長さ・定理の逆',
    memo: '弧の長さと円周角 → 4 点が同じ円周上にあるか（○×）。',
    blocks: [{ block: 'kiso3_enshu_arc_ratio' }, { block: 'kiso3_enshu_converse' }] });
  P(4, { name: '円 ステップ④　半径と二等辺三角形', title: '円 ステップ④　半径と二等辺三角形',
    memo: '半径が等しい二等辺三角形 OAB の角 → 円周角から △OAB の角へ。',
    blocks: [{ block: 'kiso3_enshu_iso_radius' }, { block: 'kiso3_enshu_combine' }] });
})();
