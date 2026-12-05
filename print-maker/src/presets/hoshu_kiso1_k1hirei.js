/* ================================================================
   基礎がため 中1：比例と反比例 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（もとの単元の基本問題）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso1', SUB = 'hirei';
  const SHIAGE = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中1・比例と反比例' }, o));

  P(1, { name: '比例と反比例 ステップ①　座標', title: '比例と反比例 ステップ①　座標', units: ['hirei'],
    memo: '点の座標を読む → 点を座標平面にかき入れる。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso1_hirei_coord_read' }, { block: 'kiso1_hirei_coord_plot' }] });

  P(2, { name: '比例と反比例 ステップ②　比例の式', title: '比例と反比例 ステップ②　比例の式', units: ['hirei'],
    memo: '比例定数 a を求める → 式に代入して x，y を求める → しあげ。',
    blocks: [{ block: 'kiso1_hirei_prop_a' }, { block: 'kiso1_hirei_prop_eval' }, { instr: SHIAGE, grid: 1, items: [['hirei_eq_prop', { sp: 8 }], ['hirei_eval', { sp: 8 }]] }] });

  P(3, { name: '比例と反比例 ステップ③　比例の表とグラフ', title: '比例と反比例 ステップ③　比例の表とグラフ', units: ['hirei'],
    memo: '比例の表をうめる → 比例のグラフをかく。',
    blocks: [{ block: 'kiso1_hirei_prop_table' }, { block: 'kiso1_hirei_graph_draw' }] });

  P(4, { name: '比例と反比例 ステップ④　グラフと反比例の式', title: '比例と反比例 ステップ④　グラフと反比例の式', units: ['hirei'],
    memo: 'グラフから比例の式を求める → 反比例の式 y=a/x → しあげ。',
    blocks: [{ block: 'kiso1_hirei_graph_read' }, { block: 'kiso1_hirei_inv_a' }, { instr: SHIAGE, grid: 1, items: [['hirei_eq_inv', { sp: 8 }]] }] });

  P(5, { name: '比例と反比例 ステップ⑤　反比例の表と変域', title: '比例と反比例 ステップ⑤　反比例の表と変域', units: ['hirei'],
    memo: '反比例の表をうめる → 比例の変域 → しあげ。',
    blocks: [{ block: 'kiso1_hirei_inv_table' }, { block: 'kiso1_hirei_range' }, { instr: SHIAGE, grid: 1, items: [['hirei_eval', { sp: 8 }]] }] });
})();
