/* ================================================================
   小学校の復習：割合・比 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2〜3 つ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'fuku', SUB = 'wariai';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '小学校の復習・割合と比' }, o));

  P(1, { name: '割合と比 ①　割合と百分率', title: '割合と比 ①　割合と百分率',
    memo: '割合を求める（くらべる量÷もとにする量）→ 百分率・歩合と小数。',
    blocks: [{ block: 'fuku_wariai_kurabe' }, { block: 'fuku_wariai_hyaku' }] });

  P(2, { name: '割合と比 ②　くらべる量・もとにする量', title: '割合と比 ②　くらべる量・もとにする量',
    memo: '○％ の量を求める（もとにする量×割合）→ もとにする量を求める（くらべる量÷割合）。',
    blocks: [{ block: 'fuku_wariai_ryo' }, { block: 'fuku_wariai_moto' }] });

  P(3, { name: '割合と比 ③　○％引き・○％増しと比', title: '割合と比 ③　○％引き・○％増しと比',
    memo: '○％ 引き・○％ 増し → 比をかんたんにする。',
    blocks: [{ block: 'fuku_wariai_hikimashi' }, { block: 'fuku_wariai_hikan' }] });

  P(4, { name: '割合と比 ④　等しい比と単位量あたり', title: '割合と比 ④　等しい比・単位量あたり',
    memo: 'a：b＝c：□ の □ を求める → 1 あたりの大きさを求める。',
    blocks: [{ block: 'fuku_wariai_hix' }, { block: 'fuku_wariai_tani' }] });
})();
