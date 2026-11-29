/* ================================================================
   中2　一次関数 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_ichiji_A', kind: 'test', unit: 'ichiji',
    name: '一次関数　単元テスト A', title: '一次関数　単元テスト',
    memo: '教科書の流れどおり。応用は 3 点が一直線上・3 直線の交点・文章題と，2 直線と x 軸でできる三角形。入試は 2 本の給水管（折れ線のグラフ）。',
    blocks: [
      { items: [['ichiji_judge', 5], ['ichiji_rate', 5], ['ichiji_x_table', 5], ['ichiji_rate', 5]] },
      { items: [['ichiji_slope', 4], ['ichiji_x_basic_eq', 4], ['ichiji_x_point_on', 4], ['ichiji_x_basic_eq', 4], ['ichiji_x_point_on', 4]] },
      { items: [['ichiji_eq_from', 4], ['ichiji_x_eq_axes', 4], ['ichiji_range', 4]] },
      { items: [['ichiji_graph_draw', 5], ['ichiji_eq_graph', 4]] },
      { items: [['ichiji_x_collinear', 5], ['ichiji_x_three_lines', 5], ['ichiji_x_word_data', 6]] },
      { block: 'ichiji_triangle', pts: [3, 3, 5] },
      { block: 'ichiji_x_ex_pipes', pts: [3, 4, 5] },
    ],
  });

  PRESET({
    id: 'test_ichiji_B', kind: 'test', unit: 'ichiji',
    name: '一次関数　単元テスト B', title: '一次関数　単元テスト',
    memo: 'グラフを読む問題を多めに。応用は変域から a，b・y 軸との三角形・座標平面上の平行四辺形。入試は向かいあって進む 2 人の間の道のり。',
    blocks: [
      { items: [['ichiji_judge', 5], ['ichiji_x_table', 5], ['ichiji_rate', 5], ['ichiji_slope', 5]] },
      { items: [['ichiji_x_basic_eq', 4], ['ichiji_x_point_on', 4], ['ichiji_x_basic_eq', 4], ['ichiji_x_point_on', 4], ['ichiji_slope', 4]] },
      { items: [['ichiji_eq_from', 4], ['ichiji_x_eq_hv', 4]] },
      { block: 'ichiji_graph_read', pts: [4, 4, 4] },
      { items: [['ichiji_x_param', 4], ['ichiji_x_range_coef', 6], ['ichiji_x_tri_yaxis', 6]] },
      { block: 'ichiji_x_parallelogram', pts: [3, 4, 5] },
      { block: 'ichiji_x_ex_distance', pts: [3, 4, 5] },
    ],
  });

  PRESET({
    id: 'test_ichiji_C', kind: 'test', unit: 'ichiji',
    name: '一次関数　単元テスト C', title: '一次関数　単元テスト',
    memo: '利用（文章題・図形）を多めに。応用は対称移動・2 つの水そう・直線上を動く点と面積。入試は正方形が図形を通りすぎるときの重なりの面積。',
    blocks: [
      { items: [['ichiji_judge', 5], ['ichiji_rate', 5], ['ichiji_x_table', 5], ['ichiji_slope', 5]] },
      { items: [['ichiji_x_basic_eq', 4], ['ichiji_x_point_on', 4], ['ichiji_x_basic_eq', 4], ['ichiji_rate', 4], ['ichiji_x_point_on', 4]] },
      { items: [['ichiji_x_eq_axes', 4], ['ichiji_range', 4], ['ichiji_intersect', 5]] },
      { items: [['ichiji_eq_graph', 5], ['ichiji_x_reflect', 6]] },
      { block: 'ichiji_x_two_tanks', pts: [3, 3, 6] },
      { block: 'ichiji_x_point_area', pts: [3, 4, 5] },
      { block: 'ichiji_x_ex_overlap', pts: [3, 4, 5] },
    ],
  });
})();
