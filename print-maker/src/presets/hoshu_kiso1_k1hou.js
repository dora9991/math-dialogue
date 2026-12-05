/* ================================================================
   基礎がため 中1：方程式 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2〜3 つ ＋ しあげ（もとの単元の基本問題）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso1', SUB = 'hou';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '基礎がため 中1・方程式' }, o));

  P(1, { name: '方程式 ステップ①　解・たす，ひく', title: '方程式 ステップ①　解・たす，ひく', units: ['hou'],
    memo: '解かどうかの確かめ → 両辺にたす・ひく。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso1_hou_check' }, { block: 'kiso1_hou_prop_add' }] });
  P(2, { name: '方程式 ステップ②　かける，わる・移項', title: '方程式 ステップ②　かける，わる・移項', units: ['hou'],
    memo: '両辺をわる・かける → 数の項の移項 。移項すると符号が変わる。',
    blocks: [{ block: 'kiso1_hou_prop_mul' }, { block: 'kiso1_hou_iko_num' }] });
  P(3, { name: '方程式 ステップ③　文字の項の移項', title: '方程式 ステップ③　文字の項の移項', units: ['hou'],
    memo: '文字の項の移項 → 両辺に文字がある方程式 。',
    blocks: [{ block: 'kiso1_hou_iko_x' }, { block: 'kiso1_hou_both' }] });
  P(4, { name: '方程式 ステップ④　かっこ・分数', title: '方程式 ステップ④　かっこ・分数', units: ['hou'],
    memo: 'かっこのある方程式 → 分母をはらう 。',
    blocks: [{ block: 'kiso1_hou_paren' }, { block: 'kiso1_hou_frac' }] });
  P(5, { name: '方程式 ステップ⑤　文章題・比例式', title: '方程式 ステップ⑤　文章題・比例式', units: ['hou'],
    memo: '式をつくって解く → 比例式 。',
    blocks: [{ block: 'kiso1_hou_word' }, { block: 'kiso1_hou_ratio' }] });
})();
