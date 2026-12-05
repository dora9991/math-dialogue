/* ================================================================
   基礎がため 中1：平面図形 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ（＋ しあげ：もとの単元の基本問題）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso1', SUB = 'heimen';
  const SHIAGE = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中1・平面図形' }, o));

  P(1, { name: '平面図形 ステップ①　直線・線分と記号', title: '平面図形 ステップ①　直線・線分と記号', units: ['heimen'],
    memo: '直線・線分・半直線 → 平行・垂直・弧の記号。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso1_heimen_line' }, { block: 'kiso1_heimen_symbol' }] });

  P(2, { name: '平面図形 ステップ②　角と円の用語', title: '平面図形 ステップ②　角と円の用語', units: ['heimen'],
    memo: '角の記号 ∠ と角の大きさ → 弧・弦・中心角。',
    blocks: [{ block: 'kiso1_heimen_angle' }, { block: 'kiso1_heimen_term' }] });

  P(3, { name: '平面図形 ステップ③　円周と円の面積', title: '平面図形 ステップ③　円周と円の面積', units: ['heimen'],
    memo: '円周の長さ → 円の面積 → しあげ。',
    blocks: [{ block: 'kiso1_heimen_circum' }, { block: 'kiso1_heimen_area' }, { instr: SHIAGE, grid: 1, items: [['heimen_circle', { sp: 12 }], ['heimen_circle', { sp: 12 }]] }] });

  P(4, { name: '平面図形 ステップ④　おうぎ形', title: '平面図形 ステップ④　おうぎ形', units: ['heimen'],
    memo: 'おうぎ形の弧の長さ → おうぎ形の面積 → しあげ。',
    blocks: [{ block: 'kiso1_heimen_sector_arc' }, { block: 'kiso1_heimen_sector_area' }, { instr: SHIAGE, grid: 1, items: [['heimen_sector', { sp: 14 }]] }] });
})();
