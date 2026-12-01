/* ================================================================
   中1　データの活用 — 演習プリント（小単元ごと）
   daihyo 代表値（平均など） …… ① 平均値・中央値・最頻値（基本） ② 度数の表と代表値（標準） ③ 平均の応用・代表値の選び方（応用）
   dosu   度数分布・ヒストグラム … ① 度数分布表・ヒストグラムの読み方（基本） ② 度数分布表・ヒストグラム（標準）
   soutai 相対度数・確率 ………… ① 相対度数（基本・標準） ② 相対度数のくらべ方・確率（標準） ③ 見積もり・グラフ（応用）
   nyushi 入試レベル ………… ① ② ③
   どの小単元にも，最後に「応用・入試」を 1 枚。ID の番号は x。
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'shiryo';
  const K = { sp: 16 }, M = { sp: 22 }, V = { sp: 30 }, E = { sp: 36 }, X = { sp: 12 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));

  /* ---------- 代表値（平均など） ---------- */
  P('daihyo', 1, {
    name: '代表値 ①　平均値・中央値・最頻値・範囲（基本）', title: '代表値 ①',
    memo: '平均値・中央値・最頻値・範囲を求める → 度数の表から最頻値と範囲を読む。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: [['shiryo_stats', { sp: 11 }], ['shiryo_stats', { sp: 11 }], ['shiryo_stats', { sp: 11 }], ['shiryo_stats', { sp: 11 }], ['shiryo_x_mode_range', { sp: 4 }], ['shiryo_x_mode_range', { sp: 4 }]] },
    ],
  });
  P('daihyo', 2, {
    name: '代表値 ②　度数の表と代表値の使い分け（標準）', title: '代表値 ②',
    memo: '度数の表から平均値・中央値・最頻値 → 中央値がふくまれる階級 → 場面に合う代表値を選ぶ。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: [['shiryo_x_disc_table', M], ['shiryo_x_disc_table', M], ['shiryo_x_median_class', M], ['shiryo_x_median_class', M], ['shiryo_x_which_rep', V], ['shiryo_x_which_rep', V]] },
    ],
  });
  P('daihyo', 3, {
    name: '代表値 ③　平均の応用・極端な値（応用）', title: '代表値 ③',
    memo: '合わせた平均・度数分布表の平均値 → 極端な値と代表値 → 平均値と上位半分。大問は，2 人の記録をくらべる。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shiryo_avg_weight', V], ['shiryo_ap_meanfreq', M], ['shiryo_x_outlier_rep', V], ['shiryo_x_above_mean', { sp: 40 }]] },
      { block: 'shiryo_x_b_select' },
    ],
  });
  P('daihyo', 'x', {
    name: '代表値　応用・入試', title: '代表値　応用・入試',
    memo: '応用：1 人の得点を加える問題。入試：未知数をふくむデータ・読めない度数・1 人加わったときの変化。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shiryo_x_ex_mode_median', V], ['shiryo_x_ex_two_values', E]] },
      { block: 'shiryo_ex_unknown' },
      { block: 'shiryo_ex_join' },
    ],
  });

  /* ---------- 度数分布・ヒストグラム ---------- */
  P('dosu', 1, {
    name: '度数分布・ヒストグラム ①　表の読み方・整理（基本）', title: '度数分布 ①',
    memo: '階級の幅・階級値 → データを表に整理する → ヒストグラムから読む → 度数折れ線。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: [['shiryo_x_class_read', M], ['shiryo_x_class_read', M], ['shiryo_x_tally', M], ['shiryo_x_hist_count', M], ['shiryo_x_polygon', M]] },
    ],
  });
  P('dosu', 2, {
    name: '度数分布・ヒストグラム ②　表と累積度数（基本・標準）', title: '度数分布 ②',
    memo: '度数分布表の空欄をうめる → 累積度数を書き入れる。大問は，ヒストグラムの読み取り。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shiryo_freq_table', M], ['shiryo_x_cumfreq', M]] },
      { block: 'shiryo_hist_read' },
    ],
  });
  P('dosu', 'x', {
    name: '度数分布・ヒストグラム　応用・入試', title: '度数分布　応用・入試',
    memo: '標準：度数分布表の空欄。入試：2 つの度数を考える・階級の幅を変えたときの最頻値。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shiryo_freq_table', M], ['shiryo_x_ex_freq_unknown', E]] },
      { block: 'shiryo_ex_bins' },
    ],
  });

  /* ---------- 相対度数・確率 ---------- */
  P('soutai', 1, {
    name: '相対度数・確率 ①　相対度数（基本・標準）', title: '相対度数・確率 ①',
    memo: '相対度数を求める → 相対度数の表から度数・人数を求める → 累積相対度数の表を読む。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: [['shiryo_relfreq', M], ['shiryo_relfreq', M], ['shiryo_relfreq', M], ['shiryo_x_rel_to_freq', M], ['shiryo_x_rel_to_freq', M], ['shiryo_x_cumrel_read', M], ['shiryo_x_cumrel_read', M]] },
    ],
  });
  P('soutai', 2, {
    name: '相対度数・確率 ②　くらべ方・多数回の実験と確率（標準）', title: '相対度数・確率 ②',
    memo: '相対度数で 2 つの集団をくらべる → 多数回の実験と確率 → 確率の意味。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: [['shiryo_ap_relcmp', V], ['shiryo_ap_relcmp', V], ['shiryo_prob', M], ['shiryo_prob', M], ['shiryo_x_prob_meaning', M], ['shiryo_x_prob_meaning', M]] },
    ],
  });
  P('soutai', 3, {
    name: '相対度数・確率 ③　見積もり・合わせた相対度数（応用）', title: '相対度数・確率 ③',
    memo: '相対度数から確率と回数を見積もる → 2 つの組を合わせた相対度数。大問は，度数折れ線で 2 つの学年をくらべる。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shiryo_ap_estimate', V], ['shiryo_ap_estimate', V], ['shiryo_x_rel_merge', V], ['shiryo_x_rel_merge', V]] },
      { block: 'shiryo_x_b_relpoly' },
    ],
  });
  P('soutai', 'x', {
    name: '相対度数・確率　応用・入試', title: '相対度数・確率　応用・入試',
    memo: '応用：見積もり・合わせた相対度数。入試：人数のちがう 2 つの組をくらべる・確率からゲームを選ぶ。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shiryo_ap_estimate', V], ['shiryo_x_rel_merge', V]] },
      { block: 'shiryo_ex_two_class' },
      { block: 'shiryo_ex_cap_game' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　未知数・度数の条件・累積度数', title: 'データの活用　入試レベル ①',
    memo: '最頻値と中央値の条件から 2 つの度数を考える。大問は，未知数をふくむデータ・累積度数の表。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shiryo_x_ex_freq_unknown', E]] },
      { block: 'shiryo_ex_unknown' },
      { block: 'shiryo_ex_cumrel' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　1 人加わる・誤りを直す・階級の幅', title: 'データの活用　入試レベル ②',
    memo: '2 つの値を決める問題。大問は，1 人加わる・誤った得点を直す・階級の幅を変える。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shiryo_x_ex_two_values', E]] },
      { block: 'shiryo_ex_join' },
      { block: 'shiryo_x_exb_misrecord' },
      { block: 'shiryo_ex_bins' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　表の読み取り・読めない度数・加わった人の得点', title: 'データの活用　入試レベル ③',
    memo: '2 つの度数分布表から正しいことを選ぶ。大問は，読めない度数・加わった人の得点。',
    blocks: [
      { block: 'shiryo_ex_claims' },
      { block: 'shiryo_ex_missing2' },
      { block: 'shiryo_x_exb_join_all' },
    ],
  });
})();
