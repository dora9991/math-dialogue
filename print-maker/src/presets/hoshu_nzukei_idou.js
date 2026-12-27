/* ================================================================
   中学入試の図形：図形の移動 — 補習プリント（得意な人向け）
   1 枚 ＝ 図形の問題 4 問。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'nzukei', SUB = 'idou';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '中学入試の図形に挑戦・図形の移動' }, o));
  const its = (sp, ...ids) => ids.map((id) => [id, { sp }]);

  P(1, { name: '図形の移動 ①　転がる図形（標準）', title: '図形の移動 ①　転がる図形',
    memo: '転がる図形は頂点を中心に回る。回る角と半径を 1 回ずつ調べ，弧の長さをたす。',
    blocks: [{ instr: NZ.I_PI, grid: 1, items: its(16, 'nzukei_idou_rect_roll', 'nzukei_idou_tri_roll', 'nzukei_idou_rot90', 'nzukei_idou_sector_roll') }] });

  P(2, { name: '図形の移動 ②　円の移動・動ける範囲（標準）', title: '図形の移動 ②　円の移動・動ける範囲',
    memo: 'かどのおうぎ形を集めると 1 つの円。内側の四すみには円がとどかない部分が残る。',
    blocks: [{ instr: NZ.I_PI, grid: 1, items: its(10, 'nzukei_idou_circ_out', 'nzukei_idou_circ_in', 'nzukei_idou_dog', 'nzukei_idou_tri_roll') }] });

  P(3, { name: '図形の移動 ③　動く点・平行移動（標準）', title: '図形の移動 ③　動く点・平行移動',
    memo: '何秒後にどこにいるかを，進んだ長さと辺の長さでくらべる。重なりの形をかいてみる。',
    blocks: [{ instr: NZ.I, grid: 1, items: its(8, 'nzukei_idou_ten_tri', 'nzukei_idou_two_pt', 'nzukei_idou_slide') },
      { instr: NZ.I_PI, grid: 1, items: its(8, 'nzukei_idou_rot90') }] });

  P(4, { name: '図形の移動 ④　回転して通る部分（応用）', title: '図形の移動 ④　回転して通る部分',
    memo: '通った部分をおうぎ形と三角形に分け，合同な部分は打ち消し合う。',
    blocks: [{ instr: NZ.I_PI, grid: 1, items: its(9, 'nzukei_idou_rot_seg', 'nzukei_idou_roll_area', 'nzukei_idou_sector_roll', 'nzukei_idou_dog') }] });

  P(5, { name: '図形の移動 ⑤　三角定規・L 字形・等積（難関校レベル）', title: '図形の移動 ⑤　三角定規・L 字形・等積',
    memo: '回る角は 180° −（頂点の角）。へこんだかどに注意。同じ面積の部分を見つけて消す。',
    blocks: [{ instr: NZ.I_PI, grid: 1, items: its(6, 'nzukei_idou_roll_jogi', 'nzukei_idou_circ_lji', 'nzukei_idou_rot_semi') },
      { instr: NZ.I, grid: 1, items: its(6, 'nzukei_idou_slide') }] });
})();
