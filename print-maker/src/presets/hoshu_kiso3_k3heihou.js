/* ================================================================
   基礎がため 中3：平方根 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（ステップと同じ形の問題）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso3', SUB = 'heihou';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中3・平方根', units: ['heihou'] }, o));

  P(1, { name: '平方根 ステップ①　平方根と √ の値', title: '平方根 ステップ①　平方根と √ の値',
    memo: '平方根を求める（±をつける） → √a の値（正の数）と −√a → しあげ。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso3_heihou_root' }, { block: 'kiso3_heihou_val' }, { block: 'kiso3_heihou_shiage1' }] });
  P(2, { name: '平方根 ステップ②　根号をはずす・大小', title: '平方根 ステップ②　根号をはずす・大小',
    memo: '(√a)² や √(n²) の根号をはずす → 平方根の大小を不等号で表す → しあげ。',
    blocks: [{ block: 'kiso3_heihou_sq' }, { block: 'kiso3_heihou_cmp' }, { block: 'kiso3_heihou_shiage2' }] });
  P(3, { name: '平方根 ステップ③　乗除と a√b', title: '平方根 ステップ③　乗除と a√b',
    memo: '√a×√b，√a÷√b → 根号の中を簡単にして a√b の形に → しあげ。',
    blocks: [{ block: 'kiso3_heihou_muldiv' }, { block: 'kiso3_heihou_simp' }, { block: 'kiso3_heihou_shiage3' }] });
  P(4, { name: '平方根 ステップ④　有理化と加減', title: '平方根 ステップ④　有理化と加減',
    memo: '分母の有理化 → 根号をふくむ式のたし算・ひき算 → しあげ。',
    blocks: [{ block: 'kiso3_heihou_rat' }, { block: 'kiso3_heihou_addsub' }, { block: 'kiso3_heihou_shiage4' }] });
  P(5, { name: '平方根 ステップ⑤　分配法則と乗法公式', title: '平方根 ステップ⑤　分配法則と乗法公式',
    memo: '根号をふくむ式の分配法則 → 乗法公式による展開 → しあげ。',
    blocks: [{ block: 'kiso3_heihou_dist' }, { block: 'kiso3_heihou_form' }, { block: 'kiso3_heihou_shiage5' }] });
})();
