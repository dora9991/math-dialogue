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
const BASE_R = 50, BASE_HP = 340, BASE_ARMOR = 0.15;
const BASE_HEAL_R = 175, BASE_HEAL_HP = 20, BASE_HEAL_EN = 10;   // 自軍基地のそばでフェイズ開始 → 回復
// 補給ポイント
const SUPPLY_R = 36, SUPPLY_EN = 30;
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
const REGEN_MULT = 1;                     // 毎ターンのEN回復にかける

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
