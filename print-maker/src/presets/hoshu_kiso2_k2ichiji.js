/* ================================================================
   基礎がため 中2：一次関数 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（ステップと同じ形の問題をまぜたもの）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso2', SUB = 'ichiji';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中2・一次関数' }, o));

  P(1, { name: '一次関数 ステップ①　式をつくる・x から y', title: '一次関数 ステップ①　式をつくる・x から y', units: ['ichiji'],
    memo: '文章から y=ax+b の式をつくる → x の値から y の値を求める → しあげ。',
    blocks: [{ block: 'kiso2_ichiji_word' }, { block: 'kiso2_ichiji_val' }, { block: 'kiso2_ichiji_shiage1' }] });

  P(2, { name: '一次関数 ステップ②　y から x・変化の割合', title: '一次関数 ステップ②　y から x・変化の割合', units: ['ichiji'],
    memo: 'y の値から x の値を求める → 表から変化の割合を求める → しあげ。',
    blocks: [{ block: 'kiso2_ichiji_inv' }, { block: 'kiso2_ichiji_rate' }, { block: 'kiso2_ichiji_shiage2' }] });

  P(3, { name: '一次関数 ステップ③　変化の割合・傾きと切片', title: '一次関数 ステップ③　変化の割合・傾きと切片', units: ['ichiji'],
    memo: '式から変化の割合と y の増加量を求める → 式から傾きと切片を読む → しあげ。',
    blocks: [{ block: 'kiso2_ichiji_coef' }, { block: 'kiso2_ichiji_sl' }, { block: 'kiso2_ichiji_shiage3' }] });

  P(4, { name: '一次関数 ステップ④　グラフから式・傾きと 1 点', title: '一次関数 ステップ④　グラフから式・傾きと 1 点', units: ['ichiji'],
    memo: 'グラフから直線の式を読む → 傾きと通る 1 点から式を求める → しあげ。',
    blocks: [{ block: 'kiso2_ichiji_gread' }, { block: 'kiso2_ichiji_pt1' }, { block: 'kiso2_ichiji_shiage4' }] });

  P(5, { name: '一次関数 ステップ⑤　2 点から式・交点', title: '一次関数 ステップ⑤　2 点から式・交点', units: ['ichiji'],
    memo: '通る 2 点から式を求める → 2 直線の交点の座標を求める → しあげ。',
    blocks: [{ block: 'kiso2_ichiji_pt2' }, { block: 'kiso2_ichiji_cross' }, { block: 'kiso2_ichiji_shiage5' }] });
})();
