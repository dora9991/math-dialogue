/* ================================================================
   小学校の復習：整数・小数の計算 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'fuku', SUB = 'keisan';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '小学校の復習・整数と小数の計算' }, o));

  P(1, { name: '整数と小数の計算 ①　あまりのあるわり算とかけ算', title: '整数と小数の計算 ①　わり算のあまり・かけ算',
    memo: 'あまりのあるわり算 → 2 けたのかけ算（位に分けて計算）。',
    blocks: [{ block: 'fuku_keisan_amari' }, { block: 'fuku_keisan_kake' }] });

  P(2, { name: '整数と小数の計算 ②　わり算と小数のたし算・ひき算', title: '整数と小数の計算 ②　わり算・小数のたし算とひき算',
    memo: '÷1 けたで商が 2 けたのわり算 → 小数点をそろえるたし算・ひき算。',
    blocks: [{ block: 'fuku_keisan_wari' }, { block: 'fuku_keisan_tashi' }] });

  P(3, { name: '整数と小数の計算 ③　小数点の移動と小数のかけ算・わり算', title: '整数と小数の計算 ③　小数点の移動・小数×整数・小数÷整数',
    memo: '×10，÷100 などの小数点の移動 → 小数×整数・小数÷整数。',
    blocks: [{ block: 'fuku_keisan_idou' }, { block: 'fuku_keisan_shosu' }] });

  P(4, { name: '整数と小数の計算 ④　計算の順序と□を求める計算', title: '整数と小数の計算 ④　計算の順序・□を求める',
    memo: '×÷が先・かっこが先 → □を求める計算（逆算）。',
    blocks: [{ block: 'fuku_keisan_junjo' }, { block: 'fuku_keisan_gyaku' }] });
})();
