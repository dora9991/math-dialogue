/* ================================================================
   中2　データの分布（四分位数・箱ひげ図） — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：四分位数・範囲 → 箱ひげ図をかく・読む → くらべる・ヒストグラムとの対応 → 応用 → 入試
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_hakohige_A', kind: 'test', unit: 'hakohige',
    name: 'データの分布　単元テスト A', title: 'データの分布　単元テスト',
    memo: '計算と作図が中心。応用は外れ値・求め方のまちがい・理由の説明，入試は箱ひげ図から人数の最小・最大。',
    blocks: [
      { items: [['hakohige_quartile', 5, { sp: 12 }], ['hakohige_quartile', 5, { sp: 12 }]], grid: 2 },
      { items: [['hakohige_iqr', 5, { sp: 12 }]] },
      { items: [['hakohige_x_position', 4], ['hakohige_x_temp', 6, { sp: 12 }]] },
      { items: [['hakohige_x_draw_summary', 5], ['hakohige_x_dotplot', 9]] },
      { block: 'hakohige_compare', pts: [5, 5, 5] },
      { items: [['hakohige_x_quarter', 6]] },
      { block: 'hakohige_x_b_outlier', pts: [5, 5, 8] },
      { items: [['hakohige_x_mistake', 9, { sp: 24 }], ['hakohige_x_reason_compare', 8, { sp: 24 }]] },
      { items: [['hakohige_x_ex_count_range', 5, { sp: 22 }]] },
    ],
  });

  PRESET({
    id: 'test_hakohige_B', kind: 'test', unit: 'hakohige',
    name: 'データの分布　単元テスト B', title: 'データの分布　単元テスト',
    memo: '表・ヒストグラム・気温など図表の読みとり中心。応用は未知の値と 1 人加わる場合，入試は 3 つの組の正誤判断。',
    blocks: [
      { items: [['hakohige_quartile', 5], ['hakohige_quartile', 5]], grid: 2 },
      { items: [['hakohige_iqr', 5]] },
      { items: [['hakohige_x_temp', 6], ['hakohige_x_parts', 7]] },
      { items: [['hakohige_x_draw_summary', 6], ['hakohige_x_freq_discrete', 7]] },
      { block: 'hakohige_x_b_city_temp', pts: [6, 7, 6] },
      { block: 'hakohige_x_b_hist_box', pts: [7, 7] },
      { items: [['hakohige_x_missing_iqr', 6], ['hakohige_x_add_median', 6]] },
      { block: 'hakohige_x_exb_judge3', pts: [5, 4, 5] },
    ],
  });

  PRESET({
    id: 'test_hakohige_C', kind: 'test', unit: 'hakohige',
    name: 'データの分布　単元テスト C', title: 'データの分布　単元テスト',
    memo: '用語・作図・比較をひと通り。応用は未知の値を求める 3 題（四分位数・中央値・四分位範囲と平均値），入試は度数分布表の未知の度数を箱ひげ図から決める。',
    blocks: [
      { items: [['hakohige_quartile', 5], ['hakohige_quartile', 5]], grid: 2 },
      { items: [['hakohige_x_position', 5], ['hakohige_x_temp', 5], ['hakohige_x_parts', 6], ['hakohige_x_draw_summary', 6]] },
      { items: [['hakohige_x_two_groups', 7], ['hakohige_x_box_conditions', 5]] },
      { block: 'hakohige_compare', pts: [4, 6, 6] },
      { items: [['hakohige_missing', 8], ['hakohige_x_add_median', 8], ['hakohige_x_ex_two_unknown', 9]] },
      { block: 'hakohige_x_exb_freq_unknown', pts: [3, 5, 7] },
    ],
  });
})();
