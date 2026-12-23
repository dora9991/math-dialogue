/* ================================================================
   チャレンジ 中3（35 週）— 補習プリント（得意な人向け）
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
  G(3, [
    ['展開と因数分解', [{items: [['nzukei_rittai_katamuke',{sp: 22}],['olym_zukei_common_tan',{sp: 22}]], instr: '次の問いに答えなさい。'},{block: 'tenkai_ex_digits'}]],
    ['展開と因数分解', [{items: [['nzukei_kakudo_kaiten',{sp: 22}],['olym_seisu_pow_last',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['tenkai_x_ex_prime']}]],
    ['展開と因数分解', [{items: [['nzukei_hi_renhi',{sp: 40}],['olym_baai_path_avoid',{sp: 40}]], instr: '次の問いに答えなさい。'},{items: ['tenkai_x_ex_odd_proof']}]],
    ['展開と因数分解', [{items: [['nzukei_hi_para_bfly',{sp: 40}],['olym_seisu_digit_min',{sp: 40}]], instr: '次の問いに答えなさい。'},{items: ['tenkai_x_ex_pair']}]],
    ['展開と因数分解', [{items: [['nzukei_idou_two_pt',{sp: 18}],['olym_zukei_cube_cut',{sp: 18}]], instr: '次の問いに答えなさい。'},{block: 'tenkai_x_ex_big_cubic'}]],
    ['平方根', [{items: [['nzukei_menseki_sq2',{sp: 34}],['olym_seisu_sq_diff',{sp: 34}]], instr: '次の問いに答えなさい。'},{block: 'heihou_ex_subst'}]],
    ['平方根', [{items: [['nzukei_hi_shadow',{sp: 18}],['olym_zukei_bisector',{sp: 18}]], instr: '次の問いに答えなさい。'},{block: 'heihou_ex_count'}]],
    ['平方根', [{items: [['nzukei_en_sec45',{sp: 40}]]},{items: [['olym_seisu_rem',{sp: 40}]]},{items: ['heihou_x_ex_diffsq']}]],
    ['平方根', [{items: [['nzukei_kakudo_star',{sp: 28}],['olym_shiki_sys_sum',{sp: 28}]], instr: '次の問いに答えなさい。'},{items: ['heihou_x_ex_sumroot']}]],
    ['平方根', [{items: [['nzukei_kakudo_tape',{sp: 19}],['olym_seisu_prime_two',{sp: 19}]], instr: '次の問いに答えなさい。'},{items: ['heihou_x_ex_samefloor']}]],
    ['平方根', [{items: [['nzukei_hi_inner',{sp: 22}],['olym_zukei_parallel',{sp: 22}]], instr: '次の問いに答えなさい。'},{block: 'heihou_x_ex_rootseq'}]],
    ['平方根', [{items: [['olym_zukei_center',{sp: 40}]]},{block: 'heihou_x_ex_floor_seq'}]],
    ['二次方程式', [{items: [['nzukei_rittai_views',{sp: 40}]]},{block: 'niji_ex_common'}]],
    ['二次方程式', [{items: [['nzukei_kakudo_heikou',{sp: 22}],['olym_baai_map',{sp: 22}]], instr: '次の問いに答えなさい。'},{block: 'niji_ex_consec'}]],
    ['二次方程式', [{items: [['nzukei_kakudo_ori_tri',{sp: 22}],['olym_seisu_consec_sum',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['niji_x_ex_radroot']}]],
    ['二次方程式', [{items: [['nzukei_en_touseki',{sp: 40}]]},{items: [['olym_seisu_gcd_lcm',{sp: 40}]]},{items: ['niji_x_ex_intpairs']}]],
    ['二次方程式', [{items: [['nzukei_idou_rot_semi',{sp: 40}]]},{items: [['olym_ronri_handshake',{sp: 40}]]},{items: ['niji_x_ex_common2']}]],
    ['二次方程式', [{items: [['nzukei_menseki_para_pt',{sp: 40}],['olym_seisu_always_div',{sp: 40}]], instr: '次の問いに答えなさい。'},{items: ['niji_x_ex_rootrel']}]],
    ['二次方程式', [{items: [['nzukei_menseki_diag',{sp: 34}],['olym_shiki_alt_sum',{sp: 34}]], instr: '次の問いに答えなさい。'},{block: 'niji_x_ex_b_frac'}]],
    ['関数 y=ax²', [{items: [['nzukei_rittai_tenkai_ten',{sp: 19}],['olym_shiki_four_prod',{sp: 19}]], instr: '次の問いに答えなさい。'},{block: 'kansu2_ex_move'}]],
    ['関数 y=ax²', [{items: [['nzukei_idou_rot_seg',{sp: 40}]]},{items: [['olym_seisu_div_min',{sp: 40}]]},{items: ['kansu2_x_ex_window']}]],
    ['関数 y=ax²', [{items: [['olym_shiki_alt_sq',{sp: 40}]]},{block: 'kansu2_x_ex_b_minpath'}]],
    ['関数 y=ax²', [{items: [['nzukei_rittai_ana',{sp: 19}],['olym_zukei_iso_chain',{sp: 19}]], instr: '次の問いに答えなさい。'},{items: ['kansu2_x_ex_ratio_line']}]],
    ['関数 y=ax²', [{items: [['nzukei_kakudo_quarter_eq',{sp: 28}],['olym_ronri_inv_prod',{sp: 28}]], instr: '次の問いに答えなさい。'},{items: ['kansu2_x_ex_area_pts']}]],
    ['相似な図形', [{items: [['nzukei_rittai_setsudan',{sp: 28}],['olym_ronri_tile',{sp: 28}]], instr: '次の問いに答えなさい。'},{items: ['soji_x_ex_para_ratio3']}]],
    ['相似な図形', [{items: [['nzukei_en_equal',{sp: 31}]]},{items: [['olym_seisu_coprime_frac',{sp: 31}]]},{items: ['soji_x_ex_lamp2']}]],
    ['相似な図形', [{items: [['nzukei_en_eq60',{sp: 34}]]},{items: [['olym_baai_map_ring',{sp: 34}]]},{items: ['soji_x_ex_trap_half']}]],
    ['円周角', [{items: [['nzukei_idou_slide',{sp: 14}],['olym_zukei_iso20',{sp: 14}]], instr: '次の問いに答えなさい。'},{items: ['enshu_x_ex_altitude']}]],
    ['円周角', [{items: [['nzukei_hi_ceva',{sp: 40}],['olym_baai_path_via',{sp: 40}]], instr: '次の問いに答えなさい。'},{items: ['enshu_x_ex_fold']}]],
    ['三平方の定理', [{items: [['nzukei_rittai_bou',{sp: 28}],['olym_ronri_checker',{sp: 28}]], instr: '次の問いに答えなさい。'},{items: ['sanhei_x_ex_cone_path']}]],
    ['三平方の定理', [{items: [['nzukei_idou_roll_area',{sp: 18}]]},{items: [['olym_zukei_reflect',{sp: 18}]]},{items: ['sanhei_x_ex_tri_fold']}]],
    ['三平方の定理', [{items: [['olym_zukei_tangent_len',{sp: 40}]]},{items: ['sanhei_x_ex_sq_circle']}]],
    ['三平方の定理', [{items: [['nzukei_idou_sector_roll',{sp: 22}]]},{items: [['olym_zukei_fold',{sp: 22}]]},{items: ['sanhei_x_exg_obtuse']}]],
    ['標本調査', [{items: [['nzukei_kakudo_ori_rect',{sp: 22}],['olym_seisu_prime_pqr',{sp: 22}]], instr: '次の問いに答えなさい。'},{items: ['hyohon_x_ex_add_white']}]],
    ['標本調査', [{items: [['nzukei_kakudo_clock',{sp: 28}],['olym_shiki_clock',{sp: 28}]], instr: '次の問いに答えなさい。'},{items: ['hyohon_x_ex_beans']}]],
  ]);
})();
