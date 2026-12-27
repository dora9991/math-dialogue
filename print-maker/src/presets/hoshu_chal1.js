/* ================================================================
   チャレンジ 中1（35 週）— 補習プリント（得意な人向け）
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
  G(1, [
    ['正負の数', [{items: [['nzukei_menseki_deg30',{sp: 31}],['olym_baai_digit_sum',{sp: 31}]], instr: '次の問いに答えなさい。'},{block: 'sei_ex_table'}]],
    ['正負の数', [{items: [['nzukei_kakudo_jogi',{sp: 18}],['olym_seisu_rem',{sp: 18}]], instr: '次の問いに答えなさい。'},{items: ['sei_ex_order']}]],
    ['正負の数', [{items: [['nzukei_rittai_bou',{sp: 15}],['olym_zukei_ceva',{sp: 15}]], instr: '次の問いに答えなさい。'},{block: 'sei_ex_ops'}]],
    ['正負の数', [{items: [['nzukei_hi_share',{sp: 28}],['olym_shiki_avg_speed',{sp: 28}]], instr: '次の問いに答えなさい。'},{items: ['sei_x_ex_factorial']},{items: [['sei_ex_calc',{sp: 28}]]}]],
    ['正負の数', [{items: [['nzukei_kakudo_seita',{sp: 40}]]},{items: ['sei_x_ex_signs']}]],
    ['正負の数', [{items: [['nzukei_kakudo_ori_tri',{sp: 14}],['olym_baai_map',{sp: 14}]], instr: '次の問いに答えなさい。'},{items: ['sei_x_exg_kagen_count']}]],
    ['正負の数', [{items: [['nzukei_en_string',{sp: 40}]]},{items: [['olym_ronri_weekday',{sp: 40}]]},{items: ['sei_x_exg_johjo_negmax']}]],
    ['文字と式', [{items: [['nzukei_rittai_omori',{sp: 25}],['olym_ronri_nim',{sp: 25}]], instr: '次の問いに答えなさい。'},{block: 'moji_ex_plans'}]],
    ['文字と式', [{items: [['nzukei_rittai_tenkai_men',{sp: 28}],['olym_baai_not_div',{sp: 28}]], instr: '次の問いに答えなさい。'},{block: 'moji_ex_mean'}]],
    ['文字と式', [{items: [['nzukei_hi_para_bfly',{sp: 28}],['olym_ronri_tile',{sp: 28}]], instr: '次の問いに答えなさい。'},{items: ['moji_x_ex_cubes']}]],
    ['文字と式', [{items: [['nzukei_kakudo_en_r',{sp: 40}]]},{items: ['moji_x_exg_atai_fugo']}]],
    ['文字と式', [{items: [['nzukei_menseki_rect_tri',{sp: 15}],['olym_shiki_magic',{sp: 15}]], instr: '次の問いに答えなさい。'},{items: ['moji_x_exg_atai_erabu']},{items: [['sei_x_exg_johjo_prodsum',{sp: 15}]]}]],
    ['方程式', [{items: [['nzukei_kakudo_boomerang',{sp: 22}],['olym_seisu_coprime_frac',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['hou_ex_bench']}]],
    ['方程式', [{items: [['nzukei_idou_rot90',{sp: 28}]]},{items: [['olym_ronri_balance',{sp: 28}]]},{block: 'hou_ex_late'}]],
    ['方程式', [{items: [['nzukei_idou_dog',{sp: 40}]]},{block: 'hou_ex_trains'}]],
    ['方程式', [{items: [['nzukei_hi_trap4',{sp: 22}],['olym_seisu_digit_min',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['hou_x_ex_natural']},{items: [['sei_x_ex_three',{sp: 22}]]}]],
    ['方程式', [{items: [['nzukei_kakudo_sq_tri',{sp: 18}],['olym_shiki_group',{sp: 18}]], instr: '次の問いに答えなさい。'},{items: ['hou_x_ex_janken']}]],
    ['方程式', [{items: [['nzukei_menseki_stairs',{sp: 22}],['olym_seisu_pow_last',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['hou_x_exg_param']},{items: [['hou_ex_param',{sp: 22}]]}]],
    ['方程式', [{items: [['nzukei_en_sec45',{sp: 34}]]},{items: [['olym_ronri_nim_table',{sp: 34}]]},{items: ['hou_x_exg_shadow']}]],
    ['方程式', [{items: [['nzukei_kakudo_chain',{sp: 22}],['olym_shiki_absmin',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['hou_x_exg_blend']}]],
    ['比例・反比例', [{items: [['nzukei_idou_two_pt',{sp: 22}],['olym_zukei_dodeca',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['hirei_x_ex_area_const']}]],
    ['比例・反比例', [{items: [['nzukei_kakudo_ori_rect',{sp: 18}],['olym_baai_pigeon',{sp: 18}]], instr: '次の問いに答えなさい。'},{items: ['hirei_x_ex_divcount']}]],
    ['比例・反比例', [{items: [['nzukei_idou_ten_tri',{sp: 40}],['olym_zukei_pick',{sp: 40}]], instr: '次の問いに答えなさい。'},{items: ['hirei_x_ex_pq_int']}]],
    ['平面図形', [{items: [['nzukei_menseki_road',{sp: 28}],['olym_ronri_water',{sp: 28}]], instr: '次の問いに答えなさい。'},{items: ['heimen_x_ex_reflect_path']}]],
    ['平面図形', [{items: [['nzukei_idou_rect_roll',{sp: 28}]]},{items: [['olym_ronri_checker',{sp: 28}]]},{items: ['heimen_x_ex_coin']}]],
    ['平面図形', [{items: [['nzukei_hi_base2',{sp: 40}],['olym_ronri_chameleon',{sp: 40}]], instr: '次の問いに答えなさい。'},{items: ['heimen_x_ex_square_arcs']}]],
    ['平面図形', [{items: [['nzukei_idou_roll_area',{sp: 28}]]},{items: [['olym_ronri_switch',{sp: 28}]]},{items: ['heimen_x_exg_tangent']}]],
    ['平面図形', [{items: [['nzukei_hi_trap_rev',{sp: 40}],['olym_ronri_invariant',{sp: 40}]], instr: '次の問いに答えなさい。'},{items: ['heimen_x_exg_grid_dist']}]],
    ['空間図形', [{items: [['nzukei_idou_rot_seg',{sp: 28}]]},{items: [['olym_ronri_order',{sp: 28}]]},{items: ['kukan_x_ex_drill']}]],
    ['空間図形', [{items: [['nzukei_rittai_ana',{sp: 19}],['olym_zukei_lattice_in',{sp: 19}]], instr: '次の問いに答えなさい。'},{items: ['kukan_x_ex_tilt_spill']}]],
    ['空間図形', [{items: [['nzukei_kakudo_clock',{sp: 22}],['olym_seisu_fact_zeros',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['kukan_x_exg_ngon_skew']}]],
    ['空間図形', [{items: [['nzukei_en_leaf',{sp: 28}]]},{items: [['olym_ronri_liar',{sp: 28}]]},{items: ['kukan_x_exg_cube_cut']}]],
    ['資料の活用', [{items: [['nzukei_rittai_kaiten',{sp: 34}]]},{items: [['olym_shiki_kufu_bunpai',{sp: 34}]]},{block: 'shiryo_ex_join'}]],
    ['資料の活用', [{items: [['nzukei_en_semis',{sp: 22}]]},{items: [['olym_baai_map_ring',{sp: 22}]]},{items: ['shiryo_x_ex_freq_unknown']}]],
    ['資料の活用', [{items: [['nzukei_kakudo_heikou',{sp: 15}],['olym_shiki_fukumen',{sp: 15}]], instr: '次の問いに答えなさい。'},{items: ['shiryo_x_ex_two_values']}]],
  ]);
})();
