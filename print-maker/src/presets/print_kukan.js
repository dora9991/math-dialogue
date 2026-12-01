/* ================================================================
   中1　空間図形 — 演習プリント（小単元ごと）
   keitai  立体の名前・構成 ……… ① 基本 ② 標準・応用
   ichi    直線・平面の位置関係 … ① 基本 ② 標準 x 応用・入試
   toei    投影図・切断 ………… ① 基本・標準 ② 標準・応用
   taiseki 体積・表面積 ………… ① 角柱・円柱 ② 角錐・円錐 ③ 球・いろいろな立体
   tenkai  展開図・回転体 ……… ① 基本・標準 ② 応用
   ouyou   応用 ………………… ①
   nyushi  入試レベル ………… ① ② ③ ④
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kukan';
  /* 書く場所の高さ（mm） */
  const S = { sp: 10 }, K = { sp: 16 }, M = { sp: 22 }, V = { sp: 30 }, W = { sp: 32 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));
  const Q = '次の問いに答えなさい。';
  const PI = '次の問いに答えなさい。ただし，円周率は π とします。';
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));

  /* ---------- 立体の名前・構成 ---------- */
  P('keitai', 1, {
    name: '立体の名前・構成 ①　立体の名前と面・辺・頂点（基本）', title: '立体の名前・構成 ①',
    memo: '図から名前 → 特徴から名前 → 面・辺・頂点の数 → 面を動かしてできる立体。',
    blocks: [
      { instr: PI, items: [...rep('kukan_name', 3, S), ...rep('kukan_name_prop', 3, S), ...rep('kukan_count', 3, K), ...rep('kukan_x_move_face', 3, K)] },
    ],
  });
  P('keitai', 2, {
    name: '立体の名前・構成 ②　正多面体・頂点を切り落とした立体（標準・応用）', title: '立体の名前・構成 ②',
    memo: '正多面体の面・辺・頂点の数 → 頂点を切り落とした立体の辺・頂点の数。',
    blocks: [
      { instr: Q, items: [...rep('kukan_euler', 5, K), ...rep('kukan_x_ex_truncate', 5, M)] },
    ],
  });

  P('keitai', 'x', {
    name: '立体の名前・構成　応用・入試', title: '立体の名前・構成　応用・入試',
    memo: '応用：頂点を切り落とした立体・正多面体。入試：表面に色をぬった立方体を切り分ける。',
    blocks: [
      { instr: Q, items: [...rep('kukan_euler', 2, K), ...rep('kukan_x_ex_truncate', 3, M)] },
      { block: 'kukan_ex_painted' },
    ],
  });

  /* ---------- 直線・平面の位置関係 ---------- */
  P('ichi', 1, {
    name: '直線・平面の位置関係 ①　平面の決まり方・距離（基本）', title: '直線・平面の位置関係 ①',
    memo: '平面が 1 つに決まる条件 → 点と平面の距離・平行な面の距離。',
    blocks: [
      { instr: Q, items: [...rep('kukan_x_plane_det', 4, K), ...rep('kukan_x_distance', 4, K)] },
    ],
  });
  P('ichi', 2, {
    name: '直線・平面の位置関係 ②　直方体・三角柱・角すいの辺と面（標準）', title: '直線・平面の位置関係 ②',
    memo: '直方体の辺・面の位置関係 → 三角柱・角すいの辺や面の位置関係。',
    blocks: [
      { instr: '右の直方体について，次の問いに答えなさい。', items: rep('kukan_position', 4, M) },
      { instr: '次の問いに答えなさい。', items: rep('kukan_position_solid', 4, M) },
    ],
  });

  P('ichi', 'x', {
    name: '直線・平面の位置関係　応用・入試', title: '直線・平面の位置関係　応用・入試',
    memo: '応用：位置関係の正誤・2 つの条件をみたす辺や面・直方体を切った立体。入試：正 n 角柱のねじれの位置（偶奇）・かどを切り取った立方体。',
    blocks: [
      { instr: Q, items: [['kukan_x_g_truth', { sp: 30 }], ['kukan_x_g_cond_edge', { sp: 16 }], ['kukan_x_g_cond_edge', { sp: 16 }]] },
      { block: 'kukan_x_g_cut_block' },
      { instr: Q, items: [['kukan_x_exg_ngon_skew', { sp: 28 }], ['kukan_x_exg_cube_cut', { sp: 24 }]] },
    ],
  });

  /* ---------- 投影図・切断 ---------- */
  P('toei', 1, {
    name: '投影図・切断 ①　投影図と切り口（基本・標準）', title: '投影図・切断 ①',
    memo: '投影図から立体の名前 → 立体を切ったときの切り口 → 投影図から体積。',
    blocks: [
      { instr: Q, items: [...rep('kukan_toei_name', 2, S), ...rep('kukan_cut_cube', 2, K)] },
      { instr: PI, items: rep('kukan_toei_vol', 1, W) },
    ],
  });
  P('toei', 2, {
    name: '投影図・切断 ②　組み合わせた立体・切り取った立体（標準・応用）', title: '投影図・切断 ②',
    memo: '投影図から組み合わせた立体の体積。大問は，立方体のかどを切り取った三角すい。',
    blocks: [
      { instr: PI, items: [['kukan_toei_vol', W], ...rep('kukan_x_toei_combo', 2, W)] },
      { block: 'kukan_cut_vol' },
    ],
  });

  P('toei', 'x', {
    name: '投影図・切断　応用・入試', title: '投影図・切断　応用・入試',
    memo: '応用：組み合わせた立体・かどを切り取った立体。入試：投影図から積み木の個数。',
    blocks: [
      { instr: PI, items: [['kukan_x_toei_combo', W]] },
      { block: 'kukan_cut_vol' },
      { block: 'kukan_ex_blocks' },
    ],
  });

  /* ---------- 体積・表面積 ---------- */
  P('taiseki', 1, {
    name: '体積・表面積 ①　角柱・円柱（基本・標準）', title: '体積・表面積 ①',
    memo: '角柱の体積 → 円柱の体積 → 体積と表面積。',
    blocks: [
      { instr: PI, items: [...rep('kukan_volume_prism', 2, W), ...rep('kukan_cyl', 2, W), ...rep('kukan_surface_prism', 2, W), ...rep('kukan_cyl_surf', 2, W)] },
    ],
  });
  P('taiseki', 2, {
    name: '体積・表面積 ②　角すい・円すい（標準）', title: '体積・表面積 ②',
    memo: '角すい・円すいの体積 → 円すいの側面積・表面積。大問は，正四角すいの表面積と体積。',
    blocks: [
      { instr: PI, items: [...rep('kukan_pyramid', 2, W), ...rep('kukan_cone_vol', 2, W), ...rep('kukan_cone_surf', 2, W)] },
      { block: 'kukan_pyramid_surf' },
    ],
  });
  P('taiseki', 3, {
    name: '体積・表面積 ③　球・いろいろな立体（応用）', title: '体積・表面積 ③',
    memo: '球・半球 → くりぬいた立体 → 積み木の立体。大問は，L 字形の底面をもつ柱。',
    blocks: [
      { instr: PI, items: [...rep('kukan_sphere', 2, W), ['kukan_hollow', W], ['kukan_x_stack_surface', W]] },
      { block: 'kukan_prism_L' },
    ],
  });

  P('taiseki', 'x', {
    name: '体積・表面積　応用・入試', title: '体積・表面積　応用・入試',
    memo: '応用：くりぬいた立体・積み木の立体。入試：くりぬいた立方体。大問は，L 字形の柱。',
    blocks: [
      { instr: PI, items: [['kukan_hollow', W], ['kukan_x_stack_surface', W], ['kukan_x_ex_drill', W]] },
      { block: 'kukan_prism_L' },
    ],
  });

  /* ---------- 展開図・回転体 ---------- */
  P('tenkai', 1, {
    name: '展開図・回転体 ①　展開図と回転体（基本・標準）', title: '展開図・回転体 ①',
    memo: '円柱の展開図 → 立方体の展開図 → 回転体の体積・表面積。',
    blocks: [
      { instr: PI, items: [...rep('kukan_net', 2, W), ...rep('kukan_net_cube', 2, K), ...rep('kukan_rotate', 2, W)] },
    ],
  });
  P('tenkai', 2, {
    name: '展開図・回転体 ②　いろいろな回転体・展開図（応用）', title: '展開図・回転体 ②',
    memo: '台形・階段形を回転した立体 → 円柱・円すいの展開図の大問。',
    blocks: [
      { instr: PI, items: [['kukan_rotate2', W], ['kukan_rotate3', W], ['kukan_rotate3', W]] },
      { block: 'kukan_net_cone' },
    ],
  });

  P('tenkai', 'x', {
    name: '展開図・回転体　応用・入試', title: '展開図・回転体　応用・入試',
    memo: '応用：階段形の回転体・円柱の展開図。入試：軸からはなれた長方形の回転・展開図で重なる頂点。',
    blocks: [
      { instr: PI, items: [['kukan_rotate3', W]] },
      { block: 'kukan_net_read' },
      { block: 'kukan_ex_donut' },
      { block: 'kukan_ex_net_vertex' },
    ],
  });

  /* ---------- 応用 ---------- */
  P('ouyou', 1, {
    name: '応用 ①　水位の変化・球と円柱（応用）', title: '応用 ①　水位と球',
    memo: '立体を沈めたときの水面・容器を傾けたときの水。大問は，円柱にぴったり入った 3 個の球。',
    blocks: [
      { instr: PI, items: [...rep('kukan_displace', 2, W), ...rep('kukan_x_tilt_back', 2, W)] },
      { block: 'kukan_balls_cyl' },
    ],
  });

  P('ouyou', 'x', {
    name: '応用（水位・球と円柱）　応用・入試', title: '水位・球と円柱　応用・入試',
    memo: '応用：沈めた立体と水面・傾けた容器。入試：傾けてこぼれる直前の水・容器を傾けた水の大問。',
    blocks: [
      { instr: PI, items: [['kukan_displace', W], ['kukan_x_tilt_back', W], ['kukan_x_ex_tilt_spill', W]] },
      { block: 'kukan_ex_tilt' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　正四面体・色をぬった立方体・くりぬき', title: '空間図形　入試レベル ①',
    memo: '立方体をくりぬいた立体。大問は，立方体の中の正四面体・色をぬった立方体の切り分け。',
    blocks: [
      { instr: Q, items: [['kukan_x_ex_drill', { sp: 36 }]] },
      { block: 'kukan_ex_tetra' },
      { block: 'kukan_ex_painted' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　水の傾き・糸の最短・円すいの転がり', title: '空間図形　入試レベル ②',
    memo: '水がこぼれる直前の傾き。大問は，直方体にかけた糸の最短・円すいを平面上で転がす。',
    blocks: [
      { instr: Q, items: [['kukan_x_ex_tilt_spill', { sp: 36 }]] },
      { block: 'kukan_ex_shortest' },
      { block: 'kukan_ex_cone_roll' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　糸の最短・斜めに切った円柱・展開図', title: '空間図形　入試レベル ③',
    memo: 'かどを切り取った立体。大問は，円すいにかけた糸・斜めに切った円柱・展開図で重なる頂点。',
    blocks: [
      { instr: Q, items: [['kukan_x_ex_corner_cut', { sp: 36 }]] },
      { block: 'kukan_ex_cone_string' },
      { block: 'kukan_ex_slant_cyl' },
    ],
  });
  P('nyushi', 4, {
    name: '入試レベル ④　水そう・動く点・回転体・糸', title: '空間図形　入試レベル ④',
    memo: '大問は，水そうとおもり・辺上を動く点・軸からはなれた長方形の回転・直方体にかけた糸。',
    blocks: [
      { block: 'kukan_ex_water_block' },
      { block: 'kukan_ex_point_volume' },
      { block: 'kukan_ex_donut' },
    ],
  });
})();
