'use strict';
/* ============================================================
   data.js — 機体・武器・マップのデータ（数値をいじるならここ）
   射程の数え方： 攻撃側の中心から「相手の体のいちばん近いところ」までの距離。
                  min 以上 max 以下なら届く（画面のリングに相手の体がかかれば届く）。
   機体の cost はコスト。1チームの合計は TEAM_BUDGET（10000）まで、機体は TEAM_MAX（4）機まで。同じ機体は1機だけ。
   機体は全50体。カードの番号（No.）は、下の UNIT_NO_ORDER の並び順。
   機体の絵（印）はタイプで決まり、レアリティはコマのふちで表す。
   武器の項目： pow=威力 / en=[最小,最大]（パワーゲージで使うEN） / afterMove=移動後に使えるか
                indirect=壁ごしに撃てる / blast=爆風の半径 / critW=クリティカルゾーンの幅(既定10)
                spd=クリティカルメーターの速さ(既定1) / powHi=パワー最大時の倍率(既定1.4)
                anim=戦闘シーンでの見せ方（slash punch lance hammer claw / beam bullets cannon rail missile wave / repair supply）
   とくべつな効果（ミスしたときは効かない。ふっとばしだけは、相手が「防御」したときも効かない）：
                status='slow'|'jam'|'expose' … 当てた相手に状態異常（相手の次のフェイズが終わるまで）
                drain=当てた相手のENをへらす量 / push=当てた相手をふっとばす距離（壁などにぶつかると追加ダメージ）
                pierce=true … 射線上にいる機体をまとめてつらぬく（2機目からは6割。味方にも当たる）
                charge=このフェイズに動いた距離100あたりの威力アップ（0.15 なら +15%。上限は CHARGE_MAX）
   支援の武器： kind='support'。味方（自分以外）にだけ使う。effect='repair'（HPをなおす・状態異常も消す）｜'supply'（ENをわたす）。
                pow が、なおす量・わたす量（パワーゲージで ×0.6〜×1.4）。blast があれば、まわりの味方にも届く。メーターはパワーゲージだけ（ミスなし）。
   ============================================================ */
// タイプ（戦い方）とレアリティ。レアリティはコストの帯を決める： N=2000/2500  R=3000/3500  SR=4000/5000  UR=6000/7000
const TYPE_ORDER = ['melee', 'shoot', 'arty', 'mobile', 'guard', 'support', 'jammer', 'assault'];
const TYPE_NAME = { melee: '格闘型', shoot: '射撃型', arty: '砲撃型', mobile: '機動型', guard: '防御型', support: '支援型', jammer: '妨害型', assault: '突撃型' };
const TYPE_GLYPH = { melee: 'blade', shoot: 'scope', arty: 'shell', mobile: 'wing', guard: 'shield', support: 'cross', jammer: 'bolt', assault: 'ram' };
// カードや一覧での、タイプの色
const TYPE_COLOR = { melee: '#ff6b4a', shoot: '#4ab8ff', arty: '#ffb23e', mobile: '#3fe0a8', guard: '#a78bfa', support: '#8fe36a', jammer: '#f06bd8', assault: '#e3e9f4' };
const TYPE_BLURB = {
  melee: '近づいてなぐる。格闘の威力が高い',
  shoot: '動いたあとでも撃てる銃が主力',
  arty: '遠くから大きな一発。動いたあとは撃てない',
  mobile: '空を飛び、足が速く、よけるのが得意',
  guard: '固くておそい。防御がとくに固く、道をふさぐのに向く',
  support: '味方を修理・補給する。自分の攻撃は弱い',
  jammer: '当てた相手を、足止め・照準妨害・装甲破りにする',
  assault: '走った距離だけ強くなり、当てた相手をふっとばす',
};
// 状態異常（相手の次のフェイズが終わるまで続く）
const STATUS_ORDER = ['slow', 'jam', 'expose'];
const STATUS_NAME = { slow: '足止め', jam: '照準妨害', expose: '装甲破り' };
const STATUS_MARK = { slow: '足', jam: '妨', expose: '破' };   // コマの上に出す1文字
const STATUS_DESC = { slow: '移動距離が半分', jam: '攻撃のミスゾーンが広がる', expose: '受けるダメージが2割ふえる' };
const STATUS_COLOR = { slow: '#7dd3fc', jam: '#f0abfc', expose: '#fca5a5' };
const RARITY_ORDER = ['N', 'R', 'SR', 'UR'];
const RARITY_NAME = { N: 'ノーマル', R: 'レア', SR: 'スーパーレア', UR: 'ウルトラレア' };

const UNIT_DEFS = [
  // ───────── ノーマル（コスト 2000／2500） ─────────
  {
    id: 'jab', name: 'ジャブ', type: 'melee', rarity: 'N', cost: 2000,
    blurb: '身軽な格闘機。安いわりにパンチは痛い。',
    hp: 129, en: 65, regen: 6, move: 235, r: 23, armor: 0.08, mob: 18,
    weapons: [
      { name: 'ラッシュパンチ', anim: 'punch', kind: 'melee', min: 0, max: 78, pow: 31, en: [3, 13], afterMove: true },
      { name: 'ハンドガン', anim: 'bullets', kind: 'ranged', min: 60, max: 170, pow: 13, en: [3, 9], afterMove: true },
    ],
  },
  {
    id: 'trooper', name: 'トルーパー', type: 'shoot', rarity: 'N', cost: 2000,
    blurb: '安くて身軽な量産機。マシンガンでけずり、弱った敵にとどめをさす。',
    hp: 120, en: 70, regen: 6, move: 225, r: 23, armor: 0.05, mob: 20,
    weapons: [
      { name: 'アサルトナックル', anim: 'punch', kind: 'melee', min: 0, max: 74, pow: 18, en: [3, 11], afterMove: true },
      { name: 'マシンガン', anim: 'bullets', kind: 'ranged', min: 60, max: 250, pow: 25, en: [4, 12], afterMove: true },
    ],
  },
  {
    id: 'slinger', name: 'スリンガー', type: 'arty', rarity: 'N', cost: 2500, standoff: 300,
    blurb: '山なりの小型弾を撃つ。壁ごしに届き、小さな爆風もある。',
    hp: 133, en: 85, regen: 8, move: 185, r: 25, armor: 0.08, mob: 10,
    weapons: [
      { name: 'スパナ', anim: 'hammer', kind: 'melee', min: 0, max: 68, pow: 14, en: [3, 10], afterMove: true },
      { name: 'ハンドガン', anim: 'bullets', kind: 'ranged', min: 60, max: 210, pow: 17, en: [4, 11], afterMove: true },
      { name: 'ライトモーター', anim: 'missile', kind: 'ranged', min: 180, max: 440, pow: 36, en: [14, 24], afterMove: false, indirect: true, blast: 60 },
    ],
  },
  {
    id: 'sylph', name: 'シルフ', type: 'mobile', rarity: 'N', cost: 2500,
    blurb: '空を飛ぶ。川も森も敵の頭上もこえる。よけるのは得意だが、もろい。',
    hp: 139, en: 80, regen: 7, move: 330, r: 23, armor: 0, mob: 40, fly: true,
    weapons: [
      { name: 'エアスラッシュ', anim: 'slash', kind: 'melee', min: 0, max: 78, pow: 32, en: [4, 15], afterMove: true, critW: 14 },
      { name: 'ニードルレイ', anim: 'beam', kind: 'ranged', min: 60, max: 250, pow: 26, en: [5, 16], afterMove: true },
    ],
  },
  {
    id: 'shielder', name: 'シールダー', type: 'guard', rarity: 'N', cost: 2500,
    blurb: '盾を持った壁役。細い道や橋をふさぐのにちょうどいい。',
    hp: 154, en: 70, regen: 6, move: 175, r: 27, armor: 0.2, mob: 6, guardMul: 0.4,
    weapons: [
      { name: 'シールドバッシュ', anim: 'hammer', kind: 'melee', min: 0, max: 76, pow: 24, en: [4, 14], afterMove: true },
      { name: 'ハンドキャノン', anim: 'cannon', kind: 'ranged', min: 70, max: 220, pow: 17, en: [5, 13], afterMove: true },
    ],
  },
  // ───────── レア（コスト 3000／3500） ─────────
  {
    id: 'cutlass', name: 'カトラス', type: 'melee', rarity: 'R', cost: 3500,
    blurb: 'ビームの曲刀で切りこむ。クリティカルを出しやすい。',
    hp: 186, en: 90, regen: 9, move: 240, r: 25, armor: 0.12, mob: 22,
    weapons: [
      { name: 'ビームカトラス', anim: 'slash', kind: 'melee', min: 0, max: 86, pow: 47, en: [6, 23], afterMove: true, critW: 13 },
      { name: 'スローダガー', anim: 'bullets', kind: 'ranged', min: 60, max: 200, pow: 22, en: [5, 15], afterMove: true },
    ],
  },
  {
    id: 'gunner', name: 'ガンナー', type: 'shoot', rarity: 'R', cost: 3000,
    blurb: '射程の長いライフルが自慢。動いたあとでも遠くまで撃てる。',
    hp: 140, en: 95, regen: 9, move: 215, r: 25, armor: 0.08, mob: 18,
    weapons: [
      { name: 'コンバットナイフ', anim: 'slash', kind: 'melee', min: 0, max: 70, pow: 16, en: [3, 10], afterMove: true },
      { name: 'ビームライフル', anim: 'beam', kind: 'ranged', min: 70, max: 310, pow: 28, en: [7, 22], afterMove: true },
    ],
  },
  {
    id: 'longbow', name: 'ロングボウ', type: 'arty', rarity: 'R', cost: 3000, standoff: 380,
    blurb: '戦場のはしまで届く狙撃。ただし動いたあとは撃てず、近づかれると弱い。',
    hp: 145, en: 100, regen: 12, move: 190, r: 25, armor: 0.05, mob: 18,
    weapons: [
      { name: 'コンバットナイフ', anim: 'slash', kind: 'melee', min: 0, max: 70, pow: 16, en: [3, 10], afterMove: true },
      { name: 'ハンドレーザー', anim: 'beam', kind: 'ranged', min: 70, max: 260, pow: 21, en: [6, 17], afterMove: true },
      { name: 'スナイプレール', anim: 'rail', kind: 'ranged', min: 260, max: 600, pow: 53, en: [20, 36], afterMove: false, critW: 14, spd: 1.15 },
    ],
  },
  {
    id: 'swallow', name: 'スワロー', type: 'mobile', rarity: 'R', cost: 3500,
    blurb: 'シルフより速く、するどい。飛んで回りこみ、うしろの砲撃機をねらう。',
    hp: 150, en: 95, regen: 10, move: 340, r: 24, armor: 0.03, mob: 42, fly: true,
    weapons: [
      { name: 'ウイングカッター', anim: 'slash', kind: 'melee', min: 0, max: 80, pow: 36, en: [5, 18], afterMove: true, critW: 14 },
      { name: 'ツインニードル', anim: 'beam', kind: 'ranged', min: 60, max: 270, pow: 28, en: [6, 19], afterMove: true },
    ],
  },
  {
    id: 'bulwark', name: 'ブルワーク', type: 'guard', rarity: 'R', cost: 3500,
    blurb: '厚い装甲の守り手。近づいた敵にはパイルバンカーをたたきこむ。',
    hp: 178, en: 80, regen: 7, move: 170, r: 28, armor: 0.22, mob: 6, guardMul: 0.38,
    weapons: [
      { name: 'パイルバンカー', anim: 'lance', kind: 'melee', min: 0, max: 80, pow: 36, en: [6, 20], afterMove: true, critW: 8 },
      { name: 'ライオットガン', anim: 'bullets', kind: 'ranged', min: 70, max: 250, pow: 25, en: [6, 17], afterMove: true },
    ],
  },
  // ───────── スーパーレア（コスト 4000／5000） ─────────
  {
    id: 'halberd', name: 'ハルバード', type: 'melee', rarity: 'SR', cost: 4000,
    blurb: '長い槍斧は、ふつうの格闘より遠くまで届く。相手の剣の外からなぐれる。',
    hp: 211, en: 100, regen: 11, move: 240, r: 26, armor: 0.15, mob: 20,
    weapons: [
      { name: 'ロングハルバード', anim: 'lance', kind: 'melee', min: 0, max: 104, pow: 42, en: [8, 28], afterMove: true },
      { name: 'バルカン', anim: 'bullets', kind: 'ranged', min: 60, max: 220, pow: 24, en: [5, 16], afterMove: true },
    ],
  },
  {
    id: 'blazer', name: 'ブレイザー', type: 'shoot', rarity: 'SR', cost: 4000,
    blurb: '剣も銃もこなす主力機。止まって撃つノヴァキャノンは遠くまで届く。',
    hp: 196, en: 105, regen: 11, move: 230, r: 26, armor: 0.12, mob: 22,
    weapons: [
      { name: 'ヒートブレード', anim: 'slash', kind: 'melee', min: 0, max: 82, pow: 40, en: [6, 23], afterMove: true },
      { name: 'ビームショット', anim: 'beam', kind: 'ranged', min: 70, max: 300, pow: 30, en: [8, 28], afterMove: true },
      { name: 'ノヴァキャノン', anim: 'cannon', kind: 'ranged', min: 160, max: 440, pow: 47, en: [22, 40], afterMove: false, spd: 1.1 },
    ],
  },
  {
    id: 'mortar', name: 'モルタード', type: 'arty', rarity: 'SR', cost: 5000, standoff: 330,
    blurb: '山なりの大型ミサイルは壁をこえ、まわりの機体も巻きこむ（味方も）。',
    hp: 210, en: 115, regen: 13, move: 180, r: 27, armor: 0.18, mob: 10,
    weapons: [
      { name: 'スタンロッド', anim: 'hammer', kind: 'melee', min: 0, max: 74, pow: 28, en: [4, 15], afterMove: true },
      { name: 'バルカン', anim: 'bullets', kind: 'ranged', min: 60, max: 240, pow: 26, en: [5, 16], afterMove: true },
      { name: 'アークミサイル', anim: 'missile', kind: 'ranged', min: 200, max: 540, pow: 46, en: [20, 38], afterMove: false, indirect: true, blast: 90 },
    ],
  },
  {
    id: 'falcon', name: 'ファルコン', type: 'mobile', rarity: 'SR', cost: 5000,
    blurb: '戦場を一気に横切る高速機。爪もレールショットも強い。',
    hp: 226, en: 120, regen: 14, move: 350, r: 25, armor: 0.08, mob: 44, fly: true,
    weapons: [
      { name: 'ストライククロー', anim: 'claw', kind: 'melee', min: 0, max: 84, pow: 44, en: [6, 23], afterMove: true, critW: 14 },
      { name: 'レールショット', anim: 'rail', kind: 'ranged', min: 70, max: 310, pow: 35, en: [8, 25], afterMove: true },
    ],
  },
  {
    id: 'gunrock', name: 'ガンロック', type: 'guard', rarity: 'SR', cost: 5000,
    blurb: '固くて重い。なぐり合いは強烈だが、足がおそい。防御がとくに固い。',
    hp: 211, en: 95, regen: 10, move: 180, r: 30, armor: 0.23, mob: 8, guardMul: 0.35,
    weapons: [
      { name: 'ギガクラッシュ', anim: 'hammer', kind: 'melee', min: 0, max: 86, pow: 48, en: [8, 30], afterMove: true, critW: 8 },
      { name: 'ショルダー砲', anim: 'cannon', kind: 'ranged', min: 90, max: 290, pow: 32, en: [10, 30], afterMove: true },
    ],
  },
  // ───────── ウルトラレア（コスト 6000／7000） ─────────
  {
    id: 'volt', name: 'ヴォルト', type: 'melee', rarity: 'UR', cost: 6000,
    blurb: 'ENが多く、パワーゲージを上げたときの伸びが大きいエース機。槍は少し遠くまで届く。',
    hp: 268, en: 170, regen: 23, move: 260, r: 26, armor: 0.16, mob: 28,
    weapons: [
      { name: 'ライトニングランス', anim: 'lance', kind: 'melee', min: 0, max: 116, pow: 42, en: [10, 58], afterMove: true, powHi: 1.75 },
      { name: 'プラズマボルト', anim: 'beam', kind: 'ranged', min: 80, max: 340, pow: 35, en: [12, 62], afterMove: true, powHi: 1.75 },
    ],
  },
  {
    id: 'regulus', name: 'レグルス', type: 'shoot', rarity: 'UR', cost: 7000,
    blurb: '1機で戦況を変える決戦機。固く、強く、ENも多い。止まって撃つオメガブラストは爆風つき。',
    hp: 330, en: 165, regen: 18, move: 240, r: 32, armor: 0.15, mob: 20,
    weapons: [
      { name: 'メガブレード', anim: 'slash', kind: 'melee', min: 0, max: 104, pow: 40, en: [10, 38], afterMove: true },
      { name: 'ツインバスター', anim: 'beam', kind: 'ranged', min: 80, max: 360, pow: 40, en: [12, 37], afterMove: true },
      { name: 'オメガブラスト', anim: 'wave', kind: 'ranged', min: 180, max: 520, pow: 62, en: [34, 60], afterMove: false, blast: 70, spd: 1.1 },
    ],
  },
  {
    id: 'meteora', name: 'メテオラ', type: 'arty', rarity: 'UR', cost: 7000, standoff: 380,
    blurb: '戦場のほぼ全体に、壁ごしの大爆風を落とす移動砲台。近づかれる前に勝負を決めたい。',
    hp: 296, en: 170, regen: 20, move: 185, r: 30, armor: 0.18, mob: 10,
    weapons: [
      { name: 'ヘビークロー', anim: 'claw', kind: 'melee', min: 0, max: 80, pow: 30, en: [6, 20], afterMove: true },
      { name: 'ガトリング', anim: 'bullets', kind: 'ranged', min: 70, max: 280, pow: 32, en: [8, 25], afterMove: true },
      { name: 'メテオレイン', anim: 'missile', kind: 'ranged', min: 240, max: 640, pow: 61, en: [30, 56], afterMove: false, indirect: true, blast: 100, spd: 1.1 },
    ],
  },
  {
    id: 'phoenix', name: 'フェニックス', type: 'mobile', rarity: 'UR', cost: 6000,
    blurb: 'いちばん速く、いちばんよける。どこからでも飛んできて、強烈な一撃を入れる。',
    hp: 244, en: 160, regen: 19, move: 360, r: 26, armor: 0.1, mob: 44, fly: true,
    weapons: [
      { name: 'フレアウイング', anim: 'slash', kind: 'melee', min: 0, max: 90, pow: 50, en: [8, 30], afterMove: true, critW: 15 },
      { name: 'プロミネンス', anim: 'wave', kind: 'ranged', min: 80, max: 340, pow: 40, en: [10, 32], afterMove: true },
    ],
  },
  {
    id: 'geofort', name: 'ジオフォート', type: 'guard', rarity: 'UR', cost: 7000,
    blurb: '歩く要塞。防御すればほとんど通さない。ハンマーの一撃は全機体でいちばん重い。',
    hp: 304, en: 130, regen: 14, move: 185, r: 32, armor: 0.27, mob: 6, guardMul: 0.3,
    weapons: [
      { name: 'グランドハンマー', anim: 'hammer', kind: 'melee', min: 0, max: 92, pow: 56, en: [10, 35], afterMove: true, critW: 8 },
      { name: 'フォートレス砲', anim: 'cannon', kind: 'ranged', min: 90, max: 320, pow: 38, en: [12, 34], afterMove: true },
    ],
  },
  // ───────── 支援型（味方を修理・補給する。自分の攻撃は弱い） ─────────
  {
    id: 'patch', name: 'パッチ', type: 'support', rarity: 'N', cost: 2000, standoff: 250,
    blurb: '小さな修理機。となりの味方をなおしながら、うしろをついて行く。',
    hp: 118, en: 80, regen: 7, move: 220, r: 23, armor: 0.05, mob: 16,
    weapons: [
      { name: 'スパナ', anim: 'hammer', kind: 'melee', min: 0, max: 68, pow: 15, en: [3, 10], afterMove: true },
      { name: 'ハンドガン', anim: 'bullets', kind: 'ranged', min: 60, max: 200, pow: 15, en: [3, 10], afterMove: true },
      { name: 'リペアビーム', anim: 'repair', kind: 'support', effect: 'repair', min: 0, max: 170, pow: 21, en: [12, 24], afterMove: true },
    ],
  },
  {
    id: 'medica', name: 'メディカ', type: 'support', rarity: 'R', cost: 3000, standoff: 260,
    blurb: '修理も補給もできる。大技を撃ちつくした味方のENを立て直す。',
    hp: 136, en: 105, regen: 9, move: 220, r: 24, armor: 0.08, mob: 18,
    weapons: [
      { name: 'パルスガン', anim: 'beam', kind: 'ranged', min: 60, max: 240, pow: 22, en: [5, 15], afterMove: true },
      { name: 'リペアビーム', anim: 'repair', kind: 'support', effect: 'repair', min: 0, max: 200, pow: 25, en: [14, 28], afterMove: true },
      { name: 'エナジーパック', anim: 'supply', kind: 'support', effect: 'supply', min: 0, max: 200, pow: 30, en: [8, 16], afterMove: true },
    ],
  },
  {
    id: 'oasis', name: 'オアシス', type: 'support', rarity: 'SR', cost: 4000, standoff: 270,
    blurb: '遠くの味方まで届く高出力の修理機。自分の身を守るくらいの銃も持つ。',
    hp: 163, en: 125, regen: 13, move: 225, r: 25, armor: 0.12, mob: 18,
    weapons: [
      { name: 'ビームカービン', anim: 'beam', kind: 'ranged', min: 70, max: 280, pow: 25, en: [7, 20], afterMove: true },
      { name: 'ハイリペア', anim: 'repair', kind: 'support', effect: 'repair', min: 0, max: 230, pow: 32, en: [16, 34], afterMove: true },
      { name: 'エナジーリンク', anim: 'supply', kind: 'support', effect: 'supply', min: 0, max: 230, pow: 38, en: [10, 20], afterMove: true },
    ],
  },
  {
    id: 'seraph', name: 'セラフ', type: 'support', rarity: 'UR', cost: 6000, standoff: 270,
    blurb: '戦場の守り手。リペアフィールドは、まわりの味方をまとめてなおす。',
    hp: 251, en: 165, regen: 19, move: 255, r: 26, armor: 0.12, mob: 28,
    weapons: [
      { name: 'セイントエッジ', anim: 'slash', kind: 'melee', min: 0, max: 84, pow: 34, en: [6, 20], afterMove: true },
      { name: 'ホーリーレイ', anim: 'beam', kind: 'ranged', min: 80, max: 320, pow: 36, en: [10, 30], afterMove: true },
      { name: 'リペアフィールド', anim: 'repair', kind: 'support', effect: 'repair', min: 0, max: 240, pow: 40, en: [20, 40], afterMove: true, blast: 110 },
    ],
  },
  // ───────── 妨害型（当てると相手の調子をくずす。次の味方の手を通しやすくする） ─────────
  {
    id: 'static', name: 'スタティック', type: 'jammer', rarity: 'N', cost: 2500,
    blurb: 'ジャムショットを当てると、相手の照準がくるう。強い敵のじゃまをする係。',
    hp: 131, en: 85, regen: 7, move: 225, r: 23, armor: 0.06, mob: 24,
    weapons: [
      { name: 'ショックナイフ', anim: 'slash', kind: 'melee', min: 0, max: 72, pow: 20, en: [3, 11], afterMove: true },
      { name: 'ジャムショット', anim: 'wave', kind: 'ranged', min: 60, max: 250, pow: 20, en: [5, 15], afterMove: true, status: 'jam' },
    ],
  },
  {
    id: 'tangle', name: 'タングル', type: 'jammer', rarity: 'R', cost: 3000,
    blurb: '網で足を止め、ロッドでENを吸う。足の速い敵や、大技をねらう敵に強い。',
    hp: 164, en: 100, regen: 9, move: 225, r: 24, armor: 0.1, mob: 24,
    weapons: [
      { name: 'ドレインロッド', anim: 'hammer', kind: 'melee', min: 0, max: 76, pow: 26, en: [4, 15], afterMove: true, drain: 14 },
      { name: 'ネットランチャー', anim: 'cannon', kind: 'ranged', min: 70, max: 280, pow: 26, en: [7, 18], afterMove: true, status: 'slow' },
    ],
  },
  {
    id: 'mirage', name: 'ミラージュ', type: 'jammer', rarity: 'SR', cost: 5000,
    blurb: 'ブレイクレーザーで装甲をはがす。先に当てておけば、味方の攻撃がよく通る。',
    hp: 229, en: 120, regen: 13, move: 250, r: 25, armor: 0.12, mob: 38,
    weapons: [
      { name: 'ファントムエッジ', anim: 'slash', kind: 'melee', min: 0, max: 82, pow: 36, en: [6, 20], afterMove: true, critW: 13 },
      { name: 'ブレイクレーザー', anim: 'beam', kind: 'ranged', min: 70, max: 300, pow: 38, en: [8, 22], afterMove: true, status: 'expose' },
      { name: 'スロウネット', anim: 'cannon', kind: 'ranged', min: 70, max: 280, pow: 20, en: [7, 18], afterMove: true, status: 'slow' },
    ],
  },
  {
    id: 'eclipse', name: 'エクリプス', type: 'jammer', rarity: 'UR', cost: 6000,
    blurb: '止まって撃つダークパルスは、まわりの敵の照準をまとめてくるわせる。爪はENを吸う。',
    hp: 253, en: 165, regen: 19, move: 245, r: 26, armor: 0.12, mob: 32,
    weapons: [
      { name: 'ヴォイドクロー', anim: 'claw', kind: 'melee', min: 0, max: 88, pow: 38, en: [8, 25], afterMove: true, drain: 20 },
      { name: 'ブレイクレーザー', anim: 'beam', kind: 'ranged', min: 80, max: 330, pow: 36, en: [10, 30], afterMove: true, status: 'expose' },
      { name: 'ダークパルス', anim: 'wave', kind: 'ranged', min: 160, max: 460, pow: 40, en: [24, 44], afterMove: false, blast: 80, status: 'jam' },
    ],
  },
  // ───────── 突撃型（走った距離だけ強くなり、当てた相手をふっとばす） ─────────
  {
    id: 'buffalo', name: 'バッファ', type: 'assault', rarity: 'N', cost: 2500,
    blurb: '助走をつけた角の一撃で、相手をふっとばす。道をふさぐ敵をどかすのが仕事。',
    hp: 150, en: 70, regen: 6, move: 245, r: 25, armor: 0.12, mob: 12,
    weapons: [
      { name: 'チャージホーン', anim: 'lance', kind: 'melee', min: 0, max: 78, pow: 24, en: [4, 15], afterMove: true, charge: 0.15, push: 50 },
      { name: 'ショットガン', anim: 'bullets', kind: 'ranged', min: 40, max: 150, pow: 20, en: [4, 12], afterMove: true },
    ],
  },
  {
    id: 'lancer', name: 'ランサー', type: 'assault', rarity: 'R', cost: 3000,
    blurb: '長いドリルランスは、遠くから走りこむほど深くささる。',
    hp: 162, en: 85, regen: 8, move: 255, r: 24, armor: 0.12, mob: 16,
    weapons: [
      { name: 'ドリルランス', anim: 'lance', kind: 'melee', min: 0, max: 96, pow: 30, en: [5, 18], afterMove: true, charge: 0.13 },
      { name: 'ニードルガン', anim: 'bullets', kind: 'ranged', min: 60, max: 220, pow: 20, en: [4, 12], afterMove: true },
    ],
  },
  {
    id: 'rhino', name: 'ライノ', type: 'assault', rarity: 'SR', cost: 4000,
    blurb: '体当たりで大きくふっとばす。スパイクレールは、一列にならんだ敵をまとめてつらぬく。',
    hp: 205, en: 100, regen: 11, move: 250, r: 27, armor: 0.14, mob: 12,
    weapons: [
      { name: 'ブレイクチャージ', anim: 'hammer', kind: 'melee', min: 0, max: 84, pow: 34, en: [8, 25], afterMove: true, charge: 0.11, push: 80 },
      { name: 'スパイクレール', anim: 'rail', kind: 'ranged', min: 80, max: 360, pow: 28, en: [10, 27], afterMove: true, pierce: true },
    ],
  },
  {
    id: 'juggernaut', name: 'ジャガーノート', type: 'assault', rarity: 'UR', cost: 7000,
    blurb: '止められない重戦車。ギガラムは相手を壁までふっとばし、ペネトレイターは列ごとつらぬく。',
    hp: 275, en: 150, regen: 17, move: 250, r: 31, armor: 0.2, mob: 10,
    weapons: [
      { name: 'ギガラム', anim: 'hammer', kind: 'melee', min: 0, max: 96, pow: 44, en: [10, 32], afterMove: true, charge: 0.11, push: 110 },
      { name: 'ペネトレイター', anim: 'rail', kind: 'ranged', min: 90, max: 420, pow: 42, en: [16, 41], afterMove: true, pierce: true },
    ],
  },
  // ───────── 追加の18体（どのタイプにも2体ずつ＋とっておきのUR 2体。合わせて全50体） ─────────
  // 格闘型
  {
    id: 'hook', name: 'フック', type: 'melee', rarity: 'N', cost: 2500,
    blurb: 'ジャブの兄弟機。大ぶりの一発は、パワーゲージを上げたときの伸びが大きい。',
    hp: 148, en: 80, regen: 7, move: 225, r: 24, armor: 0.1, mob: 16,
    weapons: [
      { name: 'フックブロー', anim: 'punch', kind: 'melee', min: 0, max: 78, pow: 30, en: [4, 17], afterMove: true, powHi: 1.6 },
      { name: 'ワイヤーショット', anim: 'bullets', kind: 'ranged', min: 60, max: 180, pow: 15, en: [3, 10], afterMove: true },
    ],
  },
  {
    id: 'claymore', name: 'クレイモア', type: 'melee', rarity: 'SR', cost: 5000,
    blurb: '身の丈ほどの大剣をふり回す。なぎはらいは、まわりの機体もまきこむ（味方も）。',
    hp: 246, en: 110, regen: 12, move: 235, r: 28, armor: 0.18, mob: 16,
    weapons: [
      { name: 'グレートソード', anim: 'slash', kind: 'melee', min: 0, max: 100, pow: 52, en: [10, 30], afterMove: true, blast: 50, critW: 10 },
      { name: 'スローナイフ', anim: 'bullets', kind: 'ranged', min: 60, max: 200, pow: 22, en: [5, 15], afterMove: true },
    ],
  },
  // 射撃型
  {
    id: 'scout', name: 'スカウト', type: 'shoot', rarity: 'N', cost: 2500,
    blurb: '足の速い偵察機。遠くまで届くカービンでけずる。もろいので、前に出すぎないこと。',
    hp: 116, en: 80, regen: 7, move: 265, r: 22, armor: 0.03, mob: 28,
    weapons: [
      { name: 'コンバットナイフ', anim: 'slash', kind: 'melee', min: 0, max: 70, pow: 15, en: [3, 10], afterMove: true },
      { name: 'カービン', anim: 'bullets', kind: 'ranged', min: 70, max: 290, pow: 26, en: [4, 13], afterMove: true },
    ],
  },
  {
    id: 'caliber', name: 'キャリバー', type: 'shoot', rarity: 'R', cost: 3500,
    blurb: '二丁拳銃の早撃ち。射程は短めだが一発が重く、クリティカルを出しやすい。',
    hp: 172, en: 95, regen: 10, move: 240, r: 24, armor: 0.1, mob: 28,
    weapons: [
      { name: 'スピンキック', anim: 'punch', kind: 'melee', min: 0, max: 74, pow: 24, en: [4, 14], afterMove: true },
      { name: 'ツインリボルバー', anim: 'bullets', kind: 'ranged', min: 50, max: 250, pow: 37, en: [7, 21], afterMove: true, critW: 14 },
    ],
  },
  // 砲撃型
  {
    id: 'ballista', name: 'バリスタ', type: 'arty', rarity: 'R', cost: 3000, standoff: 360,
    blurb: 'すえつけ式の大弓。太い矢は、一列にならんだ敵をまとめてつらぬく。動いたあとは撃てない。',
    hp: 164, en: 100, regen: 12, move: 180, r: 27, armor: 0.1, mob: 8,
    weapons: [
      { name: 'ショートソード', anim: 'slash', kind: 'melee', min: 0, max: 70, pow: 18, en: [3, 11], afterMove: true },
      { name: 'ボルトガン', anim: 'bullets', kind: 'ranged', min: 70, max: 250, pow: 21, en: [5, 15], afterMove: true },
      { name: 'ヘビーボルト', anim: 'rail', kind: 'ranged', min: 240, max: 580, pow: 54, en: [20, 36], afterMove: false, pierce: true },
    ],
  },
  {
    id: 'culverin', name: 'カルバリン', type: 'arty', rarity: 'SR', cost: 4000, standoff: 340,
    blurb: '長い砲身の一発は、当てた相手をふっとばす。制圧ポイントに居すわる敵をどかせる。',
    hp: 184, en: 110, regen: 13, move: 185, r: 27, armor: 0.14, mob: 10,
    weapons: [
      { name: 'ショートアックス', anim: 'hammer', kind: 'melee', min: 0, max: 72, pow: 24, en: [4, 14], afterMove: true },
      { name: 'サイドアーム', anim: 'bullets', kind: 'ranged', min: 60, max: 250, pow: 26, en: [5, 15], afterMove: true },
      { name: 'ロングカルバリン', anim: 'cannon', kind: 'ranged', min: 220, max: 540, pow: 54, en: [22, 40], afterMove: false, push: 70 },
    ],
  },
  // 機動型
  {
    id: 'colibri', name: 'コリブリ', type: 'mobile', rarity: 'N', cost: 2000,
    blurb: 'いちばん安い飛行機体。小さくてよくよけるが、とてももろい。くちばしはクリティカルが出やすい。',
    hp: 104, en: 70, regen: 6, move: 325, r: 21, armor: 0, mob: 42, fly: true,
    weapons: [
      { name: 'ニードルビーク', anim: 'lance', kind: 'melee', min: 0, max: 74, pow: 25, en: [3, 13], afterMove: true, critW: 15 },
      { name: 'スティンガー', anim: 'beam', kind: 'ranged', min: 50, max: 200, pow: 19, en: [4, 12], afterMove: true },
    ],
  },
  {
    id: 'petrel', name: 'ペトレル', type: 'mobile', rarity: 'R', cost: 3000,
    blurb: '飛びながら撃つのが得意。川や壁の向こうから回りこんで、弱った敵をねらう。格闘は苦手。',
    hp: 141, en: 95, regen: 10, move: 335, r: 23, armor: 0.02, mob: 38, fly: true,
    weapons: [
      { name: 'ウイングエッジ', anim: 'slash', kind: 'melee', min: 0, max: 76, pow: 24, en: [4, 14], afterMove: true },
      { name: 'ゲイルショット', anim: 'beam', kind: 'ranged', min: 80, max: 300, pow: 29, en: [7, 21], afterMove: true },
    ],
  },
  // 防御型
  {
    id: 'buckler', name: 'バックラー', type: 'guard', rarity: 'N', cost: 2000,
    blurb: 'いちばん安い盾役。小さな丸盾で身軽なぶん、ほかの防御型より少し足が速い。',
    hp: 126, en: 65, regen: 6, move: 200, r: 25, armor: 0.2, mob: 10, guardMul: 0.48,
    weapons: [
      { name: 'バックラーブロー', anim: 'hammer', kind: 'melee', min: 0, max: 74, pow: 20, en: [3, 12], afterMove: true },
      { name: 'ピストル', anim: 'bullets', kind: 'ranged', min: 60, max: 190, pow: 14, en: [3, 10], afterMove: true },
    ],
  },
  {
    id: 'tortoise', name: 'トータス', type: 'guard', rarity: 'R', cost: 3000,
    blurb: '甲羅の中から、山なりの弾を壁ごしに撃つ。とても固いが、足はいちばんおそい。',
    hp: 164, en: 85, regen: 8, move: 165, r: 28, armor: 0.24, mob: 4, guardMul: 0.4,
    weapons: [
      { name: 'シェルタックル', anim: 'hammer', kind: 'melee', min: 0, max: 78, pow: 28, en: [5, 17], afterMove: true },
      { name: 'シェルモーター', anim: 'missile', kind: 'ranged', min: 140, max: 330, pow: 24, en: [10, 22], afterMove: true, indirect: true, blast: 50 },
    ],
  },
  // 支援型
  {
    id: 'porter', name: 'ポーター', type: 'support', rarity: 'R', cost: 3000, standoff: 240,
    blurb: '補給の専門家。サプライドロップは、まわりの味方にまとめてENをわたす。修理はできない。',
    hp: 158, en: 115, regen: 10, move: 215, r: 26, armor: 0.14, mob: 12,
    weapons: [
      { name: 'コンテナスイング', anim: 'hammer', kind: 'melee', min: 0, max: 74, pow: 22, en: [4, 14], afterMove: true },
      { name: 'ハンドキャノン', anim: 'cannon', kind: 'ranged', min: 70, max: 250, pow: 24, en: [5, 15], afterMove: true },
      { name: 'サプライドロップ', anim: 'supply', kind: 'support', effect: 'supply', min: 0, max: 200, pow: 28, en: [12, 24], afterMove: true, blast: 80 },
    ],
  },
  {
    id: 'panacea', name: 'パナケア', type: 'support', rarity: 'SR', cost: 4000, standoff: 260,
    blurb: 'ヒールミストは、まわりの味方をまとめてなおす。自分でもそこそこ戦える。',
    hp: 196, en: 125, regen: 13, move: 235, r: 25, armor: 0.12, mob: 22,
    weapons: [
      { name: 'ヒールロッド', anim: 'hammer', kind: 'melee', min: 0, max: 76, pow: 26, en: [4, 15], afterMove: true },
      { name: 'パルスレイ', anim: 'beam', kind: 'ranged', min: 70, max: 290, pow: 30, en: [8, 22], afterMove: true },
      { name: 'ヒールミスト', anim: 'repair', kind: 'support', effect: 'repair', min: 0, max: 220, pow: 30, en: [16, 32], afterMove: true, blast: 80 },
    ],
  },
  // 妨害型
  {
    id: 'glitch', name: 'グリッチ', type: 'jammer', rarity: 'N', cost: 2000,
    blurb: 'エラーショットで相手の装甲にすきを作る。自分の攻撃は弱いので、味方の大技につなげたい。',
    hp: 116, en: 80, regen: 6, move: 230, r: 22, armor: 0.04, mob: 26,
    weapons: [
      { name: 'バグナイフ', anim: 'slash', kind: 'melee', min: 0, max: 70, pow: 18, en: [3, 11], afterMove: true },
      { name: 'エラーショット', anim: 'wave', kind: 'ranged', min: 60, max: 230, pow: 15, en: [5, 14], afterMove: true, status: 'expose' },
    ],
  },
  {
    id: 'snare', name: 'スネア', type: 'jammer', rarity: 'R', cost: 3500,
    blurb: 'わなではさんで足を止め、ワイヤーで遠くからENを吸う。大技をねらう敵のじゃまをする。',
    hp: 174, en: 100, regen: 9, move: 235, r: 24, armor: 0.1, mob: 26,
    weapons: [
      { name: 'ベアトラップ', anim: 'claw', kind: 'melee', min: 0, max: 78, pow: 34, en: [5, 18], afterMove: true, status: 'slow' },
      { name: 'ドレインワイヤー', anim: 'beam', kind: 'ranged', min: 70, max: 270, pow: 25, en: [6, 17], afterMove: true, drain: 14 },
    ],
  },
  // 突撃型
  {
    id: 'tackle', name: 'タックル', type: 'assault', rarity: 'N', cost: 2000,
    blurb: 'いちばん安い突撃機。肩からぶつかって、相手を大きくふっとばす。威力はひかえめ。',
    hp: 126, en: 65, regen: 6, move: 250, r: 24, armor: 0.08, mob: 12,
    weapons: [
      { name: 'ショルダータックル', anim: 'hammer', kind: 'melee', min: 0, max: 74, pow: 19, en: [4, 14], afterMove: true, charge: 0.15, push: 60 },
      { name: 'ハンドガン', anim: 'bullets', kind: 'ranged', min: 60, max: 170, pow: 14, en: [3, 10], afterMove: true },
    ],
  },
  {
    id: 'trihorn', name: 'トライホーン', type: 'assault', rarity: 'SR', cost: 5000,
    blurb: '三本角の重い突撃機。えり飾りが盾になり、突撃型なのに防御も固い。',
    hp: 238, en: 105, regen: 12, move: 240, r: 29, armor: 0.2, mob: 8, guardMul: 0.5,
    weapons: [
      { name: 'トライチャージ', anim: 'lance', kind: 'melee', min: 0, max: 88, pow: 38, en: [8, 26], afterMove: true, charge: 0.11, push: 70 },
      { name: 'スパイクショット', anim: 'bullets', kind: 'ranged', min: 60, max: 250, pow: 27, en: [7, 20], afterMove: true },
    ],
  },
  // とっておき（レグルスと同じ、星の名前のUR。青の主役機と、赤のライバル機）
  {
    id: 'sirius', name: 'シリウス', type: 'melee', rarity: 'UR', cost: 7000,
    blurb: '青白い狼。地上でいちばん速く、回りこんで挟み撃ちをねらう。牙はクリティカルが出やすい。',
    hp: 282, en: 160, regen: 18, move: 300, r: 27, armor: 0.14, mob: 30,
    weapons: [
      { name: 'ファングブレード', anim: 'slash', kind: 'melee', min: 0, max: 92, pow: 52, en: [10, 34], afterMove: true, critW: 14 },
      { name: 'クレセントウェーブ', anim: 'wave', kind: 'ranged', min: 70, max: 300, pow: 36, en: [10, 30], afterMove: true },
    ],
  },
  {
    id: 'antares', name: 'アンタレス', type: 'jammer', rarity: 'UR', cost: 7000,
    blurb: '赤いさそり。尾の針は遠くまで届いて装甲をやぶり、毒の弾は足を止める。止まって撃つフレアは、まわりの敵もまとめて足止め。',
    hp: 306, en: 160, regen: 18, move: 235, r: 30, armor: 0.18, mob: 20,
    weapons: [
      { name: 'スコーピオンテイル', anim: 'lance', kind: 'melee', min: 0, max: 112, pow: 46, en: [10, 32], afterMove: true, status: 'expose' },
      { name: 'ヴェノムショット', anim: 'beam', kind: 'ranged', min: 80, max: 330, pow: 34, en: [10, 28], afterMove: true, status: 'slow' },
      { name: 'アンタレスフレア', anim: 'wave', kind: 'ranged', min: 160, max: 460, pow: 46, en: [26, 46], afterMove: false, blast: 80, status: 'slow' },
    ],
  },
];
const UNIT_BY_ID = {};
for (const d of UNIT_DEFS) UNIT_BY_ID[d.id] = d;
// カードの番号（No.）。タイプごとに並べ、とっておきの2体は最後。機体を足すときは、この列の最後に足す（番号がずれないように）
const UNIT_NO_ORDER = [
  'jab', 'hook', 'cutlass', 'halberd', 'claymore', 'volt',
  'trooper', 'scout', 'gunner', 'caliber', 'blazer', 'regulus',
  'slinger', 'longbow', 'ballista', 'mortar', 'culverin', 'meteora',
  'sylph', 'colibri', 'swallow', 'petrel', 'falcon', 'phoenix',
  'shielder', 'buckler', 'bulwark', 'tortoise', 'gunrock', 'geofort',
  'patch', 'medica', 'porter', 'oasis', 'panacea', 'seraph',
  'static', 'glitch', 'tangle', 'snare', 'mirage', 'eclipse',
  'buffalo', 'tackle', 'lancer', 'rhino', 'trihorn', 'juggernaut',
  'sirius', 'antares',
];
UNIT_NO_ORDER.forEach((id, i) => { UNIT_BY_ID[id].no = i + 1; });
// 全体のさじかげん（core.js の REGEN_MULT・POWER_EN など。ふだんは 1 で何もしない。test/ で「変えたらどうなるか」を試すためのもの）
{
  const RG = { N: REGEN_N, R: REGEN_R, SR: REGEN_SR, UR: REGEN_UR }, HPM = { N: HP_N, R: HP_R, SR: HP_SR, UR: HP_UR };
  for (const d of UNIT_DEFS) {
    d.regen = Math.round(d.regen * REGEN_MULT * RG[d.rarity]);
    d.hp = Math.round(d.hp * HPM[d.rarity]);
    for (const w of d.weapons) if (w.kind !== 'support') w.en = [w.en[0], Math.round(w.en[0] + (w.en[1] - w.en[0]) * POWER_EN)];
  }
}
if (GUARD_SCALE !== 1) for (const d of UNIT_DEFS) if (d.guardMul) d.guardMul = Math.round(d.guardMul * GUARD_SCALE * 100) / 100;

// 基地の迎撃砲（基地を攻撃すると、届く距離なら自動で撃ち返してくる）
const BASE_GUN = { name: '迎撃砲', anim: 'cannon', kind: 'ranged', min: 0, max: 270, pow: 24, en: [0, 0], afterMove: true };

/* ---------- マップ ----------
   形は 円 {cx,cy,r} か 長方形 {x,y,w,h}。左半分だけ書いて、右半分は自動で写す。
   solo:true は写さない（まん中にある物）。sym:'point' は点対称（ななめ向かい）に写す。
   rocks=岩・建物（通れない・射線を切る） forests=森（移動が重い・射撃から身を守る）
   waters=水（歩く機体は入れない・弾は通る） bridges=橋の絵（水の切れ目に重ねるだけ）
   pods=補給ポッド。左半分（青の陣地）に書いた場所は「赤軍のポッド」になり、写した先（赤の陣地）が「青軍のポッド」になる
        （＝どちらのポッドも、相手の陣地の中にある。自軍の機体だけがENを回復できる）
   points=制圧ポイント（まん中の拠点。写さない） */
const MAP_SRC = [
  {
    id: 'wasteland', name: 'ひらけた荒野', seed: 11,
    desc: 'さえぎる物が少ない。射程と足の速さがものを言う。',
    tip: '中央の制圧ポイントは丸見え。取りに行くか、そこをねらい撃つか。',
    pal: { ground: '#c9a86d', speck: '#b08e55', rock: '#6d5b49', rockHi: '#8f7c66', forest: '#5f8c46', tree: '#44703a', water: '#3f7fd0' },
    base: { x: 80, y: 400 }, spawns: [{ x: 205, y: 400 }, { x: 175, y: 262 }, { x: 175, y: 538 }, { x: 95, y: 215 }],
    rocks: [{ cx: 430, cy: 245, r: 44 }, { cx: 430, cy: 555, r: 44 }],
    forests: [{ cx: 600, cy: 140, r: 80, solo: true }, { cx: 600, cy: 660, r: 80, solo: true }, { cx: 325, cy: 400, r: 58 }],
    waters: [], bridges: [],
    pods: [{ x: 412, y: 400 }], points: [{ x: 600, y: 400 }],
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
    pods: [{ x: 440, y: 42 }, { x: 440, y: 758 }], points: [{ x: 600, y: 400 }],
  },
  {
    id: 'river', name: '大河と二つの橋', seed: 37,
    desc: '川をわたれるのは橋だけ（飛行機体はどこでも）。弾は川をこえて届く。',
    tip: '2つの橋が、それぞれ制圧ポイント。橋に1機おけば通せんぼもできる。',
    pal: { ground: '#86b06c', speck: '#6f9a58', rock: '#5a5f66', rockHi: '#7b8088', forest: '#3f7a3c', tree: '#2c5f2e', water: '#3f86d8' },
    base: { x: 80, y: 400 }, spawns: [{ x: 205, y: 400 }, { x: 175, y: 262 }, { x: 175, y: 538 }, { x: 95, y: 215 }],
    rocks: [{ x: 345, y: 360, w: 54, h: 80 }],
    forests: [{ cx: 440, cy: 180, r: 58 }, { cx: 440, cy: 620, r: 58 }],
    waters: [
      { x: 545, y: 0, w: 110, h: 130, solo: true }, { x: 545, y: 230, w: 110, h: 340, solo: true }, { x: 545, y: 670, w: 110, h: 130, solo: true },
    ],
    bridges: [{ x: 538, y: 130, w: 124, h: 100, solo: true }, { x: 538, y: 570, w: 124, h: 100, solo: true }],
    pods: [{ x: 455, y: 400 }], points: [{ x: 600, y: 180 }, { x: 600, y: 620 }],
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
    pods: [{ x: 330, y: 420 }], points: [{ x: 600, y: 400 }],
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
    bridges: both(d.bridges, flipShape),
    supplies: d.pods.map((p) => ({ x: p.x, y: p.y, side: 1 })).concat(d.pods.map((p) => Object.assign(flipPt(p), { side: 0 }))),
    points: d.points.map((p) => ({ x: p.x, y: p.y })),
    bases: [d.base, flipPt(d.base)],
    spawns: [d.spawns, d.spawns.map(flipPt)],
  };
}
const MAPS = MAP_SRC.map(buildMap);

/* ---------- BGM（曲） ----------
   曲のファイルは public/mecha-tactics/bgm/名前.mp3（tools/make-bgm.py で作る）。
   どの場面でどの曲を流すかは、ここで決める。入れかえるときは、右がわの名前を書きかえるだけ（同じ曲を2か所で使ってもよい）。
     bgm1 … 2分29秒・長調。はじめから終わりまで同じ勢いで進む
     bgm2 … 1分59秒・長調。いちばん音数が多くて、にぎやか
     bgm3 … 1分47秒・長調。打楽器のない、軽くて明るい曲
     bgm4 … 2分53秒・短調。電子音（Electric Boi）
     bgm5 … 2分11秒・長調。いちばんテンポが速い
     bgm6 … 3分17秒・短調。しずかに入って、ゆっくり広がる
     bgm7 … 1分57秒・長調。しずかに始まる、やわらかい曲
     bgm8 … 2分24秒・短調。ずっと押してくる */
const BGM = {
  title: 'bgm7',                                       // タイトル・あそびかた・編成・マップえらび（出撃の前）
  menu: 'bgm3',                                        // ガチャ・格納庫・カード（集める・ながめる）
  map: { wasteland: 'bgm1', canyon: 'bgm8', river: 'bgm2', city: 'bgm4' },   // 対戦中（マップごと）
  climax: 'bgm5',                                      // 終盤（下の条件のどれかに当てはまったら、対戦が終わるまで）
  win: 'bgm3', lose: 'bgm6',                           // 結果の画面
};
// 終盤：のこり CLIMAX_TURNS ターン／どちらかの基地のHPが CLIMAX_BASE 以下／どちらかの軍が、のこり1機
const CLIMAX_TURNS = 3, CLIMAX_BASE = 0.4;
