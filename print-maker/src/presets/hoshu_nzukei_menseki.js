/* ================================================================
   中学入試の図形：三角形・四角形の面積 — 補習プリント（得意な人向け）
   1 枚 ＝ 図形の問題 4 問。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'nzukei', SUB = 'menseki';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '中学入試の図形に挑戦・三角形・四角形の面積' }, o));
  const SP = 24;
  const Z = (id, sp) => [`nzukei_menseki_${id}`, { sp: sp || SP }];

  P(1, { name: '三角形・四角形の面積 ①　寄せる・移す・かこむ（標準）', title: '面積 ①　寄せる・移す・かこむ',
    memo: '道を寄せる，階段の線を移す，方眼の長方形でかこむ，全体からまわりの直角三角形をひく。',
    blocks: [{ instr: NZ.I, grid: 1, items: [Z('road', 14), Z('stairs', 15), Z('lattice', 14), Z('rect_tri', 14)] }] });

  P(2, { name: '三角形・四角形の面積 ②　等積変形と対角線（標準〜応用）', title: '面積 ②　等積変形と対角線',
    memo: '向かい合う三角形の和は長方形の半分，平行線で頂点を動かす，対角線×対角線÷2，45° の角で長さをそろえる。',
    blocks: [{ instr: NZ.I, grid: 1, items: [Z('rect_pt'), Z('sq2'), Z('diag'), Z('rie')] }] });

  P(3, { name: '三角形・四角形の面積 ③　30° の三角形・台形・重なり（応用）', title: '面積 ③　30°・台形・重なり',
    memo: '30° は正三角形の半分，高さが等しければ底辺で比べる，重なりは合同な三角形を移して考える。',
    blocks: [{ instr: NZ.I, grid: 1, items: [Z('deg30'), Z('trap'), Z('ov'), Z('diag')] }] });

  P(4, { name: '三角形・四角形の面積 ④　難関校レベルに挑戦', title: '面積 ④　難関校レベルに挑戦',
    memo: '向かい合う三角形の和は半分，斜辺の中点で 30° をつくる，正六角形は正三角形 6 つ，直角三角形を 4 つ並べる。',
    blocks: [{ instr: NZ.I, grid: 1, items: [Z('para_pt', 16), Z('r15', 16), Z('hex', 16), Z('pyth', 16)] }] });

  P(5, { name: '三角形・四角形の面積 ⑤　総まとめ', title: '面積 ⑤　総まとめ',
    memo: 'どの考え方（寄せる・かこむ・等積変形・30°・半分）を使うかを自分で見つける。',
    blocks: [{ instr: NZ.I, grid: 1, items: [Z('lattice'), Z('sq2'), Z('deg30'), Z('para_pt')] }] });
})();
