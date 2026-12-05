/* ================================================================
   数学オリンピックに挑戦：場合の数 — 補習プリント（得意な人向け）
   1 枚 ＝ 4 問（やさしい → むずかしい。考えたあとを書く場所を広くとる）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'baai';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '数学オリンピックに挑戦・場合の数' }, o));
  const I = '次の問いに答えなさい。';

  P(1, { name: '場合の数 ①　積の法則・前の数をたす', title: '場合の数 ①',
    memo: '道順（積の法則），階段（前の段までの数をたす），通れない道（全体からひく），地図のぬり分け。',
    blocks: [{ instr: I, grid: 1, items: ['olym_baai_path_via', 'olym_baai_stairs', 'olym_baai_path_avoid', 'olym_baai_map'] }] });

  P(2, { name: '場合の数 ②　図形の中で数える', title: '場合の数 ②',
    memo: '方眼の長方形・正方形，正多角形の二等辺三角形（線対称），輪になった地図（場合分け），円周を等分する点の三角形（円周角）。',
    blocks: [{ instr: I, grid: 1, items: ['olym_baai_rect', 'olym_baai_poly_iso', 'olym_baai_map_ring', 'olym_baai_poly_angle'] }] });

  P(3, { name: '場合の数 ③　数の条件で数える', title: '場合の数 ③',
    memo: '各位の数の和，どれでもわり切れない数（重なりをひく），さいころの積・和，さいころと平方根・2 次方程式。',
    blocks: [{ instr: I, grid: 1, items: ['olym_baai_digit_sum', 'olym_baai_not_div', 'olym_baai_dice', 'olym_baai_dice_sqrt'] }] });

  P(4, { name: '場合の数 ④　見方を変えて数える', title: '場合の数 ④',
    memo: 'いちばん運の悪い場合（はとの巣），しきりの考え，プレゼント交換（場合分け），すき間に入れる考え。',
    blocks: [{ instr: I, grid: 1, items: ['olym_baai_pigeon', 'olym_baai_bars', 'olym_baai_derange', 'olym_baai_nonadj'] }] });
})();
