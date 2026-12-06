/* ================================================================
   数学オリンピックに挑戦：図形（考える難問） — 補習プリント（得意な人向け）
   1 枚 ＝ 3 問（やさしい → むずかしい）。図が大きいので 3 問にして，書く場所を広くとっている。
   図の左も書く場所になる。書き方は docs/HOSHU_TASK.md。
   pick（格子上の多角形の面積）は，差し替え用（シートには入れていない）。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'zukei';
  /* pages: 1 … まれに 2 ページになる引きは，アプリが引き直す（psMake） */
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '数学オリンピックに挑戦・図形' }, o));
  const I = '次の問いに答えなさい。';
  const it = (name, sp) => [`olym_zukei_${name}`, { sp }];

  P(1, { name: '図形 ①　二等辺三角形と角の二等分線', title: '図形 ①',
    memo: '二等辺三角形の連鎖（底角が等しい），角の二等分線の定理（辺の比），20° の二等辺三角形（補助線で正三角形をつくる）。',
    blocks: [{ instr: I, grid: 1, items: [it('iso_chain', 38), it('bisector', 38), it('iso20', 38)] }] });

  P(2, { name: '図形 ②　面積の比と線分の比', title: '図形 ②',
    memo: '平行四辺形・台形の中の三角形の面積，3 本の線が 1 点で交わる三角形（面積比），平行線と線分の比（補助線で相似をつくる）。',
    blocks: [{ instr: I, grid: 1, items: [it('quad_area', 40), it('ceva', 40), it('parallel', 40)] }] });

  P(3, { name: '図形 ③　接線と三平方の定理', title: '図形 ③',
    memo: '接線の長さは等しい，長方形の折り返し（三平方の定理），2 つの円の共通接線。',
    blocks: [{ instr: I, grid: 1, items: [it('tangent_len', 38), it('fold', 38), it('common_tan', 38)] }] });

  P(4, { name: '図形 ④　分ける・折り返す・切る', title: '図形 ④',
    memo: '正十二角形を三角形に分ける，対称な点で最短の道を考える，立方体の切り口（三平方の定理）。',
    blocks: [{ instr: I, grid: 1, items: [it('dodeca', 36), it('reflect', 36), it('cube_cut', 36)] }] });

  P(5, { name: '図形 ⑤　三角形の中心・面積・格子点', title: '図形 ⑤',
    memo: '内心・外心・傍心がつくる角，3 辺から高さ・面積・内接円の半径（三平方の定理），図形の中の格子点を数える（最大公約数・対称）。',
    blocks: [{ instr: I, grid: 1, items: [it('center', 38), it('heron', 38), it('lattice_in', 38)] }] });
})();
