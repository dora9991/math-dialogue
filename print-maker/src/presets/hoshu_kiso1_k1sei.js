/* ================================================================
   基礎がため 中1：正負の数 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（もとの単元の基本問題 4〜6 問）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso1', SUB = 'sei';
  const SHIAGE = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中1・正負の数' }, o));

  P(1, { name: '正負の数 ステップ①　たし算', title: '正負の数 ステップ①　たし算', units: ['sei'],
    memo: '同じ符号のたし算 → ちがう符号のたし算 → しあげ。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso1_sei_add_same' }, { block: 'kiso1_sei_add_diff' }, { instr: SHIAGE, grid: 2, items: rep('sei_add', 4, { sp: 6 }) }] });
})();
