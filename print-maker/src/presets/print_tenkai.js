/* ================================================================
   中3　展開と因数分解 — 演習プリント（小単元ごと）
   tenkai 式の展開・乗法公式 …… ① 単項式・多項式の乗法（基本） ② 乗法公式（基本） ③ 乗法公式・係数のある式（基本・標準） ④ いろいろな展開（標準・応用）
   inshu  因数分解 ………………… ① 共通因数（基本・標準） ② 公式による因数分解（標準） ③ いろいろな因数分解（標準・応用）
   riyo   式の計算の利用 ……… ① 数の計算・式の値・面積（標準） ② 式の値・おきかえ（応用） ③ 整数の性質の証明（応用） ④ 図形（応用）
   nyushi 入試レベル ………… ① ② ③
   どの小単元にも，最後に「応用・入試」を 1 枚（その小単元の応用 ＋ 内容が合う入試レベルの問題）。ID の番号は x。
   ================================================================ */
(() => {
  'use strict';
  const U = 'tenkai';
  /* 書く場所の高さ（mm） */
  const K = { sp: 16 }, L = { sp: 20 }, M = { sp: 24 }, V = { sp: 30 }, E = { sp: 44 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));
  const rep = (id, n, o) => Array.from({ length: n }, () => [id, o]);

  /* ---------- 式の展開・乗法公式 ---------- */
  P('tenkai', 1, {
    name: '式の展開・乗法公式 ①　単項式・多項式の乗法（基本）', title: '式の展開 ①',
    memo: '単項式と多項式の乗法・除法 → (a+b)(c+d) の展開 → 3 つの項をふくむ式の展開。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: rep('tenkai_mono_poly', 4, K) },
      { instr: '次の式を展開しなさい。', grid: 2, items: [...rep('tenkai_poly_poly', 5, K), ...rep('tenkai_x_tri_expand', 3, L)] },
    ],
  });
  P('tenkai', 2, {
    name: '式の展開・乗法公式 ②　乗法公式を使った展開（基本）', title: '式の展開 ②',
    memo: '乗法公式 (x+a)(x+b)・(a±b)²・(a+b)(a−b) による展開を 12 問。最後に，空らんをうめる問題。',
    blocks: [
      { instr: '次の式を展開しなさい。', grid: 2, items: rep('tenkai_formula', 12, K) },
      { grid: 2, items: rep('tenkai_x_blank', 2, { sp: 10 }) },
    ],
  });
  P('tenkai', 3, {
    name: '式の展開・乗法公式 ③　係数のある式・公式の組み合わせ（基本・標準）', title: '式の展開 ③',
    memo: '係数のある項・2 つの文字をふくむ式の展開 → 乗法公式を組み合わせた式の計算。',
    blocks: [
      { instr: '次の式を展開しなさい。', grid: 2, items: rep('tenkai_x_formula_k', 6, K) },
      { instr: '次の計算をしなさい。', grid: 2, items: rep('tenkai_mixed', 6, L) },
    ],
  });
  P('tenkai', 4, {
    name: '式の展開・乗法公式 ④　いろいろな展開（標準・応用）', title: '式の展開 ④',
    memo: '乗法公式を組み合わせた計算 → 項を組み合わせる・3 つの項の平方・4 つの式の積などの展開。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: rep('tenkai_mixed', 4, L) },
      { instr: '次の式を展開しなさい。', grid: 2, items: rep('tenkai_x_regroup_expand', 8, M) },
    ],
  });

  P('tenkai', 'x', {
    name: '式の展開・乗法公式　応用・入試', title: '式の展開　応用・入試',
    memo: '応用：いろいろな展開・公式を組み合わせた計算。入試：十の位が同じ 2 けたの数の積（展開を使った説明）。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: rep('tenkai_mixed', 2, L) },
      { instr: '次の式を展開しなさい。', grid: 2, items: rep('tenkai_x_regroup_expand', 4, M) },
      { block: 'tenkai_ex_digits' },
    ],
  });

  /* ---------- 因数分解 ---------- */
  P('inshu', 1, {
    name: '因数分解 ①　共通因数をくくり出す（基本・標準）', title: '因数分解 ①',
    memo: '共通因数をくくり出す → かっこの式を共通因数としてくくり出す。',
    blocks: [
      { instr: '次の式を因数分解しなさい。', grid: 2, items: [...rep('tenkai_common', 6, K), ...rep('tenkai_x_common_poly', 6, K)] },
    ],
  });
  P('inshu', 2, {
    name: '因数分解 ②　公式による因数分解（標準）', title: '因数分解 ②',
    memo: 'x²＋(a+b)x＋ab・平方の形・平方の差の公式を使った因数分解を 14 問。',
    blocks: [
      { instr: '次の式を因数分解しなさい。', grid: 2, items: rep('tenkai_factor', 14, K) },
    ],
  });
  P('inshu', 3, {
    name: '因数分解 ③　いろいろな因数分解（標準・応用）', title: '因数分解 ③',
    memo: '共通因数→公式 → 項を組み合わせる → 展開して整理してから因数分解。',
    blocks: [
      { instr: '次の式を因数分解しなさい。', grid: 2, items: [...rep('tenkai_factor2', 5, L), ...rep('tenkai_x_factor_group', 4, L), ...rep('tenkai_x_expand_then_factor', 4, M)] },
    ],
  });

  P('inshu', 'x', {
    name: '因数分解　応用・入試', title: '因数分解　応用・入試',
    memo: '応用：読みまちがえた因数分解・因数分解できる係数。入試：素数になる自然数・等式を満たす自然数の組・3 次式と 6 の倍数。大問は x²−y²＝N の整数問題。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['tenkai_x_misread', { sp: 34 }], ['tenkai_x_count_coef', { sp: 34 }], ['tenkai_x_ex_prime', { sp: 36 }], ['tenkai_x_ex_pair', { sp: 40 }]] },
      { block: 'tenkai_ex_int' },
      { block: 'tenkai_x_ex_big_cubic' },
    ],
  });

  /* ---------- 式の計算の利用 ---------- */
  P('riyo', 1, {
    name: '式の計算の利用 ①　数の計算のくふう・式の値・面積（標準）', title: '式の計算の利用 ①',
    memo: '乗法公式・因数分解を使った数の計算 → 展開してから式の値 → 面積の式から辺の長さ。',
    blocks: [
      { instr: 'くふうして次の計算をしなさい。', grid: 2, items: rep('tenkai_numcalc', 6, L) },
      { instr: '次の問いに答えなさい。', items: [...rep('tenkai_x_simp_val', 3, M), ...rep('tenkai_x_area_side', 3, V)] },
    ],
  });
  P('riyo', 2, {
    name: '式の計算の利用 ②　数の計算・式の値・おきかえ（応用）', title: '式の計算の利用 ②',
    memo: 'くふうした数の計算（応用）→ a+b，ab の値から式の値 → 式の一部をおきかえる展開・因数分解。',
    blocks: [
      { instr: 'くふうして次の計算をしなさい。', grid: 2, items: rep('tenkai_x_numcalc_adv', 2, L) },
      { instr: '次の問いに答えなさい。', grid: 2, items: [...rep('tenkai_subst', 3, M), ...rep('tenkai_replace', 4, M)] },
    ],
  });
  P('riyo', 3, {
    name: '式の計算の利用 ③　整数の性質の証明（応用）', title: '式の計算の利用 ③',
    memo: '連続する整数・奇数・偶数の性質を，文字式の展開を使って説明する。大問は，かけ算九九の表の 4 つの数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('tenkai_explain', 1, E), ...rep('tenkai_x_int_prop', 2, E)] },
      { block: 'tenkai_x_big_kuku' },
    ],
  });
  P('riyo', 4, {
    name: '式の計算の利用 ④　図形（応用）', title: '式の計算の利用 ④',
    memo: '正方形の辺の長さを変えたときの面積の変化の説明（1 問）。大問は，十字の道の面積・3 つの半円で囲まれた図形。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: rep('tenkai_x_square_change', 1, E) },
      { block: 'tenkai_x_big_cross' },
      { block: 'tenkai_x_big_arbelos' },
    ],
  });

  P('riyo', 'x', {
    name: '式の計算の利用　応用・入試', title: '式の計算の利用　応用・入試',
    memo: '応用：式の一部のおきかえ。入試：連続する整数の 2 乗の和・池のまわりの道の面積・カレンダーの 4 つの数。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: [['tenkai_replace', { sp: 20 }], ['tenkai_x_ex_odd_proof', { sp: 40 }]] },
      { block: 'tenkai_ex_road', sp: [null, null, 30, null] },
      { block: 'tenkai_ex_calendar' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　素数・連続する整数・道の面積・カレンダー', title: '展開と因数分解　入試レベル ①',
    memo: '式の値が素数になる自然数・連続する整数の 2 乗の和。大問は，池のまわりの道・カレンダーの 4 つの数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['tenkai_x_ex_prime', { sp: 36 }], ['tenkai_x_ex_odd_proof', { sp: 48 }]] },
      { block: 'tenkai_ex_road', sp: [null, null, 30, null] },
      { block: 'tenkai_ex_calendar' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　等式を満たす自然数・x²−y²＝N・位を入れかえた数', title: '展開と因数分解　入試レベル ②',
    memo: '等式を満たす自然数の組・奇数の 2 乗の性質。大問は，x²−y²＝N の整数問題・2 けたの数の位を入れかえた数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['tenkai_x_ex_pair', { sp: 40 }], ['tenkai_x_ex_odd_proof', { sp: 48 }]] },
      { block: 'tenkai_ex_int' },
      { block: 'tenkai_x_ex_big_swap' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　素数・自然数の組・3 次式・2 けたの数の積', title: '展開と因数分解　入試レベル ③',
    memo: '素数になる自然数・等式を満たす自然数の組。大問は，十の位が同じ 2 けたの数の積・3 次式と 6 の倍数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['tenkai_x_ex_prime', { sp: 46 }], ['tenkai_x_ex_pair', { sp: 52 }], ['tenkai_x_ex_odd_proof', { sp: 48 }]] },
      { block: 'tenkai_ex_digits' },
      { block: 'tenkai_x_ex_big_cubic' },
    ],
  });
})();
