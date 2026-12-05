/* ================================================================
   中学入試の図形：円・おうぎ形 — 補習プリント（得意な人向け）
   1 枚 ＝ 図形の問題 4〜6 問。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'nzukei', SUB = 'en';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '中学入試の図形に挑戦・円とおうぎ形' }, o));
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));

  P(1, { name: '円・おうぎ形 ①　葉っぱ形', title: '円・おうぎ形 ①',
    memo: '（見本）葉っぱ形。',
    blocks: [{ instr: NZ.I_PI, grid: 1, items: rep('nzukei_en_leaf', 3) }] });
})();
