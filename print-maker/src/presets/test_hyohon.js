/* ================================================================
   中3　標本調査 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：全数調査と標本調査・用語 → 標本の選び方 → 推定（割合・平均） → 図表から推定する大問 → 応用 → 入試
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_hyohon_A', kind: 'test', unit: 'hyohon',
    name: '標本調査　単元テスト A', title: '標本調査　単元テスト',
    memo: '用語・選び方・推定をひと通り。大問はヒストグラムから推定。応用は玉を加える推定・正誤の説明，入試は 2 回の標本から加えた玉の数。',
    blocks: [
      { items: [['hyohon_kind', 5]] },
      { items: [['hyohon_terms', 6], ['hyohon_x_def_fill', 6], ['hyohon_x_reason_pick', 6]] },
      { items: [['hyohon_method', 5]] },
      { items: [['hyohon_x_random_table', 6], ['hyohon_x_bad_method', 7]] },
      { items: [['hyohon_x_defect', 6], ['hyohon_x_rating', 6], ['hyohon_x_round_est', 6]] },
      { block: 'hyohon_x_b_hist', pts: [5, 4, 5, 7] },
      { items: [['hyohon_x_two_stage', 8], ['hyohon_x_true_false', 7]] },
      { items: [['hyohon_x_ex_add_white', 5]] },
    ],
  });

  PRESET({
    id: 'test_hyohon_B', kind: 'test', unit: 'hyohon',
    name: '標本調査　単元テスト B', title: '標本調査　単元テスト',
    memo: '標本平均の散らばり（箱ひげ図）と製品検査の大問が中心。応用は標本の大きさがちがう推定・池の魚（四捨五入と理由），入試は重さから豆の粒数。',
    blocks: [
      { items: [['hyohon_kind', 5, { sp: 8 }]] },
      { items: [['hyohon_terms', 6], ['hyohon_x_def_fill', 6], ['hyohon_x_reason_pick', 6]] },
      { items: [['hyohon_method', 6, { sp: 8 }]] },
      { items: [['hyohon_x_random_table', 6], ['hyohon_x_mean_spread', 7, { sp: 24 }]] },
      { items: [['hyohon_x_defect', 6], ['hyohon_x_rating', 6, { sp: 12 }], ['hyohon_x_round_est', 5, { sp: 12 }]] },
      { block: 'hyohon_x_b_quality', pts: [6, 5, 6] },
      { items: [['hyohon_x_compare_est', 6, { sp: 24 }], ['hyohon_x_fish_round', 7, { sp: 24 }], ['hyohon_x_true_false', 6, { sp: 24 }]] },
      { items: [['hyohon_x_ex_beans', 5, { sp: 20 }]] },
    ],
  });

  PRESET({
    id: 'test_hyohon_C', kind: 'test', unit: 'hyohon',
    name: '標本調査　単元テスト C', title: '標本調査　単元テスト',
    memo: '選び方の説明と標本平均の散らばりを多めに。応用は玉・ビーズ・池の魚の推定（理由の説明つき），入試は度数分布表の未知の度数を平均値から求める大問。',
    blocks: [
      { items: [['hyohon_kind', 5, { sp: 8 }]] },
      { items: [['hyohon_terms', 6], ['hyohon_x_def_fill', 6], ['hyohon_x_reason_pick', 6]] },
      { items: [['hyohon_method', 6, { sp: 8 }]] },
      { items: [['hyohon_x_random_table', 6], ['hyohon_x_bad_method', 7, { sp: 24 }], ['hyohon_x_mean_spread', 7, { sp: 24 }]] },
      { items: [['hyohon_x_defect', 6], ['hyohon_x_rating', 6, { sp: 12 }]] },
      { items: [['hyohon_x_two_stage', 8], ['hyohon_x_compare_est', 7, { sp: 24 }], ['hyohon_x_fish_round', 8, { sp: 20 }]] },
      { block: 'hyohon_x_exb_freq_xy', pts: [5, 6, 5] },
    ],
  });
})();
