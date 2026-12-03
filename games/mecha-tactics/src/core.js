'use strict';
/* ============================================================
   core.js — 定数と小さな道具
   戦場は「マス目なし」。位置はすべてワールド座標（1200×800）の実数で持つ。
   ============================================================ */
const WORLD_W = 1200, WORLD_H = 800;      // 戦場の大きさ（画面にはこれを拡大縮小・回転して描く）
const CELL = 16;                          // 移動範囲の計算に使う「見えない目盛り」。プレイヤーには見せない
const GW = WORLD_W / CELL, GH = WORLD_H / CELL;
const MASK_RES = 4;                       // 地形の当たり判定の細かさ（px）
const MW = WORLD_W / MASK_RES, MH = WORLD_H / MASK_RES;

// 編成：機体にはコストがあり、合計がこの値をこえないように組む
const TEAM_BUDGET = 10000, TEAM_MAX = 4;

// 基地
const BASE_R = 50, BASE_HP = 280, BASE_ARMOR = 0.15;
const BASE_HEAL_R = 175;                  // 自軍基地のそば（この半径の中）で自分の番をむかえると、修理してもらえる
const BASE_HEAL_NEED = 0.7;               // HPがこの割合以下に減っている機体だけ、修理してもらえる（かすり傷では使わない）
const BASE_HEAL_FRAC = 0.3;               // 修理1回で、最大HPのこの割合だけ回復する（ENは回復しない）
const BASE_HEAL_WAIT = 3;                 // 一度修理した機体は、このあと自分の番がこの回数くるまで修理できない
const BASE_HEAL_HURT = 0;                 // 1 にすると「前の自分の番から撃たれた機体は修理できない」も付く（実験用のつまみ）
// 補給ポッド：相手の陣地の中に落としてある、自軍専用のEN補給。その上で自分の番をむかえるとENが回復する
const SUPPLY_R = 36, SUPPLY_FRAC = 0.4;   // ポッドの大きさと、回復するEN（最大ENに対する割合。ENの多い大型機も同じ重みで助かるように、割合にしてある）
// 制圧ポイント：戦場のまん中の拠点。自分の番のはじめに「自軍だけ」が中にいれば 1点。
const POINT_R = 70;
const TURN_LIMIT = 15;                    // このターンが終わっても決着がつかなければ、判定（制圧の点 → のこり戦力）
// 地形
const FOREST_COST = 1.7;                  // 森の中は移動が重い（飛行は無視）
const COVER_DMG = 0.85, COVER_MISS = 8;   // 森の中の機体は、射撃のダメージ減・ミスゾーン増
const STAND_GAP = 3;                      // 機体どうしが最低これだけ離れる

// 攻撃メーター
const EVADE_EN = 8;                       // 回避に使うEN
const MISS_BASE = 8;                      // クリティカルメーターの 0〜この値 はミス
const MISS_CAP_GAP = 18;                  // 回避されても、クリティカルゾーンの手前にこれだけは「当たる幅」を残す
const CRIT_MULT = 1.6;                    // クリティカルの倍率
const HIT_LO = 0.75, HIT_HI = 1.1;        // ふつうの命中：メーターが高いほど倍率が上がる
const CRIT_PERIOD = 0.62;                 // クリティカルメーターが 0→100 になる秒数（基準）
const POWER_PERIOD = 1.7;                 // パワーゲージが 0→最大→0 と往復する秒数
const POW_LO = 0.6, POW_HI = 1.4;         // パワーゲージ 0%／100% のときの威力倍率

// 全体のさじかげん（1 なら何もしない。test/ の集計で、変えたらどうなるかを試せるように、つまみだけ出してある）
const COUNTER_MULT = 1;                   // 反撃の威力にかける
const REGEN_MULT = 1;                     // 毎ターンのEN回復にかける（data.js が読みこむときに、機体の数値へかけておく）
const POWER_EN = 1;                       // パワーゲージ最大のときのEN消費（最小との差）にかける（同じく data.js で）
const GUARD_DMG = 0.6;                    // 防御したときに受けるダメージの倍率（防御型は、機体ごとにもっと小さい値 guardMul を持つ）
const GUARD_SCALE = 1;                    // 機体ごとの guardMul にかける（実験用のつまみ。data.js が読みこむときに）
const REGEN_N = 1, REGEN_R = 1, REGEN_SR = 1, REGEN_UR = 1;   // レアリティごとのEN回復にかける（実験用。安い機体ほどENが余るので、そこだけ絞る）
const HP_N = 1, HP_R = 1, HP_SR = 1, HP_UR = 1;   // レアリティごとのHPにかける（実験用）

// パワーを上げるほど、クリティカルメーターが速くなる（最大パワーで 1+この値 倍）
const POWER_SPEED = 0.6;
// 挟み撃ち：相手をはさんで反対がわ（120度以上）に、近くの味方がいると、自分の番の攻撃の威力が上がる
const PINCER_R = 150, PINCER_COS = -0.5, PINCER_DMG = 1.2;
// 回避ステップ：回避に成功した機体は、その場で一歩だけ動ける
const EVADE_STEP = 80;

// とくべつな効果
const SLOW_MOVE = 0.5;                    // 足止め：移動距離にかける
const JAM_MISS = 14;                      // 照準妨害：ミスゾーンに足す
const EXPOSE_DMG = 1.2;                   // 装甲破り：受けるダメージにかける
const PUSH_STEP = 4;                      // ふっとばし：この刻みで、立てる所まで下がる
const SLAM_DMG = 0.3;                     // ふっとばした先がふさがっていた（壁・機体・水ぎわ）ときの追加ダメージ（元のダメージに対する割合）
const PIERCE_W = 10;                      // 貫通：射線の太さ（半分）。機体の体がここにかかれば当たる
const PIERCE_DMG = 0.6;                   // 貫通：2機目からのダメージ
const CHARGE_MAX = 0.35;                  // 突進：威力アップの上限

// ふたり対戦の時間制限（ひとりプレイには付けない）
const CLOCK_CHOICES = [0, 45, 90, 150];   // 1フェイズの持ち時間（秒）。0 は「なし」
const REACT_LIMIT = 15;                   // 攻撃されたときの対応をえらぶ時間（秒）。切れたら「防御」
const METER_LIMIT = 6;                    // メーターを止めるまでの時間（秒）。切れたら、その時の位置で止まる

const TEAM_NAME = ['青軍', '赤軍'];

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);

// 乱数（mulberry32）。CPUの判断とメーターに使う。種を決めれば同じ結果になる（テスト用）
function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const f = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.int = (n) => Math.floor(f() * n);
  return f;
}

// 小さい順に取り出せる入れ物（移動範囲の計算用）
function Heap() { this.c = []; this.i = []; }
Heap.prototype.push = function (cost, idx) {
  const c = this.c, i = this.i;
  let n = c.length;
  c.push(cost); i.push(idx);
  while (n > 0) {
    const p = (n - 1) >> 1;
    if (c[p] <= cost) break;
    c[n] = c[p]; i[n] = i[p]; n = p;
  }
  c[n] = cost; i[n] = idx;
};
Heap.prototype.pop = function () {
  const c = this.c, i = this.i;
  const tc = c[0], ti = i[0];
  const lc = c.pop(), li = i.pop();
  const len = c.length;
  if (len) {
    let n = 0;
    for (;;) {
      let k = 2 * n + 1;
      if (k >= len) break;
      if (k + 1 < len && c[k + 1] < c[k]) k++;
      if (c[k] >= lc) break;
      c[n] = c[k]; i[n] = i[k]; n = k;
    }
    c[n] = lc; i[n] = li;
  }
  return [tc, ti];
};
Object.defineProperty(Heap.prototype, 'size', { get() { return this.c.length; } });
