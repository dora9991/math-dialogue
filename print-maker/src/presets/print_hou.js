/* ================================================================
   中1　方程式 — 演習プリント（小単元ごと）
   toki   方程式を解く ………… ① 等式の性質・解の確かめ・基本（基本） ② ax＋b＝c・文字の値（基本・標準）
   iroiro いろいろな方程式 …… ① 移項・かっこ・小数（標準） ② 分数・まとめ（標準）
   hirei  比例式 ……………… ①　応用・入試
   riyo   方程式の利用 ……… ① 代金・過不足・整数・長方形（標準） ② 速さ・割合・年齢（標準・応用）
   ouyou  方程式の利用（応用）… ① 速さ ② 割合・食塩水 ③ 整数・道
   nyushi 入試レベル ………… ① ②
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'hou';
  const S = { sp: 10 }, K = { sp: 13 }, L = { sp: 15 }, M = { sp: 19 }, V = { sp: 28 }, W = { sp: 34 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));
  const rep = (id, o, n) => Array.from({ length: n }, () => [id, o]);

  /* ---------- 方程式を解く ---------- */
  P('toki', 1, {
    name: '方程式を解く ①　等式の性質・解の確かめ・基本の方程式（基本）', title: '方程式を解く ①',
    memo: '等式の性質の穴うめ → 解の確かめ → たす・ひく・かける・わる → 移項の基本。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hou_x_property', { sp: 8 }], ['hou_solution_check', { sp: 8 }], ['hou_x_check', { sp: 8 }]] },
      { instr: '次の方程式を解きなさい。', grid: 2, items: [...rep('hou_basic', { sp: 11 }, 4), ...rep('hou_x_iko', { sp: 11 }, 4)] },
    ],
  });
  P('toki', 2, {
    name: '方程式を解く ②　ax＋b＝c・解から文字の値（基本・標準）', title: '方程式を解く ②',
    memo: 'ax＋b＝c の形の方程式を 8 問。最後に，解から文字の値を求める問題。',
    blocks: [
      { instr: '次の方程式を解きなさい。', grid: 2, items: rep('hou_two_step', L, 8) },
      { instr: '次の問いに答えなさい。', items: rep('hou_find_const', { sp: 22 }, 3) },
    ],
  });

  P('toki', 'x', {
    name: '方程式を解く　応用・入試', title: '方程式を解く　応用・入試',
    memo: '応用：解から文字の値を求める。入試：2 つの方程式と文字の値（解の条件）。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('hou_find_const', { sp: 22 }, 2), ...rep('hou_ex_param', { sp: 28 }, 3)] },
    ],
  });

  /* ---------- いろいろな方程式 ---------- */
  P('iroiro', 1, {
    name: 'いろいろな方程式 ①　移項・かっこ・小数（標準）', title: 'いろいろな方程式 ①',
    memo: '両辺に x がある方程式 → かっこのある方程式 → 係数が小数の方程式。',
    blocks: [
      { instr: '次の方程式を解きなさい。', grid: 2, items: [...rep('hou_transposition', L, 5), ...rep('hou_paren', M, 5), ...rep('hou_decimal', M, 4)] },
    ],
  });
  P('iroiro', 2, {
    name: 'いろいろな方程式 ②　分数をふくむ方程式（標準）', title: 'いろいろな方程式 ②',
    memo: '係数が分数の方程式 → 分数のひき算・かっこや小数をふくむ方程式。',
    blocks: [
      { instr: '次の方程式を解きなさい。', grid: 2, items: [...rep('hou_fraction', M, 6), ...rep('hou_x_frac2', M, 6)] },
    ],
  });

  P('iroiro', 'x', {
    name: 'いろいろな方程式　応用・入試', title: 'いろいろな方程式　応用・入試',
    memo: '応用：分数・かっこ・小数をふくむ方程式のむずかしい形。入試：解が自然数になるような文字の値。',
    blocks: [
      { instr: '次の方程式を解きなさい。', grid: 2, items: [...rep('hou_fraction', { sp: 22 }, 2), ...rep('hou_x_frac2', { sp: 22 }, 2)] },
      { instr: '次の問いに答えなさい。', items: rep('hou_x_ex_natural', { sp: 26 }, 3) },
    ],
  });

  /* ---------- 比例式 ---------- */
  P('hirei', 1, {
    name: '比例式 ①　比例式を解く・比例式の利用（標準）', title: '比例式 ①',
    memo: '比例式を解く 10 問 → 比例式を使った文章題 6 問。',
    blocks: [
      { instr: '次の方程式を解きなさい。', grid: 2, items: rep('hou_ratio', L, 10) },
      { instr: '次の問いに答えなさい。', items: rep('hou_x_hireiword', V, 6) },
    ],
  });

  P('hirei', 'x', {
    name: '比例式　応用・入試', title: '比例式　応用・入試',
    memo: '応用：項に式・分数・小数をふくむ比例式，比が変わる前と後，同じ割合で混ぜる（大問）。入試：2 つの比例式の解と文字の値・2 つの時刻のかげ・割合のちがう 2 つの混ぜもの。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hou_x_g_expr', { sp: 22 }], ['hou_x_g_expr', { sp: 22 }], ['hou_x_g_change', { sp: 30 }]] },
      { block: 'hou_x_g_b_mix' },
      { instr: '次の問いに答えなさい。', items: [['hou_x_exg_param', { sp: 28 }], ['hou_x_exg_shadow', { sp: 34 }], ['hou_x_exg_blend', { sp: 34 }]] },
    ],
  });

  /* ---------- 方程式の利用 ---------- */
  P('riyo', 1, {
    name: '方程式の利用 ①　立式・代金・過不足・整数・長方形（標準）', title: '方程式の利用 ①',
    memo: '数量の関係を式に表す → 代金と個数 → 過不足 → 整数 → 長方形の周。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hou_x_tateru', { sp: 14 }], ['hou_x_tateru', { sp: 14 }], ...rep('hou_word_price', W, 2), ...rep('hou_word_distribute', W, 2), ['hou_word_int', W], ['hou_word_rect', W]] },
    ],
  });
  P('riyo', 2, {
    name: '方程式の利用 ②　速さ・割合・年齢（標準・応用）', title: '方程式の利用 ②',
    memo: '道のりと時間 → 原価・定価・利益 → 年齢。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hou_x_walkrun', W], ['hou_x_walkrun', W], ...rep('hou_word_speed', W, 2), ...rep('hou_word_percent', W, 2), ...rep('hou_word_age', W, 2)] },
    ],
  });

  P('riyo', 'x', {
    name: '方程式の利用　応用・入試', title: '方程式の利用　応用・入試',
    memo: '応用：年齢・原価と利益。入試：長いすの過不足・3 けたの自然数。大問は，個数を逆にして買った代金・男子と女子の平均点。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hou_word_age', V], ['hou_word_percent', V], ['hou_ex_bench', { sp: 34 }], ['hou_ex_digits3', { sp: 34 }]] },
      { block: 'hou_ex_swap' },
      { block: 'hou_ex_avg' },
    ],
  });

  /* ---------- 方程式の利用（応用） ---------- */
  P('ouyou', 1, {
    name: '方程式の利用（応用）①　速さ・池・往復・橋（応用）', title: '方程式の利用（応用）①',
    memo: '池のまわりを歩く → 往復の時間 → 電車が橋をわたる。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('hou_ap_round', W, 3), ...rep('hou_ap_roundtrip', W, 2), ...rep('hou_ap_train', W, 3)] },
    ],
  });
  P('ouyou', 2, {
    name: '方程式の利用（応用）②　食塩水・比・定価と値引き（応用）', title: '方程式の利用（応用）②',
    memo: '食塩水の濃度 → 比が変わる問題 → 定価と値引きの利益。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('hou_ap_salt', W, 3), ...rep('hou_ap_ratio', W, 2), ...rep('hou_ap_sale', W, 3)] },
    ],
  });
  P('ouyou', 3, {
    name: '方程式の利用（応用）③　2 けたの自然数・土地の中の道（応用）', title: '方程式の利用（応用）③',
    memo: '2 けたの自然数 → 土地の中の道。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [...rep('hou_ap_digits', V, 3), ...rep('hou_ap_road', V, 4)] },
    ],
  });

  P('ouyou', 'x', {
    name: '方程式の利用（応用）　応用・入試', title: '利用（応用）　応用・入試',
    memo: '応用：食塩水・電車が橋をわたる。入試：水そうの仕事算・時計の針。大問は，食塩水のやりとり。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hou_ap_salt', V], ['hou_ap_train', V], ['hou_ex_pipe', { sp: 34 }], ['hou_ex_clock', { sp: 34 }]] },
      { block: 'hou_ex_salt_swap' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　過不足・時計・文字の値・速さ', title: '方程式　入試レベル ①',
    memo: '長いすの過不足・時計の針・2 つの方程式と文字の値。大問は，遅刻と早着・父と 2 人の子の年齢。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hou_ex_bench', { sp: 36 }], ['hou_ex_clock', { sp: 36 }], ['hou_ex_param', { sp: 36 }]] },
      { block: 'hou_ex_late' },
      { block: 'hou_x_ex_b_age' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　仕事算・3 けたの数・自然数の解・食塩水・流水算', title: '方程式　入試レベル ②',
    memo: '水そうの仕事算・3 けたの自然数・解が自然数になる文字の値。大問は，食塩水のやりとり・川を上り下りする船。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hou_ex_pipe', { sp: 36 }], ['hou_ex_digits3', { sp: 36 }], ['hou_x_ex_natural', { sp: 36 }]] },
      { block: 'hou_ex_salt_swap' },
      { block: 'hou_ex_river' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　カレンダー・じゃんけん・列車・割合の増減', title: '方程式　入試レベル ③',
    memo: 'カレンダーで囲んだ数・じゃんけんで階段を動く問題。大問は，列車のすれちがい・昨年と今年の生徒数。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hou_x_ex_calendar', { sp: 36 }], ['hou_x_ex_calendar', { sp: 36 }], ['hou_x_ex_janken', { sp: 36 }], ['hou_x_ex_janken', { sp: 36 }]] },
      { block: 'hou_ex_trains' },
      { block: 'hou_ex_students' },
    ],
  });
  P('nyushi', 4, {
    name: '入試レベル ④　平均点・代金・折り返して出会う（速さ）', title: '方程式　入試レベル ④',
    memo: 'カレンダー・じゃんけんの問題をもう一度。大問は，男子と女子の平均点・個数を逆にした代金・折り返して出会う問題。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['hou_x_ex_calendar', { sp: 36 }], ['hou_x_ex_janken', { sp: 36 }]] },
      { block: 'hou_ex_avg' },
      { block: 'hou_ex_swap' },
      { block: 'hou_x_ex_b_meet' },
    ],
  });
})();
