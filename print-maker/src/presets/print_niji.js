/* ================================================================
   中3　二次方程式 — 演習プリント（小単元ごと）
   toku   二次方程式を解く …… ① 平方根の考え・因数分解（基本） ② 解の公式・平方完成（基本） ③ いろいろな二次方程式（標準）
   riyo   二次方程式の利用 …… ① 数・図形（標準） ② 図形・割合（応用） ③ 数の問題と大問（応用）
   nyushi 入試レベル ………… ① ②
   どの小単元にも，最後に「応用・入試」を 1 枚（その小単元の応用 ＋ 内容が合う入試レベルの問題）。ID の番号は x。
   書き方の決まりは docs/PRINT_TASK.md。このファイルが見本。
   ================================================================ */
(() => {
  'use strict';
  const U = 'niji';
  /* 書く場所の高さ（mm）：計算のきほん K／途中の式が長い計算 L・M／文章題 V・W */
  const K = { sp: 16 }, L = { sp: 24 }, M = { sp: 19 }, V = { sp: 28 }, W = { sp: 34 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));

  /* ---------- 二次方程式を解く ---------- */
  P('toku', 1, {
    name: '二次方程式を解く ①　平方根の考え・因数分解（基本）', title: '二次方程式を解く ①',
    memo: '二次方程式とその解の意味 → 平方根の考えで解く → 因数分解で解く。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['niji_x_imi', { sp: 8 }], ['niji_x_check', { sp: 8 }]] },
      { instr: '次の方程式を，平方根の考えを使って解きなさい。', grid: 2, items: [['niji_sqrt', K], ['niji_sqrt', K], ['niji_x_sqrt2', K], ['niji_x_sqrt2', K]] },
      { instr: '次の方程式を，因数分解を使って解きなさい。', grid: 2, items: [['niji_factor', K], ['niji_factor', K], ['niji_factor', K], ['niji_factor', K], ['niji_factor', K], ['niji_factor', K]] },
    ],
  });
  P('toku', 2, {
    name: '二次方程式を解く ②　解の公式・(x+p)²＝q の形（基本）', title: '二次方程式を解く ②',
    memo: '解の公式で解く練習を 8 問。(x+p)²＝q の形に変形して解く問題を 2 問。',
    blocks: [
      { instr: '次の方程式を，解の公式を使って解きなさい。', grid: 2, items: [['niji_formula', L], ['niji_formula', L], ['niji_formula', L], ['niji_formula', L], ['niji_formula', L], ['niji_formula', L], ['niji_formula', L], ['niji_formula', L]] },
      { grid: 2, items: [['niji_complete', { sp: 30 }], ['niji_complete', { sp: 30 }]] },
    ],
  });
  P('toku', 3, {
    name: '二次方程式を解く ③　いろいろな二次方程式（標準）', title: '二次方程式を解く ③',
    memo: '整理してから解く・係数を整える・おきかえ。最後に，解から係数を求める問題。',
    blocks: [
      { instr: '次の方程式を解きなさい。', grid: 2, items: [['niji_mixed', M], ['niji_mixed', M], ['niji_mixed', M], ['niji_mixed', M], ['niji_x_coef', M], ['niji_x_coef', M], ['niji_x_okikae', M], ['niji_x_okikae', M]] },
      { instr: '次の問いに答えなさい。', items: [['niji_x_tworoots', { sp: 18 }], ['niji_x_misread', { sp: 24 }]] },
    ],
  });

  P('toku', 'x', {
    name: '二次方程式を解く　応用・入試', title: '二次方程式を解く　応用・入試',
    memo: '応用：読みまちがえた係数・(x+p)²＝q の形。入試：根号をふくむ解・係数を入れかえた方程式・2 つの解の関係。大問は共通の解。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['niji_x_misread', { sp: 30 }], ['niji_x_ex_radroot', { sp: 34 }], ['niji_x_ex_common2', { sp: 34 }], ['niji_x_ex_rootrel', { sp: 34 }]] },
      { block: 'niji_ex_common' },
      { block: 'niji_x_ex_b_frac' },
    ],
  });

  /* ---------- 二次方程式の利用 ---------- */
  P('riyo', 1, {
    name: '二次方程式の利用 ①　解と係数・数・図形（標準）', title: '二次方程式の利用 ①',
    memo: '1 つの解から係数を求める → 数の問題 → 長方形・道幅の問題。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['niji_param', { sp: 22 }], ['niji_param', { sp: 22 }], ['niji_word_num', W], ['niji_word_num', W], ['niji_word_num', W], ['niji_word_rect', W], ['niji_word_rect', W], ['niji_word_rect', W]] },
    ],
  });
  P('riyo', 2, {
    name: '二次方程式の利用 ②　図形（応用）', title: '二次方程式の利用 ②',
    memo: '通路の幅・円形の池・正方形を変えた長方形・直線上の点。大問は，壁を使った囲い。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['niji_x_frame', W], ['niji_x_circle', W], ['niji_x_sqrect', W], ['niji_x_linept', W]] },
      { block: 'niji_x_b_fence' },
    ],
  });
  P('riyo', 3, {
    name: '二次方程式の利用 ③　数・割合・動く点（応用）', title: '二次方程式の利用 ③',
    memo: 'カレンダー・2 けたの自然数・値下げと値上げ。大問は，数の表・動く点。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['niji_x_calendar', V], ['niji_x_digits', V], ['niji_x_discount', V], ['niji_word_price', V]] },
      { block: 'niji_x_b_table' },
      { block: 'niji_word_move' },
    ],
  });

  P('riyo', 'x', {
    name: '二次方程式の利用　応用・入試', title: '二次方程式の利用　応用・入試',
    memo: '応用：直線上の点と長方形・2 けたの自然数。入試：連続する整数・正方形の辺上を動く 2 点。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['niji_x_linept', W], ['niji_x_digits', W]] },
      { block: 'niji_ex_consec' },
      { block: 'niji_ex_move2' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　解と係数・箱・タイル', title: '二次方程式　入試レベル ①',
    memo: '根号をふくむ解・係数を入れかえた方程式。大問は，箱の容積・タイルの規則性。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['niji_x_ex_radroot', { sp: 36 }], ['niji_x_ex_common2', { sp: 36 }]] },
      { block: 'niji_ex_box' },
      { block: 'niji_x_ex_b_tile' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　整数の解・グラフ・小数部分', title: '二次方程式　入試レベル ②',
    memo: '解がすべて整数になる係数・2 つの解の関係。大問は，2 直線と三角形の面積・解の小数部分。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['niji_x_ex_intpairs', { sp: 36 }], ['niji_x_ex_rootrel', { sp: 36 }]] },
      { block: 'niji_x_ex_b_graph' },
      { block: 'niji_x_ex_b_frac' },
    ],
  });
})();
