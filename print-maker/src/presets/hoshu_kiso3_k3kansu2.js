/* ================================================================
   基礎がため 中3：関数 y=ax² — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso3', SUB = 'kansu2';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '基礎がため 中3・関数 y=ax²', units: ['kansu2'] }, o));

  P(1, { name: '関数 y=ax² ステップ①　y の値と a の値', title: '関数 y=ax² ステップ①　y の値と a の値',
    memo: 'x の値から y の値を求める → x，y の値から a を求めて式をつくる。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso3_kansu2_val' }, { block: 'kiso3_kansu2_eqa' }] });
  P(2, { name: '関数 y=ax² ステップ②　表とグラフの開き方', title: '関数 y=ax² ステップ②　表とグラフの開き方',
    memo: '表をうめる → グラフの向き（上・下）と開き方（せまい・広い）。',
    blocks: [{ block: 'kiso3_kansu2_tab' }, { block: 'kiso3_kansu2_dir' }] });
  P(3, { name: '関数 y=ax² ステップ③　グラフから式・変域', title: '関数 y=ax² ステップ③　グラフから式・変域',
    memo: '放物線の図から式を求める → x の変域（0 をふくまない）から y の変域を求める。',
    blocks: [{ block: 'kiso3_kansu2_gr' }, { block: 'kiso3_kansu2_rng' }] });
  P(4, { name: '関数 y=ax² ステップ④　0 をふくむ変域・変化の割合', title: '関数 y=ax² ステップ④　0 をふくむ変域・変化の割合',
    memo: 'x の変域に 0 をふくむとき（最小値・最大値が 0）の y の変域 → 変化の割合。',
    blocks: [{ block: 'kiso3_kansu2_rng0' }, { block: 'kiso3_kansu2_rate' }] });
})();
