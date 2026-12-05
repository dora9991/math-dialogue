/* ================================================================
   中学入試の図形：円・おうぎ形 — 補習プリント（得意な人向け）
   1 枚 ＝ 図形の問題 4 問。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'nzukei', SUB = 'en';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '中学入試の図形に挑戦・円とおうぎ形' }, o));
  const its = (sp, ...ids) => ids.map((id) => [id, { sp }]);

  P(1, { name: '円・おうぎ形 ①　基本の形・面積とまわりの長さ（標準）', title: '円・おうぎ形 ①　基本の形',
    memo: 'すき間は「全体 − 円・四分円」，半円・おうぎ形はまとめて計算，ひもの長さは直線＋円周。',
    blocks: [{ instr: NZ.I_PI, grid: 1, items: its(18, 'nzukei_en_sq_gap', 'nzukei_en_semis', 'nzukei_en_kado', 'nzukei_en_string') }] });

  P(2, { name: '円・おうぎ形 ②　重なりと角の和（標準）', title: '円・おうぎ形 ②　重なりと角の和',
    memo: '重なった部分は 2 回数えている（葉っぱ形 ＝ 四分円 × 2 − 正方形）。おうぎ形は角の和でまとめる。',
    blocks: [{ instr: NZ.I_PI, grid: 1, items: its(18, 'nzukei_en_leaf', 'nzukei_en_petal', 'nzukei_en_reuleaux', 'nzukei_en_kado') }] });

  P(3, { name: '円・おうぎ形 ③　半径×半径・45°・月形（応用）', title: '円・おうぎ形 ③　半径×半径・月形',
    memo: '半径がわからなくても 半径×半径 がわかればよい。',
    blocks: [{ instr: NZ.I_PI, grid: 1, items: its(18, 'nzukei_en_rr', 'nzukei_en_sec45', 'nzukei_en_hippo', 'nzukei_en_petal') }] });

  P(4, { name: '円・おうぎ形 ④　等積移動・ア＝イ（応用）', title: '円・おうぎ形 ④　等積移動・ア＝イ',
    memo: '面積の等しい部分を見つけて，移しかえる・くらべる。',
    blocks: [{ instr: NZ.I_PI, grid: 1, items: its(18, 'nzukei_en_touseki', 'nzukei_en_q_semi', 'nzukei_en_equal', 'nzukei_en_rr') }] });

  P(5, { name: '円・おうぎ形 ⑤　正三角形・共通部分（難関校レベル）', title: '円・おうぎ形 ⑤　正三角形・共通部分',
    memo: '半径が等しい → 正三角形。共通部分をたしてくらべる。',
    blocks: [{ instr: NZ.I_PI, grid: 1, items: its(18, 'nzukei_en_eq60', 'nzukei_en_diff', 'nzukei_en_q_semi', 'nzukei_en_touseki') }] });
})();
