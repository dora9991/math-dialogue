'use strict';
/* ============================================================
   data.js — 機体・武器・マップのデータ（数値をいじるならここ）
   射程の数え方： 攻撃側の中心から「相手の体のいちばん近いところ」までの距離。
                  min 以上 max 以下なら届く（画面のリングに相手の体がかかれば届く）。
   機体の cost はコスト。1チームの合計は TEAM_BUDGET（10000）まで、機体は TEAM_MAX（4）機まで。同じ機体は1機だけ。
   機体の絵（印）はタイプで決まり、レアリティはコマのふちで表す。
   武器の項目： pow=威力 / en=[最小,最大]（パワーゲージで使うEN） / afterMove=移動後に使えるか
                indirect=壁ごしに撃てる / blast=爆風の半径 / critW=クリティカルゾーンの幅(既定10)
                spd=クリティカルメーターの速さ(既定1) / powHi=パワー最大時の倍率(既定1.4)
   ============================================================ */
// タイプ（戦い方）とレアリティ。レアリティはコストの帯を決める： N=2000/2500  R=3000/3500  SR=4000/5000  UR=6000/7000
const TYPE_ORDER = ['melee', 'shoot', 'arty', 'mobile', 'guard'];
const TYPE_NAME = { melee: '格闘型', shoot: '射撃型', arty: '砲撃型', mobile: '機動型', guard: '防御型' };
const TYPE_GLYPH = { melee: 'blade', shoot: 'scope', arty: 'shell', mobile: 'wing', guard: 'shield' };
const TYPE_COLOR = { melee: '#ff6b4a', shoot: '#4ab8ff', arty: '#ffb23e', mobile: '#3fe0a8', guard: '#a78bfa' };   // カードや一覧での、タイプの色
const TYPE_BLURB = {
  melee: '近づいてなぐる。格闘の威力が高い',
  shoot: '動いたあとでも撃てる銃が主力',
  arty: '遠くから大きな一発。動いたあとは撃てない',
  mobile: '空を飛び、足が速く、よけるのが得意',
  guard: '固くておそい。防御がとくに固く、道をふさぐのに向く',
};
const RARITY_ORDER = ['N', 'R', 'SR', 'UR'];
const RARITY_NAME = { N: 'ノーマル', R: 'レア', SR: 'スーパーレア', UR: 'ウルトラレア' };

const UNIT_DEFS = [
  // ───────── ノーマル（コスト 2000／2500） ─────────
  {
    id: 'jab', name: 'ジャブ', type: 'melee', rarity: 'N', cost: 2000,
    blurb: '身軽な格闘機。安いわりにパンチは痛い。',
    hp: 136, en: 65, regen: 12, move: 235, r: 23, armor: 0.08, mob: 18,
    weapons: [
      { name: 'ラッシュパンチ', kind: 'melee', min: 0, max: 78, pow: 31, en: [3, 10], afterMove: true },
      { name: 'ハンドガン', kind: 'ranged', min: 60, max: 170, pow: 13, en: [3, 7], afterMove: true },
    ],
  },
  {
    id: 'trooper', name: 'トルーパー', type: 'shoot', rarity: 'N', cost: 2000,
    blurb: '安くて身軽な量産機。マシンガンでけずり、弱った敵にとどめをさす。',
    hp: 126, en: 70, regen: 12, move: 225, r: 23, armor: 0.05, mob: 20,
    weapons: [
      { name: 'アサルトナックル', kind: 'melee', min: 0, max: 74, pow: 18, en: [3, 9], afterMove: true },
      { name: 'マシンガン', kind: 'ranged', min: 60, max: 250, pow: 25, en: [4, 10], afterMove: true },
    ],
  },
  {
    id: 'slinger', name: 'スリンガー', type: 'arty', rarity: 'N', cost: 2500, standoff: 300,
    blurb: '山なりの小型弾を撃つ。壁ごしに届き、小さな爆風もある。',
    hp: 134, en: 85, regen: 12, move: 185, r: 25, armor: 0.08, mob: 10,
    weapons: [
      { name: 'スパナ', kind: 'melee', min: 0, max: 68, pow: 14, en: [3, 8], afterMove: true },
      { name: 'ハンドガン', kind: 'ranged', min: 60, max: 210, pow: 17, en: [4, 9], afterMove: true },
      { name: 'ライトモーター', kind: 'ranged', min: 180, max: 440, pow: 34, en: [14, 24], afterMove: false, indirect: true, blast: 60 },
    ],
  },
  {
    id: 'sylph', name: 'シルフ', type: 'mobile', rarity: 'N', cost: 2500,
    blurb: '空を飛ぶ。川も森も敵の頭上もこえる。よけるのは得意だが、もろい。',
    hp: 156, en: 80, regen: 14, move: 330, r: 23, armor: 0, mob: 40, fly: true,
    weapons: [
      { name: 'エアスラッシュ', kind: 'melee', min: 0, max: 78, pow: 32, en: [4, 12], afterMove: true, critW: 14 },
      { name: 'ニードルレイ', kind: 'ranged', min: 60, max: 250, pow: 26, en: [5, 13], afterMove: true },
    ],
  },
  {
    id: 'shielder', name: 'シールダー', type: 'guard', rarity: 'N', cost: 2500,
    blurb: '盾を持った壁役。細い道や橋をふさぐのにちょうどいい。',
    hp: 162, en: 70, regen: 11, move: 175, r: 27, armor: 0.2, mob: 6, guardMul: 0.4,
    weapons: [
      { name: 'シールドバッシュ', kind: 'melee', min: 0, max: 76, pow: 24, en: [4, 11], afterMove: true },
      { name: 'ハンドキャノン', kind: 'ranged', min: 70, max: 220, pow: 17, en: [5, 11], afterMove: true },
    ],
  },
  // ───────── レア（コスト 3000／3500） ─────────
  {
    id: 'cutlass', name: 'カトラス', type: 'melee', rarity: 'R', cost: 3500,
    blurb: 'ビームの曲刀で切りこむ。クリティカルを出しやすい。',
    hp: 180, en: 90, regen: 14, move: 240, r: 25, armor: 0.12, mob: 22,
    weapons: [
      { name: 'ビームカトラス', kind: 'melee', min: 0, max: 86, pow: 47, en: [6, 18], afterMove: true, critW: 13 },
      { name: 'スローダガー', kind: 'ranged', min: 60, max: 200, pow: 22, en: [5, 12], afterMove: true },
    ],
  },
  {
    id: 'gunner', name: 'ガンナー', type: 'shoot', rarity: 'R', cost: 3000,
    blurb: '射程の長いライフルが自慢。動いたあとでも遠くまで撃てる。',
    hp: 140, en: 95, regen: 14, move: 215, r: 25, armor: 0.08, mob: 18,
    weapons: [
      { name: 'コンバットナイフ', kind: 'melee', min: 0, max: 70, pow: 16, en: [3, 8], afterMove: true },
      { name: 'ビームライフル', kind: 'ranged', min: 70, max: 310, pow: 28, en: [7, 18], afterMove: true },
    ],
  },
  {
    id: 'longbow', name: 'ロングボウ', type: 'arty', rarity: 'R', cost: 3000, standoff: 380,
    blurb: '戦場のはしまで届く狙撃。ただし動いたあとは撃てず、近づかれると弱い。',
    hp: 138, en: 100, regen: 13, move: 190, r: 25, armor: 0.05, mob: 18,
    weapons: [
      { name: 'コンバットナイフ', kind: 'melee', min: 0, max: 70, pow: 16, en: [3, 8], afterMove: true },
      { name: 'ハンドレーザー', kind: 'ranged', min: 70, max: 260, pow: 21, en: [6, 14], afterMove: true },
      { name: 'スナイプレール', kind: 'ranged', min: 260, max: 600, pow: 50, en: [20, 36], afterMove: false, critW: 14, spd: 1.15 },
    ],
  },
  {
    id: 'swallow', name: 'スワロー', type: 'mobile', rarity: 'R', cost: 3500,
    blurb: 'シルフより速く、するどい。飛んで回りこみ、うしろの砲撃機をねらう。',
    hp: 160, en: 95, regen: 16, move: 340, r: 24, armor: 0.03, mob: 42, fly: true,
    weapons: [
      { name: 'ウイングカッター', kind: 'melee', min: 0, max: 80, pow: 36, en: [5, 14], afterMove: true, critW: 14 },
      { name: 'ツインニードル', kind: 'ranged', min: 60, max: 270, pow: 28, en: [6, 15], afterMove: true },
    ],
  },
  {
    id: 'bulwark', name: 'ブルワーク', type: 'guard', rarity: 'R', cost: 3500,
    blurb: '厚い装甲の守り手。近づいた敵にはパイルバンカーをたたきこむ。',
    hp: 178, en: 80, regen: 12, move: 170, r: 28, armor: 0.22, mob: 6, guardMul: 0.38,
    weapons: [
      { name: 'パイルバンカー', kind: 'melee', min: 0, max: 80, pow: 36, en: [6, 16], afterMove: true, critW: 8 },
      { name: 'ライオットガン', kind: 'ranged', min: 70, max: 250, pow: 25, en: [6, 14], afterMove: true },
    ],
  },
  // ───────── スーパーレア（コスト 4000／5000） ─────────
  {
    id: 'halberd', name: 'ハルバード', type: 'melee', rarity: 'SR', cost: 4000,
    blurb: '長い槍斧は、ふつうの格闘より遠くまで届く。相手の剣の外からなぐれる。',
    hp: 200, en: 100, regen: 15, move: 240, r: 26, armor: 0.15, mob: 20,
    weapons: [
      { name: 'ロングハルバード', kind: 'melee', min: 0, max: 112, pow: 50, en: [8, 22], afterMove: true },
      { name: 'バルカン', kind: 'ranged', min: 60, max: 220, pow: 24, en: [5, 13], afterMove: true },
    ],
  },
  {
    id: 'blazer', name: 'ブレイザー', type: 'shoot', rarity: 'SR', cost: 4000,
    blurb: '剣も銃もこなす主力機。止まって撃つノヴァキャノンは遠くまで届く。',
    hp: 170, en: 105, regen: 15, move: 230, r: 26, armor: 0.12, mob: 22,
    weapons: [
      { name: 'ヒートブレード', kind: 'melee', min: 0, max: 82, pow: 40, en: [6, 18], afterMove: true },
      { name: 'ビームショット', kind: 'ranged', min: 70, max: 300, pow: 30, en: [8, 22], afterMove: true },
      { name: 'ノヴァキャノン', kind: 'ranged', min: 160, max: 440, pow: 47, en: [22, 40], afterMove: false, spd: 1.1 },
    ],
  },
  {
    id: 'mortar', name: 'モルタード', type: 'arty', rarity: 'SR', cost: 5000, standoff: 330,
    blurb: '山なりの大型ミサイルは壁をこえ、まわりの機体も巻きこむ（味方も）。',
    hp: 182, en: 115, regen: 15, move: 180, r: 27, armor: 0.18, mob: 10,
    weapons: [
      { name: 'スタンロッド', kind: 'melee', min: 0, max: 74, pow: 28, en: [4, 12], afterMove: true },
      { name: 'バルカン', kind: 'ranged', min: 60, max: 240, pow: 26, en: [5, 13], afterMove: true },
      { name: 'アークミサイル', kind: 'ranged', min: 200, max: 540, pow: 43, en: [20, 38], afterMove: false, indirect: true, blast: 90 },
    ],
  },
  {
    id: 'falcon', name: 'ファルコン', type: 'mobile', rarity: 'SR', cost: 5000,
    blurb: '戦場を一気に横切る高速機。爪もレールショットも強い。',
    hp: 205, en: 120, regen: 18, move: 350, r: 25, armor: 0.08, mob: 44, fly: true,
    weapons: [
      { name: 'ストライククロー', kind: 'melee', min: 0, max: 84, pow: 44, en: [6, 18], afterMove: true, critW: 14 },
      { name: 'レールショット', kind: 'ranged', min: 70, max: 310, pow: 35, en: [8, 20], afterMove: true },
    ],
  },
  {
    id: 'gunrock', name: 'ガンロック', type: 'guard', rarity: 'SR', cost: 5000,
    blurb: '固くて重い。なぐり合いは強烈だが、足がおそい。防御がとくに固い。',
    hp: 182, en: 95, regen: 13, move: 170, r: 30, armor: 0.23, mob: 8, guardMul: 0.35,
    weapons: [
      { name: 'ギガクラッシュ', kind: 'melee', min: 0, max: 86, pow: 48, en: [8, 24], afterMove: true, critW: 8 },
      { name: 'ショルダー砲', kind: 'ranged', min: 90, max: 290, pow: 32, en: [10, 24], afterMove: true },
    ],
  },
  // ───────── ウルトラレア（コスト 6000／7000） ─────────
  {
    id: 'volt', name: 'ヴォルト', type: 'melee', rarity: 'UR', cost: 6000,
    blurb: 'ENが多く、パワーゲージを上げたときの伸びが大きいエース機。槍は少し遠くまで届く。',
    hp: 205, en: 170, regen: 24, move: 260, r: 26, armor: 0.12, mob: 28,
    weapons: [
      { name: 'ライトニングランス', kind: 'melee', min: 0, max: 116, pow: 42, en: [10, 44], afterMove: true, powHi: 1.75 },
      { name: 'プラズマボルト', kind: 'ranged', min: 80, max: 340, pow: 35, en: [12, 48], afterMove: true, powHi: 1.75 },
    ],
  },
  {
    id: 'regulus', name: 'レグルス', type: 'shoot', rarity: 'UR', cost: 7000,
    blurb: '1機で戦況を変える決戦機。固く、強く、ENも多い。止まって撃つオメガブラストは爆風つき。',
    hp: 262, en: 165, regen: 21, move: 240, r: 32, armor: 0.15, mob: 20,
    weapons: [
      { name: 'メガブレード', kind: 'melee', min: 0, max: 104, pow: 40, en: [10, 30], afterMove: true },
      { name: 'ツインバスター', kind: 'ranged', min: 80, max: 360, pow: 40, en: [12, 30], afterMove: true },
      { name: 'オメガブラスト', kind: 'ranged', min: 180, max: 520, pow: 62, en: [34, 60], afterMove: false, blast: 70, spd: 1.1 },
    ],
  },
  {
    id: 'meteora', name: 'メテオラ', type: 'arty', rarity: 'UR', cost: 7000, standoff: 380,
    blurb: '戦場のほぼ全体に、壁ごしの大爆風を落とす移動砲台。近づかれる前に勝負を決めたい。',
    hp: 230, en: 170, regen: 22, move: 185, r: 30, armor: 0.18, mob: 10,
    weapons: [
      { name: 'ヘビークロー', kind: 'melee', min: 0, max: 80, pow: 30, en: [6, 16], afterMove: true },
      { name: 'ガトリング', kind: 'ranged', min: 70, max: 280, pow: 32, en: [8, 20], afterMove: true },
      { name: 'メテオレイン', kind: 'ranged', min: 240, max: 640, pow: 58, en: [30, 56], afterMove: false, indirect: true, blast: 100, spd: 1.1 },
    ],
  },
  {
    id: 'phoenix', name: 'フェニックス', type: 'mobile', rarity: 'UR', cost: 6000,
    blurb: 'いちばん速く、いちばんよける。どこからでも飛んできて、強烈な一撃を入れる。',
    hp: 228, en: 160, regen: 22, move: 360, r: 26, armor: 0.1, mob: 44, fly: true,
    weapons: [
      { name: 'フレアウイング', kind: 'melee', min: 0, max: 90, pow: 50, en: [8, 24], afterMove: true, critW: 15 },
      { name: 'プロミネンス', kind: 'ranged', min: 80, max: 340, pow: 40, en: [10, 26], afterMove: true },
    ],
  },
  {
    id: 'geofort', name: 'ジオフォート', type: 'guard', rarity: 'UR', cost: 7000,
    blurb: '歩く要塞。防御すればほとんど通さない。ハンマーの一撃は全機体でいちばん重い。',
    hp: 262, en: 130, regen: 16, move: 175, r: 32, armor: 0.27, mob: 6, guardMul: 0.3,
    weapons: [
      { name: 'グランドハンマー', kind: 'melee', min: 0, max: 92, pow: 56, en: [10, 28], afterMove: true, critW: 8 },
      { name: 'フォートレス砲', kind: 'ranged', min: 90, max: 320, pow: 38, en: [12, 28], afterMove: true },
    ],
  },
];
const UNIT_BY_ID = {};
for (const d of UNIT_DEFS) UNIT_BY_ID[d.id] = d;

// 基地の迎撃砲（基地を攻撃すると、届く距離なら自動で撃ち返してくる）
const BASE_GUN = { name: '迎撃砲', kind: 'ranged', min: 0, max: 270, pow: 24, en: [0, 0], afterMove: true };

/* ---------- マップ ----------
   形は 円 {cx,cy,r} か 長方形 {x,y,w,h}。左半分だけ書いて、右半分は自動で写す。
   solo:true は写さない（まん中にある物）。sym:'point' は点対称（ななめ向かい）に写す。
   rocks=岩・建物（通れない・射線を切る） forests=森（移動が重い・射撃から身を守る）
   waters=水（歩く機体は入れない・弾は通る） bridges=橋の絵（水の切れ目に重ねるだけ） supplies=補給ポイント */
const MAP_SRC = [
  {
    id: 'wasteland', name: 'ひらけた荒野', seed: 11,
    desc: 'さえぎる物が少ない。射程と足の速さがものを言う。',
    tip: '中央の補給ポイントは丸見え。取りに行くか、そこをねらい撃つか。',
    pal: { ground: '#c9a86d', speck: '#b08e55', rock: '#6d5b49', rockHi: '#8f7c66', forest: '#5f8c46', tree: '#44703a', water: '#3f7fd0' },
    base: { x: 80, y: 400 }, spawns: [{ x: 205, y: 400 }, { x: 175, y: 262 }, { x: 175, y: 538 }, { x: 95, y: 215 }],
    rocks: [{ cx: 430, cy: 245, r: 44 }, { cx: 430, cy: 555, r: 44 }],
    forests: [{ cx: 600, cy: 140, r: 80, solo: true }, { cx: 600, cy: 660, r: 80, solo: true }, { cx: 325, cy: 400, r: 58 }],
    waters: [], bridges: [],
    supplies: [{ x: 600, y: 400, solo: true }],
  },
  {
    id: 'canyon', name: '三本道の峡谷', seed: 23,
    desc: '大岩で道が3本に分かれる。中央は広く、上下は1機しか通れない抜け道。',
    tip: '道をふさげば敵は通れない。壁ごしに撃てる機体と、裏どりに注意。',
    pal: { ground: '#bb7f55', speck: '#a36a44', rock: '#5c3d2e', rockHi: '#7d5744', forest: '#6f8f45', tree: '#4f6f36', water: '#3f7fd0' },
    base: { x: 80, y: 400 }, spawns: [{ x: 205, y: 400 }, { x: 175, y: 262 }, { x: 175, y: 538 }, { x: 95, y: 215 }],
    rocks: [
      { x: 500, y: 84, w: 200, h: 236, solo: true }, { x: 500, y: 480, w: 200, h: 236, solo: true },
      { x: 285, y: 170, w: 64, h: 64 }, { x: 285, y: 566, w: 64, h: 64 },
    ],
    forests: [{ cx: 600, cy: 400, r: 70, solo: true }],
    waters: [], bridges: [],
    supplies: [{ x: 600, y: 42, solo: true }, { x: 600, y: 758, solo: true }],
  },
  {
    id: 'river', name: '大河と二つの橋', seed: 37,
    desc: '川をわたれるのは橋だけ（飛行機体はどこでも）。弾は川をこえて届く。',
    tip: '橋に1機おけば通せんぼできる。空から基地をねらわれないように。',
    pal: { ground: '#86b06c', speck: '#6f9a58', rock: '#5a5f66', rockHi: '#7b8088', forest: '#3f7a3c', tree: '#2c5f2e', water: '#3f86d8' },
    base: { x: 80, y: 400 }, spawns: [{ x: 205, y: 400 }, { x: 175, y: 262 }, { x: 175, y: 538 }, { x: 95, y: 215 }],
    rocks: [{ x: 345, y: 360, w: 54, h: 80 }],
    forests: [{ cx: 440, cy: 180, r: 58 }, { cx: 440, cy: 620, r: 58 }],
    waters: [
      { x: 545, y: 0, w: 110, h: 130, solo: true }, { x: 545, y: 230, w: 110, h: 340, solo: true }, { x: 545, y: 670, w: 110, h: 130, solo: true },
    ],
    bridges: [{ x: 538, y: 130, w: 124, h: 100, solo: true }, { x: 538, y: 570, w: 124, h: 100, solo: true }],
    supplies: [{ x: 455, y: 400 }],
  },
  {
    id: 'city', name: '廃都市', seed: 53, sym: 'point',
    desc: '建物だらけで見通しがきかない。基地は対角のすみ。曲がり角の出会いがしらに注意。',
    tip: '接近戦と壁ごしの攻撃が強い。細い路地は1機でふさげる。',
    pal: { ground: '#8e939b', speck: '#787d86', rock: '#474b55', rockHi: '#646975', forest: '#5d8a55', tree: '#42693f', water: '#3f7fd0' },
    base: { x: 90, y: 130 }, spawns: [{ x: 215, y: 215 }, { x: 205, y: 85 }, { x: 95, y: 255 }, { x: 200, y: 318 }],
    rocks: [
      { x: 250, y: 250, w: 110, h: 95 }, { x: 450, y: 80, w: 110, h: 120 }, { x: 432, y: 340, w: 90, h: 120 },
      { x: 160, y: 480, w: 120, h: 90 }, { x: 380, y: 600, w: 100, h: 112 },
    ],
    forests: [{ cx: 600, cy: 400, r: 62, solo: true }, { cx: 318, cy: 150, r: 46 }],
    waters: [], bridges: [],
    supplies: [{ x: 140, y: 650 }],
  },
];

function buildMap(d) {
  const point = d.sym === 'point';
  const flipShape = (s) => {
    if (s.cx !== undefined) return { cx: WORLD_W - s.cx, cy: point ? WORLD_H - s.cy : s.cy, r: s.r };
    return { x: WORLD_W - s.x - s.w, y: point ? WORLD_H - s.y - s.h : s.y, w: s.w, h: s.h };
  };
  const flipPt = (p) => ({ x: WORLD_W - p.x, y: point ? WORLD_H - p.y : p.y });
  const both = (list, flip) => {
    const out = [];
    for (const s of list) {
      const c = Object.assign({}, s); delete c.solo;
      out.push(c);
      if (!s.solo) out.push(flip(s));
    }
    return out;
  };
  return {
    id: d.id, name: d.name, desc: d.desc, tip: d.tip, pal: d.pal, seed: d.seed,
    rocks: both(d.rocks, flipShape), forests: both(d.forests, flipShape), waters: both(d.waters, flipShape),
    bridges: both(d.bridges, flipShape), supplies: both(d.supplies, flipPt),
    bases: [d.base, flipPt(d.base)],
    spawns: [d.spawns, d.spawns.map(flipPt)],
  };
}
const MAPS = MAP_SRC.map(buildMap);
