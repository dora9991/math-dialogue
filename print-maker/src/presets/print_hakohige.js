/* ================================================================
   中2　データの分布（四分位数・箱ひげ図） — 演習プリント（小単元ごと）
   shibun 四分位数・四分位範囲 …… ① 基本 ② 標準 ③ 応用
   hako   箱ひげ図 ………………… ① 基本 ② 標準 ③ 応用
   nyushi 入試レベル ………… ① ②
   どの小単元にも，最後に「応用・入試」を 1 枚。ID の番号は x。
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'hakohige';
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));

  /* ---------- 四分位数・四分位範囲 ---------- */
  P('shibun', 1, {
    name: '四分位数・四分位範囲 ①　求め方の基本（基本）', title: '四分位数 ①',
    memo: '四分位数は何番目の値か → 四分位数を求める → 範囲と四分位範囲を求める。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hakohige_x_position', { sp: 14 }], ['hakohige_x_position', { sp: 14 }]] },
      { instr: '次のデータの四分位数を求めなさい。', grid: 1, items: [['hakohige_quartile', { sp: 24 }], ['hakohige_quartile', { sp: 24 }], ['hakohige_quartile', { sp: 24 }], ['hakohige_quartile', { sp: 24 }]] },
      { instr: '次のデータの範囲と四分位範囲を求めなさい。', grid: 1, items: [['hakohige_iqr', { sp: 26 }], ['hakohige_iqr', { sp: 26 }], ['hakohige_iqr', { sp: 26 }]] },
    ],
  });
  P('shibun', 2, {
    name: '四分位数・四分位範囲 ②　負の数・度数の表・2 つの班（基本・標準）', title: '四分位数 ②',
    memo: '最低気温（負の数）のデータ → 度数の表から求める → 人数のちがう 2 つの班をくらべる。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hakohige_x_temp', { sp: 28 }], ['hakohige_x_temp', { sp: 28 }], ['hakohige_x_freq_discrete', { sp: 28 }], ['hakohige_x_freq_discrete', { sp: 28 }], ['hakohige_x_two_groups', { sp: 38 }], ['hakohige_x_two_groups', { sp: 38 }]] },
    ],
  });
  P('shibun', 3, {
    name: '四分位数・四分位範囲 ③　条件から値を求める・外れ値（応用）', title: '四分位数 ③',
    memo: '四分位数・四分位範囲の条件から未知の値を求める → 1 人加わったとき → 求め方のまちがい。大問は外れ値の影響。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hakohige_missing', { sp: 28 }], ['hakohige_missing', { sp: 28 }], ['hakohige_x_missing_iqr', { sp: 34 }], ['hakohige_x_add_median', { sp: 40 }], ['hakohige_x_mistake', { sp: 40 }]] },
      { block: 'hakohige_x_b_outlier' },
    ],
  });

  P('shibun', 'x', {
    name: '四分位数・四分位範囲　応用・入試', title: '四分位数　応用・入試',
    memo: '応用：2 つの未知の値・1 人加わったとき。入試：値が変わったときの四分位数・四分位範囲として考えられる値・1 人加わっても変わらない範囲。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hakohige_x_ex_two_unknown', { sp: 38 }], ['hakohige_x_add_median', { sp: 40 }], ['hakohige_x_ex_iqr_bounds', { sp: 48 }]] },
      { block: 'hakohige_ex_change' },
      { block: 'hakohige_x_exb_add_keep' },
    ],
  });

  /* ---------- 箱ひげ図 ---------- */
  P('hako', 1, {
    name: '箱ひげ図 ①　読みとる・かく（基本）', title: '箱ひげ図 ①',
    memo: '箱ひげ図の各部分の名前と値 → 5 つの値から箱ひげ図をかく → 箱ひげ図を読みとる。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hakohige_x_parts', { sp: 22 }], ['hakohige_x_draw_summary'], ['hakohige_x_draw_summary']] },
      { block: 'hakohige_read' },
    ],
  });
  P('hako', 2, {
    name: '箱ひげ図 ②　データからかく・くらべる（標準）', title: '箱ひげ図 ②',
    memo: 'データ・ドットプロットから箱ひげ図をかく → 区切りと割合 → 条件にあう箱ひげ図を選ぶ。大問は，3 つの組をくらべる。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hakohige_draw'], ['hakohige_x_dotplot'], ['hakohige_x_quarter', { sp: 34 }], ['hakohige_x_box_conditions', { sp: 14 }]] },
      { block: 'hakohige_compare' },
    ],
  });
  P('hako', 3, {
    name: '箱ひげ図 ③　ヒストグラム・2 つの市・理由の説明（応用）', title: '箱ひげ図 ③',
    memo: 'ヒストグラムと箱ひげ図の対応 → 箱ひげ図をかいてくらべる → 理由を説明する。',
    blocks: [
      { block: 'hakohige_hist_match' },
      { block: 'hakohige_x_b_city_temp' },
      { instr: '次の問いに答えなさい。', items: [['hakohige_x_reason_compare', { sp: 40 }]] },
    ],
  });

  P('hako', 'x', {
    name: '箱ひげ図　応用・入試', title: '箱ひげ図　応用・入試',
    memo: '応用：ヒストグラムに合う箱ひげ図・理由の説明。入試：人数の最小・最大・正しいといえるか・度数分布表の未知の度数。',
    blocks: [
      { block: 'hakohige_x_b_hist_box' },
      { instr: '次の問いに答えなさい。', items: [['hakohige_x_reason_compare', { sp: 40 }], ['hakohige_x_ex_count_range', { sp: 48 }]] },
      { block: 'hakohige_ex_judge' },
      { block: 'hakohige_x_exb_judge3' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　人数の範囲・値の変化・度数分布表', title: '箱ひげ図　入試レベル ①',
    memo: '箱ひげ図から人数を考える・2 つの未知の値。大問は，正しいといえるか・値が変わったとき・度数分布表の未知の度数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hakohige_x_ex_count_range', { sp: 46 }], ['hakohige_x_ex_two_unknown', { sp: 38 }]] },
      { block: 'hakohige_ex_judge' },
      { block: 'hakohige_x_exb_freq_unknown' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　四分位範囲の範囲・3 つの組・1 人加わる', title: '箱ひげ図　入試レベル ②',
    memo: '度数分布表から四分位範囲として考えられる値。大問は，3 つの組の正誤判断・1 人加わったとき・値が変わったとき。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hakohige_x_ex_iqr_bounds', { sp: 48 }]] },
      { block: 'hakohige_x_exb_judge3' },
      { block: 'hakohige_x_exb_add_keep' },
      { block: 'hakohige_ex_change' },
    ],
  });
})();
