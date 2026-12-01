'use strict';
/* ============================================================
   data.js — 機体・武器・マップのデータ（数値をいじるならここ）
   射程の数え方： 攻撃側の中心から「相手の体のいちばん近いところ」までの距離。
                  min 以上 max 以下なら届く（画面のリングに相手の体がかかれば届く）。
   武器の項目： pow=威力 / en=[最小,最大]（パワーゲージで使うEN） / afterMove=移動後に使えるか
                indirect=壁ごしに撃てる / blast=爆風の半径 / critW=クリティカルゾーンの幅(既定10)
                spd=クリティカルメーターの速さ(既定1) / powHi=パワー最大時の倍率(既定1.4)
   ============================================================ */
const UNIT_DEFS = [
  {
    id: 'blazer', name: 'ブレイザー', role: 'バランス型', glyph: 'blade',
    blurb: '剣も銃もこなす主力機。迷ったらこの機体。',
    hp: 160, en: 100, regen: 14, move: 230, r: 26, armor: 0.12, mob: 22,
    weapons: [
      { name: 'ヒートブレード', kind: 'melee', min: 0, max: 82, pow: 36, en: [6, 18], afterMove: true },
      { name: 'ビームショット', kind: 'ranged', min: 70, max: 300, pow: 28, en: [8, 22], afterMove: true },
      { name: 'ノヴァキャノン', kind: 'ranged', min: 160, max: 440, pow: 46, en: [22, 40], afterMove: false, spd: 1.1 },
    ],
  },
  {
    id: 'gunrock', name: 'ガンロック', role: '重装甲・格闘', glyph: 'fist',
    blurb: '固くて重い。なぐり合いは最強だが、足がおそい。防御がとくに固い。',
    hp: 215, en: 85, regen: 12, move: 170, r: 30, armor: 0.25, mob: 8, guardMul: 0.35,
    weapons: [
      { name: 'ギガクラッシュ', kind: 'melee', min: 0, max: 86, pow: 50, en: [8, 24], afterMove: true, critW: 8 },
      { name: 'ショルダー砲', kind: 'ranged', min: 90, max: 290, pow: 30, en: [10, 24], afterMove: true },
    ],
  },
  {
    id: 'sylph', name: 'シルフ', role: '高機動・飛行', glyph: 'wing',
    blurb: '空を飛ぶ。川も森も敵の頭上もこえる。よけるのは得意だが、もろい。',
    hp: 130, en: 90, regen: 16, move: 330, r: 23, armor: 0, mob: 40, fly: true,
    weapons: [
      { name: 'エアスラッシュ', kind: 'melee', min: 0, max: 78, pow: 32, en: [5, 14], afterMove: true, critW: 14 },
      { name: 'ニードルレイ', kind: 'ranged', min: 60, max: 250, pow: 24, en: [6, 16], afterMove: true },
    ],
  },
  {
    id: 'longbow', name: 'ロングボウ', role: '狙撃', glyph: 'scope', standoff: 380,
    blurb: '戦場のはしまで届く狙撃。ただし動いたあとは撃てず、近づかれると弱い。',
    hp: 125, en: 110, regen: 14, move: 190, r: 25, armor: 0.06, mob: 18,
    weapons: [
      { name: 'コンバットナイフ', kind: 'melee', min: 0, max: 70, pow: 18, en: [3, 8], afterMove: true },
      { name: 'ハンドレーザー', kind: 'ranged', min: 70, max: 260, pow: 20, en: [6, 14], afterMove: true },
      { name: 'スナイプレール', kind: 'ranged', min: 260, max: 600, pow: 52, en: [20, 38], afterMove: false, critW: 14, spd: 1.15 },
    ],
  },
  {
    id: 'mortar', name: 'モルタード', role: '曲射・爆風', glyph: 'shell', standoff: 330,
    blurb: '山なりのミサイルは壁をこえ、まわりの機体も巻きこむ（味方も）。',
    hp: 150, en: 100, regen: 14, move: 180, r: 27, armor: 0.15, mob: 10,
    weapons: [
      { name: 'スタンロッド', kind: 'melee', min: 0, max: 74, pow: 24, en: [4, 12], afterMove: true },
      { name: 'バルカン', kind: 'ranged', min: 60, max: 230, pow: 20, en: [5, 13], afterMove: true },
      { name: 'アークミサイル', kind: 'ranged', min: 200, max: 520, pow: 34, en: [18, 34], afterMove: false, indirect: true, blast: 85 },
    ],
  },
  {
    id: 'volt', name: 'ヴォルト', role: '高出力・突撃', glyph: 'bolt',
    blurb: 'ENが多く、パワーゲージを上げたときの伸びが大きい。槍は少し遠くまで届く。',
    hp: 140, en: 140, regen: 20, move: 250, r: 25, armor: 0.08, mob: 26,
    weapons: [
      { name: 'ライトニングランス', kind: 'melee', min: 0, max: 116, pow: 34, en: [8, 40], afterMove: true, powHi: 1.75 },
      { name: 'プラズマボルト', kind: 'ranged', min: 80, max: 330, pow: 28, en: [10, 44], afterMove: true, powHi: 1.75 },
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
    base: { x: 80, y: 400 }, spawns: [{ x: 205, y: 400 }, { x: 175, y: 262 }, { x: 175, y: 538 }],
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
    base: { x: 80, y: 400 }, spawns: [{ x: 205, y: 400 }, { x: 175, y: 262 }, { x: 175, y: 538 }],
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
    base: { x: 80, y: 400 }, spawns: [{ x: 205, y: 400 }, { x: 175, y: 262 }, { x: 175, y: 538 }],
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
    base: { x: 90, y: 130 }, spawns: [{ x: 215, y: 215 }, { x: 205, y: 85 }, { x: 95, y: 255 }],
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
