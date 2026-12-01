/* ================================================================
   中1　正負の数 — 演習プリント（小単元ごと）
   imi    意味・分類・数直線 …… ① 基本 ② 標準　応用・入試
   abs    絶対値・数の大小 …… ① 基本 ② 標準　応用・入試
   kagen  加法・減法 ………… ① 基本 ② 標準　応用・入試
   johjo  乗法・除法 ………… ① 基本 ② 標準　応用・入試
   konzai 累乗・四則の混合 …… ① 基本 ② 標準 ③ 応用
   inzu   素因数分解 ………… ① 基本 ② 標準・応用
   riyo   利用・応用 ………… ① 基本・標準 ② 応用
   nyushi 入試レベル ………… ① ②
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'sei';
  const S = { sp: 10 }, K = { sp: 16 }, L = { sp: 22 }, V = { sp: 30 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));

  /* ---------- 意味・分類・数直線 ---------- */
  P('imi', 1, {
    name: '意味・分類・数直線 ①　正負の数の意味と数直線（基本）', title: '意味・分類・数直線 ①',
    memo: '正負の数で表す → 数の分類 → 数直線の点を読む → 数直線に表す。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('sei_meaning', 3, S), ...rep('sei_classify', 2, { sp: 14 }), ...rep('sei_numline_read', 2, S), ...rep('sei_numline_plot', 2, S)] },
    ],
  });
  P('imi', 2, {
    name: '意味・分類・数直線 ②　小数の目盛り・距離・数の範囲（標準）', title: '意味・分類・数直線 ②',
    memo: '小数・半分の目盛りを読む → 数直線上の距離 → 数の範囲と四則。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('sei_numline_dec', 3, S), ...rep('sei_numline_dist', 3, K), ...rep('sei_x_numset', 3, K)] },
    ],
  });

  P('imi', 'x', {
    name: '意味・分類・数直線　応用・入試', title: '意味・分類・数直線　応用・入試',
    memo: '標準の発展：目もりの大きさが 1 でない数直線・基準を変えて表し直す。応用：数直線上の 2 点（大問）・条件から 4 つの点の位置を決める。入試：2 点からの距離の条件（場合分け）。',
    blocks: [
      { block: 'sei_x_g_imi_b_numline' },
      { instr: '次の問いに答えなさい。', items: [['sei_x_g_imi_scale', { sp: 22 }], ['sei_x_g_imi_rebase', { sp: 26 }]] },
      { instr: '次の問いに答えなさい。', items: [['sei_x_exg_imi_dist', { sp: 34 }], ['sei_x_exg_imi_clues', { sp: 34 }]] },
    ],
  });

  /* ---------- 絶対値・数の大小 ---------- */
  P('abs', 1, {
    name: '絶対値・数の大小 ①　絶対値と大小（基本）', title: '絶対値・数の大小 ①',
    memo: '絶対値を答える → 不等号を入れる。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('sei_abs', 5, { sp: 9 })] },
      { grid: 2, items: [...rep('sei_compare', 8, { sp: 9 })] },
    ],
  });
  P('abs', 2, {
    name: '絶対値・数の大小 ②　絶対値の個数・小さい順（標準）', title: '絶対値・数の大小 ②',
    memo: '不等号を入れる → 数を小さい順に並べる → 絶対値と整数の個数。',
    blocks: [
      { grid: 2, items: [...rep('sei_compare', 6, { sp: 9 })] },
      { items: rep('sei_order', 3, { sp: 11 }) },
      { instr: '次の問いに答えなさい。', items: rep('sei_abs_count', 2, { sp: 12 }) },
    ],
  });

  P('abs', 'x', {
    name: '絶対値・数の大小　応用・入試', title: '絶対値・数の大小　応用・入試',
    memo: '標準の発展：絶対値と整数の個数・数の大小。入試：文字の値の範囲と式の大小。大問は，絶対値の条件と整数の個数・和。',
    blocks: [
      { items: [['sei_order', { sp: 28 }]] },
      { instr: '次の問いに答えなさい。', items: [['sei_abs_count', { sp: 28 }], ['sei_abs_count', { sp: 28 }], ['sei_ex_order', { sp: 46 }], ['sei_ex_order', { sp: 46 }]] },
      { block: 'sei_ex_abs' },
    ],
  });

  /* ---------- 加法・減法 ---------- */
  P('kagen', 1, {
    name: '加法・減法 ①　加法・減法の基本（基本）', title: '加法・減法 ①',
    memo: '加法 8 問 → 減法 8 問。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [...rep('sei_add', 8, K), ...rep('sei_sub', 8, K)] },
    ],
  });
  P('kagen', 2, {
    name: '加法・減法 ②　加減の混じった計算・分数の加減（標準）', title: '加法・減法 ②',
    memo: '加減の混じった計算 → 分数の加減。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [...rep('sei_addsub', 8, K), ...rep('sei_frac_addsub', 6, { sp: 20 })] },
    ],
  });

  P('kagen', 'x', {
    name: '加法・減法　応用・入試', title: '加法・減法　応用・入試',
    memo: '応用：ゲームの得点表（大問）・□ にあてはまる数とまちがえた計算・カードで最大最小・差の関係の整理。入試：和や差が決まった整数の選び方。',
    blocks: [
      { block: 'sei_x_g_kagen_b_score' },
      { instr: '次の問いに答えなさい。', items: [['sei_x_g_kagen_blank', { sp: 24 }], ['sei_x_g_kagen_card', { sp: 28 }]] },
      { instr: '次の問いに答えなさい。', items: [['sei_x_exg_kagen_count', { sp: 34 }], ['sei_x_exg_kagen_rank', { sp: 34 }]] },
    ],
  });

  /* ---------- 乗法・除法 ---------- */
  P('johjo', 1, {
    name: '乗法・除法 ①　乗法・除法の基本（基本）', title: '乗法・除法 ①',
    memo: '乗法 8 問 → 除法 8 問。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [...rep('sei_mul', 8, K), ...rep('sei_div', 8, K)] },
    ],
  });
  P('johjo', 2, {
    name: '乗法・除法 ②　3つの数・乗除の混じった計算・分数（標準）', title: '乗法・除法 ②',
    memo: '3 つの数の乗法 → 乗法と除法の混じった計算 → 分数の乗除。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [...rep('sei_mul3', 4, K), ...rep('sei_x_muldiv', 5, K), ...rep('sei_frac_muldiv', 5, L)] },
    ],
  });

  P('johjo', 'x', {
    name: '乗法・除法　応用・入試', title: '乗法・除法　応用・入試',
    memo: '応用：かけ算・わり算の表（大問）・まちがえた乗除と逆数・積や商の符号の判断。入試：積の符号に条件がある最大最小・積が決まった 3 つの整数の和。',
    blocks: [
      { block: 'sei_x_g_johjo_b_table' },
      { instr: '次の問いに答えなさい。', items: [['sei_x_g_johjo_mistake', { sp: 26 }], ['sei_x_g_johjo_sign', { sp: 30 }]] },
      { instr: '次の問いに答えなさい。', items: [['sei_x_exg_johjo_negmax', { sp: 34 }], ['sei_x_exg_johjo_prodsum', { sp: 34 }]] },
    ],
  });

  /* ---------- 累乗・四則の混合 ---------- */
  P('konzai', 1, {
    name: '累乗・四則の混合 ①　累乗と四則の混じった計算（基本）', title: '累乗・四則の混合 ①',
    memo: '累乗 → 符号に注意する累乗 → 四則の混じった計算。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [...rep('sei_power', 4, K), ...rep('sei_power2', 4, K), ...rep('sei_mixed1', 6, L)] },
    ],
  });
  P('konzai', 2, {
    name: '累乗・四則の混合 ②　小数・分数・分配法則（標準）', title: '累乗・四則の混合 ②',
    memo: '四則の混じった計算 → 小数の計算 → 分数・小数をふくむ計算 → 分配法則を使った計算。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [...rep('sei_mixed1', 2, L), ...rep('sei_decimal', 3, { sp: 14 }), ...rep('sei_x_fracmix', 4, { sp: 20 })] },
      { items: [...rep('sei_distrib', 1, { sp: 18 })] },
    ],
  });
  P('konzai', 3, {
    name: '累乗・四則の混合 ③　累乗をふくむ四則計算（応用）', title: '累乗・四則の混合 ③',
    memo: '累乗・かっこをふくむ四則計算を 10 問。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [...rep('sei_mixed2', 10, { sp: 28 })] },
    ],
  });

  P('konzai', 'x', {
    name: '累乗・四則の混合　応用・入試', title: '累乗・四則の混合　応用・入試',
    memo: '応用：累乗をふくむ四則計算。入試：複雑な計算・計算の誤りを直す。大問は，□ に四則の記号を入れる問題。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [['sei_mixed2', { sp: 28 }], ['sei_mixed2', { sp: 28 }], ['sei_ex_calc', { sp: 32 }], ['sei_ex_calc', { sp: 32 }]] },
      { instr: '次の問いに答えなさい。', items: [['sei_ex_error', { sp: 44 }], ['sei_ex_error', { sp: 44 }]] },
      { block: 'sei_ex_ops' },
    ],
  });

  /* ---------- 素因数分解 ---------- */
  P('inzu', 1, {
    name: '素因数分解 ①　素数・素因数分解（基本）', title: '素因数分解 ①',
    memo: '素数をえらぶ → 素因数分解。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('sei_prime_judge', 2, S)] },
      { instr: '次の数を素因数分解しなさい。', grid: 2, items: [...rep('sei_prime', 10, K)] },
    ],
  });
  P('inzu', 2, {
    name: '素因数分解 ②　最大公約数・最小公倍数・利用（標準・応用）', title: '素因数分解 ②',
    memo: '最大公約数・最小公倍数 → 2 乗になる自然数 → タイルで正方形をつくる。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('sei_x_gcdlcm', 3, L), ...rep('sei_prime_sq', 2, L), ...rep('sei_x_tiles', 1, V)] },
    ],
  });

  P('inzu', 'x', {
    name: '素因数分解　応用・入試', title: '素因数分解　応用・入試',
    memo: '応用：2 乗にする自然数・タイルで正方形。入試：1 から N までの積・和と積から 3 つの整数。大問は，約数の個数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['sei_prime_sq', { sp: 32 }], ['sei_x_tiles', { sp: 38 }], ['sei_x_ex_factorial', { sp: 46 }], ['sei_x_ex_three', { sp: 46 }]] },
      { block: 'sei_ex_prime' },
    ],
  });

  /* ---------- 利用・応用 ---------- */
  P('riyo', 1, {
    name: '利用・応用 ①　差・平均・標高と気温（基本・標準）', title: '利用・応用 ①',
    memo: '温度の差 → 基準との差から平均 → 標高と気温。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('sei_temp_diff', 3, K), ...rep('sei_avg_base', 3, V), ...rep('sei_ap_altitude', 3, V)] },
    ],
  });
  P('riyo', 2, {
    name: '利用・応用 ②　得点・積の最大・魔方陣・平均（応用）', title: '利用・応用 ②',
    memo: '得点の計算 → 積の最大・最小 → 4 枚のカード → 平均から求める値 → 魔方陣。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('sei_ap_score', 2, V), ...rep('sei_max_product', 2, V), ...rep('sei_x_card', 2, V), ...rep('sei_x_avgfind', 1, V), ...rep('sei_ap_magic', 1, V)] },
    ],
  });
  P('riyo', 3, {
    name: '利用・応用 ③　動く点・気温の表（応用）', title: '利用・応用 ③',
    memo: '数直線上を動く点の規則性。大問は，最高気温と最低気温の表。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('sei_x_pmove', 1, V)] },
      { block: 'sei_x_b_temp' },
    ],
  });

  P('riyo', 'x', {
    name: '利用・応用　応用・入試', title: '利用・応用　応用・入試',
    memo: '応用：正解と不正解の得点・基準との差の表・動く点。入試：符号をつける整数・時差の表。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['sei_ap_score', V], ['sei_x_avgfind', V], ['sei_x_pmove', V], ['sei_x_ex_signs', { sp: 40 }]] },
      { block: 'sei_ex_timezone' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　複雑な計算・表と平均・素因数分解', title: '正負の数　入試レベル ①',
    memo: '複雑な計算・計算の誤り。大問は，基準との差の表と平均・素因数分解の利用。',
    blocks: [
      { instr: '次の計算をしなさい。', items: [['sei_ex_calc', { sp: 28 }], ['sei_ex_calc', { sp: 28 }]] },
      { instr: '次の問いに答えなさい。', items: [['sei_ex_error', { sp: 36 }]] },
      { block: 'sei_ex_table' },
      { block: 'sei_ex_prime' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　文字の範囲・符号・数直線上の動き', title: '正負の数　入試レベル ②',
    memo: '文字の値の範囲・1 から N までの符号。大問は，じゃんけんのゲーム・絶対値の条件。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['sei_ex_order', { sp: 36 }], ['sei_x_ex_signs', { sp: 36 }]] },
      { block: 'sei_ex_janken' },
      { block: 'sei_ex_abs' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　積の素因数・3つの整数・規則的な数・四則の記号', title: '正負の数　入試レベル ③',
    memo: '1 から N までの積の素因数・和と積から 3 つの整数を求める。大問は，規則的に並んだ数・□ に入れる記号。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['sei_x_ex_factorial', { sp: 50 }], ['sei_x_ex_three', { sp: 50 }]] },
      { block: 'sei_ex_seq' },
      { block: 'sei_ex_ops' },
    ],
  });
})();
