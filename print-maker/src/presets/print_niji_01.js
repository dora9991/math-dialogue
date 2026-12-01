/* ================================================================
   中3　二次方程式 — 演習プリント ①（解き方のきほん）
   平方根の考え・因数分解・解の公式で解く → 整理してから解く → 文章題（はじめの 2 問）
   ================================================================ */
(() => {
  'use strict';
  const C = { sp: 24 };          /* 計算のらん（問題の下の，書きこむ場所） */

  PRESET({
    id: 'print_niji_01', kind: 'print', unit: 'niji',
    name: '二次方程式　演習プリント ①（解き方のきほん）', title: '二次方程式　演習プリント ①',
    memo: '平方根の考え・因数分解・解の公式で解く練習。最後に文章題を 2 問。',
    blocks: [
      { instr: '次の方程式を解きなさい。', grid: 2, items: [['niji_sqrt', 0, C], ['niji_sqrt', 0, C], ['niji_factor', 0, C], ['niji_factor', 0, C], ['niji_factor', 0, C], ['niji_factor', 0, C]] },
      { instr: '次の方程式を，解の公式を使って解きなさい。', grid: 2, items: [['niji_formula', 0, C], ['niji_formula', 0, C], ['niji_formula', 0, C], ['niji_formula', 0, C]] },
      { instr: '次の方程式を解きなさい。', grid: 2, items: [['niji_mixed', 0, C], ['niji_mixed', 0, C], ['niji_complete', 0, C], ['niji_complete', 0, C]] },
      { instr: '次の問いに答えなさい。', grid: 1, items: [['niji_word_num', 0, { sp: 30 }], ['niji_word_rect', 0, { sp: 34 }]] },
    ],
  });
})();
