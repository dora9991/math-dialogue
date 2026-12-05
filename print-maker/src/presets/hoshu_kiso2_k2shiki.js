/* ================================================================
   基礎がため 中2：式の計算 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（ステップと同じ形の問題）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso2', SUB = 'shiki';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中2・式の計算', units: ['shiki'] }, o));

  P(1, { name: '式の計算 ステップ①　項と次数・同類項', title: '式の計算 ステップ①　項と次数・同類項',
    memo: '多項式の項と次数 → 同類項をまとめる → しあげ。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso2_shiki_terms' }, { block: 'kiso2_shiki_like' }, { block: 'kiso2_shiki_shiage1' }] });
  P(2, { name: '式の計算 ステップ②　多項式の加法・減法', title: '式の計算 ステップ②　多項式の加法・減法',
    memo: '多項式のたし算 → 多項式のひき算 → しあげ。',
    blocks: [{ block: 'kiso2_shiki_add' }, { block: 'kiso2_shiki_sub' }, { block: 'kiso2_shiki_shiage2' }] });
  P(3, { name: '式の計算 ステップ③　数と多項式の計算・分数の形', title: '式の計算 ステップ③　数と多項式の計算・分数の形',
    memo: '数 × 多項式 → 分数の形の式の加減（通分）→ しあげ。',
    blocks: [{ block: 'kiso2_shiki_nummul' }, { block: 'kiso2_shiki_frac' }, { block: 'kiso2_shiki_shiage3' }] });
  P(4, { name: '式の計算 ステップ④　単項式の乗除', title: '式の計算 ステップ④　単項式の乗除',
    memo: '単項式の乗法 → 単項式の除法（÷ は逆数をかける）→ しあげ。',
    blocks: [{ block: 'kiso2_shiki_mulm' }, { block: 'kiso2_shiki_divm' }, { block: 'kiso2_shiki_shiage4' }] });
  P(5, { name: '式の計算 ステップ⑤　式の値・等式の変形', title: '式の計算 ステップ⑤　式の値・等式の変形',
    memo: '2 つの文字の式の値 → 等式の変形（移項する・係数でわる）→ しあげ。',
    blocks: [{ block: 'kiso2_shiki_val' }, { block: 'kiso2_shiki_eq' }, { block: 'kiso2_shiki_shiage5' }] });
})();
