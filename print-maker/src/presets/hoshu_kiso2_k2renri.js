/* ================================================================
   基礎がため 中2：連立方程式 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（4 問）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso2', SUB = 'renri';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中2・連立方程式' }, o));

  P(1, { name: '連立方程式 ステップ①　解の確かめと加減法（たす）', title: '連立方程式 ステップ①　解の確かめと加減法（たす）', units: ['renri'],
    memo: '解かどうかの確かめ（代入して両方の式を調べる）→ 2 つの式をたして文字を消す → しあげ。',
    blocks: [{ block: 'kiso2_renri_check' }, { block: 'kiso2_renri_add' }, { block: 'kiso2_renri_shiage1' }] });

  P(2, { name: '連立方程式 ステップ②　加減法（ひく・一方を何倍か）', title: '連立方程式 ステップ②　加減法（ひく・一方を何倍か）', units: ['renri'],
    memo: '2 つの式をひいて文字を消す → 一方の式を何倍かしてから加減する → しあげ。',
    blocks: [{ block: 'kiso2_renri_sub' }, { block: 'kiso2_renri_one' }, { block: 'kiso2_renri_shiage2' }] });

  P(3, { name: '連立方程式 ステップ③　加減法（両方を何倍か）と代入法', title: '連立方程式 ステップ③　加減法（両方を何倍か）と代入法', units: ['renri'],
    memo: '両方の式を何倍かして係数をそろえる → $y=kx$ の形の式を代入する → しあげ。',
    blocks: [{ block: 'kiso2_renri_both' }, { block: 'kiso2_renri_dai1' }, { block: 'kiso2_renri_shiage3' }] });

  P(4, { name: '連立方程式 ステップ④　代入法（かっこ）とかっこのある式', title: '連立方程式 ステップ④　代入法（かっこ）とかっこのある式', units: ['renri'],
    memo: '$y=kx+m$ の形の式をかっこをつけて代入する → かっこをはずして整理してから解く → しあげ。',
    blocks: [{ block: 'kiso2_renri_dai2' }, { block: 'kiso2_renri_paren' }, { block: 'kiso2_renri_shiage4' }] });

  P(5, { name: '連立方程式 ステップ⑤　分数のある式と文章題', title: '連立方程式 ステップ⑤　分数のある式と文章題', units: ['renri'],
    memo: '分母をはらってから解く → 文章題で $x$，$y$ を決めて 2 つの式をつくる → しあげ。',
    blocks: [{ block: 'kiso2_renri_frac' }, { block: 'kiso2_renri_word' }, { block: 'kiso2_renri_shiage5' }] });
})();
