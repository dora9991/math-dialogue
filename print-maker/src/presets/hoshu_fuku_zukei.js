/* ================================================================
   小学校の復習：図形（面積・体積・角）— 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'fuku', SUB = 'zukei';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '小学校の復習・図形' }, o));

  P(1, { name: '図形 ①　面積', title: '図形 ①　面積',
    memo: '長方形・平行四辺形の面積。',
    blocks: [{ block: 'fuku_zukei_menseki_heiko' }] });
})();
