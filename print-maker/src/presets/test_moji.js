/* ================================================================
   中1　文字と式 — 単元テスト（A・B・C）
   配点：基本 40・標準 30・応用 25・入試 5（100 点・50 分）
   並べ方：文字式の表し方 → 数量を式で表す → 式の値 → 項と係数・一次式の加減 → 一次式と数の乗除
           → 関係を表す式 → 規則性・図形への利用 → 入試レベル
   A・B・C は，基本・標準は同じ型，応用・入試の問題を変えてある（方程式を解く問いは入れない）。
   ================================================================ */
(() => {
  'use strict';

  /* A：図形のまわりの長さ・面積，紙テープ，計算のまちがい ＋ 入試は数当ての手順 */
  PRESET({
    id: 'test_moji_A', kind: 'test', unit: 'moji',
    name: '文字と式　単元テスト A', title: '文字と式　単元テスト',
    memo: '利用は図形のまわりの長さ・面積，紙テープ（のりしろ・画びょう），計算のまちがい探し。入試は結果がいつも同じになる計算の手順。',
    blocks: [
      { items: [['moji_notation', 3], ['moji_notation', 3], ['moji_notation', 3], ['moji_notation', 3]] },
      { items: [['moji_express', 3], ['moji_express', 3], ['moji_express2', 3], ['moji_x_tani', 3]] },
      { items: [['moji_x_imi', 4], ['moji_subst', 3], ['moji_subst2', 4]] },
      { items: [['moji_x_kou', 3], ['moji_x_ichiji_sel', 3]] },
      { items: [['moji_simplify', 3], ['moji_simplify', 3], ['moji_simplify', 3], ['moji_paren', 4], ['moji_paren', 4], ['moji_muldiv', 4], ['moji_x_fracmul', 4], ['moji_frac', 5]] },
      { items: [['moji_ineq', 4]] },
      { items: [['moji_x_zukei', 7, { sp: 26 }], ['moji_x_tape', 7, { sp: 26 }], ['moji_x_mistake', 6, { sp: 28 }], ['moji_x_ex_trick', 5, { sp: 28 }]] },
    ],
  });

  /* B：碁石の規則性・カレンダー・整数の説明 ＋ 入試は立方体を並べた直方体 */
  PRESET({
    id: 'test_moji_B', kind: 'test', unit: 'moji',
    name: '文字と式　単元テスト B', title: '文字と式　単元テスト',
    memo: '等式・不等式を読み取る問いもふくむ。利用は碁石の並び方・カレンダーの数・整数の性質の説明。入試は立方体を並べた直方体の色をぬる面積。',
    blocks: [
      { items: [['moji_notation', 3], ['moji_notation', 3], ['moji_notation', 3]] },
      { items: [['moji_notation_rev', 4]] },
      { items: [['moji_express', 3], ['moji_express', 3], ['moji_x_tani', 3]] },
      { items: [['moji_subst', 3], ['moji_subst2', 4], ['moji_x_kou', 3], ['moji_x_ichiji_sel', 3]] },
      { items: [['moji_simplify', 3], ['moji_simplify', 3], ['moji_simplify', 3], ['moji_paren', 3], ['moji_paren', 3], ['moji_muldiv', 3], ['moji_x_fracmul', 3], ['moji_frac', 6]] },
      { items: [['moji_x_kankei_imi', 4]] },
      { block: 'moji_ap_pattern_dots', pts: [2, 3, 5] },
      { block: 'moji_ap_calendar', pts: [3, 5, 3] },
      { items: [['moji_ap_reason', 8, { sp: 30 }]] },
      { items: [['moji_x_ex_cubes', 5, { sp: 28 }]] },
    ],
  });

  /* C：マッチ棒の規則性・2 けたの数の説明・図形 ＋ 入試は碁石の数え方を式から読み取る */
  PRESET({
    id: 'test_moji_C', kind: 'test', unit: 'moji',
    name: '文字と式　単元テスト C', title: '文字と式　単元テスト',
    memo: '利用はマッチ棒の規則性・2 けたの自然数の説明・図形の面積やまわりの長さ。入試は碁石の個数の式から数え方を読み取る。',
    blocks: [
      { items: [['moji_notation', 3], ['moji_notation', 3], ['moji_notation', 3]] },
      { items: [['moji_notation_rev', 3]] },
      { items: [['moji_express', 3], ['moji_express', 3], ['moji_express2', 3]] },
      { items: [['moji_subst', 3], ['moji_subst2', 4], ['moji_x_imi', 5]] },
      { items: [['moji_x_kou', 3], ['moji_x_ichiji_sel', 3]] },
      { items: [['moji_simplify', 3], ['moji_simplify', 3], ['moji_paren', 3], ['moji_paren', 3], ['moji_muldiv', 4], ['moji_x_fracmul', 4]] },
      { items: [['moji_ineq', 4]] },
      { block: 'moji_pattern', pts: [3, 3, 7] },
      { block: 'moji_digits', pts: [2, 2, 8] },
      { items: [['moji_x_zukei', 7, { sp: 26 }]] },
      { items: [['moji_x_ex_goishi_way', 5, { sp: 30 }]] },
    ],
  });
})();
