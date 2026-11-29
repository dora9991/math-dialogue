/* ================================================================
   中1　正負の数 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：符号・数直線・絶対値・大小 → 加減 → 乗除・累乗 → 四則の混じった計算 → 素因数分解 → 利用 → 最後に入試レベル
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_sei_A', kind: 'test', unit: 'sei',
    name: '正負の数　単元テスト A', title: '正負の数　単元テスト',
    memo: '基本の計算をしっかり。利用は正解・不正解の得点，カードの入れ方，気温の表。最後は 1〜N に符号をつけて和を決める問題。',
    blocks: [
      { items: [['sei_meaning', 3], ['sei_classify', 3], ['sei_numline_read', 4], ['sei_abs', 3]] },
      { items: [['sei_compare', 3], ['sei_compare', 3]] },
      { items: [['sei_add', 3], ['sei_sub', 3], ['sei_addsub', 4], ['sei_mul', 3], ['sei_div', 3], ['sei_x_muldiv', 4], ['sei_power', 3], ['sei_power2', 4]] },
      { items: [['sei_mixed1', 4], ['sei_x_fracmix', 4], ['sei_mixed2', 6]] },
      { items: [['sei_prime', 3]] },
      { items: [['sei_prime_judge', 3], ['sei_x_gcdlcm', 4], ['sei_ap_score', 6, { sp: 26 }], ['sei_x_card', 6, { sp: 22 }]] },
      { block: 'sei_x_b_temp', pts: [3, 4, 6] },
      { items: [['sei_x_ex_signs', 5, { sp: 26 }]] },
    ],
  });

  PRESET({
    id: 'test_sei_B', kind: 'test', unit: 'sei',
    name: '正負の数　単元テスト B', title: '正負の数　単元テスト',
    memo: '数の範囲と四則・分配法則もふくむ。利用は素因数分解と 2 乗，平均から逆算，交互に動く点，魔方陣。最後は和と積から 3 つの整数。',
    blocks: [
      { items: [['sei_meaning', 3], ['sei_classify', 3], ['sei_numline_plot', 4], ['sei_abs', 3], ['sei_x_numset', 4]] },
      { items: [['sei_compare', 3], ['sei_compare', 3]] },
      { items: [['sei_add', 3], ['sei_sub', 3], ['sei_addsub', 4], ['sei_frac_addsub', 4], ['sei_mul', 3], ['sei_div', 3], ['sei_power', 3], ['sei_x_fracmix', 5], ['sei_mixed1', 5]] },
      { items: [['sei_distrib', 5]] },
      { items: [['sei_prime', 3]] },
      { items: [['sei_prime_judge', 3], ['sei_prime_sq', 6, { sp: 22 }], ['sei_temp_diff', 3], ['sei_x_avgfind', 6, { sp: 26 }], ['sei_x_pmove', 6, { sp: 26 }], ['sei_ap_magic', 7], ['sei_x_ex_three', 5, { sp: 26 }]] },
    ],
  });

  PRESET({
    id: 'test_sei_C', kind: 'test', unit: 'sei',
    name: '正負の数　単元テスト C', title: '正負の数　単元テスト',
    memo: '数直線上の距離・絶対値と整数の個数もふくむ。利用は積の最大・最小とタイルの正方形。最後はくり返し並ぶ正負の数の大問。',
    blocks: [
      { items: [['sei_meaning', 3], ['sei_classify', 3], ['sei_numline_plot', 4], ['sei_abs', 3], ['sei_numline_dist', 4], ['sei_abs_count', 4]] },
      { items: [['sei_compare', 3], ['sei_compare', 3]] },
      { items: [['sei_add', 3], ['sei_sub', 3], ['sei_addsub', 4], ['sei_mul', 3], ['sei_div', 3], ['sei_x_muldiv', 4], ['sei_power', 3], ['sei_power2', 4]] },
      { items: [['sei_x_fracmix', 4], ['sei_mixed2', 6]] },
      { items: [['sei_prime', 3]] },
      { items: [['sei_prime_judge', 3], ['sei_temp_diff', 3], ['sei_max_product', 6, { sp: 24 }], ['sei_x_tiles', 6, { sp: 26 }]] },
      { block: 'sei_ex_seq', pts: [3, 7, 5] },
    ],
  });
})();
