/* ================================================================
   中2　確率 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：確率の意味・場合の数 → さいころ・硬貨 → 玉・カード・くじ → 並び方・選び方 → 応用 → 入試レベルの大問
   ================================================================ */
(() => {
  'use strict';
  const ASK = '次の問いに答えなさい。';

  PRESET({
    id: 'test_kakuritsu_A', kind: 'test', unit: 'kakuritsu',
    name: '確率　単元テスト A', title: '確率　単元テスト',
    memo: '標準的な構成。応用は方程式との融合・0 のカード・プレゼント交換（席がえ），最後は硬貨で階段を上がる大問。',
    blocks: [
      { items: [['kakuritsu_x_meaning', 5], ['kakuritsu_x_count', 5]], instr: ASK },
      { items: [['kakuritsu_dice1', 5], ['kakuritsu_dice1', 5]] },
      { items: [['kakuritsu_coin', 5], ['kakuritsu_bag1', 5], ['kakuritsu_x_card1', 5], ['kakuritsu_x_card1', 5]] },
      { items: [['kakuritsu_dice2', 4], ['kakuritsu_dice2', 4]] },
      { items: [['kakuritsu_draw2', 5, { sp: 22 }], ['kakuritsu_x_two_bags', 5, { sp: 20 }], ['kakuritsu_x_line', 5, { sp: 22 }]] },
      { items: [['kakuritsu_kuji', 4, { sp: 24 }]] },
      { items: [['kakuritsu_x_dice_eq', 6, { sp: 22 }]] },
      { items: [['kakuritsu_x_cards0', 7, { sp: 24 }], ['kakuritsu_x_present', 7, { sp: 26 }]] },
      { block: 'kakuritsu_x_ex_stairs', pts: [3, 5, 5] },
    ],
  });

  PRESET({
    id: 'test_kakuritsu_B', kind: 'test', unit: 'kakuritsu',
    name: '確率　単元テスト B', title: '確率　単元テスト',
    memo: '図形の問題が多め。くじの順番（3 人）の大問，じゃんけん，四角形の点から三角形，最後は正六角形の頂点を動く 2 点。',
    blocks: [
      { items: [['kakuritsu_x_meaning', 5], ['kakuritsu_x_count', 5]], instr: ASK },
      { items: [['kakuritsu_dice1', 5], ['kakuritsu_dice1', 5]] },
      { items: [['kakuritsu_coin', 5], ['kakuritsu_bag1', 5], ['kakuritsu_x_card1', 5], ['kakuritsu_x_card1', 5]] },
      { items: [['kakuritsu_dice2', 4], ['kakuritsu_dice2', 4]] },
      { items: [['kakuritsu_cards2', 5, { sp: 22 }], ['kakuritsu_x_two_bags', 5, { sp: 20 }]] },
      { block: 'kakuritsu_x_big_kuji3', pts: [3, 4, 4] },
      { items: [['kakuritsu_janken', 6, { sp: 24 }]] },
      { items: [['kakuritsu_x_compare', 5, { sp: 20 }], ['kakuritsu_x_square_pts', 7, { sp: 20 }]] },
      { block: 'kakuritsu_x_ex_hex_move', pts: [4, 4, 5] },
    ],
  });

  PRESET({
    id: 'test_kakuritsu_C', kind: 'test', unit: 'kakuritsu',
    name: '確率　単元テスト C', title: '確率　単元テスト',
    memo: '説明する問題をふくむ。ゲームが公平かを確率で判断する大問，さいころと座標・硬貨の金額，最後は座標平面の三角形と格子点。',
    blocks: [
      { items: [['kakuritsu_x_meaning', 5], ['kakuritsu_x_count', 5]], instr: ASK },
      { items: [['kakuritsu_dice1', 5], ['kakuritsu_dice1', 5]] },
      { items: [['kakuritsu_coin', 5], ['kakuritsu_bag1', 5], ['kakuritsu_x_card1', 5], ['kakuritsu_x_card1', 5]] },
      { items: [['kakuritsu_dice2', 5], ['kakuritsu_dice2', 5]] },
      { items: [['kakuritsu_draw2', 5, { sp: 22 }], ['kakuritsu_x_line', 5, { sp: 22 }]] },
      { block: 'kakuritsu_x_big_game', pts: [3, 3, 5] },
      { items: [['kakuritsu_dice_coord', 5, { sp: 20 }]] },
      { items: [['kakuritsu_x_cards3', 5, { sp: 24 }], ['kakuritsu_x_coin_money', 5, { sp: 24 }]] },
      { block: 'kakuritsu_x_ex_lattice', pts: [4, 5, 5] },
    ],
  });
})();
