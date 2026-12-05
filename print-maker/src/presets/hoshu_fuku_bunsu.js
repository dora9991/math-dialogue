/* ================================================================
   小学校の復習：分数の計算 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2〜3 つ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'fuku', SUB = 'bunsu';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '小学校の復習・分数の計算' }, o));

  P(1, { name: '分数の計算 ①　分母のちがう分数のたし算', title: '分数の計算 ①　通分してたす',
    memo: '（見本）通分のしかたを，ポイントと例で確かめてから練習。',
    blocks: [{ block: 'fuku_bunsu_add_tsubun' }] });
})();
