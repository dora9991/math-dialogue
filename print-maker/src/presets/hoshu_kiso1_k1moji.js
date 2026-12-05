/* ================================================================
   基礎がため 中1：文字と式 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（もとの単元の基本問題）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso1', SUB = 'moji';
  const SHIAGE = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中1・文字と式' }, o));

  P(1, { name: '文字と式 ステップ①　文字式の表し方', title: '文字と式 ステップ①　文字式の表し方', units: ['moji'],
    memo: '× をはぶく → ÷ は分数で書く → しあげ。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso1_moji_mul' }, { block: 'kiso1_moji_div' }, { instr: SHIAGE, grid: 2, items: rep('moji_notation', 4, { sp: 6 }) }] });
  P(2, { name: '文字と式 ステップ②　式の値・同類項', title: '文字と式 ステップ②　式の値・同類項', units: ['moji'],
    memo: '式の値（代入）→ 同じ文字の項をまとめる → しあげ。',
    blocks: [{ block: 'kiso1_moji_subst' }, { block: 'kiso1_moji_like' }, { instr: SHIAGE, grid: 2, items: rep('moji_subst', 2, { sp: 6 }).concat(rep('moji_simplify', 2, { sp: 8 })) }] });
  P(3, { name: '文字と式 ステップ③　かっこをはずす', title: '文字と式 ステップ③　かっこをはずす', units: ['moji'],
    memo: '＋( ) のとき → −( ) のとき → しあげ。',
    blocks: [{ block: 'kiso1_moji_paren_p' }, { block: 'kiso1_moji_paren_m' }, { instr: SHIAGE, grid: 2, items: rep('moji_simplify', 4, { sp: 8 }) }] });
  P(4, { name: '文字と式 ステップ④　数と式の乗除', title: '文字と式 ステップ④　数と式の乗除', units: ['moji'],
    memo: '数 × 式 → 式 ÷ 数 → しあげ。',
    blocks: [{ block: 'kiso1_moji_nummul' }, { block: 'kiso1_moji_numdiv' }, { instr: SHIAGE, grid: 2, items: rep('moji_simplify', 4, { sp: 8 }) }] });
  P(5, { name: '文字と式 ステップ⑤　数量を式で表す', title: '文字と式 ステップ⑤　数量を式で表す', units: ['moji'],
    memo: '数量を文字式で表す → 等式・不等式で表す → しあげ。',
    blocks: [{ block: 'kiso1_moji_express' }, { block: 'kiso1_moji_ineq' }, { instr: SHIAGE, grid: 1, items: rep('moji_express', 2, { sp: 10 }).concat(rep('moji_ineq', 1, { sp: 12 })) }] });
})();
