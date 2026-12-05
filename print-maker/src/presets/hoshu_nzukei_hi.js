/* ================================================================
   中学入試の図形：辺の比と面積の比 — 補習プリント（得意な人向け）
   1 枚 ＝ 図形の問題 4 問。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'nzukei', SUB = 'hi';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '中学入試の図形に挑戦・辺の比と面積の比' }, o));
  const SP = 24;
  const Z = (id, sp) => [`nzukei_hi_${id}`, { sp: sp || SP }];

  P(1, { name: '辺の比と面積の比 ①　高さが等しい三角形（標準）', title: '比と面積 ①　高さが等しい三角形',
    memo: '高さが等しい三角形の面積の比は底辺の比。ピラミッド形・台形の 4 つの三角形は辺の比から面積の比へ。',
    blocks: [{ instr: NZ.I, grid: 1, items: [Z('base2', 14), Z('base_rev', 14), Z('pyr', 12), Z('trap4', 14)] }] });

  P(2, { name: '辺の比と面積の比 ②　形が同じ三角形と長さ（標準〜応用）', title: '比と面積 ②　形が同じ三角形と長さ',
    memo: 'ちょうちょ形・ピラミッド形・直角三角形の中の形が同じ三角形，影の問題。対応する辺の比で長さを求める。',
    blocks: [{ instr: NZ.I, grid: 1, items: [Z('bfly_len', 2), Z('rect_sim', 2), Z('shadow', 2), Z('pyr', 2)] }] });

  P(3, { name: '辺の比と面積の比 ③　比を組み合わせる（応用）', title: '比と面積 ③　比を組み合わせる',
    memo: '角が共通な三角形，平行四辺形の中のちょうちょ形，面積の比から辺の比へ，比を 2 段階でたどる。',
    blocks: [{ instr: NZ.I, grid: 1, items: [Z('share', 22), Z('para_bfly', 22), Z('trap_rev', 21), Z('chain', 21)] }] });

  P(4, { name: '辺の比と面積の比 ④　難関校レベルに挑戦', title: '比と面積 ④　難関校レベルに挑戦',
    memo: '全体からひく，3 本の線と面積の比，連比にそろえる，平行線にはさまれた線分。',
    blocks: [{ instr: NZ.I, grid: 1, items: [Z('inner', 12), Z('ceva', 12), Z('renhi', 12), Z('ef', 11)] }] });

  P(5, { name: '辺の比と面積の比 ⑤　総まとめ', title: '比と面積 ⑤　総まとめ',
    memo: 'どの比（底辺の比・形が同じ三角形の辺の比・連比）を使うかを自分で見つける。',
    blocks: [{ instr: NZ.I, grid: 1, items: [Z('trap4', 14), Z('share', 14), Z('rect_sim', 14), Z('renhi', 14)] }] });
})();
