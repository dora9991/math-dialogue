/* ================================================================
   中学入試の図形：角度 — 補習プリント（得意な人向け）
   1 枚 ＝ 図形の問題 4〜6 問。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'nzukei', SUB = 'kakudo';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '中学入試の図形に挑戦・角度' }, o));
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));

  P(1, { name: '角度 ①　正方形・正五角形と正三角形', title: '角度 ①　正多角形と正三角形',
    memo: '等しい辺に目をつけて，二等辺三角形を見つける。',
    blocks: [{ instr: NZ.I, grid: 2, items: rep('nzukei_kakudo_sq_tri', 4) }] });
})();
