/* ================================================================
   基礎がため 中3：平方根 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ（1 ページに収まらないので，しあげは付けない）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso3', SUB = 'heihou';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '基礎がため 中3・平方根' }, o));

  P(1, { name: '平方根 ステップ①　平方根と √ の値', title: '平方根 ステップ①　平方根と √ の値',
    memo: '平方根を求める（±をつける） → √a の値（正の数）と −√a。ポイントと例を見て，穴うめ → 練習。ステップ 2 つにじっくり取り組む。',
    blocks: [{ block: 'kiso3_heihou_root' }, { block: 'kiso3_heihou_val' }] });
  P(2, { name: '平方根 ステップ②　根号をはずす・大小', title: '平方根 ステップ②　根号をはずす・大小',
    memo: '(√a)² や √(n²) の根号をはずす → 平方根の大小を不等号で表す。ステップ 2 つにじっくり取り組む。',
    blocks: [{ block: 'kiso3_heihou_sq' }, { block: 'kiso3_heihou_cmp' }] });
  P(3, { name: '平方根 ステップ③　乗除と a√b', title: '平方根 ステップ③　乗除と a√b',
    memo: '√a×√b，√a÷√b → 根号の中を簡単にして a√b の形に。ステップ 2 つにじっくり取り組む。',
    blocks: [{ block: 'kiso3_heihou_muldiv' }, { block: 'kiso3_heihou_simp' }] });
  P(4, { name: '平方根 ステップ④　有理化と加減', title: '平方根 ステップ④　有理化と加減',
    memo: '分母の有理化 → 根号をふくむ式のたし算・ひき算。ステップ 2 つにじっくり取り組む。',
    blocks: [{ block: 'kiso3_heihou_rat' }, { block: 'kiso3_heihou_addsub' }] });
  P(5, { name: '平方根 ステップ⑤　分配法則と乗法公式', title: '平方根 ステップ⑤　分配法則と乗法公式',
    memo: '根号をふくむ式の分配法則 → 乗法公式による展開。ステップ 2 つにじっくり取り組む。',
    blocks: [{ block: 'kiso3_heihou_dist' }, { block: 'kiso3_heihou_form' }] });
})();
