/* ================================================================
   中3　相似な図形 — 単元テスト（A・B・C）
   配点：基本 40・標準 30・応用 25・入試 5（100 点・50 分）
   並び：相似比・相似条件・面積比 → 平行線と線分の比・中点連結定理 → 利用 → 証明 → 入試レベル。
   A・B・C は，基本・標準は同じ型，応用・入試の問題を変えてある。
   ================================================================ */
(() => {
  'use strict';
  const Q = '次の問いに答えなさい。';
  /* 基本（40 点・7 問）と面積比・体積比（標準 6 点）：A で使う共通の型（B・C は紙面に合わせて配点・並びを少し変える） */
  const BASE = [
    { block: 'soji_ratio', pts: [6, 5, 5] },
    { items: [['soji_cond', 6, { sp: 6 }], ['soji_cond', 6, { sp: 6 }]] },
    { items: [['soji_area_vol', 6, { sp: 8 }]], instr: Q },
    { items: [['soji_x_quad', 6, { sp: 8 }], ['soji_parallel_tri', 6, { sp: 8 }]], instr: Q, grid: 2 },
  ];

  PRESET({
    id: 'test_soji_A', kind: 'test', unit: 'soji',
    name: '相似な図形　単元テスト A', title: '相似な図形　単元テスト',
    memo: '直角三角形と垂線（x²＝ab）をふくむ。証明は「相似な三角形を見つける」穴うめ（2 組の辺の比とその間の角）。最後は直角三角形の垂線と角の二等分線（記述の証明・長さ）。',
    blocks: BASE.concat([
      { items: [['soji_parallel_x', 6, { sp: 8 }], ['soji_midpoint', 6, { sp: 8 }]], instr: Q, grid: 2 },
      { items: [['soji_x_right_alt', 6, { sp: 8 }], ['soji_shadow', 6, { sp: 8 }]], instr: Q, grid: 2 },
      { block: 'soji_x_proof_fill', pts: [7, 5] },
      { block: 'soji_x_ex_right_bisect', pts: [8, 5, 5] },
    ]),
  });

  PRESET({
    id: 'test_soji_B', kind: 'test', unit: 'soji',
    name: '相似な図形　単元テスト B', title: '相似な図形　単元テスト',
    memo: '面積比・体積比と平行線と線分の比を厚めに（定理の逆・3 本の平行線）。証明は平行四辺形と辺の延長（記述）。応用は台形の面積・三角形の中の正方形。最後は 2 か所の影から街灯の高さ。',
    blocks: [
      { block: 'soji_ratio', pts: [6, 6, 6] },
      { items: [['soji_cond', 6, { sp: 6 }], ['soji_cond', 6, { sp: 6 }]] },
      { items: [['soji_area_vol', 7, { sp: 8 }], ['soji_area_vol', 7, { sp: 8 }]], instr: Q, grid: 2 },
      { items: [['soji_x_quad', 6, { sp: 8 }], ['soji_parallel_tri', 6, { sp: 8 }]], instr: Q, grid: 2 },
      { items: [['soji_x_converse', 7, { sp: 8 }], ['soji_parallel_lines', 7, { sp: 8 }]], instr: Q, grid: 2 },
      { block: 'soji_x_proof_para', pts: [8, 8] },
      { items: [['soji_x_trap_area', 5, { sp: 26 }], ['soji_x_insq', 4, { sp: 26 }]], instr: Q, grid: 2 },
      { items: [['soji_x_ex_lamp2', 5, { sp: 26 }]], instr: Q },
    ],
  });

  PRESET({
    id: 'test_soji_C', kind: 'test', unit: 'soji',
    name: '相似な図形　単元テスト C', title: '相似な図形　単元テスト',
    memo: '証明を 2 つ（教科書型の穴うめ・長方形の折り返しの記述）。応用は台形の中点連結と影の一部が壁にうつる木の高さ。最後は折り返しでできる二等辺三角形。',
    blocks: [
      { block: 'soji_ratio', pts: [6, 6, 6] },
      { items: [['soji_cond', 6, { sp: 6 }], ['soji_cond', 6, { sp: 6 }]] },
      { items: [['soji_area_vol', 7, { sp: 8 }]], instr: Q },
      { items: [['soji_x_quad', 6, { sp: 8 }], ['soji_parallel_tri', 6, { sp: 8 }]], instr: Q, grid: 2 },
      { items: [['soji_parallel_x', 7, { sp: 8 }], ['soji_midpoint', 7, { sp: 8 }]], instr: Q, grid: 2 },
      { block: 'soji_proof', pts: [7] },
      { items: [['soji_x_trap_mid', 6, { sp: 26 }], ['soji_x_shadow_wall', 6, { sp: 26 }]], instr: Q, grid: 2 },
      { block: 'soji_x_ex_fold_rect', pts: [8, 5, 5] },
    ],
  });
})();
