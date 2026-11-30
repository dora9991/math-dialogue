/* ================================================================
   中1　比例と反比例 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：関数・変域 → 比例・反比例の式・表・値 → 座標・比例のグラフ（読む・かく）→ 反比例のグラフ → 利用 → 図形との融合（応用）→ 入試
   図の多い単元なので，1 つのグラフを共有する大問を中心にして 4 ページに収める。
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_hirei_A', kind: 'test', unit: 'hirei',
    name: '比例と反比例　単元テスト A', title: '比例と反比例　単元テスト',
    memo: '基本をひととおり。比例のグラフを読む・かく。利用は重さと枚数・てんびん・歯車。応用は交点と三角形・対称な点の図形・文字をふくむ値。最後は傾きによらない面積（説明）。',
    blocks: [
      { items: [['hirei_x_kansu', 4], ['hirei_range', 5], ['hirei_eq_prop', 3], ['hirei_eval', 4], ['hirei_table', 5], ['hirei_eq_inv', 4], ['hirei_table_inv', 5]] },
      { block: 'hirei_g_read_pts', pts: [4, 4, 5] },
      { items: [['hirei_graph_draw', 4]] },
      { items: [['hirei_x_maisu', 5], ['hirei_x_tenbin', 6]] },
      { block: 'hirei_graph_point', pts: [4, 4, 4, 6] },
      { items: [['hirei_x_moji', 7], ['hirei_x_gear_pair', 6], ['hirei_x_sym_rect', 6]] },
      { items: [['hirei_x_ex_area_const', 5]] },
    ],
  });

  PRESET({
    id: 'test_hirei_B', kind: 'test', unit: 'hirei',
    name: '比例と反比例　単元テスト B', title: '比例と反比例　単元テスト',
    memo: '比例・反比例の見分け（具体的な場面）と対称な点から。比例と反比例のグラフをかく。利用は反比例の文章題と重さと枚数。応用は直線上の点と面積・平行四辺形・文字をふくむ値。最後は格子点の個数（約数）。',
    blocks: [
      { items: [['hirei_judge', 5], ['hirei_range', 4], ['hirei_eq_prop', 5], ['hirei_eval', 5], ['hirei_table', 5], ['hirei_eq_inv', 5], ['hirei_table_inv', 5]] },
      { block: 'hirei_g_sym', pts: [4, 4, 4] },
      { items: [['hirei_graph_draw', 4], ['hirei_graph_draw_inv', 4]] },
      { block: 'hirei_word_inv', pts: [4, 4] },
      { items: [['hirei_x_maisu', 5]] },
      { block: 'hirei_g_area_point', pts: [3, 6, 6] },
      { items: [['hirei_x_para_d', 7]] },
      { items: [['hirei_x_moji', 6], ['hirei_x_ex_divcount', 5]] },
    ],
  });

  PRESET({
    id: 'test_hirei_C', kind: 'test', unit: 'hirei',
    name: '比例と反比例　単元テスト C', title: '比例と反比例　単元テスト',
    memo: 'グラフと図形を多めに。比例のグラフをかく。応用は縦の線分と等しい面積の点（答え 2 つ）・長方形の辺上の動点・歯車の歯数・y の変域が一致する条件。最後は縦の線分の長さ（場合分けと約数）。',
    blocks: [
      { items: [['hirei_x_kansu', 5], ['hirei_judge', 5], ['hirei_range', 4], ['hirei_eq_prop', 5], ['hirei_eval', 5], ['hirei_table', 5], ['hirei_eq_inv', 5], ['hirei_table_inv', 3]] },
      { items: [['hirei_graph_draw', 4]] },
      { block: 'hirei_x_b_graph_tri', pts: [5, 4, 5, 6] },
      { block: 'hirei_g_dynamic', pts: [5, 5, 5, 7] },
      { items: [['hirei_x_gear_pair', 6], ['hirei_x_ex_range2', 6]] },
      { items: [['hirei_x_ex_pq_int', 5]] },
    ],
  });
})();
