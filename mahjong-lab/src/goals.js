// 目標の形：役ルートごとに「あと何枚必要か（向聴数）」を出す
import { standardShanten, chiitoiShanten, kokushiShanten } from "./shanten.js";
import { isYaochu } from "./tiles.js";

const filtered = (c, keep) => c.map((n, t) => (keep(t) ? n : 0));

function toitoi(c, meldCount) {
  let trip = meldCount, pair = 0;
  for (let t = 0; t < 34; t++) {
    if (c[t] >= 3) trip++;
    else if (c[t] === 2) pair++;
  }
  trip = Math.min(4, trip);
  const blocks = Math.min(pair, 5 - trip);
  return 8 - 2 * trip - Math.min(blocks, 4 - trip) - (blocks > 4 - trip ? 1 : 0);
}

// 指定の牌を必ず使う役（三色・一通・役牌）
function forced(c, meldCount, need, sets) {
  if (meldCount + sets > 4) return 9;
  const rest = c.slice();
  let missing = 0;
  for (const [t, n] of need) {
    const have = Math.min(n, rest[t]);
    missing += n - have;
    rest[t] -= have;
  }
  return missing + standardShanten(rest, meldCount + sets);
}

export function goalList(c, melds, roundWind, seatWind) {
  const mc = melds.length;
  const closed = melds.every((m) => m.type === "ankan");
  const tilesOf = (m) => (m.type === "chi" ? [m.t, m.t + 1, m.t + 2] : [m.t]);
  const fits = (keep) => melds.every((m) => tilesOf(m).every(keep));
  const out = [];
  const add = (name, sh, han) => { if (sh <= 6) out.push({ name, shanten: sh, han }); };

  if (closed) add("立直（門前）", standardShanten(c, mc), 1);
  if (mc === 0) {
    add("七対子", chiitoiShanten(c), 2);
    if (kokushiShanten(c) <= 4) add("国士無双", kokushiShanten(c), 13);
  }
  const tan = (t) => !isYaochu(t);
  if (fits(tan)) add("タンヤオ", standardShanten(filtered(c, tan), mc), 1);
  if (closed && mc === 0) add("平和", standardShanten(c, 0, true), 1);

  const yakuhai = new Set([31, 32, 33, roundWind, seatWind]);
  const made = melds.some((m) => m.type !== "chi" && yakuhai.has(m.t)) || [...yakuhai].some((t) => c[t] >= 3);
  if (made) add("役牌", standardShanten(c, mc), 1);
  else {
    let best = 9;
    for (const t of yakuhai) if (c[t] === 2) best = Math.min(best, forced(c, mc, [[t, 3]], 1));
    add("役牌", best, 1);
  }

  for (let s = 0; s < 3; s++) {
    const name = ["萬子", "筒子", "索子"][s];
    const hon = (t) => t >= 27 || ((t / 9) | 0) === s;
    const chin = (t) => t < 27 && ((t / 9) | 0) === s;
    if (fits(hon)) add(`混一色（${name}）`, standardShanten(filtered(c, hon), mc), closed ? 3 : 2);
    if (fits(chin)) add(`清一色（${name}）`, standardShanten(filtered(c, chin), mc), closed ? 6 : 5);
  }
  add("対々和", melds.some((m) => m.type === "chi") ? 9 : toitoi(c, mc), 2);

  const meldHas = (m, t) => m.type === "chi" && m.t === t;
  for (let n = 0; n < 7; n++) {
    let k = 0;
    const need = [];
    for (let s = 0; s < 3; s++) {
      const t = s * 9 + n;
      if (melds.some((m) => meldHas(m, t))) k++;
      else need.push([t, 1], [t + 1, 1], [t + 2, 1]);
    }
    const sh = forced(c, mc - k, need, 3);
    if (sh <= 3) add(`三色（${n + 1}${n + 2}${n + 3}）`, sh, closed ? 2 : 1);
  }
  for (let s = 0; s < 3; s++) {
    let k = 0;
    const need = [];
    for (let n = 0; n < 9; n += 3) {
      const t = s * 9 + n;
      if (melds.some((m) => meldHas(m, t))) k++;
      else need.push([t, 1], [t + 1, 1], [t + 2, 1]);
    }
    const sh = forced(c, mc - k, need, 3);
    if (sh <= 3) add(`一気通貫（${["萬", "筒", "索"][s]}）`, sh, closed ? 2 : 1);
  }
  const best = new Map();
  for (const g of out) if (!best.has(g.name) || best.get(g.name).shanten > g.shanten) best.set(g.name, g);
  return [...best.values()].sort((a, b) => a.shanten - b.shanten || b.han - a.han);
}
