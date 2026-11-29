/* ================================================================
   中3　関数 y=ax² — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：式・表・グラフ → 変域・変化の割合 → 利用 → 放物線と直線 → 最後に入試レベル
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_kansu2_A', kind: 'test', unit: 'kansu2',
    name: '関数 y=ax²　単元テスト A', title: '関数 y=ax²　単元テスト',
    memo: '式・表・グラフの基本と，グラフをかく問題。利用は物の落下・制動距離・ふりこ。放物線と直線は交点と △OAB の面積，最後は放物線上の 2 点でつくる平行四辺形と，面積を 2 等分する直線。',
    blocks: [
      { items: [['kansu2_x_select', 6], ['kansu2_eq', 6], ['kansu2_x_find_x', 6], ['kansu2_table', 6], ['kansu2_x_props', 6]] },
      { items: [['kansu2_graph_draw', 6]] },
      { items: [['kansu2_range', 4], ['kansu2_x_rate_a', 5]] },
      { block: 'kansu2_fall', pts: [5, 4, 4] },
      { items: [['kansu2_brake', 7], ['kansu2_x_pendulum', 7]] },
      { block: 'kansu2_line_intersect', pts: [5, 4, 6] },
      { block: 'kansu2_x_ex_b_pgram', pts: [3, 5, 5] },
    ],
  });

  PRESET({
    id: 'test_kansu2_B', kind: 'test', unit: 'kansu2',
    name: '関数 y=ax²　単元テスト B', title: '関数 y=ax²　単元テスト',
    memo: 'グラフから式・変域・変化の割合を考える大問と，料金の階段グラフ。放物線と直線は a を求める問題と，2 つの放物線と線分の長さ。最後は変域の端を求める問題（答えが 2 つ）。',
    blocks: [
      { items: [['kansu2_eq', 6], ['kansu2_x_find_x', 6], ['kansu2_x_props', 6], ['kansu2_x_select', 6], ['kansu2_table', 6]] },
      { block: 'kansu2_x_b_graph_rate', pts: [5, 5, 5] },
      { items: [['kansu2_x_rate_a', 4]] },
      { block: 'kansu2_fall', pts: [5, 5, 5] },
      { items: [['kansu2_x_stair', 6]] },
      { items: [['kansu2_x_line2', 5], ['kansu2_x_inter_a', 7]] },
      { items: [['kansu2_x_hline', 6], ['kansu2_x_vline', 7]] },
      { items: [['kansu2_x_ex_window', 5]] },
    ],
  });

  PRESET({
    id: 'test_kansu2_C', kind: 'test', unit: 'kansu2',
    name: '関数 y=ax²　単元テスト C', title: '関数 y=ax²　単元テスト',
    memo: '利用を厚めに：正方形の辺上を動く 2 点（y=ax² と一次関数），斜面を転がるボールの平均の速さ。放物線と直線は 2 点を通る直線と，交点から a を求める問題。最後は坂を転がるボールと自転車（追いつく・差が何 m か）。',
    blocks: [
      { items: [['kansu2_x_select', 7], ['kansu2_eq', 7], ['kansu2_eq', 6], ['kansu2_x_find_x', 6], ['kansu2_table', 7]] },
      { items: [['kansu2_x_props', 6], ['kansu2_graph_draw', 6]] },
      { items: [['kansu2_range', 4], ['kansu2_rate', 4], ['kansu2_x_rate_a', 5]] },
      { items: [['kansu2_x_slope_avg', 6, { sp: 20 }]] },
      { block: 'kansu2_x_b_move_pq', pts: [4, 5, 5] },
      { items: [['kansu2_x_line2', 5, { sp: 12 }], ['kansu2_x_inter_a', 5, { sp: 22 }]] },
      { block: 'kansu2_x_ex_b_chase', pts: [3, 4, 5] },
    ],
  });
})();
