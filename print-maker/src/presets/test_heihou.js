/* ================================================================
   中3　平方根 — 単元テスト（A・B・C）
   配点：基本 40・標準 30・応用 25・入試 5（100 点・50 分）
   並び：平方根の意味・大小 → 根号をふくむ式の計算 → 利用 → 入試レベル。
   A・B・C は，基本・標準は同じ型，応用・入試の問題をすべて変えてある。
   ================================================================ */
(() => {
  'use strict';
  const Q = '次の問いに答えなさい。';

  /* A：計算を重く ＋ 式の値・整数の条件 ＋ 入試は紙の規格（A 判・B 判） */
  PRESET({
    id: 'test_heihou_A', kind: 'test', unit: 'heihou',
    name: '平方根　単元テスト A', title: '平方根　単元テスト',
    memo: '計算が中心（乗法公式・有理化を組み合わせた計算，a/b＋b/a の式の値）。整数の条件は √(N/n) と 2 つの整数部分。入試は紙の規格（A 判・B 判）。',
    blocks: [
      { items: [['heihou_meaning', 3], ['heihou_meaning', 3], ['heihou_x_seigo', 4], ['heihou_x_numline', 4]] },
      { items: [['heihou_compare', 4], ['heihou_compare', 4]] },
      { items: [['heihou_x_order', 3]] },
      { items: [['heihou_simplify', 3], ['heihou_simplify', 3], ['heihou_rational', 4], ['heihou_x_yuko', 4], ['heihou_x_yuko', 4]] },
      { items: [['heihou_muldiv', 3], ['heihou_muldiv', 3], ['heihou_x_muldiv3', 3], ['heihou_addsub', 3], ['heihou_x_addsub_rat', 3], ['heihou_mixed', 3], ['heihou_mixed', 3], ['heihou_x_calc_hard', 5]] },
      { items: [['heihou_rationalize', 3]] },
      { items: [['heihou_x_sym_frac', 5], ['heihou_x_div_n', 5], ['heihou_x_two_floor', 6]], instr: Q },
      { block: 'heihou_x_ex_paper', pts: [3, 4, 5] },
    ],
  });

  /* B：利用を重く（説明・面積と長さ・測定値・さいころの確率）＋ 入試は 2 つの整数部分が等しくなる n */
  PRESET({
    id: 'test_heihou_B', kind: 'test', unit: 'heihou',
    name: '平方根　単元テスト B', title: '平方根　単元テスト',
    memo: '利用が中心（平方根の性質の説明，面積から長さ，測定値と有効数字の大問，さいころの目と平方根の確率）。入試は √(an) と √(bn) の整数部分が等しくなる n（不等式で範囲をしぼる）。',
    blocks: [
      { items: [['heihou_meaning', 4], ['heihou_meaning', 4], ['heihou_x_seigo', 4], ['heihou_x_numline', 4]] },
      { items: [['heihou_compare', 4], ['heihou_compare', 4]] },
      { items: [['heihou_simplify', 3], ['heihou_simplify', 3], ['heihou_simplify', 3], ['heihou_rational', 4]] },
      { items: [['heihou_muldiv', 3], ['heihou_x_muldiv3', 3], ['heihou_addsub', 3], ['heihou_x_addsub_rat', 3], ['heihou_mixed', 3]] },
      { items: [['heihou_rationalize', 3]] },
      { items: [['heihou_x_area_len', 3], ['heihou_integer_n', 5], ['heihou_x_explain', 6, { sp: 32 }]], instr: Q },
      { block: 'heihou_x_big_measure', pts: [3, 3, 3, 5] },
      { block: 'heihou_x_big_dice', pts: [3, 4, 5] },
      { items: [['heihou_x_ex_samefloor', 5, { sp: 48 }]], instr: Q },
    ],
  });

  /* C：図形と整数部分 ＋ 中点を結ぶ正方形の大問 ＋ 入試は整数部分の記号と和 */
  PRESET({
    id: 'test_heihou_C', kind: 'test', unit: 'heihou',
    name: '平方根　単元テスト C', title: '平方根　単元テスト',
    memo: '図形への利用と整数部分が中心（並べた正方形の周，小数部分を使う式の値，中点を結んでできる正方形の大問）。入試は √n の整数部分を表す記号とその和。',
    blocks: [
      { items: [['heihou_meaning', 4], ['heihou_meaning', 4], ['heihou_x_seigo', 4], ['heihou_x_numline', 4]] },
      { items: [['heihou_compare', 4], ['heihou_compare', 4]] },
      { items: [['heihou_simplify', 4], ['heihou_simplify', 4], ['heihou_rational', 4], ['heihou_x_yuko', 4]] },
      { items: [['heihou_muldiv', 3], ['heihou_x_muldiv3', 3], ['heihou_addsub', 3], ['heihou_x_addsub_rat', 3], ['heihou_mixed', 3], ['heihou_mixed', 3]] },
      { items: [['heihou_rationalize', 3]] },
      { items: [['heihou_int_range', 5], ['heihou_frac_part', 5], ['heihou_x_square_side', 5]], instr: Q },
      { block: 'heihou_x_big_nested', pts: [3, 3, 6] },
      { block: 'heihou_x_ex_floor_seq', pts: [3, 4, 5] },
    ],
  });
})();
