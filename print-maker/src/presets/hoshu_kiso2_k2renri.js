/* ================================================================
   基礎がため 中2：連立方程式 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ。1 ステップに穴うめ 2 問と練習 4 問があり，しあげを入れると 1 ページにおさまらないので，2 ステップだけにしている。
   書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso2', SUB = 'renri';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '基礎がため 中2・連立方程式' }, o));

  P(1, { name: '連立方程式 ステップ①　確かめ・たす', title: '連立方程式 ステップ①　確かめ・たす', units: ['renri'],
    memo: '解かどうかの確かめ（代入して両方の式を調べる）→ 2 つの式をたして文字を消す。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso2_renri_check' }, { block: 'kiso2_renri_add' }] });

  P(2, { name: '連立方程式 ステップ②　ひく・何倍か', title: '連立方程式 ステップ②　ひく・何倍か', units: ['renri'],
    memo: '2 つの式をひいて文字を消す → 一方の式を何倍かしてから加減する。',
    blocks: [{ block: 'kiso2_renri_sub' }, { block: 'kiso2_renri_one' }] });

  P(3, { name: '連立方程式 ステップ③　両方何倍・代入', title: '連立方程式 ステップ③　両方何倍・代入', units: ['renri'],
    memo: '両方の式を何倍かして係数をそろえる → $y=kx$ の形の式を代入する。',
    blocks: [{ block: 'kiso2_renri_both' }, { block: 'kiso2_renri_dai1' }] });

  P(4, { name: '連立方程式 ステップ④　かっこをはずす', title: '連立方程式 ステップ④　かっこをはずす', units: ['renri'],
    memo: '$y=kx+m$ の形の式をかっこをつけて代入する → かっこをはずして整理してから解く。',
    blocks: [{ block: 'kiso2_renri_dai2' }, { block: 'kiso2_renri_paren' }] });

  P(5, { name: '連立方程式 ステップ⑤　分数・文章題', title: '連立方程式 ステップ⑤　分数・文章題', units: ['renri'],
    memo: '分母をはらってから解く → 文章題で $x$，$y$ を決めて 2 つの式をつくる。',
    blocks: [{ block: 'kiso2_renri_frac' }, { block: 'kiso2_renri_word' }] });
})();
