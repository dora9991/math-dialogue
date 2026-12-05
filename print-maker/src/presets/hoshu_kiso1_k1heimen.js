/* ================================================================
   基礎がため 中1：平面図形 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（もとの単元の基本問題）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso1', SUB = 'heimen';
  const SHIAGE = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中1・平面図形' }, o));

  P(1, { name: '平面図形 ステップ①　直線・線分と記号', title: '平面図形 ステップ①　直線・線分と記号', units: ['heimen'],
    memo: '直線・線分・半直線 → 平行・垂直・弧の記号 。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso1_heimen_line' }, { block: 'kiso1_heimen_symbol' }] });
  /*@@END@@*/
})();
