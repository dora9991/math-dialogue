/* ================================================================
   中2　一次関数 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_ichiji_A', kind: 'test', unit: 'ichiji',
    name: '一次関数　単元テスト A', title: '一次関数　単元テスト',
    memo: '教科書の流れどおり。応用は 3 点が一直線上・3 直線が 1 点で交わる・兄と弟の追いつき（グラフ）。入試は四角形の面積を 2 等分する直線。',
    blocks: [
      { items: [['ichiji_judge', 5], ['ichiji_x_table', 5], ['ichiji_rate', 5], ['ichiji_rate', 5]] },
      { grid: 2, items: [['ichiji_slope', 5], ['ichiji_x_basic_eq', 5], ['ichiji_x_point_on', 5], ['ichiji_x_basic_eq', 5]] },
      { items: [['ichiji_eq_from', 6], ['ichiji_x_eq_axes', 6], ['ichiji_range', 5]] },
      { items: [['ichiji_graph_draw', 7]] },
      { items: [['ichiji_x_collinear', 6], ['ichiji_x_three_lines', 6]] },
      { block: 'ichiji_walk', pts: [3, 4, 5] },
      { block: 'ichiji_x_ex_quad_bisect', pts: [3, 4, 5] },
    ],
  });

  PRESET({
    id: 'test_ichiji_B', kind: 'test', unit: 'ichiji',
    name: '一次関数　単元テスト B', title: '一次関数　単元テスト',
    memo: 'グラフを読む問題を多めに。応用は変域から a，b・3 直線が 1 点で交わる・座標平面上の平行四辺形。入試は向かいあって進む 2 人の間の道のり。',
    blocks: [
      { items: [['ichiji_judge', 5], ['ichiji_x_table', 5], ['ichiji_rate', 5], ['ichiji_rate', 5]] },
      { grid: 2, items: [['ichiji_x_basic_eq', 5], ['ichiji_x_point_on', 5], ['ichiji_slope', 5], ['ichiji_x_basic_eq', 5]] },
      { items: [['ichiji_x_eq_hv', 7]] },
      { block: 'ichiji_graph_read', pts: [5, 6, 6] },
      { items: [['ichiji_x_range_coef', 6], ['ichiji_x_three_lines', 6]] },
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
      { grid: 2, items: [['ichiji_x_basic_eq', 5], ['ichiji_x_point_on', 5], ['ichiji_x_basic_eq', 5], ['ichiji_x_point_on', 5]] },
      { items: [['ichiji_x_eq_axes', 6], ['ichiji_range', 6], ['ichiji_intersect', 6]] },
      { items: [['ichiji_x_reflect', 6]] },
      { block: 'ichiji_x_two_tanks', pts: [3, 3, 6] },
      { block: 'ichiji_x_point_area', pts: [3, 4, 5] },
      { block: 'ichiji_x_ex_overlap', pts: [3, 4, 5] },
    ],
  });
})();
