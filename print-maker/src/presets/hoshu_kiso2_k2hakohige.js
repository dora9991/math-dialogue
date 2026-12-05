/* ================================================================
   基礎がため 中2：データの分布 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso2', SUB = 'hakohige';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中2・データの分布' }, o));

  P(1, { name: 'データの分布 ステップ①　中央値', title: 'データの分布 ステップ①　中央値',
    memo: '中央値（個数が奇数） → 中央値（個数が偶数） → しあげ。',
    blocks: [{ block: 'kiso2_hakohige_med_odd' }, { block: 'kiso2_hakohige_med_even' }, { block: 'kiso2_hakohige_shiage1' }] });

  P(2, { name: 'データの分布 ステップ②　四分位数（個数が偶数）', title: 'データの分布 ステップ②　四分位数（個数が偶数）',
    memo: '前半と後半に分ける → 四分位数（個数が偶数） → しあげ。',
    blocks: [{ block: 'kiso2_hakohige_split' }, { block: 'kiso2_hakohige_quart_even' }, { block: 'kiso2_hakohige_shiage2' }] });

  P(3, { name: 'データの分布 ステップ③　四分位数（個数が奇数）と四分位範囲', title: 'データの分布 ステップ③　四分位数（個数が奇数）と四分位範囲',
    memo: '四分位数（個数が奇数） → 範囲と四分位範囲 → しあげ。',
    blocks: [{ block: 'kiso2_hakohige_quart_odd' }, { block: 'kiso2_hakohige_range_iqr' }, { block: 'kiso2_hakohige_shiage3' }] });

  P(4, { name: 'データの分布 ステップ④　箱ひげ図を読む', title: 'データの分布 ステップ④　箱ひげ図を読む',
    memo: '箱ひげ図から 5 つの値を読む → 範囲と四分位範囲を求める。',
    blocks: [{ block: 'kiso2_hakohige_read' }, { block: 'kiso2_hakohige_read_range' }] });

  P(5, { name: 'データの分布 ステップ⑤　箱ひげ図をくらべる', title: 'データの分布 ステップ⑤　箱ひげ図をくらべる',
    memo: '2 つの箱ひげ図をくらべる → ヒストグラムと箱ひげ図（中央値のある階級）。',
    blocks: [{ block: 'kiso2_hakohige_compare' }, { block: 'kiso2_hakohige_hist' }] });
})();
