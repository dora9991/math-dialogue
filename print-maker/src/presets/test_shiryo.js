/* ================================================================
   中1　資料の活用（データの分析と活用） — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：度数分布表・階級 → ヒストグラム・度数折れ線 → 相対度数・累積度数 → 代表値・範囲
           → データの比較と説明 → 相対度数と確率 → 入試
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_shiryo_A', kind: 'test', unit: 'shiryo',
    name: '資料の活用　単元テスト A', title: '資料の活用　単元テスト',
    memo: '度数分布表づくりから代表値までひと通り。応用は 2 人の選手選び・平均値と上位半分・2 組を合わせた相対度数・回数の見積もり，入試は最頻値と中央値から読めない度数。',
    blocks: [
      { items: [['shiryo_x_class_read', 6], ['shiryo_x_tally', 6]] },
      { items: [['shiryo_x_polygon', 6]] },
      { items: [['shiryo_x_cumfreq', 6], ['shiryo_x_rel_to_freq', 6]] },
      { items: [['shiryo_stats', 6], ['shiryo_x_mode_range', 5], ['shiryo_x_median_class', 7]] },
      { items: [['shiryo_x_disc_table', 7]] },
      { block: 'shiryo_x_b_select', pts: [5, 5, 6] },
      { items: [['shiryo_x_above_mean', 7], ['shiryo_x_rel_merge', 6]] },
      { items: [['shiryo_x_prob_meaning', 5], ['shiryo_ap_estimate', 6]] },
      { items: [['shiryo_x_ex_freq_unknown', 5]] },
    ],
  });

  PRESET({
    id: 'test_shiryo_B', kind: 'test', unit: 'shiryo',
    name: '資料の活用　単元テスト B', title: '資料の活用　単元テスト',
    memo: 'ヒストグラム・累積相対度数の読みとり中心。応用は 2 学年の相対度数の度数折れ線・極端な値と代表値・合わせた平均・階級値で平均，入試は平均値・中央値などから 2 つの値を決める。',
    blocks: [
      { items: [['shiryo_x_cumfreq', 6]] },
      { block: 'shiryo_hist_read', pts: [5, 4, 4, 5] },
      { items: [['shiryo_x_polygon', 6]] },
      { items: [['shiryo_x_cumrel_read', 6]] },
      { items: [['shiryo_stats', 6], ['shiryo_x_mode_range', 6]] },
      { items: [['shiryo_x_disc_table', 7], ['shiryo_ap_meanfreq', 6]] },
      { block: 'shiryo_x_b_relpoly', pts: [5, 5, 6] },
      { items: [['shiryo_x_outlier_rep', 7], ['shiryo_avg_weight', 6]] },
      { items: [['shiryo_x_prob_meaning', 5]] },
      { items: [['shiryo_x_ex_two_values', 5]] },
    ],
  });

  PRESET({
    id: 'test_shiryo_C', kind: 'test', unit: 'shiryo',
    name: '資料の活用　単元テスト C', title: '資料の活用　単元テスト',
    memo: '累積相対度数の表と未知数をふくむデータが中心。応用は累積相対度数・未知数の代表値・2 つの班の正誤判断，入試は誤っていた得点を直したときの平均値と中央値。',
    blocks: [
      { items: [['shiryo_x_tally', 6]] },
      { items: [['shiryo_x_polygon', 6]] },
      { items: [['shiryo_relfreq', 4], ['shiryo_x_cumfreq', 6]] },
      { block: 'shiryo_ex_cumrel', pts: [5, 5, 5] },
      { items: [['shiryo_stats', 6], ['shiryo_x_mode_range', 5], ['shiryo_x_median_class', 7]] },
      { block: 'shiryo_ex_unknown', pts: [6, 5, 6] },
      { block: 'shiryo_ex_claims', pts: [8] },
      { items: [['shiryo_prob', 7]] },
      { block: 'shiryo_x_exb_misrecord', pts: [4, 4, 5] },
    ],
  });
})();
