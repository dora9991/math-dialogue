/* ================================================================
   中1　平面図形 — 演習プリント（小単元ごと）
   en     円・おうぎ形 ……… ① 弧の長さ・面積（基本） ② 中心角・半径を求める（標準） ③ いろいろな図形（標準・応用）
   idou   図形の移動・対称 … ① 対称・移動（標準） ② 移動の応用（応用）
   sakuzu 作図 …………… ① 基本の作図（標準） ② 作図の応用（応用）
   yogo   用語・記号 ……… ① （基本）・応用・入試
   ouyou  応用 …………… ① 面積・長さ（応用） ② 弓形・転がる円・ロープ（応用）
   nyushi 入試レベル ……… ① ② ③
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'heimen';
  /* 書く場所の高さ（mm） */
  const S = { sp: 10 }, K = { sp: 16 }, M = { sp: 22 }, W = { sp: 30 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));

  /* ---------- 円・おうぎ形 ---------- */
  P('en', 1, {
    name: '円・おうぎ形 ①　弧の長さ・面積（基本）', title: '円・おうぎ形 ①',
    memo: '円の周の長さと面積 → 中心角と弧・面積の比例 → おうぎ形の弧の長さと面積。',
    blocks: [
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 2, items: [['heimen_circle', { sp: 20 }], ['heimen_circle', { sp: 20 }], ['heimen_x_arc_angle', { sp: 20 }], ['heimen_x_arc_angle', { sp: 20 }], ['heimen_sector', { sp: 20 }], ['heimen_sector', { sp: 20 }], ['heimen_sector2', { sp: 20 }], ['heimen_sector_perim', M]] },
    ],
  });
  P('en', 2, {
    name: '円・おうぎ形 ②　中心角・半径を求める／接線（標準）', title: '円・おうぎ形 ②',
    memo: '中心角・半径を求める → おうぎ形の比 → 円の接線と角度。',
    blocks: [
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['heimen_sector_inv', M], ['heimen_sector_inv', M], ['heimen_sector_inv', M], ['heimen_sector_ratio', M], ['heimen_sector_ratio', M], ['heimen_sector_ratio', M]] },
      { instr: '次の問いに答えなさい。', items: [['heimen_x_tangent_basic', K], ['heimen_x_tangent_basic', K]] },
      { block: 'heimen_tangent_angle' },
    ],
  });
  P('en', 3, {
    name: '円・おうぎ形 ③　いろいろな図形の面積と周（標準・応用）', title: '円・おうぎ形 ③',
    memo: '長方形と円の色のついた部分・弧の長さを利用した面積。大問は，トラックの周の長さと面積。',
    blocks: [
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['heimen_circles_in_rect', M], ['heimen_circles_in_rect', M], ['heimen_circles_in_rect', M], ['heimen_sector_formula', M], ['heimen_sector_formula', M]] },
      { block: 'heimen_track' },
    ],
  });

  P('en', 'x', {
    name: '円・おうぎ形　応用・入試', title: '円・おうぎ形　応用・入試',
    memo: '応用：弧の長さを利用した面積・四分円の図形。入試：円に内接する正方形と内側の円・直角三角形と 3 つの半円。',
    blocks: [
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['heimen_sector_formula', M], ['heimen_x_ex_square_arcs', W]] },
      { block: 'heimen_ex_nested' },
      { block: 'heimen_ex_lune' },
    ],
  });

  /* ---------- 図形の移動・対称 ---------- */
  P('idou', 1, {
    name: '図形の移動・対称 ①　対称・移動の基本（標準）', title: '図形の移動・対称 ①',
    memo: '線対称・点対称 → どの移動かを答える → 移動した図形をかく。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heimen_symmetry', K], ['heimen_symmetry', K], ['heimen_move_identify', M], ['heimen_move_identify', M]] },
      { instr: '次の作図をしなさい。', items: ['heimen_move_draw', 'heimen_move_draw'] },
    ],
  });
  P('idou', 2, {
    name: '図形の移動・対称 ②　移動の応用（標準・応用）', title: '図形の移動・対称 ②',
    memo: '回転移動の角・平行移動で通過した部分の面積。最後に，3 つの移動をまとめた大問。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heimen_x_rot_angle', M], ['heimen_x_rot_angle', M], ['heimen_x_slide_area', M], ['heimen_x_slide_area', M]] },
      { block: 'heimen_move' },
    ],
  });

  P('idou', 'x', {
    name: '図形の移動・対称　応用・入試', title: '図形の移動・対称　応用・入試',
    memo: '応用：回転移動で点が辺の延長上にくるときの角。入試：2 回の対称移動・三角形の辺が通過した部分。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heimen_x_rot_angle', M]] },
      { block: 'heimen_ex_two_reflect' },
      { block: 'heimen_ex_swept' },
    ],
  });

  /* ---------- 作図 ---------- */
  P('sakuzu', 1, {
    name: '作図 ①　垂直二等分線・角の二等分線・垂線（標準）', title: '作図 ①',
    memo: '垂直二等分線・角の二等分線・垂線の作図を 6 問。',
    blocks: [
      { instr: '次の作図をしなさい。作図に使った線は消さずに残しておきなさい。', items: ['heimen_construct', 'heimen_construct', 'heimen_construct', 'heimen_construct', 'heimen_construct', 'heimen_construct'] },
    ],
  });
  P('sakuzu', 2, {
    name: '作図 ②　最短・円の中心・接線（応用）', title: '作図 ②',
    memo: '最短の道・円の中心・接線の作図。2 辺に接する円・点を通る接線も。',
    blocks: [
      { instr: '次の作図をしなさい。作図に使った線は消さずに残しておきなさい。', items: ['heimen_construct2', 'heimen_construct2', 'heimen_construct2', 'heimen_construct2', 'heimen_x_tangent_circle'] },
    ],
  });

  P('sakuzu', 'x', {
    name: '作図　応用・入試', title: '作図　応用・入試',
    memo: '応用：円に接する直線・円の中心の作図。入試：特別な大きさの角・折り目・回転の中心の作図。',
    blocks: [
      { instr: '次の作図をしなさい。作図に使った線は消さずに残しておきなさい。', items: ['heimen_x_tangent_circle', 'heimen_ex_angle'] },
      { block: 'heimen_ex_fold' },
      { block: 'heimen_ex_rot_center' },
    ],
  });

  /* ---------- 用語・記号 ---------- */
  P('yogo', 1, {
    name: '用語・記号 ①　直線・角・円の用語と記号（基本）', title: '用語・記号 ①',
    memo: '直線・線分・半直線 → 距離 → 角の表し方 → 円の用語 → 記号（∥・⊥・弧）。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['heimen_x_line_kinds', M], ['heimen_x_line_kinds', M], ['heimen_x_distance', M], ['heimen_x_distance', M], ['heimen_x_angle_name', K], ['heimen_x_angle_name', K], ['heimen_term', S], ['heimen_term', S], ['heimen_term', S], ['heimen_term', S], ['heimen_symbol', S], ['heimen_symbol', S], ['heimen_symbol', S], ['heimen_symbol', S]] },
    ],
  });

  P('yogo', 'x', {
    name: '用語・記号　応用・入試', title: '用語・記号　応用・入試',
    memo: '応用：用語の正誤・方眼の図で ∥・⊥ を判断・点を結ぶ線分・直線・半直線の本数。入試：接線と半径の垂直を使う角・方眼で点と直線の距離・直線の本数から点の個数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heimen_x_g_truefalse', { sp: 12 }], ['heimen_x_g_symbol_grid', { sp: 14 }]] },
      { block: 'heimen_x_g_count' },
      { instr: '次の問いに答えなさい。', items: [['heimen_x_exg_tangent', { sp: 26 }], ['heimen_x_exg_grid_dist', { sp: 30 }], ['heimen_x_exg_lines', { sp: 30 }]] },
    ],
  });

  /* ---------- 応用 ---------- */
  P('ouyou', 1, {
    name: '応用 ①　時計の角・弓形・色のついた部分（標準・応用）', title: '応用 ①',
    memo: '時計の針がつくる角 → 弓形の面積 → 正方形と半円の色のついた部分。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heimen_clock', M], ['heimen_clock', M]] },
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['heimen_segment', M]] },
      { block: 'heimen_petals' },
    ],
  });
  P('ouyou', 2, {
    name: '応用 ②　転がる円・ロープの範囲（応用）', title: '応用 ②',
    memo: 'ロープでつながれた犬が動ける範囲。大問は，円が長方形のまわりを転がる問題・色のついた部分の面積と周。',
    blocks: [
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['heimen_dog_rope', { sp: 24 }], ['heimen_dog_rope', { sp: 24 }]] },
      { block: 'heimen_roll' },
      { block: 'heimen_composite' },
    ],
  });

  P('ouyou', 'x', {
    name: '応用（面積・長さ・角度）　応用・入試', title: '面積・長さ　応用・入試',
    memo: '応用：ロープでつながれた犬が動ける範囲。入試：長方形が転がるときの頂点の動き・円柱をひもで束ねる。',
    blocks: [
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['heimen_dog_rope', W]] },
      { block: 'heimen_ex_rect_roll' },
      { block: 'heimen_ex_string' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　回転・転がる図形', title: '平面図形　入試レベル ①',
    memo: '最短の道・円が円のまわりを転がる。大問は，半円の回転・おうぎ形が転がる。',
    blocks: [
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['heimen_x_ex_reflect_path', { sp: 24 }], ['heimen_x_ex_coin', { sp: 24 }]] },
      { block: 'heimen_ex_semi_rot' },
      { block: 'heimen_ex_sector_roll' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　作図・対称移動', title: '平面図形　入試レベル ②',
    memo: '特別な角の作図・折り目の作図・回転の中心の作図。大問は，2 回の対称移動。',
    blocks: [
      { instr: '次の作図をしなさい。作図に使った線は消さずに残しておきなさい。', items: ['heimen_ex_angle'] },
      { block: 'heimen_ex_fold' },
      { block: 'heimen_ex_rot_center' },
      { block: 'heimen_ex_two_reflect' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　面積・長さ', title: '平面図形　入試レベル ③',
    memo: '正方形の中の四分円がつくる図形。大問は，三角形の回転で辺が通過した部分・三日月形の面積。',
    blocks: [
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['heimen_x_ex_square_arcs', W]] },
      { block: 'heimen_ex_swept' },
      { block: 'heimen_ex_lune' },
    ],
  });
})();
