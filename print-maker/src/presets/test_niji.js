/* ================================================================
   中3　二次方程式 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：解の意味 → 平方根の考え・因数分解・解の公式 → いろいろな方程式・係数 → 利用 → 最後に入試レベル
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_niji_A', kind: 'test', unit: 'niji',
    name: '二次方程式　単元テスト A', title: '二次方程式　単元テスト',
    memo: '基本の解き方をしっかり。利用は数・花だんの通路・2 回の値下げ・カレンダー，壁とロープの囲い。最後は係数を読みまちがえた 2 人。',
    blocks: [
      { items: [['niji_x_imi', 3], ['niji_x_check', 3]] },
      { items: [['niji_sqrt', 3], ['niji_sqrt', 3], ['niji_x_sqrt2', 3], ['niji_x_sqrt2', 3], ['niji_factor', 3], ['niji_factor', 3], ['niji_factor', 4], ['niji_formula', 4], ['niji_formula', 5]] },
      { items: [['niji_mixed', 4], ['niji_x_coef', 4], ['niji_x_okikae', 4]] },
      { items: [['niji_param', 5, { sp: 18 }], ['niji_x_tworoots', 4, { sp: 18 }], ['niji_word_num', 5, { sp: 24 }]] },
      { items: [['niji_x_frame', 6, { sp: 26 }], ['niji_x_discount', 6, { sp: 26 }], ['niji_x_calendar', 7, { sp: 26 }]] },
      { block: 'niji_x_b_fence', pts: [3, 4, 6], lvs: [1, 2, 3] },
      { items: [['niji_x_ex_misread', 5, { sp: 30 }]] },
    ],
  });

  PRESET({
    id: 'test_niji_B', kind: 'test', unit: 'niji',
    name: '二次方程式　単元テスト B', title: '二次方程式　単元テスト',
    memo: '数の表の大問をふくむ。利用は道幅・座標と長方形・2 けたの数・根号の答えになる長方形。最後は解がすべて整数になる係数。',
    blocks: [
      { items: [['niji_x_imi', 3], ['niji_x_check', 3]] },
      { items: [['niji_sqrt', 3], ['niji_x_sqrt2', 3], ['niji_x_sqrt2', 3], ['niji_factor', 3], ['niji_factor', 3], ['niji_factor', 3], ['niji_formula', 4], ['niji_formula', 4], ['niji_formula', 4]] },
      { items: [['niji_x_coef', 4], ['niji_x_okikae', 4], ['niji_mixed', 4]] },
      { items: [['niji_x_tworoots', 4, { sp: 14 }], ['niji_param', 5, { sp: 14 }], ['niji_word_rect', 5, { sp: 22 }]] },
      { block: 'niji_x_b_table', pts: [4, 4, 6], lvs: [1, 2, 3] },
      { items: [['niji_x_linept', 6, { sp: 22 }], ['niji_x_digits', 6, { sp: 24 }], ['niji_x_sqrect', 7, { sp: 24 }]] },
      { items: [['niji_x_ex_intpairs', 5, { sp: 30 }]] },
    ],
  });

  PRESET({
    id: 'test_niji_C', kind: 'test', unit: 'niji',
    name: '二次方程式　単元テスト C', title: '二次方程式　単元テスト',
    memo: '計算は平方根の考えを多めに。利用は値上げと売り上げ・円形の池の道・動く点。最後は 2 直線にはさまれた三角形（交点の左右で場合分け）。',
    blocks: [
      { items: [['niji_x_check', 3], ['niji_x_imi', 3]] },
      { items: [['niji_sqrt', 3], ['niji_sqrt', 3], ['niji_x_sqrt2', 3], ['niji_x_sqrt2', 3], ['niji_factor', 3], ['niji_factor', 3], ['niji_factor', 4], ['niji_formula', 4], ['niji_formula', 4], ['niji_formula', 4]] },
      { items: [['niji_x_coef', 4], ['niji_mixed', 4], ['niji_x_okikae', 4]] },
      { items: [['niji_x_tworoots', 5, { sp: 12 }], ['niji_word_num', 5, { sp: 20 }]] },
      { block: 'niji_word_move', pts: [4, 6] },
      { items: [['niji_word_price', 7, { sp: 24 }], ['niji_x_circle', 7, { sp: 22 }]] },
      { block: 'niji_x_ex_b_graph', pts: [4, 5, 5] },
    ],
  });
})();
