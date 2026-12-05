/* ================================================================
   基礎がため 中1：平面図形 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ（＋ しあげ：もとの単元の基本問題）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso1', SUB = 'heimen';
  const SHIAGE = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '基礎がため 中1・平面図形' }, o));

  P(1, { name: '平面図形 ステップ①　直線・線分と記号', title: '平面図形 ステップ①　直線・線分と記号', units: ['heimen'],
    memo: '直線・線分・半直線 → 平行・垂直・弧の記号。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso1_heimen_line' }, { block: 'kiso1_heimen_symbol' }] });

  P(2, { name: '平面図形 ステップ②　角と円の用語', title: '平面図形 ステップ②　角と円の用語', units: ['heimen'],
    memo: '角の記号 ∠（頂点はまん中の文字）→ 弧・弦・中心角。',
    blocks: [{ block: 'kiso1_heimen_angle' }, { block: 'kiso1_heimen_term' }] });

  P(3, { name: '平面図形 ステップ③　円周と円の面積', title: '平面図形 ステップ③　円周と円の面積', units: ['heimen'],
    memo: '円周の長さ（直径 × π）→ 円の面積（半径 × 半径 × π）。',
    blocks: [{ block: 'kiso1_heimen_circum' }, { block: 'kiso1_heimen_area' }] });

  P(4, { name: '平面図形 ステップ④　おうぎ形', title: '平面図形 ステップ④　おうぎ形', units: ['heimen'],
    memo: 'おうぎ形の弧の長さ（円周 × 中心角/360）→ おうぎ形の面積（円の面積 × 中心角/360）。',
    blocks: [{ block: 'kiso1_heimen_sector_arc' }, { block: 'kiso1_heimen_sector_area' }] });

  P(5, { name: '平面図形 ステップ⑤　図形の移動と作図', title: '平面図形 ステップ⑤　図形の移動と作図', units: ['heimen'],
    memo: '移動の名前（平行・回転・対称）→ 垂直二等分線の作図（手順の穴うめ → 作図）。',
    blocks: [{ block: 'kiso1_heimen_idou' }, { block: 'kiso1_heimen_sakuzu' }] });
})();
