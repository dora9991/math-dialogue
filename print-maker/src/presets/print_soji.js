/* ================================================================
   中3　相似な図形 — 演習プリント（小単元ごと）
   jouken 相似な図形と相似条件 … ① 相似比・相似条件（基本） ② 相似な三角形を見つける（標準） ③ 証明（穴うめ）（応用）
   heikou 平行線と比・中点連結 … ① 三角形と比・平行線と比（基本・標準） ② 中点連結定理・角の二等分線（標準・応用） ③ 台形・平行四辺形（応用）
   menseki 面積比・体積比 ……… ① 面積比・体積比・影（標準） ② 面積の比・図形の利用（応用）
   nyushi 入試レベル ………… ① ② ③
   どの小単元にも，最後に「応用・入試」を 1 枚（その小単元の応用 ＋ 内容が合う入試レベルの問題）。ID の番号は x。
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'soji';
  const S = { sp: 12 }, K = { sp: 20 }, M = { sp: 26 }, V = { sp: 32 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));

  /* ---------- 相似な図形と相似条件 ---------- */
  P('jouken', 1, {
    name: '相似な図形と相似条件 ①　相似比・相似条件（基本）', title: '相似な図形 ①',
    memo: '相似な三角形の相似比・辺・角 → 相似な四角形 → 三角形の相似条件。',
    blocks: [
      { block: 'soji_ratio' },
      { instr: '次の問いに答えなさい。', items: [['soji_x_quad', M], ['soji_x_quad', M]] },
      { grid: 2, items: [['soji_cond', K], ['soji_cond', K], ['soji_cond', K], ['soji_cond', K], ['soji_cond', K], ['soji_cond', K]] },
    ],
  });
  P('jouken', 2, {
    name: '相似な図形と相似条件 ②　相似な三角形を見つける（標準）', title: '相似な図形 ②',
    memo: '三角形の相似条件の確認 → 相似な三角形を見つけて長さを求める → 直角三角形と垂線。',
    blocks: [
      { grid: 2, items: [['soji_cond', K], ['soji_cond', K]] },
      { block: 'soji_find_tri' },
      { instr: '次の問いに答えなさい。', grid: 2, items: [['soji_x_right_alt', M], ['soji_x_right_alt', M], ['soji_x_right_alt', M], ['soji_x_right_alt', M]] },
    ],
  });
  P('jouken', 3, {
    name: '相似な図形と相似条件 ③　証明（穴うめ）（応用）', title: '相似な図形 ③',
    memo: '相似の証明の穴うめ（2 組の角・2 組の辺の比とその間の角）と，相似を使った長さ。',
    blocks: [
      { block: 'soji_proof' },
      { block: 'soji_x_proof_fill' },
      { block: 'soji_find_tri' },
    ],
  });

  P('jouken', 'x', {
    name: '相似な図形と相似条件　応用・入試', title: '相似な図形　応用・入試',
    memo: '応用：平行四辺形の中の相似の証明。入試：正三角形・長方形の折り返し，直角三角形の垂線と角の二等分線。',
    blocks: [
      { block: 'soji_x_proof_para', sp: [50, null] },
      { block: 'soji_x_ex_fold_rect', sp: [50, null, null] },
    ],
  });

  /* ---------- 平行線と比・中点連結定理 ---------- */
  P('heikou', 1, {
    name: '平行線と比・中点連結定理 ①　三角形と比・平行線と比（基本・標準）', title: '平行線と比 ①',
    memo: 'DE∥BC の三角形 → 交わる 2 直線と平行線 → 3 本の平行線 → 平行な線分を見つける。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['soji_parallel_tri', K], ['soji_parallel_tri', K], ['soji_parallel_x', K], ['soji_parallel_x', K], ['soji_parallel_lines', K], ['soji_parallel_lines', K], ['soji_x_converse', K], ['soji_x_converse', K]] },
    ],
  });
  P('heikou', 2, {
    name: '平行線と比・中点連結定理 ②　中点連結定理・角の二等分線（標準・応用）', title: '平行線と比 ②',
    memo: '中点連結定理 → 角の二等分線と線分の比 → 台形の 2 辺の中点を結ぶ線分。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['soji_midpoint', { sp: 14 }], ['soji_midpoint', { sp: 14 }], ['soji_midpoint', { sp: 14 }], ['soji_bisector', { sp: 14 }], ['soji_bisector', { sp: 14 }], ['soji_bisector', { sp: 14 }], ['soji_x_trap_mid', { sp: 14 }], ['soji_x_trap_mid', { sp: 14 }]] },
    ],
  });
  P('heikou', 3, {
    name: '平行線と比・中点連結定理 ③　台形・平行四辺形（応用）', title: '平行線と比 ③',
    memo: '平行四辺形と辺の延長 → 台形と平行線（対角線の交点・平行な線分）。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['soji_x_para_ext', K], ['soji_x_para_ext', K], ['soji_bisector', K], ['soji_bisector', K]] },
      { block: 'soji_trapezoid' },
    ],
  });

  P('heikou', 'x', {
    name: '平行線と比・中点連結定理　応用・入試', title: '平行線と比　応用・入試',
    memo: '応用：平行四辺形と辺の延長・台形。入試：対角線を分ける比，三角形の中の線分の比，平行四辺形の中の相似。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['soji_x_para_ext', { sp: 14 }], ['soji_x_trap_mid', { sp: 14 }], ['soji_x_ex_para_ratio3', { sp: 14 }], ['soji_x_ex_para_ratio3', { sp: 14 }]] },
      { block: 'soji_ex_tri_ratio', sp: [14, 14, 18] },
    ],
  });

  /* ---------- 面積比・体積比 ---------- */
  P('menseki', 1, {
    name: '面積比・体積比 ①　面積比・体積比・影（標準）', title: '面積比・体積比 ①',
    memo: '相似な図形の面積比・体積比 → 影の長さ・木の高さ。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['soji_area_vol', K], ['soji_area_vol', K], ['soji_area_vol', K], ['soji_area_vol', K], ['soji_area_vol', K], ['soji_shadow', M], ['soji_shadow', M], ['soji_shadow', M]] },
    ],
  });
  P('menseki', 2, {
    name: '面積比・体積比 ②　面積の比・図形の利用（応用）', title: '面積比・体積比 ②',
    memo: '台形の対角線で分けた面積 → 壁にうつった影 → 三角形にかいた正方形 → 三角形の面積の比。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['soji_x_trap_area', M], ['soji_x_trap_area', M], ['soji_x_shadow_wall', M], ['soji_x_insq', M]] },
      { block: 'soji_area_tri' },
    ],
  });

  P('menseki', 'x', {
    name: '面積比・体積比　応用・入試', title: '面積比・体積比　応用・入試',
    memo: '応用：台形の対角線で分けた面積。入試：2 か所の影と街灯・台形の面積の 2 等分。大問は，円錐の容器と水。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['soji_x_trap_area', M], ['soji_x_ex_lamp2', M], ['soji_x_ex_trap_half', M]] },
      { block: 'soji_ex_cone' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　折り返し・線分の比', title: '相似な図形　入試レベル ①',
    memo: '平行四辺形の対角線を分ける比。大問は，三角形の中の線分の比・正三角形の折り返し。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['soji_x_ex_para_ratio3', V]] },
      { block: 'soji_ex_tri_ratio', sp: [16, 16, 20] },
      { block: 'soji_ex_fold', sp: [50, null, null] },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　平行四辺形・円錐', title: '相似な図形　入試レベル ②',
    memo: '2 か所の影と街灯。大問は，平行四辺形の中の相似・円錐の容器と水。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['soji_x_ex_lamp2', V]] },
      { block: 'soji_ex_para' },
      { block: 'soji_ex_cone' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　長方形の折り返し・垂線', title: '相似な図形　入試レベル ③',
    memo: '台形の面積を 2 等分する線分。大問は，長方形の折り返し・直角三角形の垂線と角の二等分線。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['soji_x_ex_trap_half', { sp: 20 }]] },
      { block: 'soji_x_ex_fold_rect', sp: [46, 12, 14] },
      { block: 'soji_x_ex_right_bisect', sp: [50, null, null] },
    ],
  });
})();
