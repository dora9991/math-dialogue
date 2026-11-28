/* ================================================================
   中2　三角形と四角形 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：二等辺三角形 → 直角三角形 → 平行四辺形 → 特別な平行四辺形・面積 → 応用・証明 → 入試
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_shoumei_A', kind: 'test', unit: 'shoumei',
    name: '三角形と四角形　単元テスト A', title: '三角形と四角形　単元テスト',
    memo: '角度の問題が中心。応用はひし形と正三角形・長方形の折り返し，証明は 2 つの正三角形。最後は方眼の上の等積変形。',
    blocks: [
      { items: [['shoumei_iso_angle', 5], ['shoumei_iso_angle', 5]] },
      { items: [['shoumei_x_iso_cond', 6], ['shoumei_x_iso_bisector', 6]], grid: 2 },
      { items: [['shoumei_x_bisect_parallel', 7]] },
      { items: [['shoumei_right_congr', 6]] },
      { items: [['shoumei_para_prop', 6], ['shoumei_para_cond', 6], ['shoumei_x_special_diag', 6]] },
      { items: [['shoumei_x_para_diag_angle', 7], ['shoumei_area_equal', 6]], grid: 2 },
      { items: [['shoumei_x_rh_equi', 5], ['shoumei_x_fold_rect', 5]] },
      { block: 'shoumei_equilateral', pts: [6, 4] },
      { block: 'shoumei_x_ex_grid_area', pts: [4, 5, 5] },
    ],
  });

  PRESET({
    id: 'test_shoumei_B', kind: 'test', unit: 'shoumei',
    name: '三角形と四角形　単元テスト B', title: '三角形と四角形　単元テスト',
    memo: '二等辺三角形・直角三角形を厚めに。応用は等しい線分の連続と直角三角形の合同の利用，証明は二等辺三角形と 2 本の垂線（記述）。最後は正方形と 45°。',
    blocks: [
      { items: [['shoumei_iso_angle', 5], ['shoumei_iso_angle', 5]] },
      { items: [['shoumei_x_iso_cond', 6], ['shoumei_x_iso_bisector', 6]], grid: 2 },
      { items: [['shoumei_iso_multi', 5], ['shoumei_iso_multi', 5]] },
      { items: [['shoumei_right_congr', 6], ['shoumei_x_right_bisect', 6]], grid: 2 },
      { items: [['shoumei_para_prop', 6], ['shoumei_para_cond', 6], ['shoumei_x_special_diag', 6]] },
      { items: [['shoumei_x_rect_rh_angle', 5], ['shoumei_x_rect_rh_angle', 5]] },
      { items: [['shoumei_special', 2], ['shoumei_special', 2]] },
      { items: [['shoumei_x_iso_chain', 5]] },
      { block: 'shoumei_x_proof_right', pts: [7, 4, 3] },
      { items: [['shoumei_x_ex_sq45', 5]] },
    ],
  });

  PRESET({
    id: 'test_shoumei_C', kind: 'test', unit: 'shoumei',
    name: '三角形と四角形　単元テスト C', title: '三角形と四角形　単元テスト',
    memo: '平行四辺形を厚めに。応用は 2 本の角の二等分線と定理の逆，証明は平行四辺形になることの穴うめ。最後は対角線への垂線（証明と面積）。',
    blocks: [
      { items: [['shoumei_iso_angle', 5], ['shoumei_iso_angle', 5]] },
      { items: [['shoumei_x_iso_cond', 6], ['shoumei_x_iso_bisector', 6]], grid: 2 },
      { items: [['shoumei_x_bisect_parallel', 6], ['shoumei_right_congr', 6]], grid: 2 },
      { items: [['shoumei_para_prop', 6], ['shoumei_para_cond', 6], ['shoumei_x_special_diag', 6]] },
      { items: [['shoumei_x_para_diag_angle', 5], ['shoumei_para_angle', 5]], grid: 2 },
      { items: [['shoumei_special', 2], ['shoumei_special', 2]] },
      { items: [['shoumei_x_para_bisect2', 6]] },
      { items: [['shoumei_converse', 4]] },
      { block: 'shoumei_x_proof_paracond', pts: [4, 5] },
      { block: 'shoumei_x_ex_para_perp', pts: [6, 4, 5] },
    ],
  });
})();
