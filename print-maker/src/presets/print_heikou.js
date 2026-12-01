/* ================================================================
   中2　平行と合同 — 演習プリント（小単元ごと）
   heikou 平行線と角 ………… ① 対頂角・同位角・錯角（基本） ② 折れ線・正五角形（標準・応用）
   kaku   三角形・多角形の角 … ① 三角形の内角・外角（基本） ② 多角形の内角・外角の和（基本・標準）
                              ③ いろいろな角（標準） ④ いろいろな角（応用）
   goudou 合同と証明 ………… ① 合同な図形・合同条件（基本・標準） ② 合同の証明（応用）
   nyushi 入試レベル ………… ① ②
   どの小単元にも，最後に「応用・入試」を 1 枚（その小単元の応用 ＋ 内容が合う入試レベルの問題）。ID の番号は x。
   ================================================================ */
(() => {
  'use strict';
  const U = 'heikou';
  const A = { sp: 10 }, B = { sp: 16 }, C = { sp: 24 }, D = { sp: 30 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));

  /* ---------- 平行線と角 ---------- */
  P('heikou', 1, {
    name: '平行線と角 ①　対頂角・同位角・錯角（基本）', title: '平行線と角 ①',
    memo: '3 本の直線の対頂角 → 平行線と同位角・錯角 → 平行になる条件。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['heikou_x_vert', A], ['heikou_x_vert', A], ['heikou_x_vert', A], ['heikou_x_vert', A], ['heikou_parallel', A], ['heikou_parallel', A], ['heikou_parallel', A], ['heikou_parallel', A]] },
      { instr: '次の問いに答えなさい。', items: [['heikou_x_par_judge', B], ['heikou_x_par_judge', B], ['heikou_x_par_judge', B]] },
    ],
  });
  P('heikou', 2, {
    name: '平行線と角 ②　折れ線・正五角形（標準・応用）', title: '平行線と角 ②',
    memo: 'くの字の折れ線 → 2 回曲がった折れ線 → 平行線の間にある正五角形。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['heikou_zigzag', B], ['heikou_zigzag', B], ['heikou_zigzag', B], ['heikou_zigzag', B], ['heikou_zigzag2', B], ['heikou_zigzag2', B], ['heikou_zigzag2', B], ['heikou_zigzag2', B]] },
      { instr: '次の問いに答えなさい。', items: [['heikou_x_reg_par', C], ['heikou_x_reg_par', C]] },
    ],
  });
  P('heikou', 'x', {
    name: '平行線と角　応用・入試', title: '平行線と角　応用・入試',
    memo: '応用：2 回曲がった折れ線・折れ線と角の二等分線。入試：W 字の折れ線・紙テープの折り返し（方程式）。大問は紙テープの折り返し。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heikou_zigzag2', C], ['heikou_x_ex_par_bis', C], ['heikou_x_ex_zig_eq', C], ['heikou_x_ex_fold_eq', C]] },
      { block: 'heikou_ex_fold' },
    ],
  });

  /* ---------- 三角形・多角形の角 ---------- */
  P('kaku', 1, {
    name: '三角形・多角形の角 ①　三角形の内角・外角（基本）', title: '三角形・多角形の角 ①',
    memo: '三角形の内角と外角の大きさ。大問は，内角の和が 180° になる理由を平行線で説明する。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['heikou_tri_ext', A], ['heikou_tri_ext', A], ['heikou_tri_ext', A], ['heikou_tri_ext', A], ['heikou_tri_ext', A], ['heikou_tri_ext', A]] },
      { block: 'heikou_x_tri_sum' },
    ],
  });
  P('kaku', 2, {
    name: '三角形・多角形の角 ②　多角形の内角・外角の和（基本・標準）', title: '三角形・多角形の角 ②',
    memo: '内角の和・外角 → 内角と外角の関係から多角形を求める → 正多角形の辺を延長した角。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heikou_poly_sum', B], ['heikou_poly_sum', B], ['heikou_poly_sum', B], ['heikou_poly_sum', B], ['heikou_x_poly_cond', C], ['heikou_x_poly_cond', C], ['heikou_x_poly_cond', C]] },
      { instr: '次の問いに答えなさい。', grid: 2, items: [['heikou_x_reg_ext', B], ['heikou_x_reg_ext', B], ['heikou_x_reg_ext', B], ['heikou_x_reg_ext', B]] },
    ],
  });
  P('kaku', 3, {
    name: '三角形・多角形の角 ③　いろいろな角（標準）', title: '三角形・多角形の角 ③',
    memo: '内角の和の利用 → ブーメラン形 → 星形五角形 → へこみのある五角形。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['heikou_polygon_x', B], ['heikou_polygon_x', B], ['heikou_polygon_x', B], ['heikou_polygon_x', B], ['heikou_dart', B], ['heikou_dart', B], ['heikou_dart', B], ['heikou_dart', B], ['heikou_x_star', B], ['heikou_x_star', B], ['heikou_x_concave', B], ['heikou_x_concave', B]] },
    ],
  });
  P('kaku', 4, {
    name: '三角形・多角形の角 ④　いろいろな角（応用）', title: '三角形・多角形の角 ④',
    memo: '角の二等分線がつくる角（三角形・四角形）→ 2 つの外角の二等分線 → 三角形の紙の折り返し。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [['heikou_bisector', C], ['heikou_bisector', C], ['heikou_x_quad_bisect', C], ['heikou_x_quad_bisect', C], ['heikou_x_ext_bis', C], ['heikou_x_ext_bis', C]] },
      { instr: '次の問いに答えなさい。', items: [['heikou_x_fold_tri', C], ['heikou_x_fold_tri', C]] },
    ],
  });
  P('kaku', 'x', {
    name: '三角形・多角形の角　応用・入試', title: '三角形・多角形の角　応用・入試',
    memo: '応用：へこみのある五角形・折り返し・ブーメラン形と二等分線。入試：2 つの三角形を重ねた図形・3 等分線。大問は，内角と外角の二等分線・星形の一般化。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heikou_x_concave', C], ['heikou_x_fold_tri', C], ['heikou_x_ex_dart_bis', C], ['heikou_ex_hexagram', C], ['heikou_x_ex_trisect', C]] },
      { block: 'heikou_ex_bisect3' },
      { block: 'heikou_x_ex_stars' },
    ],
  });

  /* ---------- 合同と証明 ---------- */
  P('goudou', 1, {
    name: '合同と証明 ①　合同な図形・合同条件（基本・標準）', title: '合同と証明 ①',
    memo: '対応する辺・角 → 合同な三角形と合同条件 → 加える条件 → 仮定と結論。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heikou_x_congr_corr', C], ['heikou_x_congr_corr', C], ['heikou_congr_find', C], ['heikou_congr_find', C], ['heikou_x_add_cond', B], ['heikou_x_add_cond', B]] },
      { instr: '次のことがらの仮定と結論を答えなさい。', items: [['heikou_assume', B], ['heikou_assume', B], ['heikou_assume', B]] },
    ],
  });
  P('goudou', 2, {
    name: '合同と証明 ②　合同の証明（応用）', title: '合同と証明 ②',
    memo: '穴うめの証明で書き方を確かめ，仮定と結論・証明の利用へ進む。',
    blocks: [
      { block: 'heikou_proof' },
      { block: 'heikou_x_proof_fill' },
    ],
  });
  P('goudou', 'x', {
    name: '合同と証明　応用・入試', title: '合同と証明　応用・入試',
    memo: '応用：台形と辺の中点（合同の証明と面積）。入試：共通な角をもつ三角形の合同・中点で交わる 2 線分の証明。',
    blocks: [
      { block: 'heikou_x_ex_proof_trap' },
      { block: 'heikou_x_ex_proof_two' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　重ねた図形・折り返し・中点の証明', title: '平行と合同　入試レベル ①',
    memo: '2 つの三角形を重ねた図形・紙テープの折り返し（方程式）。大問は，紙テープの折り返し・OP＝OQ の証明。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heikou_ex_hexagram', C], ['heikou_x_ex_fold_eq', C]] },
      { block: 'heikou_ex_fold' },
      { block: 'heikou_x_ex_proof_mid' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　3 等分線・W 字・二等分線・星形', title: '平行と合同　入試レベル ②',
    memo: '3 等分線がつくる角・W 字の折れ線（方程式）。大問は，内角と外角の二等分線・星形の一般化。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['heikou_x_ex_trisect', C], ['heikou_x_ex_zig_eq', C]] },
      { block: 'heikou_ex_bisect3' },
      { block: 'heikou_x_ex_stars' },
    ],
  });
})();
