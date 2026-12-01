/* ================================================================
   中2　確率 — 演習プリント（小単元ごと）
   kihon   確率の求め方 ………… ① 場合の数・確率の意味・さいころ（基本） ② 硬貨・玉・カード（基本）
   iroiro  いろいろな確率 ……… ① さいころ・硬貨 ② 玉・カード ③ くじ・並べ方（いずれも標準）
   ouyou   確率の利用 ………… ① さいころと座標・ゲーム ② 硬貨・じゃんけん・くじ ③ 選び方・並べ方 ④ カード・図形（いずれも応用）
   nyushi  入試レベル ………… ① ② ③
   「応用・入試」は kihon・iroiro・ouyou に各 1 枚。ID の番号は x。
   書き方の決まりは docs/PRINT_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'kakuritsu';
  /* 書く場所の高さ（mm）：短い答 S／場合の数 C／樹形図・表 V／ふつうの文章題 W／図つき・大きな表 X */
  const S = { sp: 12 }, C = { sp: 22 }, V = { sp: 28 }, W = { sp: 30 }, X = { sp: 34 };
  const P = (sub, n, o) => PRESET(Object.assign({ id: `print_${U}_${sub}_${n}`, kind: 'print', unit: U, sub }, o));

  /* ---------- 確率の求め方 ---------- */
  P('kihon', 1, {
    name: '確率の求め方 ①　場合の数・確率の意味・さいころ（基本）', title: '確率の求め方 ①',
    memo: '場合の数（全部で何通りか）→ 確率の意味（0 や 1 になる事がら）→ さいころ 1 個の確率。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['kakuritsu_x_count', C], ['kakuritsu_x_count', C], ['kakuritsu_x_count', C], ['kakuritsu_x_count', C], ['kakuritsu_x_meaning', { sp: 16 }], ['kakuritsu_x_meaning', { sp: 16 }]] },
      { grid: 2, items: [['kakuritsu_dice1', S], ['kakuritsu_dice1', S], ['kakuritsu_dice1', S], ['kakuritsu_dice1', S], ['kakuritsu_dice1', S], ['kakuritsu_dice1', S]] },
    ],
  });
  P('kihon', 2, {
    name: '確率の求め方 ②　硬貨・玉・カード（基本）', title: '確率の求め方 ②',
    memo: '硬貨を投げる確率 → 袋から玉を取り出す確率 → トランプ・カードを 1 枚引く確率。',
    blocks: [
      { instr: '次の確率を求めなさい。', items: [['kakuritsu_coin', V], ['kakuritsu_coin', V], ['kakuritsu_coin', V], ['kakuritsu_bag1', V], ['kakuritsu_bag1', V], ['kakuritsu_bag1', V], ['kakuritsu_x_card1', V], ['kakuritsu_x_card1', V], ['kakuritsu_x_card1', V]] },
    ],
  });

  P('kihon', 'x', {
    name: '確率の求め方　応用・入試', title: '確率の求め方　応用・入試',
    memo: '標準の発展：条件の重なりを数える（カード 1 枚）。応用：確率の意味の正誤・投げる実験の相対度数と確率（大問）・面の数字がかたよったさいころ。入試：2 つの確率から袋の玉の個数・確率から n をすべて求める。',
    blocks: [
      { block: 'kakuritsu_x_g_exper', sp: [null, 32, 20] },
      { instr: '次の問いに答えなさい。', items: [['kakuritsu_x_g_cardcond', { sp: 22 }], ['kakuritsu_x_g_truefalse', { sp: 8 }],
        ['kakuritsu_x_exg_specdice', { sp: 24 }], ['kakuritsu_x_exg_bag2cond', { sp: 28 }], ['kakuritsu_x_exg_cardn', { sp: 26 }]] },
    ],
  });

  /* ---------- いろいろな確率 ---------- */
  P('iroiro', 1, {
    name: 'いろいろな確率 ①　さいころ・硬貨（標準）', title: 'いろいろな確率 ①',
    memo: '2 つのさいころ（表をかいて数える）→ 起こらない確率 → 硬貨とさいころ → 起こりやすさを比べる。',
    blocks: [
      { grid: 1, items: [['kakuritsu_dice2', V], ['kakuritsu_dice2', V], ['kakuritsu_dice2', V]] },
      { instr: '次の確率を求めなさい。', items: [['kakuritsu_not', V], ['kakuritsu_not', V], ['kakuritsu_x_coin_dice', W], ['kakuritsu_x_coin_dice', W]] },
      { instr: '次の問いに答えなさい。', items: [['kakuritsu_x_compare', W], ['kakuritsu_x_compare', W]] },
    ],
  });
  P('iroiro', 2, {
    name: 'いろいろな確率 ②　玉・カード（標準）', title: 'いろいろな確率 ②',
    memo: '2 個を同時に取り出す → 2 つの袋から 1 個ずつ取り出す → カードを並べて整数をつくる。',
    blocks: [
      { instr: '次の確率を求めなさい。', items: [['kakuritsu_draw2', W], ['kakuritsu_draw2', W], ['kakuritsu_draw2', W], ['kakuritsu_x_two_bags', W], ['kakuritsu_x_two_bags', W], ['kakuritsu_cards2', W], ['kakuritsu_cards2', W], ['kakuritsu_cards2', W]] },
    ],
  });
  P('iroiro', 3, {
    name: 'いろいろな確率 ③　くじ・並べ方（標準）', title: 'いろいろな確率 ③',
    memo: 'くじを順に引くとき（当たりやすさは順番で変わるか）→ くじで順番を決めて 1 列に並ぶ確率。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['kakuritsu_kuji', W], ['kakuritsu_kuji', W], ['kakuritsu_kuji', W], ['kakuritsu_kuji', W]] },
      { instr: '次の確率を求めなさい。', items: [['kakuritsu_x_line', V], ['kakuritsu_x_line', V], ['kakuritsu_x_line', V], ['kakuritsu_x_line', V]] },
    ],
  });

  P('iroiro', 'x', {
    name: 'いろいろな確率　応用・入試', title: 'いろいろな確率　応用・入試',
    memo: '標準の発展：硬貨とさいころ・起こりやすさの比較。入試：玉を加える・カードを裏返す。大問は，カードをもどす・もどさない／硬貨の表裏と階段。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['kakuritsu_x_compare', W], ['kakuritsu_x_add_balls', X], ['kakuritsu_x_flip_cards', X]] },
      { block: 'kakuritsu_ex_box' },
    ],
  });

  /* ---------- 確率の利用 ---------- */
  P('ouyou', 1, {
    name: '確率の利用 ①　さいころと座標・ゲーム（応用）', title: '確率の利用 ①',
    memo: 'さいころの目 a，b で決まる点・直線・方程式の確率。大問は，さいころゲームは公平か。',
    blocks: [
      { items: [['kakuritsu_dice_coord', X], ['kakuritsu_dice_coord', X], ['kakuritsu_dice_coord', X], ['kakuritsu_x_dice_eq', X], ['kakuritsu_x_dice_eq', X], ['kakuritsu_x_dice_eq', X]] },
      { block: 'kakuritsu_x_big_game', sp: [null, 28, null] },
    ],
  });
  P('ouyou', 2, {
    name: '確率の利用 ②　硬貨・じゃんけん・くじ（応用）', title: '確率の利用 ②',
    memo: 'じゃんけんの確率 → 硬貨の金額の合計 → 大問は，3 人が順にくじを引く。',
    blocks: [
      { instr: '次の確率を求めなさい。', items: [['kakuritsu_janken', V], ['kakuritsu_janken', V], ['kakuritsu_janken', V], ['kakuritsu_x_coin_money', V], ['kakuritsu_x_coin_money', V], ['kakuritsu_x_coin_money', V]] },
      { block: 'kakuritsu_x_big_kuji3' },
    ],
  });
  P('ouyou', 3, {
    name: '確率の利用 ③　選び方・並べ方（応用）', title: '確率の利用 ③',
    memo: '代表や係を選ぶ確率 → 席がえ・プレゼント交換 → 0 をふくむカードで整数をつくる。',
    blocks: [
      { instr: '次の確率を求めなさい。', items: [['kakuritsu_select', V], ['kakuritsu_select', V], ['kakuritsu_select', V], ['kakuritsu_x_present', V], ['kakuritsu_x_present', V], ['kakuritsu_x_present', V], ['kakuritsu_x_cards0', V], ['kakuritsu_x_cards0', V]] },
    ],
  });
  P('ouyou', 4, {
    name: '確率の利用 ④　カード・図形（応用）', title: '確率の利用 ④',
    memo: 'カードを同時に 3 枚取り出す確率 → 四角形の頂点と交点から 3 点を選んでできる三角形。',
    blocks: [
      { instr: '次の確率を求めなさい。', items: [['kakuritsu_x_cards3', V], ['kakuritsu_x_cards3', V], ['kakuritsu_x_cards3', V], ['kakuritsu_x_cards3', V]] },
      { instr: '次の問いに答えなさい。', items: [['kakuritsu_x_square_pts', {}], ['kakuritsu_x_square_pts', {}], ['kakuritsu_x_square_pts', {}]] },
    ],
  });

  P('ouyou', 'x', {
    name: '確率の利用　応用・入試', title: '確率の利用　応用・入試',
    memo: '応用：さいころの目と方程式・席がえ・三角形の選び方。入試：正方形の辺上を動く 2 点。大問は，さいころで決まる点と面積・正六角形の頂点を動く 2 点。',
    blocks: [
      { instr: '次の確率を求めなさい。', items: [['kakuritsu_x_present', X]] },
      { instr: '次の問いに答えなさい。', items: [['kakuritsu_x_square_pts', {}], ['kakuritsu_x_square_area', {}]] },
      { block: 'kakuritsu_ex_dice_area' },
    ],
  });

  /* ---------- 入試レベル ---------- */
  P('nyushi', 1, {
    name: '入試レベル ①　玉を加える・カードをもどす・頂点を移動する点', title: '確率　入試レベル ①',
    memo: '玉を加えて確率を決める。大問は，カードをもどす・もどさない／さいころの目の数だけ頂点を移動する点。',
    numStyle: 'nested',   /* 移動する点の大問が「(1) と同じ規則」と前の小問を指すので，大問番号 ＋ (1)(2)… にする */
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['kakuritsu_x_add_balls', { sp: 40 }], ['kakuritsu_x_add_balls', { sp: 40 }]] },
      { block: 'kakuritsu_ex_box' },
      { block: 'kakuritsu_ex_move' },
    ],
  });
  P('nyushi', 2, {
    name: '入試レベル ②　動く 2 点・座標・階段', title: '確率　入試レベル ②',
    memo: '正方形の辺上を動く 2 点と三角形。大問は，さいころで決まる点と面積／硬貨の表裏で階段を上がる。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['kakuritsu_x_square_area', {}]] },
      { block: 'kakuritsu_ex_dice_area' },
      { block: 'kakuritsu_x_ex_stairs' },
    ],
  });
  P('nyushi', 3, {
    name: '入試レベル ③　カードを裏返す・格子点・正六角形', title: '確率　入試レベル ③',
    memo: '約数（倍数）のカードを裏返す。大問は，さいころで決まる直角三角形と格子点／正六角形の頂点を動く 2 点。',
    blocks: [
      { instr: '次の問いに答えなさい。', items: [['kakuritsu_x_flip_cards', { sp: 40 }]] },
      { block: 'kakuritsu_x_ex_lattice' },
      { block: 'kakuritsu_x_ex_hex_move' },
    ],
  });
})();
