/* ================================================================
   中3　式の展開と因数分解 — 単元テスト（A・B・C）
   配点：基本 40・標準 30・応用 25・入試 5（100 点・50 分）
   並び：展開 → 因数分解 → 式の計算の利用 → 最後に入試レベル。
   A・B・C は，基本・標準の計算は同じ型，応用・入試の問題をすべて変えてある。
   ================================================================ */
(() => {
  'use strict';
  const CALC = '次の計算をしなさい。', EXP = '次の式を展開しなさい。', FAC = '次の式を因数分解しなさい。';

  /* A：計算の力 ＋ いろいろな展開・因数分解（項の組み合わせ）＋ 整数の説明 ＋ 入試は 2 けたの数の入れかえ */
  PRESET({
    id: 'test_tenkai_A', kind: 'test', unit: 'tenkai',
    name: '展開と因数分解　単元テスト A', title: '式の展開と因数分解　単元テスト',
    memo: '計算が中心。応用は項を組み合わせる展開・因数分解，係数の読みまちがい，整数の性質の説明。入試は 2 けたの数と入れかえた数の 2 乗の差（99 の倍数・A をすべて求める）。',
    blocks: [
      { items: [['tenkai_mono_poly', 3], ['tenkai_mono_poly', 3], ['tenkai_mono_poly', 3]], instr: CALC },
      { items: [['tenkai_poly_poly', 3], ['tenkai_poly_poly', 3], ['tenkai_formula', 3], ['tenkai_formula', 3], ['tenkai_formula', 3], ['tenkai_x_formula_k', 3], ['tenkai_x_formula_k', 3], ['tenkai_x_regroup_expand', 5]], instr: EXP },
      { items: [['tenkai_x_blank', 4]] },
      { items: [['tenkai_common', 3], ['tenkai_common', 3], ['tenkai_factor', 4], ['tenkai_factor', 4], ['tenkai_factor', 4], ['tenkai_factor2', 4], ['tenkai_x_factor_group', 5]], instr: FAC },
      { items: [['tenkai_mixed', 4], ['tenkai_mixed', 4]], instr: CALC },
      { items: [['tenkai_numcalc', 3]] },
      { items: [['tenkai_x_int_prop', 6], ['tenkai_x_misread', 5]] },
      { block: 'tenkai_x_ex_big_swap', pts: [3, 4, 5] },
    ],
  });

  /* B：図形への利用が中心（面積と辺・正方形の変化・十字の道・3 つの半円）＋ 入試は等式を満たす自然数の組 */
  PRESET({
    id: 'test_tenkai_B', kind: 'test', unit: 'tenkai',
    name: '展開と因数分解　単元テスト B', title: '式の展開と因数分解　単元テスト',
    memo: '図形への利用が中心（正方形の辺を変えたときの面積・十字の道・3 つの半円の大問）。展開して整理してからの因数分解も。入試は ab+qa+pb＝K を因数分解して自然数の組をすべて求める。',
    blocks: [
      { items: [['tenkai_mono_poly', 3], ['tenkai_mono_poly', 3], ['tenkai_mono_poly', 3]], instr: CALC },
      { items: [['tenkai_poly_poly', 3], ['tenkai_poly_poly', 3], ['tenkai_x_tri_expand', 3], ['tenkai_formula', 3], ['tenkai_formula', 3], ['tenkai_formula', 3], ['tenkai_x_formula_k', 4]], instr: EXP },
      { items: [['tenkai_x_blank', 4]] },
      { items: [['tenkai_common', 3], ['tenkai_common', 3], ['tenkai_factor', 4], ['tenkai_factor', 4], ['tenkai_factor', 4], ['tenkai_x_common_poly', 4], ['tenkai_x_expand_then_factor', 5]], instr: FAC },
      { block: 'tenkai_x_big_cross', pts: [4, 4, 5] },
      { items: [['tenkai_x_square_change', 6]], instr: '次の問いに答えなさい。' },
      { block: 'tenkai_x_big_arbelos', pts: [4, 5, 5] },
      { items: [['tenkai_x_ex_pair', 5, { sp: 44 }]] },
    ],
  });

  /* C：数の計算のくふう・式の値・数表 ＋ 入試は 3 次の式と 6 の倍数 */
  PRESET({
    id: 'test_tenkai_C', kind: 'test', unit: 'tenkai',
    name: '展開と因数分解　単元テスト C', title: '式の展開と因数分解　単元テスト',
    memo: '数の計算のくふう・式の値・おきかえが中心。九九の表の 4 つの数の大問。入試は n³−n などを因数分解して，値がいつも 6 の倍数になることを説明する。',
    blocks: [
      { items: [['tenkai_mono_poly', 3], ['tenkai_mono_poly', 3]], instr: CALC },
      { items: [['tenkai_poly_poly', 3], ['tenkai_poly_poly', 3], ['tenkai_formula', 3], ['tenkai_formula', 3], ['tenkai_formula', 3], ['tenkai_x_formula_k', 3], ['tenkai_x_tri_expand', 3]], instr: EXP },
      { items: [['tenkai_x_blank', 3]] },
      { items: [['tenkai_common', 3], ['tenkai_common', 3], ['tenkai_factor', 4], ['tenkai_factor', 4], ['tenkai_factor', 4], ['tenkai_factor2', 4]], instr: FAC },
      { items: [['tenkai_mixed', 4]], instr: CALC },
      { items: [['tenkai_numcalc', 3], ['tenkai_x_numcalc_adv', 5]] },
      { block: 'tenkai_x_big_kuku', pts: [2, 3, 5, 5] },
      { items: [['tenkai_x_simp_val', 4], ['tenkai_replace', 5], ['tenkai_subst', 5]], instr: '次の問いに答えなさい。' },
      { block: 'tenkai_x_ex_big_cubic', pts: [2, 5] },
    ],
  });
})();
