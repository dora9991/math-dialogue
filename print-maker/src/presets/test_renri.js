/* ================================================================
   中2　連立方程式 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：解く（加減法・代入法）→ いろいろな連立方程式 → 利用（文章題）→ 最後に入試レベル
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_renri_A', kind: 'test', unit: 'renri',
    name: '連立方程式　単元テスト A', title: '連立方程式　単元テスト',
    memo: '計算をしっかり。文章題は代金・2 つの数・速さ・2 けたの数・じゃんけん。最後は鉄橋とトンネルを通る列車。',
    blocks: [
      { items: [['renri_check', 4], ['renri_x_natsol', 4]] },
      { items: [['renri_kagen', 4], ['renri_kagen', 4], ['renri_kagen', 4], ['renri_kagen', 4], ['renri_kagen', 4], ['renri_dainyu', 4], ['renri_dainyu', 4]] },
      { items: [['renri_paren', 4], ['renri_frac', 4], ['renri_abc', 4]] },
      { items: [['renri_param', 5]] },
      { items: [['renri_x_siki', 4], ['renri_word_price', 5], ['renri_x_twonum', 4]] },
      { items: [['renri_word_speed', 6, { sp: 30 }], ['renri_word_digits', 6, { sp: 30 }], ['renri_x_janken', 6, { sp: 30 }]] },
      { block: 'renri_ex_train', pts: [7, 4, 5] },
    ],
  });

  PRESET({
    id: 'test_renri_B', kind: 'test', unit: 'renri',
    name: '連立方程式　単元テスト B', title: '連立方程式　単元テスト',
    memo: '移項して整理する式もふくむ。文章題は過不足・食塩水・同じ解をもつ連立方程式。最後は団体割引の入館料。',
    blocks: [
      { items: [['renri_check', 4], ['renri_x_natsol', 4]] },
      { items: [['renri_kagen', 4], ['renri_kagen', 4], ['renri_kagen', 4], ['renri_kagen', 4], ['renri_dainyu', 4], ['renri_dainyu', 4], ['renri_dainyu', 4]] },
      { items: [['renri_x_seiri', 5], ['renri_frac', 5], ['renri_abc', 5]] },
      { items: [['renri_x_siki', 4, { sp: 12 }], ['renri_x_buy2', 5, { sp: 18 }], ['renri_x_twonum', 5, { sp: 18 }]] },
      { items: [['renri_x_samesol', 6, { sp: 30 }], ['renri_x_kabusoku', 6, { sp: 30 }], ['renri_word_salt', 6, { sp: 30 }]] },
      { block: 'renri_x_ex_b_group', pts: [5, 7, 5] },
    ],
  });

  PRESET({
    id: 'test_renri_C', kind: 'test', unit: 'renri',
    name: '連立方程式　単元テスト C', title: '連立方程式　単元テスト',
    memo: '文章題を多めに。峠道の往復・定価と割引き・商と余り，列車のすれちがいと追いこし。最後は 3 けたの自然数。',
    blocks: [
      { items: [['renri_check', 5], ['renri_x_natsol', 5]] },
      { items: [['renri_kagen', 4], ['renri_kagen', 4], ['renri_kagen', 4], ['renri_kagen', 4], ['renri_dainyu', 5], ['renri_dainyu', 5]] },
      { items: [['renri_paren', 5], ['renri_frac', 5], ['renri_x_seiri', 5]] },
      { items: [['renri_param', 5, { sp: 16 }], ['renri_x_siki', 4, { sp: 12 }], ['renri_word_price', 5, { sp: 18 }]] },
      { block: 'renri_x_b_trains', pts: [3, 5, 4] },
      { items: [['renri_x_hill', 6, { sp: 22 }], ['renri_x_teika', 6, { sp: 22 }], ['renri_x_seisu', 6, { sp: 20 }], ['renri_x_ex_digits3', 5, { sp: 26 }]] },
    ],
  });
})();
