/* ================================================================
   中3　三平方の定理 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：定理（辺の長さ）→ 定理の逆 → 特別な直角三角形 → 長方形・方眼・立体 → 平面・座標・空間の利用 → 応用 → 入試
   図の多い単元なので，図のある短い小問は 3 列（または 2 列）に並べて，A4 で 4 ページに収める。
   基本の小問は 6 点まで，標準の小問は 7 点まで。
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_sanhei_A', kind: 'test', unit: 'sanhei',
    name: '三平方の定理　単元テスト A', title: '三平方の定理　単元テスト',
    memo: '平面図形を厚めに。応用は 3 辺がわかる三角形の高さ（方程式）と直角三角形の内接円。最後は円外の点からの 2 本の接線と，もう 1 本の接線の長さ。',
    blocks: [
      { items: [['sanhei_side', 4], ['sanhei_side', 4], ['sanhei_x_hyp_height', 6]], grid: 3 },
      { items: [['sanhei_judge', 6]] },
      { items: [['sanhei_special', 5], ['sanhei_special', 5]], grid: 2 },
      { items: [['sanhei_x_rect_diag', 6], ['sanhei_x_grid_square', 6], ['sanhei_cuboid', 5]], grid: 3 },
      { block: 'sanhei_iso_height', pts: [4, 5] },
      { items: [['sanhei_coord', 6]], grid: 1 },
      { items: [['sanhei_chord', 5]], grid: 1 },
      { items: [['sanhei_x_tri_3sides', 8, { sp: 28 }], ['sanhei_x_incircle', 9, { sp: 28 }]] },
      { block: 'sanhei_x_ex_tangent_pair', pts: [3, 8, 5] },
    ],
  });

  PRESET({
    id: 'test_sanhei_B', kind: 'test', unit: 'sanhei',
    name: '三平方の定理　単元テスト B', title: '三平方の定理　単元テスト',
    memo: '空間図形を厚めに（円すいの高さと体積・正四角柱の切り口）。応用は座標平面上の三角形の形（定理の逆）と正六角形。最後は正三角形の折り返し（方程式）。',
    blocks: [
      { items: [['sanhei_side', 4], ['sanhei_side', 4], ['sanhei_x_two_tri', 6], ['sanhei_x_hyp_height', 6]], grid: 2 },
      { items: [['sanhei_judge', 6]] },
      { items: [['sanhei_special', 5], ['sanhei_special', 5]], grid: 2 },
      { items: [['sanhei_x_rect_diag', 5], ['sanhei_x_grid_square', 6]], grid: 2 },
      { block: 'sanhei_cone', pts: [5, 6] },
      { block: 'sanhei_x_prism_cut', pts: [6, 6, 7] },
      { items: [['sanhei_x_coord_tri', 9, { sp: 28 }]] },
      { items: [['sanhei_x_hexagon', 9, { sp: 28 }]] },
      { items: [['sanhei_x_ex_tri_fold', 5, { sp: 30 }]] },
    ],
  });

  PRESET({
    id: 'test_sanhei_C', kind: 'test', unit: 'sanhei',
    name: '三平方の定理　単元テスト C', title: '三平方の定理　単元テスト',
    memo: '特別な直角三角形を中心に。応用は 45°・30°・60° をふくむ三角形，球の切り口，半円に内接する正方形。最後は y＝ax² のグラフと軸上の点を通る折れ線の最短。',
    blocks: [
      { items: [['sanhei_side', 4], ['sanhei_side', 4], ['sanhei_x_two_tri', 7]], grid: 3 },
      { items: [['sanhei_judge', 6]] },
      { items: [['sanhei_special', 5], ['sanhei_special', 5]], grid: 2 },
      { items: [['sanhei_x_rect_diag', 6], ['sanhei_x_grid_square', 5], ['sanhei_cuboid', 6]], grid: 3 },
      { items: [['sanhei_x_cone_surface', 6]], grid: 1 },
      { block: 'sanhei_x_tri_45_30', pts: [4, 4, 8] },
      { items: [['sanhei_x_sphere_cut', 8, { sp: 28 }]] },
      { items: [['sanhei_x_semicircle_sq', 9, { sp: 28 }]] },
      { block: 'sanhei_x_ex_parabola_min', pts: [4, 4, 5] },
    ],
  });
})();
