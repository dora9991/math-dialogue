/* ================================================================
   中学入試の図形：立体 — 補習プリント（得意な人向け）
   1 枚 ＝ 立体の問題 4 問。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'nzukei', SUB = 'rittai';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '中学入試の図形に挑戦・立体' }, o));
  const its = (sp, ...ids) => ids.map((id) => [id, { sp: 14 }]);
  const X = (s) => 'nzukei_rittai_' + s;

  P(1, { name: '立体 ①　積み木・色ぬり・展開図（標準）', title: '立体 ①　積み木・色ぬり・展開図',
    memo: '6 方向から見て数える。かど・辺・面・内部に分けて数える。展開図は一直線と Z の字。',
    blocks: [{ instr: NZ.I, grid: 1, items: its(20, X('tsumiki'), X('nuri'), X('tenkai_men'), X('omori')) }] });

  P(2, { name: '立体 ②　水の深さ（標準〜応用）', title: '立体 ②　水の深さ',
    memo: '水の量は変わらない。水の入る部分の底面積や，正面から見た面積で考える。',
    blocks: [{ instr: NZ.I, grid: 1, items: its(20, X('omori'), X('bou'), X('katamuke'), X('dan')) }] });

  P(3, { name: '立体 ③　回転体・円すい（応用）', title: '立体 ③　回転体・円すい',
    memo: '3.14 は最後にまとめてかける。円すいの側面積 ＝ 母線 × 底面の半径 × 3.14。',
    blocks: [{ instr: NZ.I_PI, grid: 1, items: its(20, X('kaiten'), X('kaiten_hyomen'), X('ensui'), X('kaiten')) }] });

  P(4, { name: '立体 ④　展開図・切断・くりぬき（応用）', title: '立体 ④　展開図・切断・くりぬき',
    memo: 'すき間をはさむ辺から順に重なる。向かい合う面の切り口は平行。くりぬきは 1 段ずつ。',
    blocks: [{ instr: NZ.I, grid: 1, items: its(20, X('tenkai_ten'), X('setsudan'), X('ana'), X('tenkai_men')) }] });

  /* TEMP */ const TT = ['kaiten', 'kaiten_hyomen', 'ensui', 'bou', 'katamuke', 'dan', 'views', 'himo', 'setsudan_dai', 'setsudan', 'ana', 'tsumiki', 'nuri', 'omori', 'tenkai_ten', 'tenkai_men'];
  TT.forEach((t, i) => P(90 + i, { name: 'T' + t, title: 'T' + t, blocks: [{ instr: NZ.I, grid: 2, items: its(4, X(t), X(t), X(t), X(t), X(t), X(t)) }] }));

  P(5, { name: '立体 ⑤　見えない部分を考える（難関校レベル）', title: '立体 ⑤　見えない部分を考える',
    memo: '3 方向の図から積み方を考える。のばして三角すいをつくる。展開図でひもを直線にする。',
    blocks: [{ instr: NZ.I, grid: 1, items: its(20, X('views'), X('setsudan_dai'), X('himo'), X('dan')) }] });
})();
