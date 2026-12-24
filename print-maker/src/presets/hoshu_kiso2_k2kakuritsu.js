/* ================================================================
   基礎がため 中2：確率 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ。図（樹形図・表）があるので，しあげは付けない。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso2', SUB = 'kakuritsu';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '基礎がため 中2・確率' }, o));

  P(1, { name: '確率 ステップ①　確率の求め方と約分', title: '確率 ステップ①　確率の求め方と約分', units: ['kakuritsu'],
    memo: '確率 ＝ あてはまる場合の数 ÷ 全部の場合の数（袋の玉）→ くじで，約分した形で答える。',
    blocks: [{ block: 'kiso2_kakuritsu_basic' }, { block: 'kiso2_kakuritsu_reduce' }] });

  P(2, { name: '確率 ステップ②　さいころと硬貨', title: '確率 ステップ②　さいころと硬貨', units: ['kakuritsu'],
    memo: 'さいころ 1 個の確率（0 と 1 もふくむ）→ 硬貨を 2 回投げる（樹形図）。',
    blocks: [{ block: 'kiso2_kakuritsu_dice1' }, { block: 'kiso2_kakuritsu_coin2' }] });

  P(3, { name: '確率 ステップ③　樹形図と起こらない確率', title: '確率 ステップ③　樹形図と起こらない確率', units: ['kakuritsu'],
    memo: '硬貨を 3 回投げる（樹形図）→ 起こらない確率 ＝ 1 − 起こる確率。',
    blocks: [{ block: 'kiso2_kakuritsu_coin3' }, { block: 'kiso2_kakuritsu_not' }] });

  P(4, { name: '確率 ステップ④　表と組の数え方', title: '確率 ステップ④　表と組の数え方', units: ['kakuritsu'],
    memo: 'さいころ 2 個の目の和（36 通りの表）→ 同時に 2 個取り出す（組を書き出して数える）。',
    blocks: [{ block: 'kiso2_kakuritsu_dice2_sum' }, { block: 'kiso2_kakuritsu_pair' }] });

  P(5, { name: '確率 ステップ⑤　玉と少なくとも', title: '確率 ステップ⑤　玉と少なくとも', units: ['kakuritsu'],
    memo: '玉を 2 回，もどさないで引く（樹形図）→「少なくとも 1 回」の確率。',
    blocks: [{ block: 'kiso2_kakuritsu_ball2' }, { block: 'kiso2_kakuritsu_atleast' }] });
})();
