/* ================================================================
   中3　三平方の定理 — 演習プリント（小単元ごと）
   teiri   三平方の定理とその逆 …… ① 辺の長さ・逆（基本） ② 特別な直角三角形・高さ（基本・標準） x 応用・入試
   heimen  平面図形への利用 ……… ① 特別な直角三角形・高さ（標準） ② 2 点間の距離・座標（標準・応用） ③ 円と接線・弦（標準・応用） ④ 折り返し・いろいろな図形（応用）
   kukan   空間図形への利用 ……… ① 直方体の対角線（基本・標準） ② 円すい・角すいの高さと体積（標準・応用） ③ 最短距離・切り口（応用）
   nyushi  入試レベル ………… ① ② ③
   「応用・入試」は teiri・heimen・kukan に 1 枚ずつ。ID の番号は x。
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'sanhei';
  /* 書く場所の高さ（mm）：図つきの基本 K・長さ J／途中の式がある計算 L／文章・図の問題 V・W／長い問題 X */
  const J = { sp: 20 }, K = { sp: 24 }, L = { sp: 26 }, V = { sp: 28 }, W = { sp: 32 }, X = { sp: 36 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));

  /* ---------- 三平方の定理とその逆 ---------- */
  P('teiri', 1, {
    name: '三平方の定理とその逆 ①　辺の長さ・直角三角形か（基本）', title: '三平方の定理とその逆 ①',
    memo: '直角三角形の辺の長さ → 長方形・正方形の対角線 → 方眼の正方形 → 三平方の定理の逆。',
    blocks: [
      { instr: '次の図で，$x$ の値を求めなさい。', grid: 2, items: [['sanhei_side', J], ['sanhei_side', J], ['sanhei_side', J], ['sanhei_side', J]] },
      { instr: '次の問いに答えなさい。', grid: 2, items: [['sanhei_x_rect_diag', J], ['sanhei_x_rect_diag', J]] },
      { instr: '次の問いに答えなさい。', items: [['sanhei_x_grid_square', J]] },
      { items: [['sanhei_judge', { sp: 12 }]] },
    ],
  });
  P('teiri', 2, {
    name: '三平方の定理とその逆 ②　特別な直角三角形・高さ（基本・標準）', title: '三平方の定理とその逆 ②',
    memo: '30°・60°，45° の直角三角形 → 高さを共有する 2 つの直角三角形 → 斜辺にひいた垂線。',
    blocks: [
      { instr: '次の図で，$x$，$y$ の値を求めなさい。', grid: 2, items: [['sanhei_special', K], ['sanhei_special', K]] },
      { instr: '次の図で，$x$ の値を求めなさい。', grid: 2, items: [['sanhei_x_two_tri', V], ['sanhei_x_hyp_height', V], ['sanhei_x_two_tri', V], ['sanhei_x_hyp_height', V]] },
      { instr: '次の問いに答えなさい。', grid: 2, items: [['sanhei_x_rect_diag', J], ['sanhei_x_rect_diag', J]] },
    ],
  });

  P('teiri', 'x', {
    name: '三平方の定理とその逆　応用・入試', title: '三平方の定理とその逆　応用・入試',
    memo: '応用：定理の証明（面積）・辺を文字で表した直角三角形・斜辺で場合分け。入試：鋭角・鈍角三角形になる整数の辺・方眼の上の直角三角形。',
    blocks: [
      { block: 'sanhei_x_g_proof', sp: [null, 24] },
      { instr: '次の問いに答えなさい。', items: [['sanhei_x_g_eqside', { sp: 24 }], ['sanhei_x_g_which', { sp: 22 }], ['sanhei_x_exg_obtuse', { sp: 30 }]] },
      { block: 'sanhei_x_exg_grid', sp: [12, 20, 28] },
    ],
  });

  /* ---------- 平面図形への利用 ---------- */
  P('heimen', 1, {
    name: '平面図形への利用 ①　三角形・台形の高さと面積（標準）', title: '平面図形への利用 ①',
    memo: '二等辺三角形・台形の高さと面積。最後は 3 辺から高さを求める方程式。',
    blocks: [
      { block: 'sanhei_iso_height' },
      { block: 'sanhei_trapezoid' },
      { instr: '次の問いに答えなさい。', items: [['sanhei_x_tri_3sides', X], ['sanhei_x_tri_3sides', X]] },
    ],
  });
  P('heimen', 2, {
    name: '平面図形への利用 ②　2 点間の距離・座標（標準・応用）', title: '平面図形への利用 ②',
    memo: '座標平面上の 2 点間の距離 → 三角形の形と面積 → 放物線上の 2 点。',
    blocks: [
      { instr: '次の問いに答えなさい。座標の 1 目もりを 1 cm とします。', grid: 2, items: [['sanhei_coord', K], ['sanhei_coord', K]] },
      { instr: '次の問いに答えなさい。座標の 1 目もりを 1 cm とします。', items: [['sanhei_x_coord_tri', W], ['sanhei_x_coord_tri', W]] },
      { block: 'sanhei_x_parabola_dist' },
    ],
  });
  P('heimen', 3, {
    name: '平面図形への利用 ③　円と接線・弦（標準・応用）', title: '平面図形への利用 ③',
    memo: '円の弦と中心からの距離 → 円の接線の長さ → 内接円 → 半円に内接する正方形。',
    blocks: [
      { instr: '次の図で，$x$ の値を求めなさい。O は円の中心で，弦 AB の図では OH⊥AB，接線 PA の図では A が接点です。', grid: 2, items: [['sanhei_chord', K], ['sanhei_tangent', K]] },
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['sanhei_x_incircle', W], ['sanhei_x_semicircle_sq', W], ['sanhei_x_incircle', W], ['sanhei_x_semicircle_sq', W]] },
    ],
  });
  P('heimen', 4, {
    name: '平面図形への利用 ④　折り返し・いろいろな図形（応用）', title: '平面図形への利用 ④',
    memo: '長方形の折り返し → 45°・30°・60° をふくむ三角形 → 正六角形 → 半円に内接する正方形。',
    blocks: [
      { block: 'sanhei_fold' },
      { block: 'sanhei_x_tri_45_30' },
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['sanhei_x_hexagon', W], ['sanhei_x_semicircle_sq', W]] },
    ],
  });

  P('heimen', 'x', {
    name: '平面図形への利用　応用・入試', title: '平面図形への利用　応用・入試',
    memo: '応用：内接円。入試：正三角形の折り返し・正方形の中の円・円外の点からの 2 本の接線。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['sanhei_x_incircle', W], ['sanhei_x_ex_tri_fold', W], ['sanhei_x_ex_sq_circle', W]] },
      { block: 'sanhei_x_ex_tangent_pair' },
    ],
  });

  /* ---------- 空間図形への利用 ---------- */
  P('kukan', 1, {
    name: '空間図形への利用 ①　直方体の対角線（基本・標準）', title: '空間図形への利用 ①',
    memo: '直方体・立方体の対角線の長さ → 立方体の中の三角形の面積。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['sanhei_cuboid', K], ['sanhei_cuboid', K], ['sanhei_cuboid', K], ['sanhei_cuboid', K], ['sanhei_cuboid', K], ['sanhei_cuboid', K], ['sanhei_space', K], ['sanhei_space', K]] },
    ],
  });
  P('kukan', 2, {
    name: '空間図形への利用 ②　円すい・角すいの高さと体積（標準・応用）', title: '空間図形への利用 ②',
    memo: '円すいの母線・表面積 → 円すいの高さと体積 → 正四角すいの高さ・体積・辺。',
    blocks: [
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 2, items: [['sanhei_x_cone_surface', K], ['sanhei_x_cone_surface', K]] },
      { block: 'sanhei_cone' },
      { block: 'sanhei_pyramid' },
    ],
  });
  P('kukan', 3, {
    name: '空間図形への利用 ③　最短距離・切り口（応用）', title: '空間図形への利用 ③',
    memo: '面にそった最短の長さ → 球の切り口 → 正四角柱の切り口。',
    blocks: [
      { block: 'sanhei_shortest' },
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['sanhei_x_sphere_cut', W], ['sanhei_x_sphere_cut', W]] },
      { block: 'sanhei_x_prism_cut' },
    ],
  });

  P('kukan', 'x', {
    name: '空間図形への利用　応用・入試', title: '空間図形への利用　応用・入試',
    memo: '応用：正四角柱の切り口。入試：円すいの側面にかけた糸・正四角すいと点から平面までの距離。',
    blocks: [
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['sanhei_x_ex_cone_path', W]] },
      { block: 'sanhei_x_prism_cut' },
      { block: 'sanhei_x_ex_pyramid_dist' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　正三角形の折り返し・立方体の切り口・放物線', title: '三平方の定理　入試レベル ①',
    memo: '正三角形の折り返し。大問は，立方体を切ってできる三角錐・放物線上の最短の長さ。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['sanhei_x_ex_tri_fold', X]] },
      { block: 'sanhei_ex_cube_cut' },
      { block: 'sanhei_x_ex_parabola_min' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　円すいの糸・正四面体・2 本の接線', title: '三平方の定理　入試レベル ②',
    memo: '円すいの側面にかけた糸の最短の長さ。大問は，正四面体の高さと体積・円外の点からひいた接線。',
    blocks: [
      { instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', items: [['sanhei_x_ex_cone_path', X]] },
      { block: 'sanhei_ex_tetra' },
      { block: 'sanhei_x_ex_tangent_pair' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　対角線で折る・正四角すいと距離', title: '三平方の定理　入試レベル ③',
    memo: '長方形を対角線で折ったときの長さと面積・正四角すいの中の三角形と点から平面までの距離。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['sanhei_x_ex_sq_circle', X]] },
      { block: 'sanhei_ex_fold', sp: [28, null, null] },
      { block: 'sanhei_x_ex_pyramid_dist' },
    ],
  });
})();
