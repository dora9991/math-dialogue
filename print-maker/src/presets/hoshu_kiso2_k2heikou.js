/* ================================================================
   基礎がため 中2：平行と合同 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（図が多い 1・2 枚目は 1 ページにおさまらないのでステップ 2 つだけ）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso2', SUB = 'heikou';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中2・平行と合同' }, o));

  P(1, { name: '平行と合同 ステップ①　対頂角・同位角と錯角', title: '平行と合同 ステップ①　対頂角・同位角と錯角', units: ['heikou'],
    memo: '対頂角 → 同位角と錯角の見分け方。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso2_heikou_vert' }, { block: 'kiso2_heikou_name' }] });

  P(2, { name: '平行と合同 ステップ②　平行線の角・三角形の内角の和', title: '平行と合同 ステップ②　平行線の角・三角形の内角の和', units: ['heikou'],
    memo: '平行線の同位角・錯角を使って角を求める → 三角形の内角の和は 180°。',
    blocks: [{ block: 'kiso2_heikou_par' }, { block: 'kiso2_heikou_trisum' }] });

  P(3, { name: '平行と合同 ステップ③　三角形の外角・多角形の内角の和', title: '平行と合同 ステップ③　三角形の外角・多角形の内角の和', units: ['heikou'],
    memo: '三角形の外角 → 多角形の内角の和 → しあげ。',
    blocks: [{ block: 'kiso2_heikou_ext' }, { block: 'kiso2_heikou_polysum' }, { block: 'kiso2_heikou_shiage3' }] });

  P(4, { name: '平行と合同 ステップ④　外角の和・合同な図形', title: '平行と合同 ステップ④　外角の和・合同な図形', units: ['heikou'],
    memo: '外角の和と正多角形 → 合同な図形の対応する辺・角 → しあげ。',
    blocks: [{ block: 'kiso2_heikou_reg' }, { block: 'kiso2_heikou_corr' }, { block: 'kiso2_heikou_shiage4' }] });

  P(5, { name: '平行と合同 ステップ⑤　合同条件・仮定と結論', title: '平行と合同 ステップ⑤　合同条件・仮定と結論', units: ['heikou'],
    memo: '三角形の合同条件 → 仮定と結論 → しあげ。',
    blocks: [{ block: 'kiso2_heikou_cond' }, { block: 'kiso2_heikou_assume' }, { block: 'kiso2_heikou_shiage5' }] });
})();
