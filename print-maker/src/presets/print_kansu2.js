/* ================================================================
   中3　関数 y=ax² — 演習プリント（小単元ごと）
   shiki  式・表・グラフ ………… ① 式・表（基本） ② グラフを読む（基本） ③ グラフをかく（標準）
   henka  変域・変化の割合 ……… ① 変域（標準） ② 変化の割合（標準） ③ 変域・変化の割合の応用（応用）
   riyo   関数 y=ax² の利用 …… ① 落下・ふりこ・制動距離 ② 放物線と直線（標準） ③ 放物線と直線・図形（応用） ④ 動点・速さ・いろいろな関数
   nyushi 入試レベル ………… ① ② ③
   どの小単元にも，最後に「応用・入試」を 1 枚。ID の番号は x。
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kansu2';
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));
  const Q = (id, sp) => [id, { sp }];

  /* ---------- 式・表・グラフ ---------- */
  P('shiki', 1, {
    name: '式・表・グラフ ①　2 乗に比例・式・表（基本）', title: '式・表・グラフ ①',
    memo: '2 乗に比例するものを選ぶ → 式を求める → 表を完成させる → y の値から x の値を求める。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q('kansu2_x_select', 24), Q('kansu2_x_select', 24), Q('kansu2_eq', 22), Q('kansu2_eq', 22), Q('kansu2_eq', 22), Q('kansu2_table', 8), Q('kansu2_table', 8), Q('kansu2_x_find_x', 18), Q('kansu2_x_find_x', 18), Q('kansu2_x_find_x', 18)] },
    ],
  });
  P('shiki', 2, {
    name: '式・表・グラフ ②　グラフを読む（基本）', title: '式・表・グラフ ②',
    memo: '放物線のグラフから式を読みとる → グラフの性質（開く向き・開き方・対称）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q('kansu2_x_props', 8), Q('kansu2_x_props', 8), 'kansu2_graph_read', 'kansu2_graph_read', 'kansu2_graph_read'] },
    ],
  });
  P('shiki', 3, {
    name: '式・表・グラフ ③　グラフをかく（標準）', title: '式・表・グラフ ③',
    memo: '表を完成させてから，y=ax² のグラフを座標の図にかく。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q('kansu2_table', 8), Q('kansu2_table', 8), 'kansu2_graph_draw', 'kansu2_graph_draw', 'kansu2_graph_draw', 'kansu2_graph_draw'] },
    ],
  });
  P('shiki', 'x', {
    name: '式・表・グラフ　応用・入試', title: '式・表・グラフ　応用・入試',
    memo: '応用：2 つの放物線と，x 軸・y 軸に平行な線分。入試：放物線上の点でつくる長方形・正方形。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q('kansu2_x_vline', 28), Q('kansu2_x_hline', 28), Q('kansu2_x_hline', 28)] },
      { block: 'kansu2_ex_square' },
    ],
  });

  /* ---------- 変域・変化の割合 ---------- */
  P('henka', 1, {
    name: '変域・変化の割合 ①　y=ax² の変域（標準）', title: '変域・変化の割合 ①',
    memo: 'x の変域から y の変域を求める。x=0 をふくむ場合・ふくまない場合に注意する。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [Q('kansu2_range', 24), Q('kansu2_range', 24), Q('kansu2_range', 24), Q('kansu2_range', 24), Q('kansu2_range', 24), Q('kansu2_range', 24), Q('kansu2_range', 24), Q('kansu2_range', 24), Q('kansu2_range', 24), Q('kansu2_range', 24)] },
    ],
  });
  P('henka', 2, {
    name: '変域・変化の割合 ②　変化の割合（標準）', title: '変域・変化の割合 ②',
    memo: '変化の割合を求める → 変化の割合から比例定数 a を求める。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [Q('kansu2_rate', 22), Q('kansu2_rate', 22), Q('kansu2_rate', 22), Q('kansu2_rate', 22), Q('kansu2_x_rate_a', 26), Q('kansu2_x_rate_a', 26), Q('kansu2_x_rate_a', 26), Q('kansu2_x_rate_a', 26)] },
    ],
  });
  P('henka', 3, {
    name: '変域・変化の割合 ③　変域・平均の速さの応用（応用）', title: '変域・変化の割合 ③',
    memo: '変域から比例定数を求める → 変化の割合の応用 → 斜面を転がるボールの平均の速さ。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q('kansu2_param_range', 30), Q('kansu2_param_range', 30), Q('kansu2_param_range', 30), Q('kansu2_param_range', 30), Q('kansu2_x_slope_avg', 32), Q('kansu2_x_slope_avg', 32), Q('kansu2_x_slope_avg', 32)] },
    ],
  });
  P('henka', 'x', {
    name: '変域・変化の割合　応用・入試', title: '変域・変化の割合　応用・入試',
    memo: '応用：変域から比例定数・平均の速さ。入試：x の変域の端を求める問題。大問は，グラフから式を求めて変域・変化の割合を考える。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q('kansu2_param_range', 30), Q('kansu2_x_slope_avg', 32), Q('kansu2_x_ex_window', 34), Q('kansu2_x_ex_window', 34)] },
      { block: 'kansu2_x_b_graph_rate' },
    ],
  });

  /* ---------- 関数 y=ax² の利用 ---------- */
  P('riyo', 1, {
    name: '関数 y=ax² の利用 ①　落下・ふりこ・制動距離（標準）', title: '関数 y=ax² の利用 ①',
    memo: '物の落下（大問）→ ふりこの長さと時間 → 自動車の制動距離。',
    blocks: [
      { block: 'kansu2_fall' },
      { instr: '次の問いに答えなさい。', items: [Q('kansu2_x_pendulum', 32), Q('kansu2_x_pendulum', 32), Q('kansu2_brake', 36), Q('kansu2_brake', 36)] },
    ],
  });
  P('riyo', 2, {
    name: '関数 y=ax² の利用 ②　放物線と直線（標準・応用）', title: '関数 y=ax² の利用 ②',
    memo: '放物線上の 2 点を通る直線の式 → 放物線と直線の交点・三角形の面積（大問）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: ['kansu2_x_line2', 'kansu2_x_line2', 'kansu2_x_line2'] },
      { block: 'kansu2_line_intersect' },
    ],
  });
  P('riyo', 3, {
    name: '関数 y=ax² の利用 ③　放物線と直線・図形（応用）', title: '関数 y=ax² の利用 ③',
    memo: '交点から a と交点を求める → 格子点の個数 → 縦の線分の長さ（大問）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: ['kansu2_x_inter_a', 'kansu2_x_inter_a', 'kansu2_x_lattice'] },
      { block: 'kansu2_x_b_vseg' },
    ],
  });
  P('riyo', 4, {
    name: '関数 y=ax² の利用 ④　動点・速さ・いろいろな関数（標準・応用）', title: '関数 y=ax² の利用 ④',
    memo: '階段状のグラフ（料金）→ 動く 2 点と三角形の面積（大問）→ 坂を転がるボールと自転車（大問）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: ['kansu2_x_stair'] },
      { block: 'kansu2_x_b_move_pq' },
      { block: 'kansu2_x_b_chase' },
    ],
  });
  P('riyo', 'x', {
    name: '関数 y=ax² の利用　応用・入試', title: '関数 y=ax² の利用　応用・入試',
    memo: '応用：交点から a と交点を求める。入試：面積を 2 等分する直線・動く図形の重なる部分の面積。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q('kansu2_x_inter_a', 28)] },
      { block: 'kansu2_ex_bisect' },
      { block: 'kansu2_ex_move' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　変域・面積の比・2 等分・動く図形', title: '関数 y=ax²　入試レベル ①',
    memo: 'x の変域の端・面積の比で分ける直線。大問は，面積を 2 等分する直線・動く図形の重なる部分の面積。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q('kansu2_x_ex_window', 30), Q('kansu2_x_ex_ratio_line', 32)] },
      { block: 'kansu2_ex_bisect' },
      { block: 'kansu2_ex_move' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　面積の条件・平行四辺形・最短の道すじ', title: '関数 y=ax²　入試レベル ②',
    memo: '面積が決まった値になる点・x の変域の端。大問は，平行四辺形と面積の 2 等分・AP＋PB が最小になる点。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q('kansu2_x_ex_area_pts', 36), Q('kansu2_x_ex_window', 34)] },
      { block: 'kansu2_x_ex_b_pgram' },
      { block: 'kansu2_x_ex_b_minpath' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　等積変形・面積の等しい点', title: '関数 y=ax²　入試レベル ③',
    memo: '面積の比で分ける直線。大問は，等積変形・△PAB＝△OAB となる点をすべて求める。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q('kansu2_x_ex_ratio_line', 36)] },
      { block: 'kansu2_ex_equal' },
      { block: 'kansu2_x_ex_b_allpts' },
    ],
  });
})();
