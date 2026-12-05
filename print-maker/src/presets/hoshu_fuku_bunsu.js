/* ================================================================
   小学校の復習：分数の計算 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2〜3 つ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'fuku', SUB = 'bunsu';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '小学校の復習・分数の計算' }, o));

  P(1, { name: '分数の計算 ①　約分と大小', title: '分数の計算 ①　約分と大小',
    memo: '約分 → 通分して大小をくらべる → 分母が同じ分数のたし算・ひき算。',
    blocks: [{ block: 'fuku_bunsu_yakubun' }, { block: 'fuku_bunsu_daishou' }, { block: 'fuku_bunsu_same_den' }] });

  P(2, { name: '分数の計算 ②　分母のちがうたし算・ひき算', title: '分数の計算 ②　通分してたす・ひく',
    memo: '通分のしかたを，ポイントと例で確かめてから，たし算・ひき算を練習。',
    blocks: [{ block: 'fuku_bunsu_add_tsubun' }, { block: 'fuku_bunsu_sub_tsubun' }] });

  P(3, { name: '分数の計算 ③　かけ算とわり算', title: '分数の計算 ③　かけ算・わり算',
    memo: '約分してからかける → わる数の逆数をかける。',
    blocks: [{ block: 'fuku_bunsu_kake' }, { block: 'fuku_bunsu_wari' }] });

  P(4, { name: '分数の計算 ④　帯分数・仮分数と小数', title: '分数の計算 ④　帯分数・仮分数・小数',
    memo: '帯分数と仮分数の変身 → 分数と小数の変身。',
    blocks: [{ block: 'fuku_bunsu_obun' }, { block: 'fuku_bunsu_shosu' }] });
})();
