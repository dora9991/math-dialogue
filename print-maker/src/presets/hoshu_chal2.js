/* ================================================================
   チャレンジ 中2（35 週）— 補習プリント（得意な人向け）
   1 枚 ＝ 中学入試の図形 ＋ 数学オリンピックに挑戦 ＋ その週の単元の入試レベル（余裕があれば復習 1 問。せまい枚は 2 問）。
   単元は授業の順。同じ問題の型は，1 つの学年の中で 1 回だけ使う。新しい問題は作らず，確かめ済みの問題を組み合わせたもの。
   どの枚も A4 1 ページに収まることを，数値を引き直しながら確かめて並びを決めた。
   ================================================================ */
(() => {
  'use strict';
  const G = (g, rows) => rows.forEach(([unit, blocks], i) => PRESET({
    id: `hoshu_chal${g}_${String(i + 1).padStart(2, '0')}`, kind: 'hoshu', unit: `chal${g}`, pages: 1, few: true,
    name: `チャレンジ 中${g}　第${i + 1}週（${unit}）`, title: `チャレンジ 中${g}　第${i + 1}週`, subtitle: '得意な人向け・チャレンジ',
    memo: `中学入試の図形・数学オリンピック ＋ 「${unit}」の入試レベル。`, blocks,
  }));
  G(2, [
    ['式の計算', [{items: [['nzukei_menseki_sq2',{sp: 18}],['olym_baai_bars',{sp: 18}]], instr: '次の問いに答えなさい。'},{block: 'shiki_ex_surface'}]],
    ['式の計算', [{items: [['nzukei_hi_inner',{sp: 28}],['olym_ronri_cards',{sp: 28}]], instr: '次の問いに答えなさい。'},{block: 'shiki_ex_digits', sp: [null, 21]}]],
    ['式の計算', [{items: [['nzukei_idou_rot_semi',{sp: 40}]]},{items: [['olym_seisu_fact_zeros',{sp: 40}]]},{items: ['shiki_x_digit_cond']}]],
    ['式の計算', [{items: [['nzukei_kakudo_sq_tri',{sp: 22}],['olym_baai_derange',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['shiki_x_digit_move']}]],
    ['式の計算', [{items: [['nzukei_menseki_pyth',{sp: 40}],['olym_baai_pigeon',{sp: 40}]], instr: '次の問いに答えなさい。'},{items: ['shiki_x_cond_mult']}]],
    ['式の計算', [{items: [['olym_baai_digit_sum',{sp: 40}]]},{block: 'shiki_x_ex_cards'}]],
    ['連立方程式', [{items: [['nzukei_en_rr',{sp: 28}]]},{items: [['olym_shiki_lin_count',{sp: 28}]]},{block: 'renri_ex_train'}]],
    ['連立方程式', [{items: [['nzukei_rittai_setsudan_dai',{sp: 22}],['olym_zukei_ceva',{sp: 22}]], instr: '次の問いに答えなさい。'},{block: 'renri_ex_mistake'}]],
    ['連立方程式', [{items: [['nzukei_rittai_nuri',{sp: 28}],['olym_baai_stairs',{sp: 28}]], instr: '次の問いに答えなさい。'},{block: 'renri_ex_profit'}]],
    ['連立方程式', [{items: [['nzukei_en_petal',{sp: 22}]]},{items: [['olym_shiki_telescope',{sp: 22}]]},{block: 'renri_ex_pond'}]],
    ['連立方程式', [{items: [['nzukei_kakudo_boomerang',{sp: 18}],['olym_baai_path_via',{sp: 18}]], instr: '次の問いに答えなさい。'},{items: ['renri_x_ex_digits3']}]],
    ['連立方程式', [{items: [['nzukei_idou_roll_jogi',{sp: 34}]]},{items: [['olym_shiki_absmin',{sp: 34}]]},{items: ['renri_x_ex_cond']}]],
    ['連立方程式', [{items: [['nzukei_rittai_setsudan',{sp: 34}],['olym_ronri_nim_table',{sp: 34}]], instr: '次の問いに答えなさい。'},{items: ['renri_x_ex_saltswap']}]],
    ['連立方程式', [{items: [['nzukei_en_sq_gap',{sp: 22}]]},{items: [['olym_seisu_ab_sum',{sp: 22}]]},{block: 'renri_x_ex_b_late'}]],
    ['一次関数', [{items: [['nzukei_hi_ef',{sp: 22}],['olym_ronri_liar',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['ichiji_x_ex_lattice']}]],
    ['一次関数', [{items: [['nzukei_hi_ceva',{sp: 28}],['olym_ronri_balance',{sp: 28}]], instr: '次の問いに答えなさい。'},{items: ['ichiji_x_ex_segment']}]],
    ['平行と合同', [{items: [['nzukei_en_q_semi',{sp: 40}]]},{items: ['heikou_ex_hexagram']}]],
    ['平行と合同', [{items: [['nzukei_hi_shadow',{sp: 16}],['olym_zukei_quad_area',{sp: 16}]], instr: '次の問いに答えなさい。'},{items: ['heikou_x_ex_fold_eq']}]],
    ['平行と合同', [{items: [['nzukei_en_eq60',{sp: 28}]]},{items: [['olym_zukei_bisector',{sp: 28}]]},{items: ['heikou_x_ex_zig_eq']}]],
    ['三角形と四角形', [{items: [['olym_shiki_kufu_bunpai',{sp: 40}]]},{block: 'shoumei_ex_para_area'}]],
    ['三角形と四角形', [{items: [['nzukei_rittai_dan',{sp: 22}],['olym_zukei_dodeca',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['shoumei_x_ex_sq45']}]],
    ['三角形と四角形', [{items: [['nzukei_hi_renhi',{sp: 40}],['olym_baai_path_avoid',{sp: 40}]], instr: '次の問いに答えなさい。'},{items: ['shoumei_x_ex_rt_iso_line']}]],
    ['三角形と四角形', [{items: [['nzukei_rittai_views',{sp: 22}],['olym_zukei_tangent_len',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['shoumei_x_ex_sq_perp']}]],
    ['三角形と四角形', [{items: [['olym_seisu_div_sum',{sp: 40}]]},{block: 'shoumei_x_ex_grid_area'}]],
    ['確率', [{items: [['nzukei_idou_circ_out',{sp: 40}]]},{block: 'kakuritsu_ex_box'}]],
    ['確率', [{items: [['nzukei_en_diff',{sp: 34}]]},{items: [['olym_ronri_chameleon',{sp: 34}]]},{items: ['kakuritsu_x_add_balls']}]],
    ['確率', [{items: [['nzukei_en_equal',{sp: 22}]]},{items: [['olym_ronri_league',{sp: 22}]]},{items: ['kakuritsu_x_square_area']}]],
    ['確率', [{items: [['nzukei_rittai_himo',{sp: 34}],['olym_ronri_invariant',{sp: 34}]], instr: '次の問いに答えなさい。'},{items: ['kakuritsu_x_flip_cards']}]],
    ['確率', [{items: [['nzukei_rittai_katamuke',{sp: 22}],['olym_ronri_order',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['kakuritsu_x_exg_bag2cond']}]],
    ['確率', [{items: [['nzukei_idou_slide',{sp: 34}],['olym_ronri_nim',{sp: 34}]], instr: '次の問いに答えなさい。'},{items: ['kakuritsu_x_exg_cardn']}]],
    ['データの分布', [{items: [['nzukei_hi_pyr',{sp: 40}]]},{block: 'hakohige_ex_judge'}]],
    ['データの分布', [{items: [['nzukei_hi_bfly_len',{sp: 28}],['olym_seisu_mult_9_11',{sp: 28}]], instr: '次の問いに答えなさい。'},{block: 'hakohige_ex_change'}]],
    ['データの分布', [{items: [['nzukei_kakudo_quarter_eq',{sp: 40}]]},{items: ['hakohige_x_ex_count_range']}]],
    ['データの分布', [{items: [['olym_zukei_iso20',{sp: 40}]]},{items: ['hakohige_x_ex_iqr_bounds']}]],
    ['データの分布', [{items: [['nzukei_menseki_diag',{sp: 14}],['olym_baai_nonadj',{sp: 14}]], instr: '次の問いに答えなさい。'},{block: 'hakohige_x_exb_add_keep'}]],
  ]);
})();
