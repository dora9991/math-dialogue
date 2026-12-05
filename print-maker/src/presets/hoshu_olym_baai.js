/* ================================================================
   数学オリンピックに挑戦：場合の数 — 補習プリント（得意な人向け）
   1 枚 ＝ 4 問（やさしい → むずかしい）。図のある問題は図の左も書く場所になるので，
   1 ページに収まるように sp を少しせまくしている。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'baai';
  /* pages: 1 … まれに 2 ページになる引きは，アプリが引き直す（psMake） */
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '数学オリンピックに挑戦・場合の数' }, o));
  const I = '次の問いに答えなさい。';
  const it = (name, sp) => [`olym_baai_${name}`, { sp }];

  P(1, { name: '場合の数 ①　積の法則・前の数をたす', title: '場合の数 ①',
    memo: '道順（積の法則），階段（前の段までの数をたす），通れない道（全体からひく），地図のぬり分け。',
    blocks: [{ instr: I, grid: 1, items: [it('path_via', 30), it('stairs', 34), it('path_avoid', 30), it('map', 30)] }] });

  P(2, { name: '場合の数 ②　図形の中で数える', title: '場合の数 ②',
    memo: '方眼の長方形・正方形，正多角形の二等辺三角形（線対称），輪になった地図（場合分け），円周を等分する点の三角形（円周角）。',
    blocks: [{ instr: I, grid: 1, items: [it('rect', 30), it('poly_iso', 30), it('map_ring', 30), it('poly_angle', 32)] }] });

  P(3, { name: '場合の数 ③　数の条件で数える', title: '場合の数 ③',
    memo: '各位の数の和，どれでもわり切れない数（重なりをひく），さいころの積・和，さいころと平方根・2 次方程式。',
    blocks: [{ instr: I, grid: 1, items: [it('digit_sum', 36), it('not_div', 36), it('dice', 36), it('dice_sqrt', 36)] }] });

  P(4, { name: '場合の数 ④　見方を変えて数える', title: '場合の数 ④',
    memo: 'いちばん運の悪い場合（はとの巣），しきりの考え，プレゼント交換（場合分け），すき間に入れる考え。',
    blocks: [{ instr: I, grid: 1, items: [it('pigeon', 34), it('bars', 34), it('derange', 34), it('nonadj', 34)] }] });
})();
