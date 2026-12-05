/* ================================================================
   基礎がため 中3：二次方程式 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（ステップと同じ形の問題）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso3', SUB = 'niji';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中3・二次方程式', units: ['niji'] }, o));

  P(1, { name: '二次方程式 ステップ①　x²=k の形', title: '二次方程式 ステップ①　x²=k の形',
    memo: 'x²=k（k が平方数）→ 根号を使う x²=k・ax²=k → しあげ。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso3_niji_sq1' }, { block: 'kiso3_niji_sq2' }, { block: 'kiso3_niji_shiage1' }] });
  P(2, { name: '二次方程式 ステップ②　(x+a)²=k と (x+a)(x+b)=0', title: '二次方程式 ステップ②　(x+a)²=k と (x+a)(x+b)=0',
    memo: '(x+a)²=k → (x+a)(x+b)=0 → しあげ。',
    blocks: [{ block: 'kiso3_niji_sq3' }, { block: 'kiso3_niji_fac1' }, { block: 'kiso3_niji_shiage2' }] });
  P(3, { name: '二次方程式 ステップ③　因数分解で解く', title: '二次方程式 ステップ③　因数分解で解く',
    memo: 'x²+px+q=0 を因数分解して解く → 共通因数 x をくくり出す → しあげ。',
    blocks: [{ block: 'kiso3_niji_fac2' }, { block: 'kiso3_niji_comm' }, { block: 'kiso3_niji_shiage3' }] });
  P(4, { name: '二次方程式 ステップ④　平方の形と解の公式', title: '二次方程式 ステップ④　平方の形と解の公式',
    memo: '平方の形に因数分解（解は 1 つ）→ 解の公式。ステップ 2 つにじっくり取り組む。',
    blocks: [{ block: 'kiso3_niji_sqf' }, { block: 'kiso3_niji_gf' }] });
  P(5, { name: '二次方程式 ステップ⑤　整理して解く・文章題', title: '二次方程式 ステップ⑤　整理して解く・文章題',
    memo: '右辺を 0 にして解く → 文章題（式をつくり，解が問題に合うか確かめる）。ステップ 2 つにじっくり取り組む。',
    blocks: [{ block: 'kiso3_niji_org' }, { block: 'kiso3_niji_word' }] });
})();
