/* ================================================================
   中2　平行と合同 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：基本（平行線と角 → 三角形・多角形の角 → 合同）→ 標準（同じ順）→ 応用の角 → 証明 → 入試
   A・B・C は応用・入試の問題を変えている（A：折り返し・正五角形と平行線・合同の証明（穴うめ）・3 等分線，
   B：二等分線・へこみのある五角形・共通な角をもつ三角形の証明，C：内角の和の説明・折れ線・台形と中点の証明）
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_heikou_A', kind: 'test', unit: 'heikou',
    name: '平行と合同　単元テスト A', title: '平行と合同　単元テスト',
    memo: '標準的な構成。応用は紙の折り返しと正五角形と平行線，証明は穴うめ。最後は角の 3 等分線。',
    blocks: [
      { items: [['heikou_parallel', 5, { sp: 6 }], ['heikou_x_par_judge', 5, { sp: 6 }], ['heikou_x_vert', 6, { sp: 6 }], ['heikou_tri_ext', 5, { sp: 6 }]], grid: 2 },
      { items: [['heikou_poly_sum', 4, { sp: 8 }], ['heikou_poly_sum', 4, { sp: 8 }], ['heikou_poly_sum', 4, { sp: 8 }]], grid: 2 },
      { items: [['heikou_zigzag', 5, { sp: 8 }], ['heikou_x_star', 5, { sp: 8 }], ['heikou_polygon_x', 5, { sp: 8 }], ['heikou_dart', 5, { sp: 8 }]] },
      { items: [['heikou_x_reg_par', 6, { sp: 12 }], ['heikou_x_fold_tri', 7, { sp: 12 }]], grid: 2 },
      { items: [['heikou_x_congr_corr', 7, { sp: 6 }], ['heikou_x_add_cond', 6, { sp: 6 }]], grid: 2 },
      { block: 'heikou_x_proof_fill', pts: [4, 7, 5] },
      { items: [['heikou_x_ex_trisect', 5, { sp: 6 }]] },
    ],
  });

  PRESET({
    id: 'test_heikou_B', kind: 'test', unit: 'heikou',
    name: '平行と合同　単元テスト B', title: '平行と合同　単元テスト',
    memo: '多角形の角を厚めに（内角と外角の関係から何角形かを求める問題も）。応用は四角形の角の二等分線とへこみのある五角形。最後は 2 回合同を使う証明。',
    blocks: [
      { items: [['heikou_parallel', 5, { sp: 6 }], ['heikou_x_par_judge', 5, { sp: 6 }], ['heikou_tri_ext', 5, { sp: 6 }], ['heikou_x_vert', 6, { sp: 6 }]], grid: 2 },
      { items: [['heikou_poly_sum', 4, { sp: 8 }], ['heikou_poly_sum', 4, { sp: 8 }], ['heikou_poly_sum', 4, { sp: 8 }]], grid: 2 },
      { items: [['heikou_zigzag', 6, { sp: 8 }], ['heikou_polygon_x', 6, { sp: 8 }], ['heikou_x_poly_cond', 6, { sp: 12 }], ['heikou_x_poly_cond', 6, { sp: 12 }]], grid: 2 },
      { items: [['heikou_x_quad_bisect', 8, { sp: 12 }], ['heikou_x_concave', 8, { sp: 12 }]] },
      { items: [['heikou_x_congr_corr', 7, { sp: 6 }], ['heikou_x_add_cond', 6, { sp: 6 }]], grid: 2 },
      { block: 'heikou_x_ex_proof_two', pts: [5, 4, 5] },
    ],
  });

  PRESET({
    id: 'test_heikou_C', kind: 'test', unit: 'heikou',
    name: '平行と合同　単元テスト C', title: '平行と合同　単元テスト',
    memo: '説明・証明を重視。三角形の内角の和を平行線で説明する大問と，台形と中点の記述の証明。応用の角は二等分線と W 字の折れ線。',
    blocks: [
      { items: [['heikou_parallel', 5, { sp: 6 }], ['heikou_x_par_judge', 5, { sp: 6 }], ['heikou_x_vert', 5, { sp: 6 }], ['heikou_tri_ext', 5, { sp: 6 }]], grid: 2 },
      { items: [['heikou_poly_sum', 4, { sp: 8 }], ['heikou_poly_sum', 4, { sp: 8 }], ['heikou_poly_sum', 4, { sp: 8 }]], grid: 2 },
      { items: [['heikou_zigzag', 5, { sp: 8 }], ['heikou_x_star', 5, { sp: 8 }], ['heikou_polygon_x', 5, { sp: 8 }], ['heikou_dart', 5, { sp: 8 }]] },
      { items: [['heikou_x_congr_corr', 8, { sp: 6 }]] },
      { block: 'heikou_x_tri_sum', pts: [4, 3, 6] },
      { items: [['heikou_bisector', 6, { sp: 12 }], ['heikou_zigzag2', 6, { sp: 12 }]] },
      { block: 'heikou_x_ex_proof_trap', pts: [3, 7, 5] },
    ],
  });
})();
