/* ================================================================
   基礎がため 中1：正負の数 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（もとの単元の基本問題 4〜6 問）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso1', SUB = 'sei';
  const SHIAGE = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '基礎がため 中1・正負の数' }, o));

  P(1, { name: '正負の数 ステップ①　絶対値と大小', title: '正負の数 ステップ①　絶対値と大小', units: ['sei'],
    memo: '絶対値（0 からの距離）→ 数の大小（不等号）→ しあげ。数直線を見ながら考える。',
    blocks: [{ block: 'kiso1_sei_abs' }, { block: 'kiso1_sei_compare' },
      { instr: SHIAGE, grid: 2, items: [['kiso1_sei_sh_abs', { sp: 3 }], ['kiso1_sei_sh_cmp', { sp: 3 }]] }] });

  P(2, { name: '正負の数 ステップ②　たし算', title: '正負の数 ステップ②　たし算', units: ['sei'],
    memo: '同じ符号のたし算 → ちがう符号のたし算 → しあげ。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso1_sei_add_same' }, { block: 'kiso1_sei_add_diff' }, { instr: SHIAGE, grid: 2, items: rep('sei_add', 4, { sp: 6 }) }] });

  P(3, { name: '正負の数 ステップ③　ひき算と加減', title: '正負の数 ステップ③　ひき算と加減', units: ['sei'],
    memo: 'ひき算はたし算になおす → かっこをはずして加減 → しあげ。',
    blocks: [{ block: 'kiso1_sei_sub' }, { block: 'kiso1_sei_paren' }, { instr: SHIAGE, grid: 2, items: [['sei_sub', { sp: 6 }], ['kiso1_sei_sh_paren', { sp: 6 }], ['sei_sub', { sp: 6 }], ['kiso1_sei_sh_paren', { sp: 6 }]] }] });

  P(4, { name: '正負の数 ステップ④　かけ算とわり算', title: '正負の数 ステップ④　かけ算とわり算', units: ['sei'],
    memo: '符号のきまり（同じ符号は＋，ちがう符号は−）→ かけ算 → わり算 → しあげ。',
    blocks: [{ block: 'kiso1_sei_mul' }, { block: 'kiso1_sei_div' }, { instr: SHIAGE, grid: 2, items: [['sei_mul', { sp: 6 }], ['sei_div', { sp: 6 }], ['sei_div', { sp: 6 }], ['sei_mul', { sp: 6 }]] }] });

  P(5, { name: '正負の数 ステップ⑤　累乗と計算の順序', title: '正負の数 ステップ⑤　累乗と計算の順序', units: ['sei'],
    memo: '累乗 → かっこ・かけ算・わり算を先に → しあげ。',
    blocks: [{ block: 'kiso1_sei_power' }, { block: 'kiso1_sei_order' }, { instr: SHIAGE, grid: 2, items: [['sei_power', { sp: 6 }], ['kiso1_sei_sh_order', { sp: 10 }], ['sei_power', { sp: 6 }], ['kiso1_sei_sh_order', { sp: 10 }]] }] });
})();
