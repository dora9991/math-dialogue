/* ================================================================
   基礎がため 中3：相似な図形 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso3', SUB = 'soji';
  const NAME = '相似';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '基礎がため 中3・相似' }, o));

  P(1, { name: `${NAME} ステップ①　対応と相似比`, title: `${NAME} ステップ①　対応と相似比`,
    memo: '相似な図形の対応する頂点・辺・角 → 対応する辺の長さの比＝相似比。',
    blocks: [{ block: 'kiso3_soji_corr' }, { block: 'kiso3_soji_ratio' }] });

  P(2, { name: `${NAME} ステップ②　比例式と辺の長さ`, title: `${NAME} ステップ②　比例式と辺の長さ`,
    memo: '比例式を「外側の積＝内側の積」で解く → 相似比を使って，相似な三角形の辺の長さ x を求める。',
    blocks: [{ block: 'kiso3_soji_prop' }, { block: 'kiso3_soji_len' }] });

  P(3, { name: `${NAME} ステップ③　相似条件と三角形と比`, title: `${NAME} ステップ③　相似条件と三角形と比`,
    memo: '三角形の相似条件 ①②③ を選ぶ → DE∥BC のときの線分の比（AD：DB＝AE：EC，AD：AB＝DE：BC）。',
    numStyle: 'flat', /* 問題文の ①〜③ で自動的に「大問＋(1)」になるのを止めて，ほかのシートと同じ通し番号 ①②… にする */
    blocks: [{ block: 'kiso3_soji_cond' }, { block: 'kiso3_soji_par_tri' }] });

  P(4, { name: `${NAME} ステップ④　平行線と中点連結定理`, title: `${NAME} ステップ④　平行線と中点連結定理`,
    memo: '3 本の平行線と線分の比 → 中点連結定理（MN∥BC，MN＝BC の半分）。',
    blocks: [{ block: 'kiso3_soji_par_lines' }, { block: 'kiso3_soji_mid' }] });

  P(5, { name: `${NAME} ステップ⑤　面積比と体積比`, title: `${NAME} ステップ⑤　面積比と体積比`,
    memo: '面積比は相似比の 2 乗 → 体積比は相似比の 3 乗。比から面積・体積・相似比を求める。',
    blocks: [{ block: 'kiso3_soji_area' }, { block: 'kiso3_soji_vol' }] });
})();
