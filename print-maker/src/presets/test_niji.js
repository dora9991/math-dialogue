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
    memo: '基本の解き方をしっかり。利用は花だんの通路・2 回の値下げ・カレンダー，壁とロープの囲い。最後は文字をふくむ方程式の 2 つの解の関係（場合分け）。',
    blocks: [
      { items: [['niji_x_imi', 3], ['niji_x_check', 3]] },
      { items: [['niji_sqrt', 3], ['niji_x_sqrt2', 3], ['niji_x_sqrt2', 3], ['niji_factor', 3], ['niji_factor', 3], ['niji_factor', 4], ['niji_formula', 4], ['niji_formula', 4], ['niji_formula', 4]] },
      { items: [['niji_mixed', 4], ['niji_x_coef', 4], ['niji_x_okikae', 4], ['niji_x_coef', 4]] },
      { items: [['niji_param', 5, { sp: 18 }], ['niji_x_tworoots', 5, { sp: 18 }]] },
      { items: [['niji_x_frame', 6, { sp: 30 }], ['niji_x_discount', 6, { sp: 30 }], ['niji_x_calendar', 7, { sp: 30 }]] },
      { block: 'niji_x_b_fence', pts: [3, 4, 6], lvs: [1, 2, 3] },
      { items: [['niji_x_ex_rootrel', 5, { sp: 30 }]] },
    ],
  });

  PRESET({
    id: 'test_niji_B', kind: 'test', unit: 'niji',
    name: '二次方程式　単元テスト B', title: '二次方程式　単元テスト',
    memo: '平方完成をふくむ。数の表の大問，座標と長方形・2 けたの数・根号の答えになる長方形。最後は係数を入れかえた 2 つの方程式の共通の解。',
    blocks: [
      { items: [['niji_x_imi', 3], ['niji_x_check', 3]] },
      { items: [['niji_sqrt', 3], ['niji_sqrt', 3], ['niji_x_sqrt2', 3], ['niji_x_sqrt2', 3], ['niji_factor', 3], ['niji_factor', 3], ['niji_factor', 3], ['niji_formula', 3], ['niji_formula', 3], ['niji_formula', 4]] },
      { items: [['niji_x_coef', 4], ['niji_x_okikae', 4], ['niji_mixed', 4], ['niji_x_coef', 4]] },
      { items: [['niji_complete', 4, { lv: 2 }], ['niji_complete', 4, { lv: 2 }]] },
      { items: [['niji_x_tworoots', 4, { sp: 18 }]] },
      { block: 'niji_x_b_table', pts: [3, 2, 6], lvs: [1, 2, 3] },
      { items: [['niji_x_linept', 6, { sp: 30 }], ['niji_x_digits', 6, { sp: 30 }], ['niji_x_sqrect', 7, { sp: 30 }]] },
      { items: [['niji_x_ex_common2', 5, { sp: 30 }]] },
    ],
  });

  PRESET({
    id: 'test_niji_C', kind: 'test', unit: 'niji',
    name: '二次方程式　単元テスト C', title: '二次方程式　単元テスト',
    memo: '平方完成をふくむ。利用は値上げと売り上げ・円形の池の道・動く点。最後は 2 直線にはさまれた三角形（交点の左右で場合分け）。',
    blocks: [
      { items: [['niji_x_check', 3], ['niji_x_imi', 3]] },
      { items: [['niji_sqrt', 3], ['niji_sqrt', 3], ['niji_x_sqrt2', 3], ['niji_x_sqrt2', 3], ['niji_factor', 3], ['niji_factor', 3], ['niji_factor', 4], ['niji_formula', 4], ['niji_formula', 4], ['niji_formula', 4]] },
      { items: [['niji_x_coef', 4], ['niji_x_okikae', 4]] },
      { items: [['niji_complete', 4, { lv: 2 }], ['niji_complete', 4, { lv: 2 }]] },
      { items: [['niji_x_tworoots', 5, { sp: 18 }]] },
      { block: 'niji_word_move', pts: [3, 7] },
      { items: [['niji_word_price', 7, { sp: 30 }], ['niji_x_circle', 8, { sp: 30 }]] },
      { block: 'niji_x_ex_b_graph', pts: [3, 6, 5] },
    ],
  });
})();
