/* ================================================================
   中1　比例と反比例 — 演習プリント（小単元ごと）
   kansu  関数・座標 ………… ① 関数・座標（基本） ② 変域（標準・応用）
   shiki  式・値・表 ………… ① 式を求める・表（基本） ② 反比例の表・文字をふくむ値（標準・応用）
   graph  グラフ（読む・かく） ① 比例のグラフ ② 反比例のグラフ ③ グラフと式の対応・変域
   zahyo  座標と図形 ………… ① 三角形の面積（標準・応用） ② グラフと線分・動く点（応用）
   riyo   利用・応用 ………… ① 比例・反比例の利用（標準） ② グラフの利用（標準） ③ 交点と面積（応用）
   nyushi 入試レベル ………… ① ② ③
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'hirei';
  const K = { sp: 14 }, L = { sp: 20 }, M = { sp: 26 }, V = { sp: 30 }, W = { sp: 36 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));

  /* ---------- 関数・座標 ---------- */
  P('kansu', 1, {
    name: '関数・座標 ①　比例・反比例の見分け・座標（基本）', title: '関数・座標 ①',
    memo: '関数の意味 → 比例・反比例の見分け → 点の座標を読む・かく → 対称な点。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: [['hirei_x_kansu', { sp: 10 }], ['hirei_x_kansu', { sp: 10 }], ['hirei_judge', { sp: 12 }], ['hirei_judge', { sp: 12 }], ['hirei_judge', { sp: 12 }]] },
      { instr: '次の問いに答えなさい。', items: ['hirei_coord_read', 'hirei_coord_plot'] },
      { block: 'hirei_g_sym' },
    ],
  });
  P('kansu', 2, {
    name: '関数・座標 ②　変域（標準・応用）', title: '関数・座標 ②',
    memo: '比例・反比例で，x の変域から y の変域を求める → 変域が一致する条件から文字の値を求める。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['hirei_range', L], ['hirei_range', L], ['hirei_range', L], ['hirei_range', L], ['hirei_range', L], ['hirei_range', L], ['hirei_range', L], ['hirei_range', L]] },
      { instr: '次の問いに答えなさい。', grid: 1, items: [['hirei_x_ex_range2', { sp: 40 }], ['hirei_x_ex_range2', { sp: 40 }]] },
    ],
  });

  /* ---------- 式・値・表 ---------- */
  P('shiki', 1, {
    name: '式・値・表 ①　式を求める・値を求める・比例の表（基本）', title: '式・値・表 ①',
    memo: '比例の式 → 反比例の式 → 式を使って値を求める → 比例の表をうめる。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['hirei_eq_prop', K], ['hirei_eq_prop', K], ['hirei_eq_prop', K], ['hirei_eq_inv', K], ['hirei_eq_inv', K], ['hirei_eq_inv', K], ['hirei_eval', L], ['hirei_eval', L], ['hirei_eval', L], ['hirei_eval', L]] },
      { instr: '次の問いに答えなさい。', grid: 1, items: ['hirei_table', 'hirei_table'] },
    ],
  });
  P('shiki', 2, {
    name: '式・値・表 ②　反比例の表・文字をふくむ値（標準・応用）', title: '式・値・表 ②',
    memo: '反比例の表をうめる → 式と値 → 文字 a をふくむ対応する値から a を求める。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: ['hirei_table_inv', 'hirei_table_inv'] },
      { instr: '次の問いに答えなさい。', grid: 2, items: [['hirei_eq_inv', K], ['hirei_eq_inv', K], ['hirei_eval', L], ['hirei_eval', L], ['hirei_eval', L], ['hirei_eval', L]] },
      { instr: '次の問いに答えなさい。', grid: 1, items: [['hirei_x_moji', { sp: 34 }], ['hirei_x_moji', { sp: 34 }], ['hirei_x_moji', { sp: 34 }]] },
    ],
  });

  /* ---------- グラフ（読む・かく） ---------- */
  P('graph', 1, {
    name: 'グラフ ①　比例のグラフをかく・読む（標準）', title: 'グラフ ①　比例',
    memo: '比例のグラフをかく → グラフから式を読み取る → 大問：グラフから式と座標を求める。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: ['hirei_graph_draw', 'hirei_graph_draw', 'hirei_graph_read', 'hirei_graph_read'] },
      { block: 'hirei_g_read_pts' },
    ],
  });
  P('graph', 2, {
    name: 'グラフ ②　反比例のグラフをかく・読む（標準）', title: 'グラフ ②　反比例',
    memo: '反比例のグラフをかく → グラフから式を読み取る → 大問：長方形の面積。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: ['hirei_graph_draw_inv', 'hirei_graph_draw_inv', 'hirei_graph_read_inv', 'hirei_graph_read_inv'] },
      { block: 'hirei_g_inv_rect' },
    ],
  });
  P('graph', 3, {
    name: 'グラフ ③　グラフと式の対応・変域つきのグラフ（標準）', title: 'グラフ ③',
    memo: 'グラフと式の対応（比例・反比例）→ 変域つきの比例のグラフ。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: ['hirei_g_match_prop', 'hirei_g_match_prop', 'hirei_g_match_inv', 'hirei_g_match_inv'] },
      { block: 'hirei_g_range' },
    ],
  });

  /* ---------- 座標と図形 ---------- */
  P('zahyo', 1, {
    name: '座標と図形 ①　三角形・平行四辺形の面積（標準・応用）', title: '座標と図形 ①',
    memo: '座標平面上の三角形の面積 → 直線と座標軸で囲まれた三角形 → 対称な点がつくる図形・平行四辺形。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: [['hirei_g_tri_axis', V], ['hirei_g_tri_axis', V], ['hirei_tri_area', V], ['hirei_tri_area', V], ['hirei_x_sym_rect', V], ['hirei_x_para_d', V]] },
    ],
  });
  P('zahyo', 2, {
    name: '座標と図形 ②　グラフ上の点と面積・動く点（応用）', title: '座標と図形 ②',
    memo: '直線上の点と三角形の面積 → 線分の長さと面積 → 動く点と面積。',
    blocks: [
      { block: 'hirei_g_area_point' },
      { block: 'hirei_g_pq_length' },
      { block: 'hirei_g_dynamic' },
    ],
  });
  P('zahyo', 3, {
    name: '座標と図形 ③　縦の線分と三角形（応用）', title: '座標と図形 ③',
    memo: '縦の線分と三角形の面積（等しい面積の点）。大問を 2 題。',
    blocks: [
      { block: 'hirei_x_b_graph_tri' },
      { block: 'hirei_g_pq_length' },
    ],
  });

  /* ---------- 利用・応用 ---------- */
  P('riyo', 1, {
    name: '利用・応用 ①　比例・反比例の利用（標準）', title: '利用・応用 ①',
    memo: '枚数・てんびん・歯車の小問 → 比例の利用・反比例の利用（大問）。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: [['hirei_x_maisu', V], ['hirei_x_tenbin', V], ['hirei_x_gear_pair', V]] },
      { block: 'hirei_word_prop' },
      { block: 'hirei_word_inv' },
    ],
  });
  P('riyo', 2, {
    name: '利用・応用 ②　グラフの利用（標準）', title: '利用・応用 ②',
    memo: '2 人の道のり・水そうの水面の高さ・面積が一定の長方形をグラフで考える。',
    blocks: [
      { block: 'hirei_g_diagram' },
      { block: 'hirei_g_water' },
      { block: 'hirei_g_inv_word' },
    ],
  });
  P('riyo', 3, {
    name: '利用・応用 ③　比例と反比例のグラフ（応用）', title: '利用・応用 ③',
    memo: '交点と面積を求める大問。',
    blocks: [
      { block: 'hirei_graph_point' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　交点・面積・格子点', title: '比例と反比例　入試レベル ①',
    memo: '面積が傾きによらない問題・格子点の個数。大問は，グラフ上の 2 点と面積・交点と三角形。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hirei_x_ex_area_const', { sp: 36 }], ['hirei_x_ex_divcount', { sp: 36 }]] },
      { block: 'hirei_ex_trap' },
      { block: 'hirei_ex_sym' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　正方形・格子点・動く点', title: '比例と反比例　入試レベル ②',
    memo: '縦の線分の長さ。大問は，正方形・格子点と長方形・動く点。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hirei_x_ex_pq_int', { sp: 36 }]] },
      { block: 'hirei_ex_square' },
      { block: 'hirei_ex_lattice' },
      { block: 'hirei_ex_move3' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　往復・2 等分・歯車・範囲', title: '比例と反比例　入試レベル ③',
    memo: '大問は，往復する兄と弟・面積の 2 等分・歯車・比例定数の範囲・格子点の個数。',
    blocks: [
      { block: 'hirei_ex_meet' },
      { block: 'hirei_ex_bisect' },
      { block: 'hirei_ex_gear' },
      { block: 'hirei_ex_range' },
      { block: 'hirei_ex_count' },
    ],
  });
  /*TMPSTART*/
  ['hirei_g_sym','hirei_g_read_pts','hirei_g_inv_rect','hirei_g_range','hirei_g_area_point','hirei_g_pq_length','hirei_g_dynamic','hirei_x_b_graph_tri','hirei_word_prop','hirei_word_inv','hirei_graph_point','hirei_g_diagram','hirei_g_water','hirei_g_inv_word','hirei_ex_trap','hirei_ex_sym','hirei_ex_square','hirei_ex_lattice','hirei_ex_move3','hirei_ex_meet','hirei_ex_bisect','hirei_ex_gear','hirei_ex_range','hirei_ex_count'].forEach((g, i) => P('nyushi', 50 + i, { name: 'm ' + g, title: 'm ' + g, memo: 'm', blocks: [{ block: g }] }));
  ['hirei_judge','hirei_x_kansu','hirei_coord_read','hirei_coord_plot','hirei_range','hirei_x_ex_range2','hirei_eq_prop','hirei_eq_inv','hirei_eval','hirei_table','hirei_table_inv','hirei_x_moji','hirei_graph_read','hirei_graph_read_inv','hirei_graph_draw','hirei_graph_draw_inv','hirei_g_match_prop','hirei_g_match_inv','hirei_tri_area','hirei_g_tri_axis','hirei_x_sym_rect','hirei_x_para_d','hirei_x_maisu','hirei_x_tenbin','hirei_x_gear_pair','hirei_x_ex_area_const','hirei_x_ex_divcount','hirei_x_ex_pq_int'].forEach((g, i) => P('nyushi', 80 + i, { name: 'm ' + g, title: 'm ' + g, memo: 'm', blocks: [{ instr: '次の問いに答えなさい。', items: [g, g, g, g, g, g] }] }));
  /*TMPEND*/
})();
