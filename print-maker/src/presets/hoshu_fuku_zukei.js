/* ================================================================
   小学校の復習：図形（面積・体積・角）— 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'fuku', SUB = 'zukei';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '小学校の復習・図形' }, o));

  P(1, { name: '図形 ①　四角形と三角形の面積', title: '図形 ①　四角形と三角形の面積',
    memo: '長方形・平行四辺形の面積 → 三角形の面積。',
    blocks: [{ block: 'fuku_zukei_menseki_heiko' }, { block: 'fuku_zukei_menseki_sankaku' }] });

  P(2, { name: '図形 ②　台形・ひし形の面積と円周', title: '図形 ②　台形・ひし形の面積と円周',
    memo: '台形・ひし形の面積 → 円周（円周率 3.14）。',
    blocks: [{ block: 'fuku_zukei_menseki_daikei' }, { block: 'fuku_zukei_en_enshu' }] });

  P(3, { name: '図形 ③　円の面積と体積', title: '図形 ③　円の面積と体積',
    memo: '円の面積（円周率 3.14）→ 直方体・立方体の体積。',
    blocks: [{ block: 'fuku_zukei_en_menseki' }, { block: 'fuku_zukei_taiseki' }] });

  P(4, { name: '図形 ④　角', title: '図形 ④　角',
    memo: '三角形・四角形の角（x を求める）→ 対頂角・一直線の角。',
    blocks: [{ block: 'fuku_zukei_kaku_sankaku' }, { block: 'fuku_zukei_kaku_taicho' }] });
})();
