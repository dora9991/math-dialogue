/* ================================================================
   中3　標本調査 — 演習プリント（小単元ごと）
   kihon  標本調査の考え方 …… ① 全数調査・標本調査・用語（基本） ② 標本の選び方（標準）
   suitei 標本から推定する …… ① 割合から推定（基本） ② 平均・学年ごとの標本（標準） ③ 玉・魚・工場（応用）
   nyushi 入試レベル ………… ① ②
   どの小単元にも，最後に「応用・入試」を 1 枚（入試レベルの generator はすべて「推定」の内容なので suitei に入れる）。
   ================================================================ */
(() => {
  'use strict';
  const U = 'hyohon';
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));

  /* ---------- 標本調査の考え方 ---------- */
  P('kihon', 1, {
    name: '標本調査の考え方 ①　全数調査・標本調査・用語（基本）', title: '標本調査の考え方 ①',
    memo: '全数調査か標本調査か → その理由 → 母集団・標本・標本の大きさ → 用語の穴うめ。',
    blocks: [
      { items: [['hyohon_kind', { sp: 14 }], ['hyohon_kind', { sp: 14 }]] },
      { instr: '次の問いに答えなさい。', items: [['hyohon_x_reason_pick', { sp: 14 }], ['hyohon_x_reason_pick', { sp: 14 }], ['hyohon_terms', { sp: 14 }], ['hyohon_terms', { sp: 14 }], ['hyohon_x_def_fill', { sp: 12 }], ['hyohon_x_def_fill', { sp: 12 }]] },
    ],
  });
  P('kihon', 2, {
    name: '標本調査の考え方 ②　標本の選び方（標準）', title: '標本調査の考え方 ②',
    memo: '無作為に抽出する方法を選ぶ → 乱数表で番号を選ぶ → 適切でない選び方の理由を説明する。',
    blocks: [
      { items: [['hyohon_method', { sp: 12 }], ['hyohon_method', { sp: 12 }]] },
      { instr: '次の問いに答えなさい。', items: [['hyohon_x_random_table', { sp: 14 }], ['hyohon_x_random_table', { sp: 14 }], ['hyohon_x_bad_method', { sp: 24 }], ['hyohon_x_bad_method', { sp: 24 }], ['hyohon_x_bad_method', { sp: 24 }]] },
    ],
  });

  P('kihon', 'x', {
    name: '標本調査の考え方　応用・入試', title: '標本調査の考え方　応用・入試',
    memo: '標準の発展：標本の選び方・理由の説明。応用：標本調査についての正しい説明を選び，正しくないものを説明する。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hyohon_x_random_table', { sp: 14 }], ['hyohon_x_bad_method', { sp: 24 }], ['hyohon_x_true_false', { sp: 26 }], ['hyohon_x_true_false', { sp: 26 }], ['hyohon_x_bad_method', { sp: 24 }]] },
    ],
  });

  /* ---------- 標本から推定する ---------- */
  P('suitei', 1, {
    name: '標本から推定する ①　標本の割合から推定する（基本）', title: '標本から推定する ①',
    memo: '標本の割合から全体の個数を推定する（不良品・百分率・比例式で白玉の数）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hyohon_x_defect', { sp: 24 }], ['hyohon_x_defect', { sp: 24 }], ['hyohon_x_rating', { sp: 26 }], ['hyohon_x_rating', { sp: 26 }], ['hyohon_ratio', { sp: 28 }], ['hyohon_ratio', { sp: 28 }], ['hyohon_ratio', { sp: 28 }]] },
    ],
  });
  P('suitei', 2, {
    name: '標本から推定する ②　平均・学年ごとの標本（標準）', title: '標本から推定する ②',
    memo: '標本の平均から総数を推定する → 学年ごとの標本から全校の人数を推定する → 標本の大きさと散らばり。大問は，じゃがいもの重さ。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hyohon_x_round_est', { sp: 26 }], ['hyohon_x_round_est', { sp: 26 }], ['hyohon_x_strata', { sp: 28 }], ['hyohon_x_strata', { sp: 28 }], ['hyohon_x_mean_spread', { sp: 28 }]] },
      { block: 'hyohon_estimate' },
    ],
  });
  P('suitei', 3, {
    name: '標本から推定する ③　玉・魚・度数分布（応用）', title: '標本から推定する ③',
    memo: '玉を加える・標本の大きさをくらべる・印をつけた魚。大問は，ヒストグラムからの推定・工場の製品検査。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hyohon_x_two_stage', { sp: 28 }], ['hyohon_x_compare_est', { sp: 30 }], ['hyohon_x_fish_round', { sp: 32 }]] },
      { block: 'hyohon_x_b_quality' },
      { block: 'hyohon_x_b_hist' },
    ],
  });

  P('suitei', 'x', {
    name: '標本から推定する　応用・入試', title: '標本から推定する　応用・入試',
    memo: '応用：玉の数・印をつけた魚。入試：加えた玉の個数・個数の差の条件。大問は，度数分布表から全体を推定する。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hyohon_x_two_stage', { sp: 30 }], ['hyohon_x_fish_round', { sp: 36 }], ['hyohon_x_ex_add_white', { sp: 30 }], ['hyohon_x_ex_diff', { sp: 30 }]] },
      { block: 'hyohon_ex', sp: [null, null, 24] },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　豆・玉・度数分布表', title: '標本調査　入試レベル ①',
    memo: '混ざった豆の粒数・加えた玉の個数。大問は，度数分布表から全体を推定する・未知の度数を平均値から求める。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hyohon_x_ex_beans', { sp: 30 }], ['hyohon_x_ex_add_white', { sp: 30 }]] },
      { block: 'hyohon_ex', sp: [null, null, 24] },
      { block: 'hyohon_x_exb_freq_xy' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　個数の差・魚・製品検査', title: '標本調査　入試レベル ②',
    memo: '個数の差の条件・玉を加えた推定。大問は，池の魚の数の推定・工場の製品検査。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hyohon_x_ex_diff', { sp: 30 }], ['hyohon_x_two_stage', { sp: 30 }]] },
      { block: 'hyohon_x_exb_capture' },
      { block: 'hyohon_x_b_quality' },
    ],
  });
})();
