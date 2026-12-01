/* ================================================================
   中1　文字と式 — 演習プリント（小単元ごと）
   hyoki  文字式の表し方 ……… ① 積・商の表し方（基本） ② いろいろな表し方（基本） x 応用・入試
   atai   式の値 ……………… ① 一次式（基本） ② 2乗・分数・2つの文字（標準） x 応用・入試
   suryo  数量を文字式で表す … ① 基本 ② 割合・単位・等式と不等式（標準） ③ 図形・単位（応用）
   keisan 一次式の計算 ……… ① 項・同類項（基本） ② かっこ・乗除（標準） ③ 分数・文字の置きかえ（標準・応用）
   kisoku 規則性・整数の性質 … ① 規則性（応用） ② 碁石・カレンダー（応用） ③ 説明（応用）
   nyushi 入試レベル ………… ① ②
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'moji';
  /* 書く場所の高さ（mm） */
  const S = { sp: 10 }, K = { sp: 15 }, L = { sp: 20 }, M = { sp: 24 }, V = { sp: 30 }, W = { sp: 36 }, X = { sp: 48 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));

  /* ---------- 文字式の表し方 ---------- */
  P('hyoki', 1, {
    name: '文字式の表し方 ①　×・÷の省略と記号の復元（基本）', title: '文字式の表し方 ①',
    memo: '×・÷の記号を省いて書く → ×・÷の記号を使って表す。',
    blocks: [
      { instr: '次の式を，文字式の表し方にしたがって書きなさい。', grid: 2, items: rep('moji_notation', 8, K) },
      { instr: '次の式を，×，÷の記号を使って表しなさい。', grid: 2, items: rep('moji_notation_rev', 6, K) },
    ],
  });
  P('hyoki', 2, {
    name: '文字式の表し方 ②　積・商・累乗・小数の組み合わせ（基本）', title: '文字式の表し方 ②',
    memo: '積・商・累乗・小数を組み合わせた式を書く練習。最後に，記号を使った式にもどす。',
    blocks: [
      { instr: '次の式を，文字式の表し方にしたがって書きなさい。', grid: 2, items: [...rep('moji_x_hyoki', 8, K), ...rep('moji_notation', 4, K)] },
      { instr: '次の式を，×，÷の記号を使って表しなさい。', grid: 2, items: rep('moji_notation_rev', 4, K) },
    ],
  });

  P('hyoki', 'x', {
    name: '文字式の表し方　応用・入試', title: '文字式の表し方　応用・入試',
    memo: '応用：表し方のまちがい直し・×，÷ で表して同じ式を選ぶ大問。入試：□ に × か ÷ を入れる式・3 つを並べてできる式。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['moji_x_g_hyoki_ayamari', { sp: 28 }]] },
      { block: 'moji_x_g_hyoki_kigo' },
      { block: 'moji_x_exg_hyoki_shikaku' },
      { instr: '次の問いに答えなさい。', items: [['moji_x_exg_hyoki_narabe', { sp: 32 }]] },
    ],
  });

  /* ---------- 式の値 ---------- */
  P('atai', 1, {
    name: '式の値 ①　一次式の式の値（基本）', title: '式の値 ①',
    memo: '文字に数を代入して，一次式の値を求める。負の数の代入もふくむ。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: rep('moji_subst', 12, K) },
    ],
  });
  P('atai', 2, {
    name: '式の値 ②　2乗・分数・2つの文字（標準）', title: '式の値 ②',
    memo: '2乗をふくむ式・分数をふくむ式・2つの文字をふくむ式の値。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [...rep('moji_subst', 2, K), ...rep('moji_subst2', 10, { sp: 19 })] },
    ],
  });

  P('atai', 'x', {
    name: '式の値　応用・入試', title: '式の値　応用・入試',
    memo: '応用：表から値の変わり方を読む大問・式の値の大小・代入のまちがい直し。入試：符号の条件と式の値・値の範囲と大小・代入する数を選んで最大・最小。',
    blocks: [
      { block: 'moji_x_g_atai_hyou' },
      { instr: '次の問いに答えなさい。', items: [['moji_x_g_atai_daisho', { sp: 24 }], ['moji_x_g_atai_ayamari', { sp: 28 }]] },
      { instr: '次の問いに答えなさい。', items: [['moji_x_exg_atai_fugo', { sp: 24 }], ['moji_x_exg_atai_hani', { sp: 24 }], ['moji_x_exg_atai_erabu', { sp: 26 }]] },
    ],
  });

  /* ---------- 数量を文字式で表す ---------- */
  P('suryo', 1, {
    name: '数量を文字式で表す ①　数量を表す式（基本）', title: '数量を文字式で表す ①',
    memo: '文字式が表す数量を読み取る → 代金・長さなどを文字式で表す。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: rep('moji_x_imi', 3, S) },
      { instr: '次の数量を，文字を使った式で表しなさい。', items: rep('moji_express', 5, { sp: 12 }) },
    ],
  });
  P('suryo', 2, {
    name: '数量を文字式で表す ②　割合・単位・等式と不等式（標準）', title: '数量を文字式で表す ②',
    memo: '割合や単位をふくむ数量 → 数量の関係を等式・不等式で表す → 等式・不等式の読み取り。',
    blocks: [
      { instr: '次の数量を，文字を使った式で表しなさい。', items: [...rep('moji_express2', 4, { sp: 18 }), ...rep('moji_x_tani', 3, { sp: 20 })] },
      { instr: '次の数量の関係を，等式または不等式で表しなさい。', items: rep('moji_ineq', 4, { sp: 16 }) },
      { instr: '次の問いに答えなさい。', items: rep('moji_x_kankei_imi', 3, { sp: 16 }) },
    ],
  });
  P('suryo', 3, {
    name: '数量を文字式で表す ③　図形・単位をそろえる（応用）', title: '数量を文字式で表す ③',
    memo: '図形のまわりの長さ・面積を文字式で表す → 単位をそろえて速さ・平均・割合を表す。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: rep('moji_x_zukei', 3, W) },
      { instr: '次の数量を，文字を使った式で表しなさい。', items: [...rep('moji_x_tani', 3, { sp: 20 }), ...rep('moji_express2', 2, { sp: 20 })] },
    ],
  });

  P('suryo', 'x', {
    name: '数量を文字式で表す　応用・入試', title: '数量を表す　応用・入試',
    memo: '応用：図形のまわりの長さ・面積。入試：2 つの料金プランの比較・男子と女子の平均点。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['moji_x_zukei', W], ['moji_x_zukei', W]] },
      { block: 'moji_ex_plans' },
      { block: 'moji_ex_mean' },
    ],
  });

  /* ---------- 一次式の計算 ---------- */
  P('keisan', 1, {
    name: '一次式の計算 ①　項・係数・同類項（基本）', title: '一次式の計算 ①',
    memo: '一次式の見分け・項と係数 → 同類項をまとめる計算。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('moji_x_ichiji_sel', 1, S), ...rep('moji_x_kou', 2, S)] },
      { instr: '次の計算をしなさい。', grid: 2, items: rep('moji_simplify', 10, { sp: 11 }) },
    ],
  });
  P('keisan', 2, {
    name: '一次式の計算 ②　かっこ・数との乗除（標準）', title: '一次式の計算 ②',
    memo: 'かっこをはずして加減する → 一次式と数の乗除 → 分数の形の乗除。',
    blocks: [
      { instr: '次の計算をしなさい。', grid: 2, items: [...rep('moji_paren', 5, { sp: 16 }), ...rep('moji_muldiv', 4, { sp: 12 }), ...rep('moji_x_fracmul', 3, { sp: 16 })] },
    ],
  });
  P('keisan', 3, {
    name: '一次式の計算 ③　分数・A，Bの式・まちがい直し（標準・応用）', title: '一次式の計算 ③',
    memo: '分数をふくむ式の加減 → A，B を使った式の計算 → 計算ミスを見つけて直す。',
    blocks: [
      { instr: '次の計算をしなさい。', items: rep('moji_frac', 4, M) },
      { instr: '次の問いに答えなさい。', items: [...rep('moji_x_two', 3, L), ...rep('moji_x_mistake', 2, V)] },
    ],
  });

  P('keisan', 'x', {
    name: '一次式の計算　応用・入試', title: '一次式の計算　応用・入試',
    memo: '応用：分数をふくむ式・A，B の式・計算のまちがい直し。入試：計算の手順で結果がいつも同じになる数。',
    blocks: [
      { instr: '次の計算をしなさい。', items: [['moji_frac', M], ['moji_frac', M]] },
      { instr: '次の問いに答えなさい。', items: [['moji_x_two', L], ['moji_x_mistake', { sp: 26 }], ['moji_x_mistake', { sp: 26 }], ['moji_x_ex_trick', { sp: 32 }], ['moji_x_ex_trick', { sp: 32 }]] },
    ],
  });

  /* ---------- 規則性・整数の性質 ---------- */
  P('kisoku', 1, {
    name: '規則性・整数の性質 ①　マッチ棒・碁石の規則性（応用）', title: '規則性・整数の性質 ①',
    memo: 'マッチ棒の本数 → 紙テープをつなぐ → 碁石のならべ方。個数や長さを文字式で表して求める。',
    blocks: [
      { block: 'moji_pattern' },
      { instr: '次の問いに答えなさい。', items: [['moji_x_tape', W], ['moji_x_tape', W]] },
      { block: 'moji_ap_pattern_dots' },
    ],
  });
  P('kisoku', 2, {
    name: '規則性・整数の性質 ②　カレンダー・整数の性質（応用）', title: '規則性・整数の性質 ②',
    memo: '2 けたの自然数 → カレンダーの 3×3 の数 → 碁石の数え方と整数の性質の説明。',
    blocks: [
      { block: 'moji_digits' },
      { block: 'moji_ap_calendar' },
      { instr: '次の問いに答えなさい。', items: [['moji_x_ex_goishi_way', W], ['moji_ap_reason', X]] },
    ],
  });
  P('kisoku', 3, {
    name: '規則性・整数の性質 ③　説明・のりしろ（応用）', title: '規則性・整数の性質 ③',
    memo: '連続する数・偶奇の説明 → 紙テープをつなぐ → 碁石の数え方を説明する。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('moji_ap_reason', 3, X), ...rep('moji_x_tape', 2, W), ...rep('moji_x_ex_goishi_way', 1, W)] },
    ],
  });

  P('kisoku', 'x', {
    name: '規則性・整数の性質　応用・入試', title: '規則性・整数　応用・入試',
    memo: '応用：整数の性質の説明・碁石の数え方。入試：マッチ棒を段に並べる規則性・階段の形の正方形。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['moji_ap_reason', X], ['moji_x_ex_goishi_way', W]] },
      { block: 'moji_ex_match_grid' },
      { block: 'moji_ex_stairs' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　立方体・計算の手順・タイル・利益', title: '文字と式　入試レベル ①',
    memo: '立方体を並べた直方体・計算の手順。大問は，タイルの枚数・原価と定価。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['moji_x_ex_cubes', W], ['moji_x_ex_trick', W]] },
      { block: 'moji_ex_tiles' },
      { block: 'moji_ex_percent' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　整数の説明・図形のまわり・階段', title: '文字と式　入試レベル ②',
    memo: '立方体を並べた直方体・計算の手順。大問は，整数の性質・まわりの長さ・階段の形。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['moji_x_ex_trick', W], ['moji_x_ex_cubes', W]] },
      { block: 'moji_ex_integer' },
      { block: 'moji_ex_perimeter' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　計算の手順・折り返しの表・植木算', title: '文字と式　入試レベル ③',
    memo: '計算の手順で結果がいつも同じになる数。大問は，折り返して並べた数の表・木を植える本数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['moji_x_ex_trick', { sp: 30 }]] },
      { block: 'moji_ex_snake' },
      { block: 'moji_ex_planting' },
    ],
  });
})();
