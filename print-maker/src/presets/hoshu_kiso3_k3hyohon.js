/* ================================================================
   基礎がため 中3：標本調査 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso3', SUB = 'hyohon';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '基礎がため 中3・標本調査', units: ['hyohon'] }, o));

  P(1, { name: '標本調査 ステップ①　調査の種類と用語', title: '標本調査 ステップ①　調査の種類と用語',
    memo: '全数調査か標本調査か → 母集団・標本・標本の大きさ（標本の選び方をふくむ）。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso3_hyohon_kind' }, { block: 'kiso3_hyohon_terms' }] });
  P(2, { name: '標本調査 ステップ②　全体の数の推定', title: '標本調査 ステップ②　全体の数の推定',
    memo: '標本の割合から全体の数を推定する（比例式）→ 印をつけてもどす方法（池の魚の数）。ステップ 2 つにじっくり取り組む。',
    blocks: [{ block: 'kiso3_hyohon_ratio' }, { block: 'kiso3_hyohon_fish' }] });
})();
