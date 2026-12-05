/* ================================================================
   数学オリンピックに挑戦：整数 — 補習プリント（得意な人向け）
   1 枚 ＝ 3〜4 問（考えたあとを書く場所を広くとる）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'seisu';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '数学オリンピックに挑戦・整数' }, o));

  P(1, { name: '整数 ①　素因数に目をつける・積の形にする', title: '整数 ①',
    memo: '（見本）末尾の 0 の個数，ab+a+b=N。',
    blocks: [{ instr: '次の問いに答えなさい。', grid: 1, items: ['olym_seisu_fact_zeros', 'olym_seisu_ab_sum', 'olym_seisu_fact_zeros'] }] });
})();
