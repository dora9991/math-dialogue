/* ================================================================
   中2　三角形と四角形 — 演習プリント（小単元ごと）
   nitohen         二等辺・直角三角形 …… ① 二等辺三角形の角（基本） ② 角・直角三角形の合同（標準） ③ 角の応用（応用）
   heikoushihenkei 平行四辺形 ………… ① 性質・条件（基本） ② 角・特別な平行四辺形（標準） ③ 図形と角（応用）
   menseki         平行線と面積 ……… ① 面積が等しい三角形（標準）
   shoumei         証明・逆 ………… ① 穴うめの証明・逆（応用） ② 正三角形の証明・逆（応用）
   nyushi          入試レベル ………… ① ② ③
   どの小単元にも，最後に「応用・入試」を 1 枚。ID の番号は x。
   ================================================================ */
(() => {
  'use strict';
  const U = 'shoumei';
  /* 書く場所の高さ（mm）：ひと言 S／短い求値 K／求値 L／説明・短い証明 W／証明 Z */
  const S = { sp: 10 }, K = { sp: 16 }, L = { sp: 24 }, W = { sp: 34 }, Z = { sp: 50 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));

  /* ---------- 二等辺三角形・直角三角形 ---------- */
  P('nitohen', 1, {
    name: '二等辺・直角三角形 ①　二等辺三角形の角・性質（基本）', title: '二等辺・直角三角形 ①',
    memo: '二等辺三角形の角 → 頂角の二等分線 → 二等辺三角形になるための条件。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['shoumei_iso_angle', K], ['shoumei_iso_angle', K], ['shoumei_iso_angle', K], ['shoumei_iso_angle', K]] },
      { instr: '次の問いに答えなさい。', items: [['shoumei_x_iso_bisector', L]] },
      { instr: '次の問いに答えなさい。', grid: 2, items: [['shoumei_x_iso_cond', L], ['shoumei_x_iso_cond', L]] },
    ],
  });
  P('nitohen', 2, {
    name: '二等辺・直角三角形 ②　角・直角三角形の合同（標準）', title: '二等辺・直角三角形 ②',
    memo: '二等辺三角形が 2 つある図の角 → 直角三角形の合同条件 → 角の二等分線と平行線。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['shoumei_iso_multi', L], ['shoumei_iso_multi', L]] },
      { instr: '次の問いに答えなさい。', items: [['shoumei_right_congr', L], ['shoumei_right_congr', L], ['shoumei_x_bisect_parallel', L], ['shoumei_x_bisect_parallel', L]] },
    ],
  });
  P('nitohen', 3, {
    name: '二等辺・直角三角形 ③　角・長さの応用（応用）', title: '二等辺・直角三角形 ③',
    memo: '等しい線分をつないだ図・重なった二等辺三角形・折り返した正三角形・角の二等分線と周の長さ。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shoumei_x_iso_chain', L], ['shoumei_x_iso_eq', L], ['shoumei_x_fold_equi', L], ['shoumei_x_right_bisect', L], ['shoumei_x_iso_chain', L], ['shoumei_x_iso_eq', L]] },
    ],
  });
  P('nitohen', 'x', {
    name: '二等辺・直角三角形　応用・入試', title: '二等辺・直角三角形　応用・入試',
    memo: '応用：角の二等分線と周・折り返した正三角形・二等辺三角形の連続。入試：直角二等辺三角形と直線への垂線（合同を見つけて面積）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shoumei_x_fold_equi', L], ['shoumei_x_right_bisect', L], ['shoumei_x_iso_chain', L], ['shoumei_x_ex_rt_iso_line', W], ['shoumei_x_ex_rt_iso_line', W]] },
    ],
  });

  /* ---------- 平行四辺形 ---------- */
  P('heikoushihenkei', 1, {
    name: '平行四辺形 ①　性質・条件・対角線（基本）', title: '平行四辺形 ①',
    memo: '平行四辺形の辺・角・対角線 → 平行四辺形になるための条件 → 特別な四角形の対角線。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shoumei_para_prop', K], ['shoumei_para_prop', K], ['shoumei_para_cond', K], ['shoumei_para_cond', K], ['shoumei_x_special_diag', K], ['shoumei_x_special_diag', K]] },
    ],
  });
  P('heikoushihenkei', 2, {
    name: '平行四辺形 ②　角・特別な平行四辺形（標準）', title: '平行四辺形 ②',
    memo: '角の二等分線・対角線と角・長方形とひし形の角 → 条件を加えてできる四角形。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shoumei_para_angle', L], ['shoumei_x_para_diag_angle', L], ['shoumei_para_angle', L]] },
      { instr: '次の問いに答えなさい。', grid: 2, items: [['shoumei_x_rect_rh_angle', L], ['shoumei_x_rect_rh_angle', L]] },
      { grid: 2, items: [['shoumei_special', S], ['shoumei_special', S], ['shoumei_special', S], ['shoumei_special', S]] },
    ],
  });
  P('heikoushihenkei', 3, {
    name: '平行四辺形 ③　図形と角・線分（応用）', title: '平行四辺形 ③',
    memo: 'ひし形・正方形の中の正三角形・折り返した長方形・2 本の角の二等分線。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shoumei_x_rh_equi', L], ['shoumei_x_fold_rect', L], ['shoumei_x_para_bisect2', L], ['shoumei_x_rh_equi', L], ['shoumei_x_fold_rect', L], ['shoumei_x_para_bisect2', L]] },
    ],
  });
  P('heikoushihenkei', 'x', {
    name: '平行四辺形　応用・入試', title: '平行四辺形　応用・入試',
    memo: '応用：2 本の角の二等分線・折り返した長方形。入試：長方形の折り返しの証明・平行四辺形と対角線への 2 本の垂線。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shoumei_x_para_bisect2', L]] },
      { block: 'shoumei_ex_fold', sp: [50, null, null] },
      { block: 'shoumei_x_ex_para_perp', sp: [50, 45, null] },
    ],
  });

  /* ---------- 平行線と面積 ---------- */
  P('menseki', 1, {
    name: '平行線と面積 ①　面積が等しい三角形（標準）', title: '平行線と面積 ①',
    memo: '平行線の間の三角形で，面積の等しいものを見つける。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shoumei_area_equal', K], ['shoumei_area_equal', K], ['shoumei_area_equal', K], ['shoumei_area_equal', K], ['shoumei_area_equal', K], ['shoumei_area_equal', K]] },
    ],
  });
  P('menseki', 'x', {
    name: '平行線と面積　応用・入試', title: '平行線と面積　応用・入試',
    memo: '標準：面積が等しい三角形。入試：平行四辺形の中の三角形の面積・四角形の等積変形（方眼）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shoumei_area_equal', K], ['shoumei_area_equal', K]] },
      { block: 'shoumei_ex_para_area' },
      { block: 'shoumei_x_ex_grid_area' },
    ],
  });

  /* ---------- 証明・逆 ---------- */
  P('shoumei', 1, {
    name: '証明・逆 ①　穴うめの証明・ことがらの逆（応用）', title: '証明・逆 ①',
    memo: '二等辺三角形の証明（穴うめ）→ 平行四辺形になることの証明と条件の入れかえ → ことがらの逆と反例。',
    blocks: [
      { block: 'shoumei_proof_iso' },
      { block: 'shoumei_x_proof_paracond' },
      { instr: '次のことがらの逆を答えなさい。また，逆が正しいかどうかを答え，正しくない場合は反例を 1 つ示しなさい。', items: [['shoumei_converse', W], ['shoumei_converse', W]] },
    ],
  });
  P('shoumei', 2, {
    name: '証明・逆 ②　平行四辺形・正三角形の証明（応用）', title: '証明・逆 ②',
    memo: '平行四辺形の証明（穴うめ）→ 2 つの正三角形と合同 → 正三角形の辺上の点。',
    blocks: [
      { block: 'shoumei_proof_para' },
      { block: 'shoumei_equilateral', sp: [50, null] },
      { block: 'shoumei_x_equi_inner', sp: [50, 35, null] },
    ],
  });
  P('shoumei', 'x', {
    name: '証明・逆　応用・入試', title: '証明・逆　応用・入試',
    memo: '応用：二等辺三角形と 2 本の垂線。入試：2 つの正方形と合同・正方形の中の 45°・垂直な 2 本の線分。',
    blocks: [
      { block: 'shoumei_x_proof_right', sp: [50, 45, null] },
      { block: 'shoumei_ex_square', sp: [50, null] },
      { instr: '次の問いに答えなさい。', items: [['shoumei_x_ex_sq45', W]] },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　折り返し・正方形と合同', title: '三角形と四角形　入試レベル ①',
    memo: '正方形の中の 45°・直角二等辺三角形と垂線。大問は，長方形の折り返し・2 つの正方形。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shoumei_x_ex_rt_iso_line', W]] },
      { block: 'shoumei_ex_fold', sp: [50, null, null] },
      { block: 'shoumei_ex_square', sp: [50, null] },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　面積・正三角形の回転', title: '三角形と四角形　入試レベル ②',
    memo: '正方形の中の垂直な 2 本の線分・正方形の 45°。大問は，平行四辺形の中の三角形の面積・正三角形 ADE。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shoumei_x_ex_sq_perp', W]] },
      { block: 'shoumei_ex_para_area' },
      { block: 'shoumei_x_ex_equi_rotate', sp: [50, 45, null] },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　垂線・等積変形', title: '三角形と四角形　入試レベル ③',
    memo: '直角二等辺三角形と垂線・正方形の垂直な線分。大問は，平行四辺形と対角線への垂線・四角形の等積変形。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['shoumei_x_ex_sq45', W]] },
      { block: 'shoumei_x_ex_para_perp', sp: [50, 45, null] },
      { block: 'shoumei_x_ex_grid_area' },
    ],
  });
})();
