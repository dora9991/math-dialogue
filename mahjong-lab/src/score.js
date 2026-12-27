// 役と点数の計算（天鳳ルール：喰いタンあり・数え役満あり・切り上げ満貫なし）
import { isYaochu, doraOf } from "./tiles.js";

const ceil100 = (x) => Math.ceil(x / 100) * 100;
const GREEN = new Set([19, 20, 21, 23, 25, 32]);

export function pointsFrom(han, fu, dealer, tsumo, yakuman = 0) {
  let base;
  if (yakuman) base = 8000 * yakuman;
  else if (han >= 13) base = 8000;
  else if (han >= 11) base = 6000;
  else if (han >= 8) base = 4000;
  else if (han >= 6) base = 3000;
  else if (han >= 5) base = 2000;
  else base = Math.min(2000, fu * 2 ** (han + 2));
  if (!tsumo) {
    const total = ceil100(base * (dealer ? 6 : 4));
    return { total, ron: total };
  }
  if (dealer) {
    const each = ceil100(base * 2);
    return { total: each * 3, each, oyaPay: 0, koPay: each };
  }
  const oyaPay = ceil100(base * 2), koPay = ceil100(base);
  return { total: oyaPay + koPay * 2, oyaPay, koPay };
}

// 雀頭＋面子の全分解
function decompose(c, need) {
  const out = [];
  for (let h = 0; h < 34; h++) {
    if (c[h] < 2) continue;
    const a = c.slice();
    a[h] -= 2;
    const groups = [];
    (function rec(i) {
      while (i < 34 && !a[i]) i++;
      if (i === 34) { if (groups.length === need) out.push({ head: h, groups: groups.slice() }); return; }
      if (a[i] >= 3) { a[i] -= 3; groups.push({ kind: "kou", t: i }); rec(i); groups.pop(); a[i] += 3; }
      if (i < 27 && i % 9 <= 6 && a[i + 1] && a[i + 2]) {
        a[i]--; a[i + 1]--; a[i + 2]--; groups.push({ kind: "shun", t: i }); rec(i); groups.pop();
        a[i]++; a[i + 1]++; a[i + 2]++;
      }
    })(0);
  }
  return out;
}

/**
 * h: { concealed: 枚数34（和了牌込み・副露除く）, melds:[{type, t(先頭の牌)}], win, tsumo, riichi, doubleRiichi,
 *      ippatsu, haitei, rinshan, chankan, roundWind, seatWind, dealer, doraInd:[], uraInd:[], aka }
 * 役がなければ null
 */
export function scoreHand(h) {
  const melds = h.melds || [];
  const closed = melds.every((m) => m.type === "ankan");
  const all = h.concealed.slice();
  for (const m of melds) {
    if (m.type === "chi") { all[m.t]++; all[m.t + 1]++; all[m.t + 2]++; }
    else all[m.t] += m.type === "pon" ? 3 : 4;
  }
  const used = [];
  for (let t = 0; t < 34; t++) if (all[t]) used.push(t);

  let dora = 0, ura = 0;
  for (const i of h.doraInd || []) dora += all[doraOf(i)];
  if (h.riichi || h.doubleRiichi) for (const i of h.uraInd || []) ura += all[doraOf(i)];
  const bonus = dora + ura + (h.aka || 0);

  const situ = [];
  if (h.doubleRiichi) situ.push(["両立直", 2]);
  else if (h.riichi) situ.push(["立直", 1]);
  if (h.ippatsu) situ.push(["一発", 1]);
  if (h.tsumo && closed) situ.push(["門前清自摸和", 1]);
  if (h.haitei) situ.push([h.tsumo ? "海底摸月" : "河底撈魚", 1]);
  if (h.rinshan) situ.push(["嶺上開花", 1]);
  if (h.chankan) situ.push(["槍槓", 1]);

  const suits = new Set(used.filter((t) => t < 27).map((t) => (t / 9) | 0));
  const hasHonor = used.some((t) => t >= 27);
  const flush = [];
  if (suits.size === 1) flush.push(hasHonor ? ["混一色", closed ? 3 : 2] : ["清一色", closed ? 6 : 5]);
  const tanyao = used.every((t) => !isYaochu(t));
  const honroutou = used.every(isYaochu);

  const results = [];
  const finish = (yaku, fu, yakumanList) => {
    if (yakumanList.length) {
      const n = yakumanList.length;
      const p = pointsFrom(0, 0, h.dealer, h.tsumo, n);
      results.push({ yaku: yakumanList, han: 13 * n, fu: 0, yakuman: n, ...p });
      return;
    }
    if (!yaku.length) return;
    let han = yaku.reduce((s, y) => s + y[1], 0);
    const names = yaku.map((y) => y[0]);
    if (dora) names.push(`ドラ${dora}`);
    if (ura) names.push(`裏ドラ${ura}`);
    if (h.aka) names.push(`赤${h.aka}`);
    han += bonus;
    results.push({ yaku: names, han, fu, yakuman: 0, ...pointsFrom(han, fu, h.dealer, h.tsumo) });
  };

  const commonYakuman = [];
  if (used.every((t) => t >= 27)) commonYakuman.push("字一色");
  if (used.every((t) => GREEN.has(t))) commonYakuman.push("緑一色");
  if (used.every((t) => t < 27 && (t % 9 === 0 || t % 9 === 8))) commonYakuman.push("清老頭");

  if (!melds.length) {
    // 国士無双
    const orphans = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
    if (orphans.every((t) => all[t] >= 1) && orphans.reduce((s, t) => s + all[t], 0) === 14) {
      finish([], 0, ["国士無双"]);
    }
    // 七対子
    if (used.length === 7 && used.every((t) => all[t] === 2)) {
      const y = [...situ, ["七対子", 2], ...flush];
      if (tanyao) y.push(["断幺九", 1]);
      if (honroutou) y.push(["混老頭", 2]);
      finish(y, 25, commonYakuman);
    }
  }

  for (const d of decompose(h.concealed, 4 - melds.length)) {
    // 和了牌がどのブロックに入るかで待ちの形が変わる
    const places = [];
    if (d.head === h.win) places.push({ idx: -1, wait: "tanki" });
    d.groups.forEach((g, idx) => {
      if (g.kind === "kou" && g.t === h.win) places.push({ idx, wait: "shanpon" });
      if (g.kind === "shun" && h.win >= g.t && h.win <= g.t + 2) {
        const pos = h.win - g.t;
        let wait = "ryanmen";
        if (pos === 1) wait = "kanchan";
        else if ((pos === 2 && g.t % 9 === 0) || (pos === 0 && g.t % 9 === 6)) wait = "penchan";
        places.push({ idx, wait });
      }
    });
    for (const pl of places) {
      const groups = d.groups.map((g, idx) => ({
        ...g,
        open: false,
        kan: false,
        // ロンで完成した刻子は明刻扱い
        ronKou: !h.tsumo && pl.wait === "shanpon" && idx === pl.idx,
      }));
      for (const m of melds) {
        groups.push({
          kind: m.type === "chi" ? "shun" : "kou",
          t: m.t,
          open: m.type !== "ankan",
          kan: m.type !== "chi" && m.type !== "pon",
        });
      }
      const kous = groups.filter((g) => g.kind === "kou");
      const shuns = groups.filter((g) => g.kind === "shun");
      const ankou = kous.filter((g) => !g.open && !g.ronKou).length;
      const kans = kous.filter((g) => g.kan).length;
      const headYakuhai = (d.head >= 31 ? 1 : 0) + (d.head === h.roundWind ? 1 : 0) + (d.head === h.seatWind ? 1 : 0);
      const pinfu = closed && !kous.length && !headYakuhai && pl.wait === "ryanmen";

      const ym = [...commonYakuman];
      const dragons = kous.filter((g) => g.t >= 31).length;
      const winds = kous.filter((g) => g.t >= 27 && g.t <= 30).length;
      if (dragons === 3) ym.push("大三元");
      if (winds === 4) ym.push("大四喜");
      else if (winds === 3 && d.head >= 27 && d.head <= 30) ym.push("小四喜");
      if (ankou === 4) ym.push("四暗刻");
      if (kans === 4) ym.push("四槓子");
      if (!melds.length && suits.size === 1 && !hasHonor) {
        const base = [...suits][0] * 9;
        const n = all.slice(base, base + 9);
        if (n[0] >= 3 && n[8] >= 3 && n.slice(1, 8).every((x) => x >= 1)) ym.push("九蓮宝燈");
      }

      const y = [...situ, ...flush];
      if (pinfu) y.push(["平和", 1]);
      if (tanyao) y.push(["断幺九", 1]);
      for (const g of kous) {
        if (g.t >= 31) y.push([["役牌 白", "役牌 發", "役牌 中"][g.t - 31], 1]);
        if (g.t === h.roundWind) y.push(["場風", 1]);
        if (g.t === h.seatWind) y.push(["自風", 1]);
      }
      if (closed) {
        const seq = new Map();
        for (const g of shuns) seq.set(g.t, (seq.get(g.t) || 0) + 1);
        const peiko = [...seq.values()].reduce((s, v) => s + ((v / 2) | 0), 0);
        if (peiko === 2) y.push(["二盃口", 3]);
        else if (peiko === 1) y.push(["一盃口", 1]);
      }
      const has = (arr, t) => arr.some((g) => g.t === t);
      for (let n = 0; n < 7; n++) if (has(shuns, n) && has(shuns, n + 9) && has(shuns, n + 18)) { y.push(["三色同順", closed ? 2 : 1]); break; }
      for (let s = 0; s < 3; s++) if (has(shuns, s * 9) && has(shuns, s * 9 + 3) && has(shuns, s * 9 + 6)) { y.push(["一気通貫", closed ? 2 : 1]); break; }
      for (let n = 0; n < 9; n++) if (has(kous, n) && has(kous, n + 9) && has(kous, n + 18)) { y.push(["三色同刻", 2]); break; }
      const outside = (g) => (g.kind === "shun" ? g.t % 9 === 0 || g.t % 9 === 6 : isYaochu(g.t));
      if (shuns.length && groups.every(outside) && isYaochu(d.head)) {
        if (hasHonor) y.push(["混全帯幺九", closed ? 2 : 1]);
        else y.push(["純全帯幺九", closed ? 3 : 2]);
      }
      if (honroutou) y.push(["混老頭", 2]);
      if (kous.length === 4) y.push(["対々和", 2]);
      if (ankou === 3) y.push(["三暗刻", 2]);
      if (kans === 3) y.push(["三槓子", 2]);
      if (dragons === 2 && d.head >= 31) y.push(["小三元", 2]);

      let fu;
      if (pinfu) fu = h.tsumo ? 20 : 30;
      else {
        fu = 20;
        if (closed && !h.tsumo) fu += 10;
        if (h.tsumo) fu += 2;
        if (["kanchan", "penchan", "tanki"].includes(pl.wait)) fu += 2;
        fu += headYakuhai * 2;
        for (const g of kous) {
          let f = isYaochu(g.t) ? 4 : 2;
          if (!g.open && !g.ronKou) f *= 2;
          if (g.kan) f *= 4;
          fu += f;
        }
        fu = Math.ceil(fu / 10) * 10;
        if (fu === 20) fu = 30;
      }
      finish(y, fu, ym);
    }
  }
  if (!results.length) return null;
  results.sort((a, b) => b.total - a.total || b.han - a.han || b.fu - a.fu);
  return results[0];
}
