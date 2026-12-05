/* ================================================================
   基礎がため 中1：空間図形 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（もとの単元の基本問題）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso1', SUB = 'kukan';
  const SHIAGE = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, subtitle: '基礎がため 中1・空間図形' }, o));

  P(1, { name: '空間図形 ステップ①　立体の名前と面・頂点・辺', title: '空間図形 ステップ①　立体の名前と面・頂点・辺', units: ['kukan'],
    memo: '立体の名前 → 角柱・角すいの面・頂点・辺の数 → しあげ。ポイントと例を見て，穴うめ → 練習。',
    blocks: [{ block: 'kiso1_kukan_name' }, { block: 'kiso1_kukan_count' },
      { instr: SHIAGE, grid: 2, items: [['kukan_name', { sp: 6 }], ['kukan_count', { sp: 8 }], ['kukan_name_prop', { sp: 6 }], ['kukan_count', { sp: 8 }]] }] });

  P(2, { name: '空間図形 ステップ②　直線や平面の位置関係', title: '空間図形 ステップ②　直線や平面の位置関係', units: ['kukan'],
    memo: '辺と辺（平行・垂直・ねじれ）→ 辺と面，面と面の位置関係。',
    blocks: [{ block: 'kiso1_kukan_pos_ee' }, { block: 'kiso1_kukan_pos_ef' }] });

  P(3, { name: '空間図形 ステップ③　柱とすいの体積', title: '空間図形 ステップ③　柱とすいの体積', units: ['kukan'],
    memo: '柱の体積（底面積×高さ）→ すいの体積（1/3 をかける）→ しあげ。',
    blocks: [{ block: 'kiso1_kukan_vol_prism' }, { block: 'kiso1_kukan_vol_cone' },
      { instr: SHIAGE, grid: 2, items: [['kukan_volume_prism', { sp: 12 }], ['kukan_cyl', { sp: 12 }]] }] });

  P(4, { name: '空間図形 ステップ④　円柱の側面積と表面積', title: '空間図形 ステップ④　円柱の側面積と表面積', units: ['kukan'],
    memo: '円柱の側面積（展開図の長方形）→ 柱の表面積（側面積＋底面積×2）。',
    blocks: [{ block: 'kiso1_kukan_cyl_side' }, { block: 'kiso1_kukan_surf' }] });

  P(5, { name: '空間図形 ステップ⑤　円すいと球', title: '空間図形 ステップ⑤　円すいと球', units: ['kukan'],
    memo: '円すいの側面積・表面積 → 球の体積と表面積。',
    blocks: [{ block: 'kiso1_kukan_cone_surf' }, { block: 'kiso1_kukan_sphere' }] });
})();
