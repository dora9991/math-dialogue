/* ================================================================
   数学オリンピックに挑戦：図形（考える難問） — 補習プリント（得意な人向け）
   1 枚 ＝ 4 問（やさしい → むずかしい）。図のある問題は図の左も書く場所になるので，
   1 ページに収まるように sp を少しせまくしている。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'zukei';
  /* pages: 1 … まれに 2 ページになる引きは，アプリが引き直す（psMake） */
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '数学オリンピックに挑戦・図形' }, o));
  const I = '次の問いに答えなさい。';
  const it = (name, sp) => [`olym_zukei_${name}`, { sp }];

  P(1, { name: '図形 ①　二等辺三角形と角の二等分線', title: '図形 ①',
    memo: '二等辺三角形の連鎖（底角が等しい），内心・外心と角，角の二等分線の定理（辺の比），20° の二等辺三角形（補助線で正三角形をつくる）。',
    blocks: [{ instr: I, grid: 1, items: [it('iso_chain', 30), it('center', 30), it('bisector', 30), it('iso20', 30)] }] });

  P(2, { name: '図形 ②　面積の比と線分の比', title: '図形 ②',
    memo: '格子点の多角形の面積（まわりの長方形からひく），平行四辺形・台形の中の三角形の面積，3 本の線が 1 点で交わる三角形（面積比），平行線と線分の比。',
    blocks: [{ instr: I, grid: 1, items: [it('pick', 30), it('quad_area', 30), it('ceva', 30), it('parallel', 30)] }] });

  P(3, { name: '図形 ③　接線と三平方の定理', title: '図形 ③',
    memo: '接線の長さは等しい，3 辺から高さと面積（三平方の定理を 2 回），長方形の折り返し，2 つの円の共通接線。',
    blocks: [{ instr: I, grid: 1, items: [it('tangent_len', 30), it('heron', 30), it('fold', 30), it('common_tan', 30)] }] });

  P(4, { name: '図形 ④　分ける・折り返す・数える', title: '図形 ④',
    memo: '正十二角形を三角形に分ける，対称な点で最短の道を考える，三角形の中の格子点（長方形を対角線で分ける），立方体の切り口。',
    blocks: [{ instr: I, grid: 1, items: [it('dodeca', 30), it('reflect', 30), it('lattice_in', 30), it('cube_cut', 30)] }] });
})();
