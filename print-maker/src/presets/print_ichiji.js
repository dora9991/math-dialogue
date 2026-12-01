/* ================================================================
   中2　一次関数 — 演習プリント（小単元ごと）
   kansu  一次関数・変化の割合 …… ① 一次関数・変化の割合（基本） ② 傾き・切片・グラフ上の点（基本）
   shiki  式を求める・変域 ………… ① 式を求める（基本・標準） ② 変域（標準・応用）
   graph  グラフ（読む・かく） …… ① グラフをかく ② グラフを読む（式を求める） ③ 交点・条件（標準・応用）
   riyo   一次関数の利用 ………… ① 式・速さ ② 水そう ③ 座標平面の図形
   nyushi 入試レベル ………… ① ② ③
   どの小単元にも，最後に「応用・入試」を 1 枚（kansu の分は，そのために作った応用・入試の問題で組む）。ID の番号は x。
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'ichiji';
  const S = { sp: 10 }, K = { sp: 16 }, L = { sp: 22 }, V = { sp: 30 }, W = { sp: 36 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));

  /* ---------- 一次関数・変化の割合 ---------- */
  P('kansu', 1, {
    name: '一次関数・変化の割合 ①　一次関数と変化の割合（基本）', title: '一次関数・変化の割合 ①',
    memo: '一次関数であるものを選ぶ → 表の空らんをうめる → 変化の割合と y の増加量。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: [['ichiji_judge', { sp: 10 }], ['ichiji_judge', { sp: 10 }], ['ichiji_x_table', { sp: 14 }], ['ichiji_x_table', { sp: 14 }]] },
      { instr: '次の問いに答えなさい。', grid: 2, items: [['ichiji_rate', { sp: 22 }], ['ichiji_rate', { sp: 22 }], ['ichiji_rate', { sp: 22 }], ['ichiji_rate', { sp: 22 }], ['ichiji_rate', { sp: 22 }], ['ichiji_rate', { sp: 22 }]] },
    ],
  });
  P('kansu', 2, {
    name: '一次関数・変化の割合 ②　傾き・切片・グラフ上の点（基本）', title: '一次関数・変化の割合 ②',
    memo: 'グラフの傾きと切片を読む → グラフ上の点の座標を求める → 変化の割合。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['ichiji_slope', { sp: 14 }], ['ichiji_slope', { sp: 14 }], ['ichiji_slope', { sp: 14 }], ['ichiji_slope', { sp: 14 }], ['ichiji_x_point_on', { sp: 14 }], ['ichiji_x_point_on', { sp: 14 }], ['ichiji_x_point_on', { sp: 14 }], ['ichiji_x_point_on', { sp: 14 }], ['ichiji_rate', { sp: 14 }], ['ichiji_rate', { sp: 14 }]] },
    ],
  });
  P('kansu', 'x', {
    name: '一次関数・変化の割合　応用・入試', title: '一次関数・変化の割合　応用・入試',
    memo: '応用：式のない表の空らん・表から一次関数を選ぶ・反比例と変化の割合をくらべる。入試：文字をふくむ表と条件から式を決める・反比例と一次関数の変化の割合。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['ichiji_x_g_table_fill', K], ['ichiji_x_g_which_table', { sp: 20 }]] },
      { block: 'ichiji_x_g_hanpi', sp: [20, 30, 22] },
      { instr: '次の問いに答えなさい。', items: [['ichiji_x_exg_table_letter', L], ['ichiji_x_exg_hanpi_a', V]] },
    ],
  });

  /* ---------- 式を求める・変域 ---------- */
  P('shiki', 1, {
    name: '式を求める・変域 ①　一次関数の式を求める（基本・標準）', title: '式を求める・変域 ①',
    memo: '傾きと切片から式を書く → 傾き・通る点・2 点・平行 → 軸との交点から式を求める。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['ichiji_x_basic_eq', K], ['ichiji_x_basic_eq', K], ['ichiji_x_basic_eq', K], ['ichiji_eq_from', L], ['ichiji_eq_from', L], ['ichiji_eq_from', L], ['ichiji_eq_from', L], ['ichiji_x_eq_axes', L], ['ichiji_x_eq_axes', L], ['ichiji_x_eq_axes', L]] },
    ],
  });
  P('shiki', 2, {
    name: '式を求める・変域 ②　変域（標準・応用）', title: '式を求める・変域 ②',
    memo: 'x の変域から y の変域を求める → 変域の条件から a，b の値を求める。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['ichiji_range', K], ['ichiji_range', K], ['ichiji_range', K], ['ichiji_range', K], ['ichiji_range', K], ['ichiji_range', K], ['ichiji_x_range_coef', L], ['ichiji_x_range_coef', L], ['ichiji_x_range_coef', L], ['ichiji_x_range_coef', L]] },
    ],
  });
  P('shiki', 'x', {
    name: '式を求める・変域　応用・入試', title: '式を求める・変域　応用・入試',
    memo: '標準の仕上げ：2 点から式。応用：変域から係数を求める・3 点が一直線上にある。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['ichiji_eq_from', L], ['ichiji_x_range_coef', L], ['ichiji_x_range_coef', L], ['ichiji_x_collinear', L], ['ichiji_x_collinear', L]] },
    ],
  });

  /* ---------- グラフ（読む・かく） ---------- */
  P('graph', 1, {
    name: 'グラフ（読む・かく） ①　グラフをかく（標準）', title: 'グラフ ①　グラフをかく',
    memo: '一次関数のグラフ → 二元一次方程式のグラフ。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['ichiji_graph_draw'], ['ichiji_graph_draw'], ['ichiji_eq_graph'], ['ichiji_eq_graph']] },
    ],
  });
  P('graph', 2, {
    name: 'グラフ（読む・かく） ②　グラフを読む・式を求める（標準）', title: 'グラフ ②　グラフを読む',
    memo: '座標軸に平行な直線もふくめて，グラフから式を読みとる。大問は，グラフから直線の式を求める。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['ichiji_x_eq_hv'], ['ichiji_x_eq_hv'], ['ichiji_x_eq_hv']] },
      { block: 'ichiji_graph_read' },
    ],
  });
  P('graph', 3, {
    name: 'グラフ（読む・かく） ③　交点・条件（標準・応用）', title: 'グラフ ③　交点・条件',
    memo: '2 直線の交点の座標 → 交点の条件から係数を求める → 3 直線が 1 点で交わる。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['ichiji_intersect'], ['ichiji_intersect'], ['ichiji_x_param', L], ['ichiji_x_param', L], ['ichiji_x_three_lines', L], ['ichiji_x_three_lines', L]] },
    ],
  });
  P('graph', 'x', {
    name: 'グラフ（読む・かく）　応用・入試', title: 'グラフ　応用・入試',
    memo: '応用：3 直線・対称な直線・切片の範囲。入試：最短になる点 P・傾きの範囲・格子点の個数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['ichiji_x_three_lines', L], ['ichiji_x_reflect', L], ['ichiji_x_segment_b', L], ['ichiji_x_ex_shortest', W], ['ichiji_x_ex_segment', W], ['ichiji_x_ex_lattice', W]] },
    ],
  });

  /* ---------- 一次関数の利用 ---------- */
  P('riyo', 1, {
    name: '一次関数の利用 ①　式と速さ（標準・応用）', title: '一次関数の利用 ①',
    memo: '2 組の値から式を作る → ばね・ろうそくの長さ → 兄と弟の道のり（追いつく）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['ichiji_x_word_data', V], ['ichiji_x_word_data', V], ['ichiji_x_word_data', V]] },
      { block: 'ichiji_spring' },
      { block: 'ichiji_walk' },
    ],
  });
  P('riyo', 2, {
    name: '一次関数の利用 ②　水そう・2 組の値から式（応用）', title: '一次関数の利用 ②',
    memo: '水そうの水の量 → 2 つの水そう（グラフと等しくなる時刻）。最後に，2 組の値から式を作る文章題。',
    blocks: [
      { block: 'ichiji_water' },
      { block: 'ichiji_x_two_tanks' },
      { instr: '次の問いに答えなさい。', items: [['ichiji_x_word_data', V]] },
    ],
  });
  P('riyo', 3, {
    name: '一次関数の利用 ③　座標平面の図形（応用）', title: '一次関数の利用 ③',
    memo: '2 直線と y 軸の三角形 → 2 直線と x 軸の三角形 → 平行四辺形。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['ichiji_x_tri_yaxis', L]] },
      { block: 'ichiji_triangle' },
      { block: 'ichiji_x_parallelogram' },
    ],
  });
  P('riyo', 'x', {
    name: '一次関数の利用　応用・入試', title: '一次関数の利用　応用・入試',
    memo: '応用：y 軸と 2 直線の三角形・2 本の給水管（折れ線のグラフ）。入試：2 つの料金プランとグラフ。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['ichiji_x_tri_yaxis', L]] },
      { block: 'ichiji_x_pipes' },
      { block: 'ichiji_ex_fee' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　最短・格子点・動く点', title: '一次関数　入試レベル ①',
    memo: '線対称と最短 → 三角形の中の格子点。大問は，台形の辺上を動く点。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['ichiji_x_ex_shortest', { sp: 46 }], ['ichiji_x_ex_lattice', { sp: 46 }]] },
      { block: 'ichiji_ex_move' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　傾きの範囲・重なる面積・等積変形', title: '一次関数　入試レベル ②',
    memo: '直線が線分と交わる傾きの範囲。大問は，正方形が通りすぎる重なり・等積変形。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['ichiji_x_ex_segment', W]] },
      { block: 'ichiji_x_ex_overlap' },
      { block: 'ichiji_ex_equal_area' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　バス・出会い', title: '一次関数　入試レベル ③',
    memo: '大問は，往復するバスと歩く人・向かいあって進む 2 人。（料金プランの大問は「一次関数の利用　応用・入試」に）',
    blocks: [
      { block: 'ichiji_ex_bus', sp: [12, null, 26, 26] },
      { block: 'ichiji_x_ex_distance', sp: [14, 24, 36] },
    ],
  });
})();
