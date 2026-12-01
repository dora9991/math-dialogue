/* ================================================================
   中3　円周角の定理 — 演習プリント（小単元ごと）
   kihon  円周角の定理 ………… ① 基本 ② 標準 ③ 応用
   gyaku  円周角の定理の逆 …… ① 基本・標準 ② 応用 ③ 応用（接線・作図）
   soji   円と相似 …………… ① 標準・応用（相似の証明をふくむ）
   nyushi 入試レベル ………… ① ② ③
   どの小単元にも，最後に「応用・入試」を 1 枚（ID の番号は x）。
   ================================================================ */
(() => {
  'use strict';
  const U = 'enshu';
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));
  const Q = 'enshu_';
  const f = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));

  /* ---------- 円周角の定理 ---------- */
  P('kihon', 1, {
    name: '円周角の定理 ①　円周角と中心角・直径（基本）', title: '円周角の定理 ①',
    memo: '円周角と中心角 → 直径に対する円周角（90°） → 弧の長さと円周角。',
    blocks: [
      { grid: 2, items: [...f(Q + 'basic', 2), ...f(Q + 'diameter', 1)] },
      { instr: '次の問いに答えなさい。', grid: 2, items: f(Q + 'x_arc_length', 4) },
    ],
  });
  P('kihon', 2, {
    name: '円周角の定理 ②　弧と円周角・三角形の角（標準）', title: '円周角の定理 ②',
    memo: '弧の比と円周角 → 弧の中点 → 円周角と三角形の角の組み合わせ。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [...f(Q + 'arc', 2), ...f(Q + 'x_arc_mid', 4)] },
      { grid: 2, items: f(Q + 'combo', 1) },
    ],
  });
  P('kihon', 3, {
    name: '円周角の定理 ③　二等辺三角形・2 つの円（応用）', title: '円周角の定理 ③',
    memo: '円の中心と二等辺三角形 → 交わる 2 つの円と円周角 → 組み合わせ。',
    blocks: [
      { grid: 2, items: [...f(Q + 'x_iso_center', 1), ...f(Q + 'x_two_circles', 4)] },
      { grid: 2, items: f(Q + 'combo', 1) },
    ],
  });

  P('kihon', 'x', {
    name: '円周角の定理　応用・入試', title: '円周角の定理　応用・入試',
    memo: '応用：円の中心と二等辺三角形・交わる 2 つの円。入試：円を折り返す問題・弧の比と角度（大問）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q + 'x_iso_center', Q + 'x_two_circles', Q + 'x_two_circles', Q + 'x_ex_fold'] },
      { block: Q + 'ex_angle' },
    ],
  });

  /* ---------- 円周角の定理の逆 ---------- */
  P('gyaku', 1, {
    name: '円周角の定理の逆 ①　接線・4 点が円周上にある条件（基本・標準）', title: '円周角の定理の逆 ①',
    memo: '円の接線の性質 → 4 点が 1 つの円周上にあるか → 内接する円。最後に大問（円周角の定理の逆）。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 2, items: [Q + 'x_tangent_basic', Q + 'x_tangent_basic', Q + 'x_converse_judge', Q + 'x_incircle'] },
      { block: Q + 'concyclic', sp: [35, null] },
    ],
  });
  P('gyaku', 2, {
    name: '円周角の定理の逆 ②　内接四角形・接線と角（応用）', title: '円周角の定理の逆 ②',
    memo: '円に内接する四角形・接線と円周角 → 円周の等分・平行な弦・直径の端の接線。',
    blocks: [
      { grid: 2, items: [...f(Q + 'quad', 2), ...f(Q + 'tangent', 2)] },
      { instr: '次の問いに答えなさい。', grid: 2, items: [Q + 'polygon', Q + 'x_parallel_chords', Q + 'x_tangent_diam'] },
    ],
  });
  P('gyaku', 3, {
    name: '円周角の定理の逆 ③　接線の作図・3 本の接線（応用）', title: '円周角の定理の逆 ③',
    memo: '大問 2 つ。円外の点からの接線の作図と証明，2 本の接線と 3 本目の接線。',
    blocks: [
      { block: Q + 'x_construct_tangent', sp: [35, 50, null] },
      { block: Q + 'x_ex_tangent3' },
    ],
  });

  P('gyaku', 'x', {
    name: '円周角の定理の逆　応用・入試', title: '円周角の定理の逆　応用・入試',
    memo: '応用：平行な弦・直径の端の接線。入試：内接四角形と辺の延長・2 本の垂線。大問は，3 本の接線。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q + 'x_parallel_chords', Q + 'x_tangent_diam', Q + 'x_ex_quad_ext', Q + 'x_ex_altitude'] },
      { block: Q + 'x_ex_tangent3' },
    ],
  });

  /* ---------- 円と相似 ---------- */
  P('soji', 1, {
    name: '円と相似 ①　交わる弦・外接円の直径・相似の証明（標準・応用）', title: '円と相似 ①',
    memo: '交わる 2 つの弦と線分の長さ → 外接円の直径と三角形の高さ。大問は，円周角を使った相似の証明（穴うめ）。',
    blocks: [
      { grid: 2, items: f(Q + 'chords', 2) },
      { instr: '次の問いに答えなさい。', grid: 2, items: f(Q + 'x_alt_diam', 2) },
      { block: Q + 'proof' },
      { block: Q + 'x_proof_isochord' },
    ],
  });

  P('soji', 'x', {
    name: '円と相似　応用・入試', title: '円と相似　応用・入試',
    memo: '応用：外接円の直径と高さ。入試：直径と垂線・角の二等分線と外接円・等しい弧と交わる弦の相似の証明と長さ。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q + 'x_alt_diam'] },
      { block: Q + 'ex_diameter', sp: [50, null, null] },
      { block: Q + 'ex_bisect', sp: [50, null, null] },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　内接四角形・折り返し・直径', title: '円周角の定理　入試レベル ①',
    memo: '辺の延長の交点・円の折り返し。大問は，弧の比と角度・直径と垂線でできる相似。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q + 'x_ex_quad_ext', Q + 'x_ex_fold'] },
      { block: Q + 'ex_angle' },
      { block: Q + 'ex_diameter', sp: [50, null, null] },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　2 本の垂線・弦の相似', title: '円周角の定理　入試レベル ②',
    memo: '三角形の 2 本の垂線・内接四角形。大問は，角の二等分線と外接円・等しい弧と交わる弦。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q + 'x_ex_altitude'] },
      { block: Q + 'ex_bisect', sp: [50, null, null] },
      { block: Q + 'x_ex_proof_midarc', sp: [50, null, null] },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　正三角形の外接円・場合分け', title: '円周角の定理　入試レベル ③',
    memo: '円の折り返し・2 本の垂線。大問は，正三角形の外接円と合同の証明・二等辺三角形の場合分け。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [Q + 'x_ex_fold'] },
      { block: Q + 'x_ex_proof_equi', sp: [50, null, null] },
      { block: Q + 'x_ex_iso_cases' },
    ],
  });
})();
