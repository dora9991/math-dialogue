/* ================================================================
   中2　式の計算 — 演習プリント（小単元ごと）
   takoushiki 多項式の加減・項と次数 …… ① 項と次数・加減（基本） ② かっこ・分数・A，B の式（標準）
   tankou     単項式の乗除 ………………… ① 乗法・除法（基本） ② 乗除の混じった計算（標準）
   atai       式の値・等式の変形 ………… ① 式の値（基本・標準） ② 等式の変形（標準） ③ 式の値の工夫・平均（応用）
   riyo       文字式の利用（説明） ……… ① 整数の表し方（基本・標準） ② 整数の性質（応用） ③ 図形（応用） ④ 数表・倍数（応用）
   nyushi     入試レベル ………………… ① ② ③
   どの小単元にも，最後に「応用・入試」を 1 枚。ID の番号は x。
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'shiki';
  /* 書く場所の高さ（mm） */
  const K = { sp: 16 }, L = { sp: 22 }, M = { sp: 18 }, V = { sp: 30 }, W = { sp: 36 }, E = { sp: 44 }, F = { sp: 50 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));

  /* ---------- 多項式の加減・項と次数 ---------- */
  P('takoushiki', 1, {
    name: '多項式の加減 ①　項と次数・加法と減法（基本）', title: '多項式の加減 ①',
    memo: '単項式の係数と次数 → 多項式の項と次数 → 多項式の加法・減法。',
    blocks: [
      { items: rep('shiki_x_mono_deg', 2, { sp: 10 }) },
      { instr: '次の問いに答えなさい。', items: rep('shiki_terms', 2, { sp: 14 }) },
      { instr: '次の計算をしなさい。', grid: 2, items: rep('shiki_addsub', 8, M) },
    ],
  });
  P('takoushiki', 2, {
    name: '多項式の加減 ②　かっこのある式・分数の形・A，B の式（標準）', title: '多項式の加減 ②',
    memo: '数×多項式・多項式÷数 → 分数の形の式の加減 → 2 つの多項式 A，B を使った計算。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [...rep('shiki_num_mul', 6, M), ...rep('shiki_frac', 6, L)] },
      { instr: '次の問いに答えなさい。', items: rep('shiki_x_two_poly', 2, V) },
    ],
  });
  P('takoushiki', 'x', {
    name: '多項式の加減　応用・入試', title: '多項式の加減　応用・入試',
    memo: '標準の中でも手ごたえのある計算 → A，B の式の計算。入試：長方形を切り取った図形の周の長さ（大問）。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [...rep('shiki_num_mul', 2, M), ...rep('shiki_frac', 2, L)] },
      { instr: '次の問いに答えなさい。', items: rep('shiki_x_two_poly', 2, V) },
      { block: 'shiki_x_ex_peri' },
    ],
  });

  /* ---------- 単項式の乗除 ---------- */
  P('tankou', 1, {
    name: '単項式の乗除 ①　乗法・除法（基本）', title: '単項式の乗除 ①',
    memo: '単項式どうしの乗法・除法を 12 問。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: rep('shiki_mono_mul', 12, K) },
    ],
  });
  P('tankou', 2, {
    name: '単項式の乗除 ②　乗除の混じった計算・面積と体積（標準）', title: '単項式の乗除 ②',
    memo: '乗法と除法の混じった計算 → 面積・体積から辺の長さ・高さを求める。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: rep('shiki_mono_mix', 10, L) },
      { instr: '次の問いに答えなさい。', items: rep('shiki_x_mono_area', 4, V) },
    ],
  });
  P('tankou', 'x', {
    name: '単項式の乗除　応用・入試', title: '単項式の乗除　応用・入試',
    memo: '標準の中でも手ごたえのある計算と文章題。入試：底面の半径がちがう 2 つの円柱の容器（大問）。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: rep('shiki_mono_mix', 4, L) },
      { instr: '次の問いに答えなさい。', items: rep('shiki_x_mono_area', 2, V) },
      { block: 'shiki_x_ex_water' },
    ],
  });

  /* ---------- 式の値・等式の変形 ---------- */
  P('atai', 1, {
    name: '式の値 ①　代入・式を簡単にしてから代入（基本・標準）', title: '式の値 ①',
    memo: '2 つの文字に数を代入する → 式を簡単にしてから代入する。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('shiki_x_atai1', 5, { sp: 18 }), ...rep('shiki_subst', 5, { sp: 26 })] },
    ],
  });
  P('atai', 2, {
    name: '等式の変形 ②　〜について解く・等式に表す（標準）', title: '等式の変形 ②',
    memo: '等式を指定された文字について解く → 数量の関係を等式に表して解く。',
    blocks: [
      { instr: '次の等式を，［　］の中の文字について解きなさい。', grid: 2, items: rep('shiki_transform', 8, L) },
      { instr: '次の問いに答えなさい。', items: rep('shiki_x_eq_word', 3, V) },
    ],
  });
  P('atai', 3, {
    name: '式の値・等式の変形 ③　式の値の工夫・平均（応用）', title: '式の値・等式の変形 ③',
    memo: '式をまとまりとみて値を求める → 全体の平均を式に表して解く。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('shiki_x_atai_kufu', 4, { sp: 28 }), ...rep('shiki_x_heikin', 3, W)] },
    ],
  });
  P('atai', 'x', {
    name: '式の値・等式の変形　応用・入試', title: '式の値・等式の変形　応用・入試',
    memo: '応用：式の値の工夫・平均。入試：直方体の表面積と等式の変形（大問）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('shiki_x_eq_word', 1, V), ...rep('shiki_x_atai_kufu', 2, { sp: 28 }), ...rep('shiki_x_heikin', 1, W)] },
      { block: 'shiki_ex_surface' },
    ],
  });

  /* ---------- 文字式の利用（説明） ---------- */
  P('riyo', 1, {
    name: '文字式の利用 ①　整数の表し方と説明（基本・標準）', title: '文字式の利用 ①',
    memo: '偶数・奇数・倍数・位の数を文字で表す → いつも成り立つことを説明する。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('shiki_x_hyouji', 6, { sp: 16 }), ...rep('shiki_explain', 3, E)] },
    ],
  });
  P('riyo', 2, {
    name: '文字式の利用 ②　整数の性質の説明（応用）', title: '文字式の利用 ②',
    memo: '位の数を文字で表す説明 → 余りのある数の和 → 入れかえた 2 けたの数。大問は，数当てのしくみ。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('shiki_x_digits_prop', 2, E), ...rep('shiki_x_amari', 2, E), ['shiki_x_digit_swap', W]] },
      { block: 'shiki_x_big_trick' },
    ],
  });
  P('riyo', 3, {
    name: '文字式の利用 ③　図形と文字式（応用）', title: '文字式の利用 ③',
    memo: '辺を変えたときの体積・面積 → 半円の弧の長さ → 体積が等しい立体 → 体積の増減。大問は，回転させてできる円柱。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('shiki_geom', 2, W), ['shiki_x_semicircle', E], ['shiki_x_samevol', W], ['shiki_x_pct_vol', W]] },
      { block: 'shiki_x_big_rotate' },
    ],
  });
  P('riyo', 4, {
    name: '文字式の利用 ④　数表・いつも倍数になる式（応用）', title: '文字式の利用 ④',
    memo: '数表で囲んだ数の性質の説明 → いつも偶数・奇数・倍数になる式を選ぶ。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('shiki_x_kazuhyo', 3, E), ...rep('shiki_x_always', 2, { sp: 28 })] },
    ],
  });
  P('riyo', 'x', {
    name: '文字式の利用　応用・入試', title: '文字式の利用　応用・入試',
    memo: '応用：入れかえた数・数表。入試：2 けたの数の入れかえ・倍数の説明。大問は，カレンダーの 9 つの数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shiki_x_digit_swap', W], ['shiki_x_kazuhyo', E], ['shiki_x_digit_cond', W], ['shiki_x_cond_mult', E]] },
      { block: 'shiki_ex_calendar' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　数の入れかえ・カレンダー・表面積', title: '式の計算　入試レベル ①',
    memo: '入れかえた 2 けたの数・倍数の説明。大問は，カレンダーの 9 つの数・直方体の表面積。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shiki_x_digit_cond', W], ['shiki_x_cond_mult', E]] },
      { block: 'shiki_ex_calendar' },
      { block: 'shiki_ex_surface' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　位の数の移動・3 けたの自然数・トラック', title: '式の計算　入試レベル ②',
    memo: '百の位を移した 3 けたの数 → 倍数の説明。大問は，3 けたの自然数の性質・トラックの長さ。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shiki_x_digit_move', W], ['shiki_x_cond_mult', E]] },
      { block: 'shiki_ex_digits', sp: [null, 36, null] },
      { block: 'shiki_ex_track' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　カード・容器の水・周の長さ', title: '式の計算　入試レベル ③',
    memo: '大問 3 題：3 枚のカードでつくる数・2 つの円柱の容器の水の深さ・切り取った図形の周の長さ。',
    blocks: [
      { block: 'shiki_x_ex_cards' },
      { block: 'shiki_x_ex_water' },
      { block: 'shiki_x_ex_peri' },
    ],
  });
})();
