/* ================================================================
   tpl_sub.js — 小単元の分類（問題ライブラリの絞り込み用）
   各テンプレートに t.sub（小単元ID）を付ける。新しい問題を足したらここにも追加する。
   ================================================================ */
'use strict';

/* 単元ごとの小単元（表示順）と，そこに入れるテンプレートID */
const SUBDEF = {
  sei: [
    ['imi', '意味・分類・数直線', ['sei_meaning', 'sei_classify', 'sei_numline_read', 'sei_numline_dec', 'sei_numline_plot', 'sei_numline_dist']],
    ['abs', '絶対値・数の大小', ['sei_abs', 'sei_abs_count', 'sei_compare', 'sei_order']],
    ['kagen', '加法・減法', ['sei_add', 'sei_sub', 'sei_addsub', 'sei_frac_addsub', 'sei_decimal']],
    ['johjo', '乗法・除法', ['sei_mul', 'sei_mul3', 'sei_div', 'sei_frac_muldiv']],
    ['konzai', '累乗・四則の混合', ['sei_power', 'sei_power2', 'sei_mixed1', 'sei_mixed2', 'sei_distrib']],
    ['inzu', '素因数分解', ['sei_prime', 'sei_prime_judge', 'sei_prime_sq']],
    ['riyo', '利用・応用', ['sei_avg_base', 'sei_temp_diff', 'sei_max_product', 'sei_ap_altitude', 'sei_ap_score', 'sei_ap_magic']],
    ['nyushi', '入試レベル', ['sei_ex_calc', 'sei_ex_janken', 'sei_ex_table', 'sei_ex_prime', 'sei_ex_order', 'sei_ex_seq', 'sei_ex_error', 'sei_ex_ops', 'sei_ex_abs', 'sei_ex_timezone']],
  ],
  moji: [
    ['hyoki', '文字式の表し方', ['moji_notation', 'moji_notation_rev']],
    ['atai', '式の値', ['moji_subst', 'moji_subst2']],
    ['suryo', '数量を文字式で表す', ['moji_express', 'moji_express2', 'moji_ineq']],
    ['keisan', '一次式の計算', ['moji_simplify', 'moji_paren', 'moji_muldiv', 'moji_frac']],
    ['kisoku', '規則性・整数の性質', ['moji_pattern', 'moji_digits', 'moji_ap_pattern_dots', 'moji_ap_calendar', 'moji_ap_reason']],
    ['nyushi', '入試レベル', ['moji_ex_tiles', 'moji_ex_match_grid', 'moji_ex_integer', 'moji_ex_percent', 'moji_ex_perimeter', 'moji_ex_snake', 'moji_ex_plans', 'moji_ex_mean', 'moji_ex_stairs', 'moji_ex_planting']],
  ],
  hou: [
    ['toki', '方程式を解く（基本）', ['hou_basic', 'hou_two_step', 'hou_solution_check', 'hou_find_const']],
    ['iroiro', 'いろいろな方程式', ['hou_transposition', 'hou_paren', 'hou_decimal', 'hou_fraction']],
    ['hirei', '比例式', ['hou_ratio']],
    ['riyo', '方程式の利用（文章題）', ['hou_word_price', 'hou_word_distribute', 'hou_word_int', 'hou_word_age', 'hou_word_rect', 'hou_word_speed', 'hou_word_percent']],
    ['ouyou', '方程式の利用（応用）', ['hou_ap_salt', 'hou_ap_round', 'hou_ap_roundtrip', 'hou_ap_ratio', 'hou_ap_sale', 'hou_ap_digits', 'hou_ap_road', 'hou_ap_train']],
    ['nyushi', '入試レベル', ['hou_ex_bench', 'hou_ex_clock', 'hou_ex_pipe', 'hou_ex_late', 'hou_ex_trains', 'hou_ex_salt_swap', 'hou_ex_students', 'hou_ex_param', 'hou_ex_digits3', 'hou_ex_river', 'hou_ex_avg', 'hou_ex_swap']],
  ],
  hirei: [
    ['kansu', '関数・座標', ['hirei_judge', 'hirei_range', 'hirei_coord_read', 'hirei_coord_plot', 'hirei_g_sym']],
    ['shiki', '式・値・表', ['hirei_eq_prop', 'hirei_eq_inv', 'hirei_eval', 'hirei_table', 'hirei_table_inv']],
    ['graph', 'グラフ（読む・かく）', ['hirei_graph_read', 'hirei_graph_read_inv', 'hirei_graph_draw', 'hirei_graph_draw_inv', 'hirei_g_match_prop', 'hirei_g_match_inv', 'hirei_g_read_pts', 'hirei_g_range', 'hirei_g_inv_rect']],
    ['zahyo', '座標と図形（面積・動く点）', ['hirei_tri_area', 'hirei_g_tri_axis', 'hirei_g_area_point', 'hirei_g_pq_length', 'hirei_g_dynamic']],
    ['riyo', '利用・応用', ['hirei_word_prop', 'hirei_word_inv', 'hirei_graph_point', 'hirei_g_diagram', 'hirei_g_water', 'hirei_g_inv_word']],
    ['nyushi', '入試レベル', ['hirei_ex_trap', 'hirei_ex_sym', 'hirei_ex_square', 'hirei_ex_lattice', 'hirei_ex_move3', 'hirei_ex_meet', 'hirei_ex_bisect', 'hirei_ex_gear', 'hirei_ex_range', 'hirei_ex_count']],
  ],
  heimen: [
    ['en', '円・おうぎ形', ['heimen_circle', 'heimen_sector', 'heimen_sector2', 'heimen_sector_inv', 'heimen_sector_formula', 'heimen_composite', 'heimen_sector_perim', 'heimen_sector_ratio', 'heimen_circles_in_rect', 'heimen_track', 'heimen_tangent_angle']],
    ['idou', '図形の移動・対称', ['heimen_move', 'heimen_move_identify', 'heimen_move_draw', 'heimen_symmetry']],
    ['sakuzu', '作図', ['heimen_construct', 'heimen_construct2']],
    ['yogo', '用語・記号', ['heimen_term', 'heimen_symbol']],
    ['ouyou', '応用（面積・長さ・角度）', ['heimen_segment', 'heimen_petals', 'heimen_roll', 'heimen_dog_rope', 'heimen_clock']],
    ['nyushi', '入試レベル', ['heimen_ex_semi_rot', 'heimen_ex_sector_roll', 'heimen_ex_rect_roll', 'heimen_ex_circle_sq', 'heimen_ex_two_reflect', 'heimen_ex_angle', 'heimen_ex_fold', 'heimen_ex_rot_center', 'heimen_ex_swept', 'heimen_ex_string', 'heimen_ex_nested', 'heimen_ex_lune']],
  ],
  kukan: [
    ['keitai', '立体の名前・構成', ['kukan_name', 'kukan_name_prop', 'kukan_count', 'kukan_euler']],
    ['ichi', '直線・平面の位置関係', ['kukan_position', 'kukan_position_solid']],
    ['toei', '投影図・切断', ['kukan_toei_name', 'kukan_toei_vol', 'kukan_cut_cube', 'kukan_cut_vol']],
    ['taiseki', '体積・表面積', ['kukan_volume_prism', 'kukan_surface_prism', 'kukan_cyl', 'kukan_cyl_surf', 'kukan_cone_vol', 'kukan_cone_surf', 'kukan_pyramid', 'kukan_sphere', 'kukan_hollow', 'kukan_pyramid_surf', 'kukan_prism_L']],
    ['tenkai', '展開図・回転体', ['kukan_net', 'kukan_rotate', 'kukan_rotate2', 'kukan_net_cube', 'kukan_net_cone', 'kukan_net_read', 'kukan_rotate3']],
    ['ouyou', '応用（水位・球と円柱）', ['kukan_displace', 'kukan_balls_cyl']],
    ['nyushi', '入試レベル', ['kukan_ex_tetra', 'kukan_ex_painted', 'kukan_ex_blocks', 'kukan_ex_tilt', 'kukan_ex_cone_roll', 'kukan_ex_cone_string', 'kukan_ex_slant_cyl', 'kukan_ex_net_vertex', 'kukan_ex_water_block', 'kukan_ex_point_volume', 'kukan_ex_donut', 'kukan_ex_shortest']],
  ],
  shiryo: [
    ['daihyo', '代表値（平均など）', ['shiryo_stats', 'shiryo_avg_weight', 'shiryo_ap_meanfreq']],
    ['dosu', '度数分布・ヒストグラム', ['shiryo_freq_table', 'shiryo_hist_read']],
    ['soutai', '相対度数・確率', ['shiryo_relfreq', 'shiryo_prob', 'shiryo_ap_relcmp', 'shiryo_ap_estimate']],
    ['nyushi', '入試レベル', ['shiryo_ex_two_class', 'shiryo_ex_cumrel', 'shiryo_ex_unknown', 'shiryo_ex_join', 'shiryo_ex_bins', 'shiryo_ex_missing2', 'shiryo_ex_claims', 'shiryo_ex_cap_game']],
  ],
};
/* ---- 中2 ---- */
Object.assign(SUBDEF, {
  shiki: [
    ['takoushiki', '多項式の加減・項と次数', ['shiki_terms', 'shiki_addsub', 'shiki_num_mul', 'shiki_frac']],
    ['tankou', '単項式の乗除', ['shiki_mono_mul', 'shiki_mono_mix']],
    ['atai', '式の値・等式の変形', ['shiki_subst', 'shiki_transform']],
    ['riyo', '文字式の利用（説明）', ['shiki_explain', 'shiki_geom']],
    ['nyushi', '入試レベル', ['shiki_ex_calendar', 'shiki_ex_track', 'shiki_ex_surface', 'shiki_ex_digits']],
  ],
  renri: [
    ['toku', '連立方程式を解く', ['renri_check', 'renri_kagen', 'renri_dainyu']],
    ['iroiro', 'いろいろな連立方程式', ['renri_paren', 'renri_frac', 'renri_abc', 'renri_param']],
    ['riyo', '連立方程式の利用', ['renri_word_price', 'renri_word_speed', 'renri_word_percent', 'renri_word_digits', 'renri_word_salt']],
    ['nyushi', '入試レベル', ['renri_ex_train', 'renri_ex_mistake', 'renri_ex_profit', 'renri_ex_pond']],
  ],
  ichiji: [
    ['kansu', '一次関数・変化の割合', ['ichiji_judge', 'ichiji_rate', 'ichiji_slope']],
    ['shiki', '式を求める・変域', ['ichiji_eq_from', 'ichiji_range']],
    ['graph', 'グラフ（読む・かく）', ['ichiji_graph_read', 'ichiji_graph_draw', 'ichiji_eq_graph', 'ichiji_intersect']],
    ['riyo', '一次関数の利用', ['ichiji_triangle', 'ichiji_water', 'ichiji_spring', 'ichiji_walk']],
    ['nyushi', '入試レベル', ['ichiji_ex_move', 'ichiji_ex_equal_area', 'ichiji_ex_fee', 'ichiji_ex_bus']],
  ],
  heikou: [
    ['heikou', '平行線と角', ['heikou_parallel', 'heikou_zigzag', 'heikou_zigzag2']],
    ['kaku', '三角形・多角形の角', ['heikou_tri_ext', 'heikou_poly_sum', 'heikou_polygon_x', 'heikou_dart', 'heikou_bisector']],
    ['goudou', '合同と証明', ['heikou_congr_find', 'heikou_assume', 'heikou_proof']],
    ['nyushi', '入試レベル', ['heikou_ex_fold', 'heikou_ex_hexagram', 'heikou_ex_bisect3']],
  ],
  shoumei: [
    ['nitohen', '二等辺三角形・直角三角形', ['shoumei_iso_angle', 'shoumei_iso_multi', 'shoumei_right_congr']],
    ['heikoushihenkei', '平行四辺形', ['shoumei_para_prop', 'shoumei_para_cond', 'shoumei_para_angle', 'shoumei_special']],
    ['menseki', '平行線と面積', ['shoumei_area_equal']],
    ['shoumei', '証明・逆', ['shoumei_proof_iso', 'shoumei_proof_para', 'shoumei_equilateral', 'shoumei_converse']],
    ['nyushi', '入試レベル', ['shoumei_ex_fold', 'shoumei_ex_para_area', 'shoumei_ex_square']],
  ],
  kakuritsu: [
    ['kihon', '確率の求め方', ['kakuritsu_dice1', 'kakuritsu_coin', 'kakuritsu_bag1']],
    ['iroiro', 'いろいろな確率', ['kakuritsu_dice2', 'kakuritsu_cards2', 'kakuritsu_draw2', 'kakuritsu_kuji', 'kakuritsu_not']],
    ['ouyou', '確率の利用', ['kakuritsu_select', 'kakuritsu_janken', 'kakuritsu_dice_coord']],
    ['nyushi', '入試レベル', ['kakuritsu_ex_move', 'kakuritsu_ex_dice_area', 'kakuritsu_ex_box']],
  ],
  hakohige: [
    ['shibun', '四分位数・四分位範囲', ['hakohige_quartile', 'hakohige_iqr', 'hakohige_missing']],
    ['hako', '箱ひげ図（読む・かく・くらべる）', ['hakohige_read', 'hakohige_draw', 'hakohige_compare', 'hakohige_hist_match']],
    ['nyushi', '入試レベル', ['hakohige_ex_judge', 'hakohige_ex_change']],
  ],
});
/* ---- 中3 ---- */
Object.assign(SUBDEF, {
  tenkai: [
    ['tenkai', '式の展開・乗法公式', ['tenkai_mono_poly', 'tenkai_poly_poly', 'tenkai_formula', 'tenkai_mixed']],
    ['inshu', '因数分解', ['tenkai_common', 'tenkai_factor', 'tenkai_factor2']],
    ['riyo', '式の計算の利用', ['tenkai_numcalc', 'tenkai_subst', 'tenkai_replace', 'tenkai_explain']],
    ['nyushi', '入試レベル', ['tenkai_ex_road', 'tenkai_ex_int', 'tenkai_ex_calendar', 'tenkai_ex_digits']],
  ],
  heihou: [
    ['imi', '平方根の意味・大小', ['heihou_meaning', 'heihou_compare', 'heihou_rational']],
    ['keisan', '根号をふくむ式の計算', ['heihou_simplify', 'heihou_muldiv', 'heihou_addsub', 'heihou_rationalize', 'heihou_mixed']],
    ['riyo', '平方根の利用', ['heihou_approx', 'heihou_int_range', 'heihou_integer_n', 'heihou_frac_part']],
    ['nyushi', '入試レベル', ['heihou_ex_subst', 'heihou_ex_count', 'heihou_ex_grid']],
  ],
  niji: [
    ['toku', '二次方程式を解く', ['niji_sqrt', 'niji_factor', 'niji_formula', 'niji_complete', 'niji_mixed']],
    ['riyo', '二次方程式の利用', ['niji_param', 'niji_word_num', 'niji_word_rect', 'niji_word_move', 'niji_word_price']],
    ['nyushi', '入試レベル', ['niji_ex_box', 'niji_ex_common', 'niji_ex_consec', 'niji_ex_move2']],
  ],
  kansu2: [
    ['shiki', '式・表・グラフ', ['kansu2_eq', 'kansu2_table', 'kansu2_graph_read', 'kansu2_graph_draw']],
    ['henka', '変域・変化の割合', ['kansu2_range', 'kansu2_rate', 'kansu2_param_range']],
    ['riyo', '関数 y=ax² の利用', ['kansu2_fall', 'kansu2_brake', 'kansu2_line_intersect']],
    ['nyushi', '入試レベル', ['kansu2_ex_bisect', 'kansu2_ex_equal', 'kansu2_ex_square', 'kansu2_ex_move']],
  ],
  soji: [
    ['jouken', '相似な図形・相似条件', ['soji_ratio', 'soji_cond', 'soji_find_tri', 'soji_proof']],
    ['heikou', '平行線と線分の比', ['soji_parallel_tri', 'soji_parallel_x', 'soji_parallel_lines', 'soji_midpoint', 'soji_bisector', 'soji_trapezoid']],
    ['menseki', '面積比・体積比・相似の利用', ['soji_area_vol', 'soji_area_tri', 'soji_shadow']],
    ['nyushi', '入試レベル', ['soji_ex_para', 'soji_ex_tri_ratio', 'soji_ex_fold', 'soji_ex_cone']],
  ],
  enshu: [
    ['kihon', '円周角の定理', ['enshu_basic', 'enshu_diameter', 'enshu_arc', 'enshu_combo']],
    ['gyaku', '円周角の定理の逆・いろいろな角', ['enshu_concyclic', 'enshu_quad', 'enshu_tangent', 'enshu_polygon']],
    ['soji', '円と相似', ['enshu_chords', 'enshu_proof']],
    ['nyushi', '入試レベル', ['enshu_ex_angle', 'enshu_ex_diameter', 'enshu_ex_bisect']],
  ],
  sanhei: [
    ['teiri', '三平方の定理とその逆', ['sanhei_side', 'sanhei_judge', 'sanhei_special']],
    ['heimen', '平面図形への利用', ['sanhei_iso_height', 'sanhei_coord', 'sanhei_chord', 'sanhei_tangent', 'sanhei_trapezoid', 'sanhei_fold']],
    ['kukan', '空間図形への利用', ['sanhei_cuboid', 'sanhei_cone', 'sanhei_pyramid', 'sanhei_shortest', 'sanhei_space']],
    ['nyushi', '入試レベル', ['sanhei_ex_cube_cut', 'sanhei_ex_tetra', 'sanhei_ex_fold']],
  ],
  hyohon: [
    ['kihon', '標本調査の考え方', ['hyohon_kind', 'hyohon_terms', 'hyohon_method']],
    ['suitei', '標本から推定する', ['hyohon_ratio', 'hyohon_estimate']],
    ['nyushi', '入試レベル', ['hyohon_ex']],
  ],
});
/* 補習の単元（g: 0）の小単元。問題は tpl_x の側で sub を書く */
Object.assign(SUBDEF, {
  fuku: [['keisan', '整数・小数の計算', []], ['bunsu', '分数の計算', []], ['wariai', '割合・比', []], ['hayasa', '速さ・単位・平均', []], ['zukei', '図形（面積・体積・角）', []]],
  /* 基礎がため：小単元は，その学年の単元 */
  kiso1: unitsOfG(1).map((u) => [u.id, u.name, []]),
  kiso2: unitsOfG(2).map((u) => [u.id, u.name, []]),
  kiso3: unitsOfG(3).map((u) => [u.id, u.name, []]),
  nzukei: [['kakudo', '角度', []], ['menseki', '三角形・四角形の面積', []], ['hi', '辺の比と面積の比', []], ['en', '円・おうぎ形', []], ['idou', '図形の移動', []], ['rittai', '立体', []]],
  olym: [['seisu', '整数', []], ['baai', '場合の数', []], ['shiki', '式と計算', []], ['ronri', '論理・ゲーム', []], ['zukei', '図形', []]],
  /* 数学オリンピック 予選模試：本物の予選と同じ形（1 回 12 問・答えだけを書く・3 時間）の自作問題。過去問は写さない */
  omogi: [['jjmo', 'JJMO 予選の形（中学生）', []], ['jmo', 'JMO 予選の形', []], ['jjrui', 'JJMO 予選の類題（年度別）', []], ['jrui', 'JMO 予選の類題（年度別）', []]],
  /* 学推対策：本物の学力推移調査（中1・1月）の 1〜4 年前の回の形（コツコツくんの「学推対策（中1）」と同じ問題） */
  gakusui: [['a2', '形A（1年前の回の形）', []], ['b1', '形B（2年前の回の形）', []], ['c1', '形C（3年前の回の形）', []], ['d1', '形D（4年前の回の形）', []]],
});
/* [{id,name}] の形（単元ID → 小単元の並び） */
const SUBUNITS = {};
Object.keys(SUBDEF).forEach((u) => {
  SUBUNITS[u] = SUBDEF[u].map(([id, name]) => ({ id, name }));
  SUBDEF[u].forEach(([id, , ids]) => ids.forEach((tid) => { const t = tplById(tid); if (t) { t.sub = id; } else if (typeof console !== 'undefined') console.warn('未定義のテンプレートID:', tid); }));
});
TPL.forEach((t) => { if (!t.sub) { t.sub = 'etc'; if (typeof console !== 'undefined') console.warn('小単元が未設定:', t.id); } });
const subNameOf = (t) => { const l = SUBUNITS[t.unit] || []; const s = l.find((x) => x.id === t.sub); return s ? s.name : 'その他'; };
const unitOf = (t) => UNITS.find((u) => u.id === t.unit);
/* 補習の単元のうち，問題がまだ 1 つも入っていないものは一覧から外す（1 つも無ければ「補習」ごと出さない） */
for (let i = UNITS.length - 1; i >= 0; i--) { if (UNITS[i].g === 0 && !UNITS[i].mix && !TPL.some((t) => t.unit === UNITS[i].id)) UNITS.splice(i, 1); }
if (!UNITS.some((u) => u.g === 0)) { const i = GRADES.indexOf(0); if (i >= 0) GRADES.splice(i, 1); }
