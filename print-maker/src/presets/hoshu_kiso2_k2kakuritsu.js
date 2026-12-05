/* ================================================================
   基礎がため 中2：確率 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso2', SUB = 'kakuritsu';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中2・確率' }, o));

  P(1, { name: '確率 ステップ①　確率の求め方', title: '確率 ステップ①　確率の求め方', units: ['kakuritsu'],
    memo: '確率 ＝ あてはまる場合の数 ÷ 全部の場合の数（袋の玉）→ 約分した形で答える → しあげ。',
    blocks: [{ block: 'kiso2_kakuritsu_basic' }, { block: 'kiso2_kakuritsu_reduce' }, { block: 'kiso2_kakuritsu_shiage1' }] });

  P(2, { name: '確率 ステップ②　さいころ 1 個と硬貨', title: '確率 ステップ②　さいころ 1 個と硬貨', units: ['kakuritsu'],
    memo: 'さいころ 1 個の確率 → 硬貨を 2 回投げる（樹形図）→ しあげ。',
    blocks: [{ block: 'kiso2_kakuritsu_dice1' }, { block: 'kiso2_kakuritsu_coin2' }, { block: 'kiso2_kakuritsu_shiage2' }] });

  P(3, { name: '確率 ステップ③　樹形図と表', title: '確率 ステップ③　樹形図と表', units: ['kakuritsu'],
    memo: '硬貨を 3 回投げる（樹形図）→ さいころ 2 個の目の和（36 通りの表）。',
    blocks: [{ block: 'kiso2_kakuritsu_coin3' }, { block: 'kiso2_kakuritsu_dice2_sum' }] });

  P(4, { name: '確率 ステップ④　さいころ 2 個と玉', title: '確率 ステップ④　さいころ 2 個と玉', units: ['kakuritsu'],
    memo: 'さいころ 2 個の目の積（36 通りの表）→ 玉を 2 回，もどさないで引く（樹形図）。',
    blocks: [{ block: 'kiso2_kakuritsu_dice2_prod' }, { block: 'kiso2_kakuritsu_ball2' }] });

  P(5, { name: '確率 ステップ⑤　起こらない確率', title: '確率 ステップ⑤　起こらない確率', units: ['kakuritsu'],
    memo: '起こらない確率 ＝ 1 − 起こる確率 → 「少なくとも 1 回」の確率 → しあげ。',
    blocks: [{ block: 'kiso2_kakuritsu_not' }, { block: 'kiso2_kakuritsu_atleast' }, { block: 'kiso2_kakuritsu_shiage5' }] });
})();
