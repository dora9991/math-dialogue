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
    memo: '角度の問題が中心。応用はひし形の中の正三角形，証明は 2 つの正三角形（記述）。最後は方眼の上の等積変形と面積の 2 等分（入試）。',
    blocks: [
      { items: [['shoumei_iso_angle', 6, { sp: 6 }], ['shoumei_iso_angle', 6, { sp: 6 }]] },
      { items: [['shoumei_x_iso_bisector', 7, { sp: 8 }], ['shoumei_x_bisect_parallel', 8, { sp: 8 }], ['shoumei_right_congr', 7, { sp: 8 }]] },
      { items: [['shoumei_para_prop', 7, { sp: 8 }], ['shoumei_para_cond', 7, { sp: 6 }], ['shoumei_x_special_diag', 7, { sp: 6 }]] },
      { items: [['shoumei_x_para_diag_angle', 7, { sp: 8 }], ['shoumei_area_equal', 4, { sp: 6 }], ['shoumei_x_rh_equi', 6, { sp: 10 }]] },
      { block: 'shoumei_equilateral', pts: [8, 6] },
      { block: 'shoumei_x_ex_grid_area', pts: [4, 5, 5] },
    ],
  });

  PRESET({
    id: 'test_shoumei_B', kind: 'test', unit: 'shoumei',
    name: '三角形と四角形　単元テスト B', title: '三角形と四角形　単元テスト',
    memo: '二等辺三角形・直角三角形を厚めに。応用は等しい線分の連続と直角三角形の合同の利用，証明は二等辺三角形と 2 本の垂線（記述）。最後は正方形と 45°。',
    blocks: [
      { items: [['shoumei_iso_angle', 7, { sp: 6 }], ['shoumei_iso_angle', 7, { sp: 6 }]] },
      { items: [['shoumei_x_iso_bisector', 7, { sp: 8 }], ['shoumei_iso_multi', 8, { sp: 8 }], ['shoumei_right_congr', 8, { sp: 8 }], ['shoumei_x_right_bisect', 7, { sp: 10 }]] },
      { items: [['shoumei_para_prop', 7, { sp: 8 }], ['shoumei_para_cond', 6, { sp: 6 }], ['shoumei_x_special_diag', 6, { sp: 6 }]] },
      { items: [['shoumei_x_rect_rh_angle', 8, { sp: 8 }]], grid: 1 },
      { items: [['shoumei_special', 3], ['shoumei_special', 3]] },
      { block: 'shoumei_x_proof_right', pts: [8, 5, 5] },
      { items: [['shoumei_x_ex_sq45', 5]] },
    ],
  });

  PRESET({
    id: 'test_shoumei_C', kind: 'test', unit: 'shoumei',
    name: '三角形と四角形　単元テスト C', title: '三角形と四角形　単元テスト',
    memo: '平行四辺形を厚めに。応用は定理の逆と反例，証明は平行四辺形になることの穴うめと条件の入れかえ。最後は対角線への垂線（証明 2 つと面積）。',
    blocks: [
      { items: [['shoumei_iso_angle', 7, { sp: 6 }], ['shoumei_iso_angle', 7, { sp: 6 }]] },
      { items: [['shoumei_x_iso_bisector', 7, { sp: 8 }], ['shoumei_x_bisect_parallel', 9, { sp: 8 }], ['shoumei_right_congr', 8, { sp: 8 }]] },
      { items: [['shoumei_para_prop', 7, { sp: 8 }], ['shoumei_para_cond', 6, { sp: 6 }], ['shoumei_x_special_diag', 6, { sp: 6 }]] },
      { items: [['shoumei_special', 4], ['shoumei_special', 4]] },
      { items: [['shoumei_converse', 6, { sp: 10 }]] },
      { block: 'shoumei_x_proof_paracond', pts: [5, 6] },
      { block: 'shoumei_x_ex_para_perp', pts: [8, 5, 5] },
    ],
  });
})();
