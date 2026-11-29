/* ================================================================
   中1　方程式 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：方程式と解・等式の性質 → 移項して解く → かっこ・小数・分数・比例式 → 解から文字の値・立式
          → 文章題 → 最後に入試レベル
   ================================================================ */
(() => {
  'use strict';
  const W = { sp: 28 };          /* 文章題の答えの欄 */

  PRESET({
    id: 'test_hou_A', kind: 'test', unit: 'hou',
    name: '方程式　単元テスト A', title: '方程式　単元テスト',
    memo: '計算をしっかり。文章題は代金・年齢・速さ（追いつく・出会う）・食塩水。最後は解が自然数になる文字の値。',
    blocks: [
      { items: [['hou_solution_check', 3], ['hou_x_check', 4], ['hou_x_property', 5]] },
      { items: [['hou_basic', 3], ['hou_basic', 3], ['hou_two_step', 3], ['hou_two_step', 3], ['hou_two_step', 3], ['hou_x_iko', 3], ['hou_x_iko', 3], ['hou_x_iko', 3]] },
      { items: [['hou_transposition', 4], ['hou_paren', 4], ['hou_decimal', 4], ['hou_x_frac2', 4], ['hou_fraction', 4], ['hou_ratio', 4]] },
      { items: [['hou_x_tateru', 4, { sp: 12 }], ['hou_find_const', 5, { sp: 16 }]] },
      { items: [['hou_word_price', 6, W], ['hou_word_age', 6, W], ['hou_word_speed', 7, W], ['hou_ap_salt', 7, W]] },
      { items: [['hou_x_ex_natural', 5, { sp: 30 }]] },
    ],
  });

  PRESET({
    id: 'test_hou_B', kind: 'test', unit: 'hou',
    name: '方程式　単元テスト B', title: '方程式　単元テスト',
    memo: '分数のひき算・比例式もふくむ。文章題は過不足・往復の時間・2 けたの自然数・原価と定価。最後は父と子の年齢（解が負のときの読みとり）。',
    blocks: [
      { items: [['hou_solution_check', 3], ['hou_x_check', 5], ['hou_x_property', 4]] },
      { items: [['hou_basic', 3], ['hou_two_step', 3], ['hou_two_step', 3], ['hou_x_iko', 3], ['hou_x_iko', 3], ['hou_x_iko', 3], ['hou_basic', 3]] },
      { items: [['hou_transposition', 4], ['hou_paren', 4], ['hou_x_frac2', 4], ['hou_fraction', 4], ['hou_ratio', 4]] },
      { items: [['hou_x_tateru', 4, { sp: 12 }], ['hou_find_const', 5, { sp: 16 }]] },
      { items: [['hou_word_distribute', 6, W], ['hou_ap_roundtrip', 7, W], ['hou_ap_digits', 6, W], ['hou_word_percent', 7, W]] },
      { block: 'hou_x_ex_b_age', pts: [3, 4, 5] },
    ],
  });

  PRESET({
    id: 'test_hou_C', kind: 'test', unit: 'hou',
    name: '方程式　単元テスト C', title: '方程式　単元テスト',
    memo: '文章題は過不足・定価と値引き・電車が橋をわたる。最後は追いついたあと折り返して出会う速さの大問。',
    blocks: [
      { items: [['hou_solution_check', 3], ['hou_x_check', 4], ['hou_x_property', 5]] },
      { items: [['hou_basic', 3], ['hou_basic', 3], ['hou_two_step', 3], ['hou_two_step', 3], ['hou_x_iko', 3], ['hou_x_iko', 3], ['hou_x_iko', 3], ['hou_two_step', 3]] },
      { items: [['hou_transposition', 4], ['hou_paren', 4], ['hou_decimal', 4], ['hou_x_frac2', 4], ['hou_fraction', 4], ['hou_ratio', 3]] },
      { items: [['hou_x_tateru', 4, { sp: 12 }], ['hou_find_const', 6, { sp: 16 }]] },
      { items: [['hou_word_distribute', 5, W], ['hou_ap_sale', 7, W], ['hou_ap_train', 7, W]] },
      { block: 'hou_x_ex_b_meet', pts: [5, 2, 5] },
    ],
  });
})();
