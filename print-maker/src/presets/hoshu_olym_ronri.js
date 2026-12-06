/* ================================================================
   数学オリンピックに挑戦：論理・ゲーム — 補習プリント（得意な人向け）
   1 枚 ＝ 4 問（やさしい → むずかしい）。発言や条件を並べる問題は問題文が長いので，
   1 ページに収まるように sp を少しせまくしている。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'ronri';
  /* pages: 1 … まれに 2 ページになる引きは，アプリが引き直す（psMake） */
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '数学オリンピックに挑戦・論理・ゲーム' }, o));
  const I = '次の問いに答えなさい。';
  const it = (name, sp) => [`olym_ronri_${name}`, { sp }];

  P(1, { name: '論理・ゲーム ①　条件から決める', title: '論理・ゲーム ①',
    memo: '正直者とうそつき（仮定して矛盾を見る），順位（場合分け），握手・対角線の数から人数を決める（2 次方程式），2 枚ずつの和からカードの数（連立方程式）。',
    blocks: [{ instr: I, grid: 1, items: [it('liar', 28), it('order', 28), it('handshake', 28), it('cards', 28)] }] });

  P(2, { name: '論理・ゲーム ②　必勝法と最少の回数', title: '論理・ゲーム ②',
    memo: 'てんびん（3 つに分ける），石取りゲーム（倍数を残す），水をはかる・川をわたる（最少の回数），取れる数がとびとびの石取り（負けの数を調べる）。',
    blocks: [{ instr: I, grid: 1, items: [it('balance', 28), it('nim', 28), it('water', 28), it('nim_table', 28)] }] });

  P(3, { name: '論理・ゲーム ③　規則を見つけて数える', title: '論理・ゲーム ③',
    memo: '曜日と周期（7 でわったあまり），しきつめ方（前の 2 つから求める），スイッチ（約数の個数と平方数），総当たり戦（試合数と勝ち点）。',
    blocks: [{ instr: I, grid: 1, items: [it('weekday', 27), it('tile', 27), it('switch', 27), it('league', 27)] }] });

  P(4, { name: '論理・ゲーム ④　変わらないものに目をつける', title: '論理・ゲーム ④',
    memo: '和・偶奇は変わらない，市松模様にぬる，因数分解して変わらない積を見つける，3 でわったあまりは変わらない（カメレオン）。',
    blocks: [{ instr: I, grid: 1, items: [it('invariant', 27), it('checker', 27), it('inv_prod', 27), it('chameleon', 27)] }] });
})();
