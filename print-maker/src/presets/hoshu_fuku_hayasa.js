/* ================================================================
   小学校の復習：速さ・単位・平均 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'fuku', SUB = 'hayasa';
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '小学校の復習・速さと単位と平均' }, o));

  P(1, { name: '速さ・単位・平均 ①　速さと道のり', title: '速さ・単位・平均 ①　速さと道のり',
    memo: '速さ ＝ 道のり ÷ 時間 → 道のり ＝ 速さ × 時間（時速 km と分速 m）。',
    blocks: [{ block: 'fuku_hayasa_speed' }, { block: 'fuku_hayasa_dist' }] });

  P(2, { name: '速さ・単位・平均 ②　時間を求める・時間の単位', title: '速さ・単位・平均 ②　時間と分',
    memo: '時間 ＝ 道のり ÷ 速さ → 時間と分のなおし方（1 時間 ＝ 60 分）。',
    blocks: [{ block: 'fuku_hayasa_time' }, { block: 'fuku_hayasa_jikan' }] });

  P(3, { name: '速さ・単位・平均 ③　長さ・重さ・かさと速さの単位', title: '速さ・単位・平均 ③　単位のなおし方',
    memo: 'km・m・cm，kg・g，L・mL のなおし方 → 時速・分速・秒速のなおし方。',
    blocks: [{ block: 'fuku_hayasa_tani' }, { block: 'fuku_hayasa_henkan' }] });

  P(4, { name: '速さ・単位・平均 ④　面積・体積の単位と平均', title: '速さ・単位・平均 ④　面積・体積・平均',
    memo: 'm² と cm²，L と cm³ のなおし方 → 平均 ＝ 合計 ÷ 個数。',
    blocks: [{ block: 'fuku_hayasa_menseki' }, { block: 'fuku_hayasa_heikin' }] });
})();
