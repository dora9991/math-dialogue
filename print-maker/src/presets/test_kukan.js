/* ================================================================
   中1　空間図形 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：いろいろな立体 → 直線や平面の位置関係 → 面の動き・回転体・投影図 → 展開図 → 表面積・体積 → 応用 → 入試
   図が多いので，前半の短い問題は 2 つずつ横に並べる（grid: 2）。
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_kukan_A', kind: 'test', unit: 'kukan',
    name: '空間図形　単元テスト A', title: '空間図形　単元テスト',
    memo: '立体の特徴・面の数・正多面体から体積まで。応用は台形の回転体・水そうに沈めた円すいや球・積み木の表面積・傾けた容器。最後はくりぬいた立方体の体積と表面積。',
    blocks: [
      { items: [['kukan_name_prop', 6], ['kukan_count', 6], ['kukan_euler', 6], ['kukan_x_plane_det', 6]], grid: 2 },
      { items: [['kukan_position_solid', 6], ['kukan_x_distance', 6]], grid: 2 },
      { items: [['kukan_x_move_face', 6], ['kukan_rotate', 6]], grid: 2 },
      { items: [['kukan_toei_name', 5], ['kukan_net_cube', 6]], grid: 2 },
      { items: [['kukan_cone_surf', 6], ['kukan_volume_prism', 5]], grid: 2 },
      { items: [['kukan_rotate2', 7, { sp: 36 }], ['kukan_displace', 6, { sp: 30 }]] },
      { items: [['kukan_x_stack_surface', 6, { sp: 36 }], ['kukan_x_tilt_back', 6, { sp: 34 }]] },
      { items: [['kukan_x_ex_drill', 5, { sp: 40 }]] },
    ],
  });

  PRESET({
    id: 'test_kukan_B', kind: 'test', unit: 'kukan',
    name: '空間図形　単元テスト B', title: '空間図形　単元テスト',
    memo: '直方体の位置関係と円柱の展開図を厚めに。応用は立方体のかどを切り取る大問・投影図から組み合わせた立体・回転体・くりぬいた円柱。最後は立方体のいくつかのかどを切り取った立体の体積と辺・頂点の数（切り口が接するかどうかの場合分け）。',
    blocks: [
      { items: [['kukan_name_prop', 6], ['kukan_count', 6], ['kukan_euler', 6], ['kukan_x_plane_det', 6]], grid: 2 },
      { items: [['kukan_position', 6]] },
      { items: [['kukan_x_distance', 6]] },
      { items: [['kukan_x_move_face', 6], ['kukan_rotate', 6]], grid: 2 },
      { items: [['kukan_net', 6], ['kukan_cyl', 5], ['kukan_volume_prism', 5]], grid: 2 },
      { block: 'kukan_cut_vol', pts: [3, 6, 3] },
      { items: [['kukan_x_toei_combo', 6, { sp: 34 }], ['kukan_rotate3', 6, { sp: 34 }], ['kukan_hollow', 7, { sp: 36 }]] },
      { items: [['kukan_x_ex_corner_cut', 5, { sp: 40 }]] },
    ],
  });

  PRESET({
    id: 'test_kukan_C', kind: 'test', unit: 'kukan',
    name: '空間図形　単元テスト C', title: '空間図形　単元テスト',
    memo: '投影図と角すいを厚めに。応用は円すいの側面にかけた糸（展開図で直線）・水そうに沈めた立体・回転体・くりぬいた円柱。最後は容器を水がこぼれる直前まで傾ける場合分け。',
    blocks: [
      { items: [['kukan_name_prop', 6], ['kukan_count', 6], ['kukan_euler', 6], ['kukan_x_plane_det', 6]], grid: 2 },
      { items: [['kukan_position_solid', 6], ['kukan_x_distance', 6]], grid: 2 },
      { items: [['kukan_x_move_face', 6], ['kukan_cyl', 5]], grid: 2 },
      { items: [['kukan_toei_vol', 6]] },
      { block: 'kukan_pyramid_surf', pts: [6, 5] },
      { block: 'kukan_ex_cone_string', pts: [3, 6, 3] },
      { items: [['kukan_displace', 6, { sp: 24 }], ['kukan_rotate3', 6, { sp: 24 }], ['kukan_hollow', 7, { sp: 26 }]] },
      { items: [['kukan_x_ex_tilt_spill', 5, { sp: 28 }]] },
    ],
  });
})();
