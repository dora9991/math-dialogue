/* ================================================================
   中3　円（円周角と中心角）— 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：円周角の定理（角度）→ 弧・接線 → 円周角の定理の逆・接線の長さ → 応用・証明 → 入試
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_enshu_A', kind: 'test', unit: 'enshu',
    name: '円　単元テスト A', title: '円（円周角と中心角）　単元テスト',
    memo: '円と相似を厚めに。証明は二等辺三角形と弦の穴うめと，等しい弧と交わる弦の相似（記述）。最後は相似を 2 回使う長さ。',
    blocks: [
      { items: [['enshu_basic', 7], ['enshu_basic', 7], ['enshu_diameter', 7], ['enshu_combo', 8]], grid: 3 },
      { items: [['enshu_x_arc_length', 6], ['enshu_x_arc_length', 6], ['enshu_x_tangent_basic', 7], ['enshu_arc', 8]], grid: 2 },
      { items: [['enshu_x_incircle', 7], ['enshu_x_arc_mid', 7]] },
      { block: 'enshu_x_proof_isochord', pts: [7, 6] },
      { block: 'enshu_x_ex_proof_midarc', pts: [7, 5, 5] },
    ],
  });

  PRESET({
    id: 'test_enshu_B', kind: 'test', unit: 'enshu',
    name: '円　単元テスト B', title: '円（円周角と中心角）　単元テスト',
    memo: '接線を厚めに。証明は接線の作図と PA＝PB（記述）。応用は中心と二等辺三角形・直径の端の接線。最後は 2 本の垂線と円周角の定理の逆。',
    blocks: [
      { items: [['enshu_basic', 7], ['enshu_basic', 7], ['enshu_diameter', 7], ['enshu_combo', 8]], grid: 3 },
      { items: [['enshu_x_arc_length', 6], ['enshu_x_arc_length', 6], ['enshu_x_tangent_basic', 7], ['enshu_arc', 8]], grid: 2 },
      { block: 'enshu_x_construct_tangent', pts: [6, 8, 5] },
      { items: [['enshu_x_incircle', 8], ['enshu_x_iso_center', 6], ['enshu_x_tangent_diam', 6]] },
      { items: [['enshu_x_ex_altitude', 5]] },
    ],
  });

  PRESET({
    id: 'test_enshu_C', kind: 'test', unit: 'enshu',
    name: '円　単元テスト C', title: '円（円周角と中心角）　単元テスト',
    memo: '円周角の定理の逆を厚めに。応用は交わる 2 つの円と平行な弦，証明は正三角形の外接円での合同（記述）。最後は相似で求める長さ。',
    blocks: [
      { items: [['enshu_basic', 7], ['enshu_basic', 7], ['enshu_diameter', 7], ['enshu_combo', 6]], grid: 3 },
      { items: [['enshu_x_arc_length', 6], ['enshu_x_arc_length', 6], ['enshu_x_tangent_basic', 7], ['enshu_arc', 6], ['enshu_x_converse_judge', 6, { sp: 24 }]] },
      { block: 'enshu_concyclic', pts: [6, 6] },
      { items: [['enshu_x_two_circles', 5], ['enshu_x_parallel_chords', 6]] },
      { block: 'enshu_x_ex_proof_equi', pts: [9, 5, 5] },
    ],
  });
})();
