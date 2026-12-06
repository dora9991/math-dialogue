/* ================================================================
   数学オリンピックに挑戦：式と計算 — 補習プリント（得意な人向け）
   1 枚 ＝ 4 問（やさしい → むずかしい）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'shiki';
  /* pages: 1 … まれに 2 ページになる引きは，アプリが引き直す（psMake） */
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '数学オリンピックに挑戦・式と計算' }, o));
  const I = '次の問いに答えなさい。';
  const it = (name, sp) => [`olym_shiki_${name}`, { sp }];

  P(1, { name: '式と計算 ①　計算のくふう', title: '式と計算 ①',
    memo: '分配法則・位ごとにまとめる，2 つずつ組にする，乗法公式と平方の差，連続する 4 つの整数の積＋1（置きかえ）。',
    blocks: [{ instr: I, grid: 1, items: [it('kufu_bunpai', 40), it('alt_sum', 40), it('kufu_sq', 40), it('four_prod', 40)] }] });

  P(2, { name: '式と計算 ②　規則を見つける', title: '式と計算 ②',
    memo: '分数を差に分けて消し合う，2 乗の和を平方の差で組にする，ax＋by＝c の整数解の並び，かっこで区切った数の並び。',
    blocks: [{ instr: I, grid: 1, items: [it('telescope', 38), it('alt_sq', 38), it('lin_count', 38), it('group', 38)] }] });

  P(3, { name: '式と計算 ③　式の値', title: '式と計算 ③',
    memo: '対称式（x＋y と xy），絶対値の和の最小（数直線のきょり），x＋1/x から式の値，式をたしてまとめて求める。',
    blocks: [{ instr: I, grid: 1, items: [it('sym', 38), it('absmin', 38), it('recip', 38), it('sys_sum', 38)] }] });

  P(4, { name: '式と計算 ④　見方を変える', title: '式と計算 ④',
    memo: '平均の速さ・平均点（全体で考える），3×3 の魔方陣（まん中の数×3），時計の長針と短針，覆面算。',
    blocks: [{ instr: I, grid: 1, items: [it('avg_speed', 36), it('magic', 34), it('clock', 36), it('fukumen', 34)] }] });
})();
