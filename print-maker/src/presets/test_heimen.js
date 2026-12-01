/* ================================================================
   中1　平面図形 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   並べ方：直線・角・距離 → 図形の移動 → 基本の作図 → 作図の利用 → 円とおうぎ形 → 面積の応用 → 入試
   図の多い単元なので，小問は 17〜18 にしぼり，A4 で 4 ページに収める。
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_heimen_A', kind: 'test', unit: 'heimen',
    name: '平面図形　単元テスト A', title: '平面図形　単元テスト',
    memo: '用語・記号から円とおうぎ形まで。応用は回転移動と角，作図の利用（最短・円の中心・接線），ロープの犬，正方形とおうぎ形の面積。最後は正方形と 4 つの四分円（正三角形を見つける）。',
    blocks: [
      { items: [['heimen_x_line_kinds', 6], ['heimen_x_angle_name', 6], ['heimen_x_distance', 6], ['heimen_term', 4]] },
      { items: [['heimen_move_identify', 7], ['heimen_x_rot_angle', 6]] },
      { items: [['heimen_construct', 7], ['heimen_construct2', 7]] },
      { items: [['heimen_x_tangent_basic', 6], ['heimen_x_arc_angle', 6]] },
      { items: [['heimen_sector', 6, { sp: 12 }], ['heimen_sector_inv', 7, { sp: 12 }], ['heimen_sector_ratio', 7], ['heimen_sector_formula', 7, { sp: 12 }], ['heimen_dog_rope', 7, { sp: 20 }]] },
      { items: [['heimen_x_ex_square_arcs', 5, { sp: 20 }]] },
    ],
  });

  PRESET({
    id: 'test_heimen_B', kind: 'test', unit: 'heimen',
    name: '平面図形　単元テスト B', title: '平面図形　単元テスト',
    memo: '記号・直線・距離・角の表し方。応用は平行移動で通過した部分（方眼），接する円の作図，弧の長さを使うおうぎ形の面積，弓形。最後は角の内部の点からの最短の道（対称移動 2 回）。',
    blocks: [
      { items: [['heimen_symbol', 4], ['heimen_x_line_kinds', 6], ['heimen_x_distance', 6], ['heimen_x_angle_name', 6]] },
      { items: [['heimen_move_identify', 7], ['heimen_x_slide_area', 7]] },
      { items: [['heimen_construct', 7], ['heimen_x_tangent_circle', 7]] },
      { items: [['heimen_x_tangent_basic', 6], ['heimen_x_arc_angle', 6]] },
      { items: [['heimen_circle', 6, { sp: 12 }], ['heimen_sector2', 6, { sp: 12 }], ['heimen_sector_inv', 7, { sp: 12 }], ['heimen_sector_formula', 7, { sp: 12 }], ['heimen_segment', 7]] },
      { items: [['heimen_x_ex_reflect_path', 5, { sp: 22 }]] },
    ],
  });

  PRESET({
    id: 'test_heimen_C', kind: 'test', unit: 'heimen',
    name: '平面図形　単元テスト C', title: '平面図形　単元テスト',
    memo: '基本は A と同じ型。応用は紙を折ったときの折り目の作図と説明，弧の長さを使うおうぎ形の面積，弓形の面積。最後は円が円のまわりを転がるときの回転数。',
    blocks: [
      { items: [['heimen_x_line_kinds', 6], ['heimen_x_angle_name', 6], ['heimen_x_distance', 6], ['heimen_term', 4]] },
      { items: [['heimen_move_identify', 7]] },
      { items: [['heimen_construct', 7]] },
      { items: [['heimen_x_tangent_basic', 6], ['heimen_x_arc_angle', 6]] },
      { block: 'heimen_ex_fold', pts: [7, 7] },
      { items: [['heimen_sector', 6, { sp: 12 }], ['heimen_sector_ratio', 7], ['heimen_sector_inv', 7, { sp: 12 }], ['heimen_sector_formula', 6, { sp: 13 }], ['heimen_segment', 7]] },
      { items: [['heimen_x_ex_coin', 5, { sp: 22 }]] },
    ],
  });
})();
