/* ================================================================
   中3　平方根 — 演習プリント（小単元ごと）
   imi     平方根の意味・大小 ……… ① 意味・大小・無理数（基本） ② 大小・並べかえ・説明（標準・応用）
   keisan  根号をふくむ式の計算 …… ① 簡単にする・乗除（基本） ② 乗除・有理化（標準） ③ 加法・減法（標準） ④ 乗法公式・いろいろな計算（標準・応用）
   riyo    平方根の利用 ………… ① 近似値・有効数字 ② 図形 ③ 整数部分・小数部分 ④ √ が整数になる条件
   nyushi  入試レベル ………… ① ② ③
   どの小単元にも，最後に「応用・入試」を 1 枚（その小単元の応用 ＋ 内容が合う入試レベルの問題）。ID の番号は x。
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'heihou';
  /* 書く場所の高さ（mm） */
  const S = { sp: 10 }, K = { sp: 14 }, L = { sp: 18 }, M = { sp: 22 }, V = { sp: 30 }, W = { sp: 36 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));

  /* ---------- 平方根の意味・大小 ---------- */
  P('imi', 1, {
    name: '平方根の意味・大小 ①　根号・大小・無理数（基本）', title: '平方根の意味・大小 ①',
    memo: '平方根の意味と根号のはずし方 → 数の大小 → 無理数の見分け・正しい記述の選択・数直線。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: rep('heihou_meaning', 8, S) },
      { grid: 2, items: rep('heihou_compare', 4, K) },
      { instr: '次の問いに答えなさい。', items: [['heihou_rational', S], ['heihou_x_seigo', S], ['heihou_x_numline', S], ['heihou_rational', S], ['heihou_x_seigo', S], ['heihou_x_numline', S]] },
    ],
  });
  P('imi', 2, {
    name: '平方根の意味・大小 ②　大小・並べかえ・説明（標準・応用）', title: '平方根の意味・大小 ②',
    memo: '大小の比べ方 → 4 つの数を小さい順に並べる → 平方根の性質を説明する。',
    blocks: [
      { grid: 2, items: rep('heihou_compare', 4, K) },
      { grid: 2, items: rep('heihou_x_order', 4, L) },
      { instr: '次の問いに答えなさい。', items: rep('heihou_x_explain', 4, { sp: 38 }) },
    ],
  });
  P('imi', 'x', {
    name: '平方根の意味・大小　応用・入試', title: '平方根の意味・大小　応用・入試',
    memo: '応用：平方根の性質の説明・4 つの数の大小。入試：方眼の上の正方形・√1，√2，√3，… と並べた数の列。',
    blocks: [
      { items: [['heihou_x_order', L]] },
      { instr: '次の問いに答えなさい。', items: [['heihou_x_explain', { sp: 34 }], ['heihou_x_explain', { sp: 34 }]] },
      { block: 'heihou_ex_grid' },
      { block: 'heihou_x_ex_rootseq' },
    ],
  });

  /* ---------- 根号をふくむ式の計算 ---------- */
  P('keisan', 1, {
    name: '根号をふくむ式の計算 ①　根号の中を簡単に・乗法・除法（基本）', title: '根号をふくむ式の計算 ①',
    memo: '根号の中を簡単にする（a√b の形）→ 根号をふくむ式の乗法・除法。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: rep('heihou_simplify', 6, K) },
      { instr: '次の計算をしなさい。', grid: 2, items: rep('heihou_muldiv', 8, K) },
    ],
  });
  P('keisan', 2, {
    name: '根号をふくむ式の計算 ②　乗除の混じった計算・分母の有理化（標準）', title: '根号をふくむ式の計算 ②',
    memo: '3 つの数の乗除 → 分母の有理化。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: rep('heihou_x_muldiv3', 6, K) },
      { grid: 2, items: rep('heihou_rationalize', 8, K) },
    ],
  });
  P('keisan', 3, {
    name: '根号をふくむ式の計算 ③　加法・減法（標準）', title: '根号をふくむ式の計算 ③',
    memo: '根号をふくむ式の加法・減法 → 有理化や乗法をふくむ加法・減法。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [...rep('heihou_addsub', 6, L), ...rep('heihou_x_addsub_rat', 6, M)] },
    ],
  });
  P('keisan', 4, {
    name: '根号をふくむ式の計算 ④　乗法公式・いろいろな計算（標準・応用）', title: '根号をふくむ式の計算 ④',
    memo: '乗法公式を使った展開 → 展開・有理化を組み合わせた計算。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [...rep('heihou_mixed', 6, L), ...rep('heihou_x_calc_hard', 6, M)] },
    ],
  });
  P('keisan', 'x', {
    name: '根号をふくむ式の計算　応用・入試', title: '根号をふくむ式の計算　応用・入試',
    memo: '応用：展開と有理化を組み合わせた計算・a＋b と ab を使う式の値。入試：√a＋√b＝√N の組・数を代入した式の値。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: rep('heihou_x_calc_hard', 6, M) },
      { instr: '次の問いに答えなさい。', items: [['heihou_x_sym_frac', M], ['heihou_x_sym_frac', M], ['heihou_x_ex_sumroot', { sp: 34 }]] },
      { block: 'heihou_ex_subst' },
    ],
  });

  /* ---------- 平方根の利用 ---------- */
  P('riyo', 1, {
    name: '平方根の利用 ①　近似値・有効数字（基本・標準）', title: '平方根の利用 ①',
    memo: '近似値と有効数字 → 近似値を使った計算 → 測定値の真の値の範囲と誤差（大問）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('heihou_x_yuko', 3, M), ...rep('heihou_approx', 3, M)] },
      { block: 'heihou_x_big_measure' },
    ],
  });
  P('riyo', 2, {
    name: '平方根の利用 ②　図形（標準・応用）', title: '平方根の利用 ②',
    memo: '面積から辺や半径を求める → 正方形を並べた図形の周 → 中点を結んでできる正方形（大問）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('heihou_x_area_len', 3, V), ...rep('heihou_x_square_side', 2, W)] },
      { block: 'heihou_x_big_nested' },
    ],
  });
  P('riyo', 3, {
    name: '平方根の利用 ③　整数部分・小数部分・範囲（応用）', title: '平方根の利用 ③',
    memo: '範囲にある整数 → 整数部分と小数部分 → 整数部分の条件から n を求める。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('heihou_int_range', 3, L), ...rep('heihou_frac_part', 5, M), ...rep('heihou_x_two_floor', 3, V)] },
    ],
  });
  P('riyo', 4, {
    name: '平方根の利用 ④　√ が整数になる条件（応用）', title: '平方根の利用 ④',
    memo: '√ の中が平方数になる n → 商が自然数になる n → 2 つの条件をみたす n → さいころの目と確率（大問）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('heihou_integer_n', 3, M), ...rep('heihou_x_div_n', 2, M), ...rep('heihou_x_twocond', 2, V)] },
      { block: 'heihou_x_big_dice' },
    ],
  });
  P('riyo', 'x', {
    name: '平方根の利用　応用・入試', title: '平方根の利用　応用・入試',
    memo: '応用：整数部分の条件・2 つの条件をみたす n。入試：整数になる条件・自然数の個数・整数部分の和・紙の規格。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heihou_x_two_floor', V], ['heihou_x_ex_diffsq', { sp: 40 }], ['heihou_x_ex_samefloor', { sp: 44 }]] },
      { block: 'heihou_ex_count' },
      { block: 'heihou_x_ex_paper' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　整数になる条件・式の値・自然数の個数', title: '平方根　入試レベル ①',
    memo: '√(n²＋c) が自然数になる n・√a＋√b＝√N の組。大問は，数を代入した式の値・平方根と自然数の個数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heihou_x_ex_diffsq', { sp: 42 }], ['heihou_x_ex_sumroot', { sp: 36 }]] },
      { block: 'heihou_ex_subst' },
      { block: 'heihou_ex_count' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　整数部分・方眼・数の列', title: '平方根　入試レベル ②',
    memo: '整数部分が等しくなる n・整数部分の条件。大問は，方眼の上の正方形・√1，√2，√3，… の列。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heihou_x_ex_samefloor', { sp: 46 }], ['heihou_x_two_floor', V]] },
      { block: 'heihou_ex_grid' },
      { block: 'heihou_x_ex_rootseq' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　式の値・紙の規格・整数部分の和', title: '平方根　入試レベル ③',
    memo: 'a＋b と ab を使う式の値・2 つの条件をみたす n。大問は，紙の規格と辺の比・記号 [n] とその和。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heihou_x_sym_frac', { sp: 32 }], ['heihou_x_twocond', { sp: 42 }], ['heihou_x_ex_sumroot', { sp: 46 }], ['heihou_x_ex_diffsq', { sp: 46 }]] },
      { block: 'heihou_x_ex_paper' },
      { block: 'heihou_x_ex_floor_seq' },
    ],
  });
})();
