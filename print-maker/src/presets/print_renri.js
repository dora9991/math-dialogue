/* ================================================================
   中2　連立方程式 — 演習プリント（小単元ごと）
   toku   連立方程式を解く …… ① 解の確認・自然数の解 ② 加減法 ③ 代入法
   iroiro いろいろな連立方程式 … ① かっこ・整理（標準） ② 分数・小数・A=B=C（標準） ③ 解から係数を求める（標準・応用）
   riyo   連立方程式の利用 …… ① 立式・代金と個数 ② 速さ ③ 割合・食塩水 ④ 整数・過不足など
   nyushi 入試レベル ………… ① ② ③
   どの小単元にも，最後に「応用・入試」を 1 枚。ID の番号は x。
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'renri';
  /* 書く場所の高さ（mm）：一言 A／連立方程式を解く S（答えの欄の分は別）／文章題 V・W */
  const A = { sp: 12 }, B = { sp: 18 }, S = { sp: 20 }, S2 = { sp: 24 }, V = { sp: 32 }, W = { sp: 36 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));
  const rep = (id, o, n) => Array.from({ length: n }, () => [id, o]);

  /* ---------- 連立方程式を解く ---------- */
  P('toku', 1, {
    name: '連立方程式を解く ①　解の確認・自然数の解（基本）', title: '連立方程式を解く ①',
    memo: '2元1次方程式の自然数の解 → 連立方程式の解を選ぶ → 加減法の入門。',
    blocks: [
      { instr: '次の問いに答えなさい。', grid: 1, items: [...rep('renri_x_natsol', B, 2), ...rep('renri_check', A, 2)] },
      { instr: '次の連立方程式を解きなさい。', grid: 2, items: rep('renri_kagen', { sp: 17 }, 4) },
    ],
  });
  P('toku', 2, {
    name: '連立方程式を解く ②　加減法（基本・標準）', title: '連立方程式を解く ②',
    memo: '加減法で解く練習を 10 問。',
    blocks: [{ instr: '次の連立方程式を，加減法で解きなさい。', grid: 2, items: rep('renri_kagen', S2, 10) }],
  });
  P('toku', 3, {
    name: '連立方程式を解く ③　代入法（基本・標準）', title: '連立方程式を解く ③',
    memo: '代入法で解く練習を 10 問。',
    blocks: [{ instr: '次の連立方程式を，代入法で解きなさい。', grid: 2, items: rep('renri_dainyu', S2, 10) }],
  });
  P('toku', 'x', {
    name: '連立方程式を解く　応用・入試', title: '連立方程式を解く　応用・入試',
    memo: '標準の計算 → 立式 → 入試：解の条件から定数を求める。解き方は加減法・代入法のどちらでもよい。',
    blocks: [
      { instr: '次の連立方程式を解きなさい。', grid: 2, items: [...rep('renri_kagen', S2, 2), ...rep('renri_dainyu', S2, 2), ...rep('renri_x_seiri', S2, 2)] },
      { instr: '次の問いに答えなさい。', items: [['renri_x_siki', B], ['renri_x_siki', B], ['renri_x_ex_cond', { sp: 40 }], ['renri_x_ex_cond', { sp: 40 }]] },
    ],
  });

  /* ---------- いろいろな連立方程式 ---------- */
  P('iroiro', 1, {
    name: 'いろいろな連立方程式 ①　かっこ・整理が必要な式（標準）', title: 'いろいろな連立方程式 ①',
    memo: 'かっこをふくむ式 → 移項して整理してから解く式。',
    blocks: [
      { instr: '次の連立方程式を解きなさい。', grid: 2, items: [...rep('renri_paren', S2, 5), ...rep('renri_x_seiri', S2, 5)] },
    ],
  });
  P('iroiro', 2, {
    name: 'いろいろな連立方程式 ②　分数・小数・A＝B＝C（標準）', title: 'いろいろな連立方程式 ②',
    memo: '分数・小数をふくむ式 → A＝B＝C の形の方程式。',
    blocks: [
      { instr: '次の連立方程式を解きなさい。', grid: 2, items: [...rep('renri_frac', S2, 5), ...rep('renri_abc', S2, 5)] },
    ],
  });
  P('iroiro', 3, {
    name: 'いろいろな連立方程式 ③　解から係数を求める（標準・応用）', title: 'いろいろな連立方程式 ③',
    memo: '解を代入して係数を求める → 2 つの連立方程式が同じ解をもつとき。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('renri_param', { sp: 26 }, 4), ...rep('renri_x_samesol', { sp: 34 }, 3)] },
    ],
  });
  P('iroiro', 'x', {
    name: 'いろいろな連立方程式　応用・入試', title: 'いろいろな連立方程式　応用・入試',
    memo: '応用：同じ解をもつ 2 つの連立方程式。入試：解の条件から定数を求める・係数を入れかえて解いた方程式。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['renri_x_samesol', { sp: 38 }], ['renri_x_samesol', { sp: 38 }], ['renri_x_ex_cond', { sp: 42 }], ['renri_x_ex_cond', { sp: 42 }]] },
      { block: 'renri_ex_mistake' },
    ],
  });

  /* ---------- 連立方程式の利用 ---------- */
  P('riyo', 1, {
    name: '連立方程式の利用 ①　立式・代金と個数（標準）', title: '連立方程式の利用 ①',
    memo: '数量の関係を式に表す → 個数と代金 → 2 通りの買い方 → 大小 2 つの自然数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['renri_x_siki', B], ['renri_x_siki', B], ...rep('renri_word_price', { sp: 28 }, 2), ...rep('renri_x_buy2', { sp: 28 }, 3), ...rep('renri_x_twonum', { sp: 28 }, 2)] },
    ],
  });
  P('riyo', 2, {
    name: '連立方程式の利用 ②　速さ（応用）', title: '連立方程式の利用 ②',
    memo: '道のり・速さ・時間 → 上り坂と下り坂。大問は，2 つの列車のすれちがいと追いこし。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('renri_word_speed', W, 3), ...rep('renri_x_hill', W, 2)] },
      { block: 'renri_x_b_trains' },
    ],
  });
  P('riyo', 3, {
    name: '連立方程式の利用 ③　割合・食塩水（応用）', title: '連立方程式の利用 ③',
    memo: '割合の増減 → 定価と割引き → 食塩水を混ぜる。大問は，2 本の管で水を入れる問題。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['renri_word_percent', V], ['renri_x_teika', V], ['renri_x_teika', V], ['renri_word_salt', V], ['renri_word_salt', V]] },
      { block: 'renri_x_b_tank' },
    ],
  });
  P('riyo', 4, {
    name: '連立方程式の利用 ④　整数・過不足・その他（応用）', title: '連立方程式の利用 ④',
    memo: '2 けたの自然数 → わり算の商と余り → 過不足 → じゃんけんの階段。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('renri_word_digits', V, 2), ...rep('renri_x_seisu', V, 2), ...rep('renri_x_kabusoku', V, 2), ['renri_x_janken', V]] },
    ],
  });
  P('riyo', 'x', {
    name: '連立方程式の利用　応用・入試', title: '連立方程式の利用　応用・入試',
    memo: '応用：過不足。入試：3 けたの自然数・歩く速さと始業時刻・団体割引のある入館料。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['renri_x_kabusoku', V], ['renri_x_ex_digits3', W]] },
      { block: 'renri_x_ex_b_late' },
      { block: 'renri_x_ex_b_group' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　3 けたの自然数・食塩水・列車・団体割引', title: '連立方程式　入試レベル ①',
    memo: '3 けたの自然数・食塩水の入れかえ。大問は，鉄橋を通過する列車・団体割引のある入館料。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['renri_x_ex_digits3', W], ['renri_x_ex_saltswap', W]] },
      { block: 'renri_ex_train' },
      { block: 'renri_x_ex_b_group' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　解の条件・係数の入れかえ・池・始業時刻', title: '連立方程式　入試レベル ②',
    memo: '解の条件から定数を求める。大問は，係数を入れかえた連立方程式・池のまわりを歩く 2 人・歩く速さと始業時刻。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['renri_x_ex_cond', { sp: 40 }]] },
      { block: 'renri_ex_mistake' },
      { block: 'renri_ex_pond' },
      { block: 'renri_x_ex_b_late' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　仕入れと利益・長方形の紙', title: '連立方程式　入試レベル ③',
    memo: '3 けたの自然数・解の条件。大問は，仕入れの個数と利益・同じ長方形の紙を並べた図。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['renri_x_ex_digits3', W], ['renri_x_ex_cond', { sp: 40 }]] },
      { block: 'renri_ex_profit' },
      { block: 'renri_x_ex_b_tiles' },
    ],
  });
})();
