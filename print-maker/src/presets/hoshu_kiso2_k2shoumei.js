/* ================================================================
   基礎がため 中2：三角形と四角形 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ。図があるので，しあげは入れない（1 ページにおさまらない）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso2', SUB = 'shoumei';
  const NAME = '三角形と四角形';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '基礎がため 中2・三角形と四角形' }, o));

  P(1, { name: `${NAME} ステップ①　底角と頂角`, title: `${NAME} ステップ①　底角と頂角`,
    memo: '二等辺三角形の頂角から底角を求める → 底角から頂角を求める。底角は等しく，内角の和は 180° を使う。',
    blocks: [{ block: 'kiso2_shoumei_iso_base' }, { block: 'kiso2_shoumei_iso_apex' }] });

  P(2, { name: `${NAME} ステップ②　二等分線と正三角形`, title: `${NAME} ステップ②　二等分線と正三角形`,
    memo: '二等辺三角形の頂角の二等分線（底辺を垂直に 2 等分）→ 正三角形の辺と角。',
    blocks: [{ block: 'kiso2_shoumei_bisector' }, { block: 'kiso2_shoumei_equilateral' }] });

  P(3, { name: `${NAME} ステップ③　直角三角形と平行四辺形`, title: `${NAME} ステップ③　直角三角形と平行四辺形`,
    memo: '斜辺と直角三角形の合同条件 → 平行四辺形の対辺・対角線。',
    blocks: [{ block: 'kiso2_shoumei_right_congr' }, { block: 'kiso2_shoumei_para_side' }] });

  P(4, { name: `${NAME} ステップ④　平行四辺形の角と条件`, title: `${NAME} ステップ④　平行四辺形の角と条件`,
    memo: '平行四辺形の対角・となり合う角 → 平行四辺形になる条件（穴うめと ○ ×）。',
    blocks: [{ block: 'kiso2_shoumei_para_angle' }, { block: 'kiso2_shoumei_para_cond' }] });

  P(5, { name: `${NAME} ステップ⑤　特別な四角形と面積`, title: `${NAME} ステップ⑤　特別な四角形と面積`,
    memo: '長方形・ひし形・正方形の性質 → 平行線と面積（底辺が共通の三角形）。',
    blocks: [{ block: 'kiso2_shoumei_special' }, { block: 'kiso2_shoumei_area' }] });
})();
