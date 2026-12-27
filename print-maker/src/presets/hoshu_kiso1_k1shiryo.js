/* ================================================================
   基礎がため 中1：データの活用 — 補習プリント（苦手な人向け）
   1 枚 ＝ ステップ（大問）2 つ ＋ しあげ（もとの単元の基本問題）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kiso1', SUB = 'shiryo';
  const SHIAGE = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  const rep = (id, n, o) => Array.from({ length: n }, () => (o ? [id, o] : id));
  const P = (n, o) => PRESET(Object.assign({ id: `hoshu_${U}_${SUB}_${n}`, kind: 'hoshu', unit: U, sub: SUB, pages: 1, subtitle: '基礎がため 中1・データの活用' }, o));

  P(1, { name: 'データの活用 ステップ①　度数分布表を読む', title: 'データの活用 ステップ①　度数分布表を読む', units: ['shiryo'],
    memo: '階級・度数・階級の幅 → 階級値。表を見て答える。',
    blocks: [{ block: 'kiso1_shiryo_read' }, { block: 'kiso1_shiryo_mid' }] });

  P(2, { name: 'データの活用 ステップ②　相対度数', title: 'データの活用 ステップ②　相対度数', units: ['shiryo'],
    memo: '度数 → 相対度数 → 相対度数から度数。',
    blocks: [{ block: 'kiso1_shiryo_rel' }, { block: 'kiso1_shiryo_rel_back' }] });

  P(3, { name: 'データの活用 ステップ③　累積度数', title: 'データの活用 ステップ③　累積度数', units: ['shiryo'],
    memo: '累積度数 → 累積相対度数。小さい階級から順にたしていく。',
    blocks: [{ block: 'kiso1_shiryo_cum' }, { block: 'kiso1_shiryo_cumrel' }] });

  P(4, { name: 'データの活用 ステップ④　平均値と中央値', title: 'データの活用 ステップ④　平均値と中央値', units: ['shiryo'],
    memo: '平均値 → 中央値。',
    blocks: [{ block: 'kiso1_shiryo_mean' }, { block: 'kiso1_shiryo_median' }] });

  P(5, { name: 'データの活用 ステップ⑤　最頻値・範囲と確率', title: 'データの活用 ステップ⑤　最頻値・範囲と確率', units: ['shiryo'],
    memo: '最頻値と範囲 → ことがらの起こりやすさ（相対度数と確率）。',
    blocks: [{ block: 'kiso1_shiryo_mode_range' }, { block: 'kiso1_shiryo_prob' }] });
})();
