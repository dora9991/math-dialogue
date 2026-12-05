/* ================================================================
   中学入試の図形：角度 — 補習プリント（得意な人向け）
   1 枚 ＝ 図形の問題 4〜6 問。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'nzukei', SUB = 'kakudo';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '中学入試の図形に挑戦・角度' }, o));
  const K = (s, sp) => (sp ? [`nzukei_kakudo_${s}`, { sp }] : `nzukei_kakudo_${s}`);

  P(1, { name: '角度 ①　等しい辺と二等辺三角形（標準）', title: '角度 ①　等しい辺と二等辺三角形',
    memo: '正多角形・三角定規・円の半径。等しい辺から二等辺三角形を見つける。',
    blocks: [{ instr: NZ.I, grid: 2, items: [K('sq_tri', 18), K('jogi', 18), K('seita', 18), K('en_r', 18)] }] });

  P(2, { name: '角度 ②　補助線と三角形の外角（応用）', title: '角度 ②　補助線と三角形の外角',
    memo: '平行線をひく・外角を使って角を集める（平行線と折れ線，ブーメラン形，星形，二等辺三角形の連鎖）。',
    blocks: [{ instr: NZ.I, grid: 2, items: [K('heikou'), K('boomerang'), K('star'), K('chain')] }] });

  P(3, { name: '角度 ③　折り返しの角（応用）', title: '角度 ③　折り返しの角',
    memo: '折り返した部分はもとの部分と合同。折り目の両側の角が等しいことを使う。',
    blocks: [{ instr: NZ.I, grid: 2, items: [K('ori_rect', 20), K('tape', 20), K('ori_tri', 20), K('heikou', 20)] }] });

  P(4, { name: '角度 ④　時計の針と回転（応用）', title: '角度 ④　時計の針と回転',
    memo: '時計は 1 分間に 6° と 0.5°（差は 5.5°）。回転しても長さと角は変わらない。',
    blocks: [{ instr: NZ.I, grid: 2, items: [K('clock', 20), K('kaiten', 20), K('clock', 20), K('kaiten', 20)] }] });

  P(5, { name: '角度 ⑤　入試に挑戦（難関）', title: '角度 ⑤　入試に挑戦',
    memo: '正三角形・二等辺三角形を見つける，折り返し，回転。いくつかの考え方を組み合わせる。',
    blocks: [{ instr: NZ.I, grid: 1, items: [K('quarter_eq', 12), K('para2', 12)] },
      { instr: NZ.I, grid: 2, items: [K('ori_tri', 12), K('chain', 12)] }] });
})();
