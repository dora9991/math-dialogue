/* ================================================================
   中2　式の計算 — 単元テスト（A・B・C）
   配点：基本 40・標準 30・応用 25・入試 5（100 点・50 分）
   A・B・C は，基本・標準の計算は同じ型，応用・入試の問題をすべて変えてある。
   ================================================================ */
(() => {
  'use strict';

  /* A：計算をしっかり ＋ 整数の性質の説明（余り・半円）＋ 入試はカードの 3 けたの数 */
  PRESET({
    id: 'test_shiki_A', kind: 'test', unit: 'shiki',
    name: '式の計算　単元テスト A', title: '式の計算　単元テスト',
    memo: '整数の性質の説明が中心（連続する数・余り・半円の弧）。入試はカードでつくる 3 けたの数の差（99 の倍数・何通り）。',
    blocks: [
      { items: [['shiki_x_mono_deg', 2], ['shiki_x_mono_deg', 2]] },
      { items: [['shiki_addsub', 4], ['shiki_addsub', 4], ['shiki_addsub', 4], ['shiki_mono_mul', 4], ['shiki_mono_mul', 4], ['shiki_mono_mul', 4]] },
      { items: [['shiki_terms', 3], ['shiki_x_atai1', 3], ['shiki_x_hyouji', 3]] },
      { items: [['shiki_num_mul', 3], ['shiki_num_mul', 3], ['shiki_frac', 3], ['shiki_frac', 3], ['shiki_mono_mix', 3], ['shiki_mono_mix', 3]] },
      { items: [['shiki_x_two_poly', 3], ['shiki_subst', 3]] },
      { items: [['shiki_transform', 3]] },
      { items: [['shiki_explain', 7], ['shiki_x_amari', 7], ['shiki_x_semicircle', 7]] },
      { block: 'shiki_x_ex_cards', pts: [3, 3, 4, 5] },
    ],
  });

  /* B：数量の関係・立体の体積 ＋ 数当ての大問 ＋ 入試は 2 つの容器と水 */
  PRESET({
    id: 'test_shiki_B', kind: 'test', unit: 'shiki',
    name: '式の計算　単元テスト B', title: '式の計算　単元テスト',
    memo: '数量の関係を等式に表す・立体の体積が中心。数当てのしくみの大問。入試は 2 つの円柱の容器の間で水を移して深さを〜倍にする問題。',
    blocks: [
      { items: [['shiki_x_mono_deg', 2], ['shiki_x_mono_deg', 2]] },
      { items: [['shiki_addsub', 3], ['shiki_addsub', 3], ['shiki_addsub', 3], ['shiki_addsub', 3], ['shiki_mono_mul', 3], ['shiki_mono_mul', 3], ['shiki_mono_mul', 3]] },
      { items: [['shiki_terms', 4], ['shiki_x_atai1', 4], ['shiki_x_hyouji', 4]] },
      { items: [['shiki_num_mul', 3], ['shiki_frac', 3], ['shiki_mono_mix', 3], ['shiki_num_mul', 3]] },
      { items: [['shiki_subst', 4], ['shiki_x_eq_word', 5]] },
      { items: [['shiki_x_digits_prop', 7], ['shiki_x_samevol', 7]] },
      { block: 'shiki_x_big_trick', pts: [3, 3, 3, 6] },
      { block: 'shiki_x_ex_water', pts: [3, 5, 5] },
    ],
  });

  /* C：数表・式の値の工夫・図形 ＋ 入試は切り取った図形の周の長さ */
  PRESET({
    id: 'test_shiki_C', kind: 'test', unit: 'shiki',
    name: '式の計算　単元テスト C', title: '式の計算　単元テスト',
    memo: '図形への利用が中心（数表・回転体の体積と側面積）。式の値の工夫も。入試は長方形を切り取る位置で場合を分ける周の長さ。',
    blocks: [
      { items: [['shiki_x_mono_deg', 2], ['shiki_x_mono_deg', 2]] },
      { items: [['shiki_addsub', 4], ['shiki_addsub', 4], ['shiki_addsub', 4], ['shiki_mono_mul', 4], ['shiki_mono_mul', 4], ['shiki_mono_mul', 4]] },
      { items: [['shiki_terms', 3], ['shiki_x_atai1', 3], ['shiki_x_hyouji', 3], ['shiki_x_hyouji', 3]] },
      { items: [['shiki_num_mul', 3], ['shiki_num_mul', 3], ['shiki_frac', 3], ['shiki_mono_mix', 3]] },
      { items: [['shiki_x_two_poly', 4], ['shiki_subst', 4]] },
      { items: [['shiki_transform', 3], ['shiki_transform', 3]] },
      { items: [['shiki_x_kazuhyo', 6], ['shiki_x_atai_kufu', 5]] },
      { block: 'shiki_x_big_rotate', pts: [4, 3, 3] },
      { block: 'shiki_x_ex_peri', pts: [4, 4, 5] },
    ],
  });
})();
