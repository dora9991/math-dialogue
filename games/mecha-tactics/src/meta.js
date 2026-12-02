'use strict';
/* ============================================================
   meta.js — 手持ちの機体・コイン・ガチャ（画面なしで動く。テストはここを直接たたく）
   セーブデータ（save）の形：
     { v, coins, owned:{機体id: 持っている数}, pulls, sinceUR, wins, losses, t }
       pulls   … これまでにガチャを引いた回数
       sinceUR … 最後にURが出てから引いた回数（天井の数え）
       t       … 最後に書きかえた時刻（ミリ秒）。0 は「まだ何もしていない」
   ============================================================ */
const SAVE_VERSION = 1;
const STARTERS = ['trooper', 'jab', 'sylph'];      // 最初から持っている3機
const START_COINS = 1000;                           // 最初のコイン（10連1回ぶん）
const GACHA = {
  price: 100, price10: 1000,
  rates: { N: 50, R: 32, SR: 14, UR: 4 },           // 出る割合（%）。合計100
  pity: 40,                                         // 天井：URが出ないまま、この回数目になったら必ずUR
  refund: { N: 20, R: 40, SR: 100, UR: 300 },       // もう持っている機体が出たとき、かわりにもらえるコイン
  newWeight: 3,                                     // 同じレアリティの中で、まだ持っていない機体は この倍だけ出やすい
};
// 対戦のごほうび（CPU戦の勝ちは、CPUの強さ やさしい／ふつう／つよい で変わる）
const REWARD = { win: [300, 400, 500], lose: 150, pvp: 200 };

function newSave() {
  const owned = {};
  for (const id of STARTERS) owned[id] = 1;
  return { v: SAVE_VERSION, coins: START_COINS, owned, pulls: 0, sinceUR: 0, wins: 0, losses: 0, t: 0 };
}
// 読みこんだデータを、こわれていても安全な形に直す。使えなければ null
function cleanSave(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.owned !== 'object' || !raw.owned) return null;
  const num = (v, lo, hi) => (typeof v === 'number' && isFinite(v) ? clamp(Math.floor(v), lo, hi) : lo);
  const s = newSave();
  s.coins = num(raw.coins, 0, 9999999);
  s.pulls = num(raw.pulls, 0, 9999999);
  s.sinceUR = num(raw.sinceUR, 0, GACHA.pity - 1);
  s.wins = num(raw.wins, 0, 9999999);
  s.losses = num(raw.losses, 0, 9999999);
  s.t = num(raw.t, 0, 9e15);
  for (const d of UNIT_DEFS) {
    const n = num(raw.owned[d.id], 0, 9999);
    if (n > 0) s.owned[d.id] = Math.max(n, s.owned[d.id] || 0);
  }
  return s;
}
function ownedIds(save) { return UNIT_DEFS.filter((d) => save.owned[d.id] > 0).map((d) => d.id); }
function ownedCount(save) { return ownedIds(save).length; }

// レアリティを1つ決める。minRarity='SR' なら SR か UR だけ（10連の確定枠）
function rollRarity(rng, sinceUR, minRarity) {
  if (sinceUR + 1 >= GACHA.pity) return 'UR';
  const pool = minRarity === 'SR' ? ['SR', 'UR'] : RARITY_ORDER;
  let total = 0;
  for (const r of pool) total += GACHA.rates[r];
  let x = rng() * total;
  for (const r of pool) { x -= GACHA.rates[r]; if (x < 0) return r; }
  return pool[pool.length - 1];
}
// そのレアリティの機体から1体。まだ持っていない機体は、少し出やすい
function rollUnit(rng, rarity, owned) {
  const pool = UNIT_DEFS.filter((d) => d.rarity === rarity);
  const w = pool.map((d) => (owned[d.id] ? 1 : GACHA.newWeight));
  let x = rng() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { x -= w[i]; if (x < 0) return pool[i]; }
  return pool[pool.length - 1];
}
/* ガチャを count 回（1 か 10）引く。コインが足りなければ null。
   10連は、SR以上が1体は出る（9回目まで出ていなければ、10回目がSR以上）。
   返り値 { cost, results:[{ id, rarity, isNew, refund }] }　save は書きかえる */
function gachaPull(save, count, rng) {
  const cost = count >= 10 ? GACHA.price10 : GACHA.price * count;
  if (save.coins < cost) return null;
  save.coins -= cost;
  const results = [];
  let gotHigh = false;
  for (let i = 0; i < count; i++) {
    const need = count >= 10 && i === count - 1 && !gotHigh ? 'SR' : null;
    const rarity = rollRarity(rng, save.sinceUR, need);
    const d = rollUnit(rng, rarity, save.owned);
    const isNew = !save.owned[d.id];
    const refund = isNew ? 0 : GACHA.refund[rarity];
    save.owned[d.id] = (save.owned[d.id] || 0) + 1;
    save.coins += refund;
    save.pulls++;
    save.sinceUR = rarity === 'UR' ? 0 : save.sinceUR + 1;
    if (rarity === 'SR' || rarity === 'UR') gotHigh = true;
    results.push({ id: d.id, rarity, isNew, refund });
  }
  return { cost, results };
}
// 対戦が終わったときのごほうび。返り値 { coins, win }　save は書きかえる
function battleReward(save, st) {
  const pvp = st.controls[1] === 'human';
  const win = pvp || st.winner === 0;
  const coins = pvp ? REWARD.pvp : win ? REWARD.win[st.level] || REWARD.win[1] : REWARD.lose;
  save.coins += coins;
  if (!pvp) { if (win) save.wins++; else save.losses++; }
  return { coins, win };
}
// CPUの編成：相手（人間）の合計コストに合わせる。それより高くならず、1000より安くもならない
function cpuTeamFor(playerCost, rng) {
  const hi = clamp(playerCost, UNIT_DEFS[0].cost, TEAM_BUDGET);
  let pool = listTeams(hi - 1000, hi);
  if (!pool.length) pool = listTeams(0, hi);
  return pickTeam(pool, rng).sort((a, b) => UNIT_BY_ID[b].cost - UNIT_BY_ID[a].cost);
}
