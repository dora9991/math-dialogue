// 打牌・鳴きの評価。和了率と期待値は簡略モデルによる推定
import { shanten, ukeire, standardShanten } from "./shanten.js";
import { scoreHand, pointsFrom } from "./score.js";
import { doraOf, isRedId, isYaochu, countsOf } from "./tiles.js";
import { visibleCounts } from "./replay.js";
import { isAllLast, rankOf } from "./situation.js";
import { tileDanger, threatsFor, DEFAULT_RATES } from "./danger.js";

const meldDefs = (melds) => melds.map((m) => ({ type: m.type, t: m.t }));
const isClosed = (melds) => melds.every((m) => m.type === "ankan");

// 1巡ごとに他の誰かが和了って局が終わる確率の目安
function hazard(turn, threats) {
  const h = turn <= 4 ? 0.02 : turn <= 8 ? 0.06 : turn <= 12 ? 0.11 : 0.15;
  return Math.min(0.4, h + (threats.some((t) => t.riichi) ? 0.12 : threats.length ? 0.06 : 0));
}

// 向聴数ごとの受け入れ枚数から、残り巡目で和了・聴牌する確率を出す
function progress({ shantenNow, ukes, waitFactor, unseen, draws, turn, threats, speed, pressure = 1 }) {
  const prob = new Array(shantenNow + 1).fill(0);
  prob[shantenNow] = 1;
  let won = 0;
  for (let d = 0; d < draws; d++) {
    const keep = 1 - hazard(turn + d, threats) * pressure;
    for (let L = 0; L <= shantenNow; L++) {
      const x = prob[L] * keep;
      prob[L] = x;
      if (!x) continue;
      const p = L === 0
        ? Math.min(0.9, (ukes[0] / unseen) * waitFactor)
        : Math.min(0.95, (ukes[L] / unseen) * speed);
      const moved = x * p;
      prob[L] -= moved;
      if (L === 0) won += moved;
      else prob[L - 1] += moved;
    }
  }
  return { pWin: won, pTenpai: won + prob[0] };
}

const HAN_POINTS = [[0, 1000], [1, 1500], [2, 2900], [3, 5200], [4, 7700], [5, 8000], [6, 12000], [8, 16000], [11, 24000], [13, 32000]];
function pointsForHan(han, dealer) {
  let v = 32000;
  for (let i = 1; i < HAN_POINTS.length; i++) {
    const [a, x] = HAN_POINTS[i - 1], [b, y] = HAN_POINTS[i];
    if (han <= b) { v = x + ((y - x) * Math.max(0, han - a)) / (b - a); break; }
  }
  return v * (dealer ? 1.5 : 1);
}

// 聴牌していない手の打点（翻数）の見込み
export function estimateHan(c, melds, ctx) {
  const all = c.slice();
  for (const m of melds) {
    if (m.type === "chi") { all[m.t]++; all[m.t + 1]++; all[m.t + 2]++; }
    else all[m.t] += m.type === "pon" ? 3 : 4;
  }
  let dora = ctx.aka;
  for (const d of ctx.doraTypes) dora += all[d];
  const closed = isClosed(melds);
  let yaku = 0;
  for (const t of [31, 32, 33, ctx.roundWind, ctx.seatWind]) yaku += all[t] >= 3 ? 1 : all[t] === 2 ? 0.45 : 0;
  let total = 0, yaochu = 0, honors = 0;
  const suit = [0, 0, 0];
  for (let t = 0; t < 34; t++) {
    total += all[t];
    if (isYaochu(t)) yaochu += all[t];
    if (t >= 27) honors += all[t];
    else suit[(t / 9) | 0] += all[t];
  }
  if (yaochu === 0) yaku += 0.9;
  else if (yaochu <= 2) yaku += 0.45;
  if (Math.max(...suit) + honors >= total - 2) yaku += closed ? 2 : 1.3;
  if (closed) yaku += 1.6; // 立直＋門前ツモ・裏ドラの期待分
  return { han: dora + yaku, dora, yaku };
}

// 聴牌形（13枚相当）の待ちと打点
function tenpaiValue(c, melds, visible, ctx, riichi) {
  const mc = melds.length;
  const waits = ukeire(c, mc, visible).tiles;
  let ronN = 0, tsumoN = 0, ronSum = 0, tsumoSum = 0;
  const detail = [];
  for (const w of waits) {
    const concealed = c.slice();
    concealed[w.t]++;
    const base = {
      concealed, melds: meldDefs(melds), win: w.t, riichi, aka: ctx.aka,
      roundWind: ctx.roundWind, seatWind: ctx.seatWind, dealer: ctx.dealer, doraInd: ctx.doraInd,
    };
    const ron = scoreHand({ ...base, tsumo: false });
    const tsumo = scoreHand({ ...base, tsumo: true });
    // 立直は一発・裏ドラで平均打点が上がる。安い手ほど上がり幅が大きい
    const up = (x) => (!riichi ? 1 : x < 3000 ? 1.5 : x < 6000 ? 1.35 : 1.15);
    if (ron) { ronN += w.n; ronSum += w.n * ron.total * up(ron.total); }
    if (tsumo) { tsumoN += w.n; tsumoSum += w.n * tsumo.total * up(tsumo.total); }
    detail.push({ t: w.t, n: w.n, ron: ron ? ron.total : 0, tsumo: tsumo ? tsumo.total : 0, yaku: (ron || tsumo)?.yaku || [] });
  }
  const kinds = waits.reduce((s, w) => s + 4 - c[w.t], 0); // 見えを無視した理論枚数
  return {
    waits: detail, ronN, tsumoN,
    ronAvg: ronN ? ronSum / ronN : 0,
    tsumoAvg: tsumoN ? tsumoSum / tsumoN : 0,
    total: waits.reduce((s, w) => s + w.n, 0),
    goodShape: kinds >= 5,
  };
}

function tenpaiOutcome(tv, mode, base) {
  // ロンしやすさ：ダマ > 副露 > 立直（立直には他家が警戒する）
  const k = mode === "riichi" ? 1.3 : mode === "dama" ? 1.8 : 1.4;
  const wt = tv.tsumoN, wr = tv.ronN * k;
  const eff = wt + wr;
  const value = eff ? (tv.tsumoAvg * wt + tv.ronAvg * wr) / eff : 0;
  // 立直は相手を降ろしやすく、他家に先に和了られにくくなる
  const r = progress({ ...base, shantenNow: 0, ukes: [eff], waitFactor: 1, pressure: mode === "riichi" ? 0.7 : 1 });
  return { ...r, value };
}

export function makeContext(game, kyoku, st, seat, rates = DEFAULT_RATES) {
  const seatWind = 27 + ((seat - kyoku.oya + 4) % 4);
  return {
    game, kyoku, st, seat, rates,
    seatWind,
    roundWind: 27 + Math.min(3, (kyoku.round / 4) | 0),
    dealer: seat === kyoku.oya,
    doraInd: st.doraInd.map((i) => i >> 2),
    doraTypes: st.doraInd.map((i) => doraOf(i >> 2)),
    visible: visibleCounts(st, seat),
    threats: threatsFor(st, seat),
  };
}

function oppValue(ctx, th) {
  const dealer = th.seat === ctx.kyoku.oya;
  let v = th.riichi ? (dealer ? 9000 : 6000) : dealer ? 6500 : 4500;
  let open = 0;
  for (const m of ctx.st.melds[th.seat]) for (const id of m.tiles) {
    if (ctx.doraTypes.includes(id >> 2)) open++;
    if (isRedId(id, ctx.game.aka)) open++;
  }
  v *= 1 + 0.3 * open;
  return v + ctx.kyoku.honba * 300;
}

function akaCount(ids, game) {
  return ids.reduce((s, id) => s + (isRedId(id, game.aka) ? 1 : 0), 0);
}

// 最終局で「この和了でトップ終了」になるか。なるなら打点より和了りやすさが大事になる
export function winEndsOnTop(ctx, points) {
  const { game, kyoku, st, seat } = ctx;
  if (!isAllLast(game, kyoku)) return false;
  const s = st.scores.slice();
  s[seat] += points + kyoku.honba * 300 + st.sticks * 1000;
  return s[seat] >= 30000 && rankOf(s, seat) === 1;
}
// トップで終わることの価値を点数に換算した目安
const TOP_BONUS = 8000;
// 親の立直や、南場のトップ目で、この打点未満なら危険牌は押さない（期待値モデルは甘く出やすい）
export const CHEAP_PUSH = 5200;

/** 3n+2枚の手から何を切るかを評価する。deep=true で1段先まで読む */
export function evaluateDiscards(ctx, { deep = false } = {}) {
  const { st, seat, game, kyoku, visible, threats } = ctx;
  const hand = st.hands[seat];
  const melds = st.melds[seat];
  const mc = melds.length;
  const counts = countsOf(hand);
  const closed = isClosed(melds);
  const unseen = Math.max(20, 136 - visible.reduce((s, x) => s + x, 0));
  const draws = Math.floor(st.wall / 4);
  const turn = st.rivers[seat].length + 1;
  const honbaPot = kyoku.honba * 300 + st.sticks * 1000;
  const meldIds = melds.flatMap((m) => m.tiles);
  const cands = [];

  for (let t = 0; t < 34; t++) {
    if (!counts[t]) continue;
    const same = hand.filter((id) => id >> 2 === t);
    const drop = same.find((id) => !isRedId(id, game.aka)) ?? same[0];
    const rest = hand.filter((id) => id !== drop);
    const c = counts.slice();
    c[t]--;
    const cctx = { ...ctx, aka: akaCount([...rest, ...meldIds], game) };
    const uk = ukeire(c, mc, visible);
    const d = threats.length ? tileDanger(st, threats, t, visible, ctx.doraTypes, ctx.rates) : { rate: 0, per: [] };
    const nowCost = d.per.reduce((s, p) => s + p.rate * oppValue(ctx, threats.find((x) => x.seat === p.seat)), 0);
    const base = { unseen, draws, turn, threats, speed: 1 };
    const cand = { t, tile: drop, shanten: uk.shanten, ukeire: uk.total, ukeireTiles: uk.tiles, danger: d.rate, dangerPer: d.per, nowCost };

    let dora = cctx.aka;
    for (const x of ctx.doraTypes) dora += c[x] + meldIds.filter((id) => id >> 2 === x).length;
    cand.dora = dora;

    // この先も押し続ける場合の危険
    const later = Math.min(draws, uk.shanten * 3 + 3);
    const futureCost = threats.reduce((s, th) => s + (1 - (1 - 0.06 * th.prob) ** later) * oppValue(ctx, th), 0);
    const settle = (pWin, value, pTenpai, stick) =>
      pWin * (value + honbaPot + (winEndsOnTop(ctx, value) ? TOP_BONUS : 0)) - nowCost - (1 - pWin) * futureCost - (1 - pWin) * stick +
      (draws > 0 ? 0.2 * (1 - pWin) * (pTenpai * 1500 - (1 - pTenpai) * 1000) : 0);

    if (uk.shanten === 0) {
      const modes = [];
      if (closed) {
        const canRiichi = st.scores[seat] >= 1000 && st.wall >= 4;
        for (const mode of canRiichi ? ["riichi", "dama"] : ["dama"]) {
          const tv = tenpaiValue(c, melds, visible, cctx, mode === "riichi");
          const o = tenpaiOutcome(tv, mode, base);
          const stick = mode === "riichi" ? 1000 : 0;
          // 相手が降りる分だけ被ツモ・放銃が減る利点を一定額で見込む
          const fear = mode === "riichi" && !threats.length ? 300 : 0;
          modes.push({ mode, ...o, ev: settle(o.pWin, o.value, 1, stick) + fear, tv });
        }
      } else {
        const tv = tenpaiValue(c, melds, visible, cctx, false);
        const o = tenpaiOutcome(tv, "open", base);
        modes.push({ mode: "open", ...o, ev: settle(o.pWin, o.value, 1, 0), tv });
      }
      modes.sort((a, b) => b.ev - a.ev);
      const best = modes[0];
      Object.assign(cand, { pWin: best.pWin, value: best.value, ev: best.ev, mode: best.mode, modes, waits: best.tv.waits, goodShape: best.tv.goodShape });
    } else {
      const s = Math.min(6, uk.shanten);
      const ukes = [6, 17, 36, 50, 60, 66, 70].slice(0, s + 1);
      ukes[s] = uk.total;
      const est = estimateHan(c, melds, cctx);
      let value = pointsForHan(est.han, ctx.dealer);
      if (!closed && est.yaku < 0.4) value *= 0.3; // 役が見えない副露手
      if (deep && s <= 3) {
        let wsum = 0, nsum = 0, vsum = 0, gsum = 0;
        for (const u of uk.tiles) {
          if (!u.n) continue;
          c[u.t]++;
          let best = null;
          for (let x = 0; x < 34; x++) {
            if (!c[x]) continue;
            c[x]--;
            if (shanten(c, mc) === s - 1) {
              const next = ukeire(c, mc, visible);
              if (!best || next.total > best.total) best = { x, total: next.total };
            }
            c[x]++;
          }
          if (best) {
            wsum += u.n * best.total;
            nsum += u.n;
            if (s === 1) {
              c[best.x]--;
              const tv = tenpaiValue(c, melds, visible, cctx, closed);
              const o = tv.tsumoN + tv.ronN;
              if (o) { vsum += u.n * ((tv.tsumoAvg * tv.tsumoN + tv.ronAvg * tv.ronN) / o); gsum += u.n; }
              c[best.x]++;
            }
          }
          c[u.t]--;
        }
        if (nsum) ukes[s - 1] = wsum / nsum;
        if (s === 1) value = gsum ? vsum / gsum : 0;
      }
      const openable = !closed || [31, 32, 33, ctx.roundWind, ctx.seatWind].some((y) => c[y] === 2);
      const o = progress({ ...base, shantenNow: s, ukes, waitFactor: 2, speed: openable ? 1.3 : 1.05 });
      Object.assign(cand, { pWin: o.pWin, pTenpai: o.pTenpai, value, ev: settle(o.pWin, value, o.pTenpai, 0) });
    }
    cands.push(cand);
  }
  return finalize(ctx, cands);
}

function finalize(ctx, cands) {
  const { threats } = ctx;
  const efficiency = [...cands].sort((a, b) => a.shanten - b.shanten || b.ukeire - a.ukeire || b.dora - a.dora)[0];
  // 向聴数を戻す打牌は、モデルの誤差を見込んで十分な差があるときだけ推奨する
  const margin = (c) => c.ev - (c.shanten > efficiency.shanten ? 700 : 0);
  const byEv = [...cands].sort((a, b) => margin(b) - margin(a) || a.shanten - b.shanten || b.ukeire - a.ukeire)[0];
  const safest = [...cands].sort((a, b) => a.danger - b.danger || a.shanten - b.shanten || b.ukeire - a.ukeire)[0];
  const endsGame = winEndsOnTop(ctx, byEv.value);
  const out = { cands, efficiency, safest, best: byEv, verdict: null, reasons: [], endsGame };
  if (!threats.length) return out;

  const push = [...cands].filter((c) => c.shanten === efficiency.shanten).sort((a, b) => b.ev - a.ev)[0];
  const fc = threats.reduce((s, th) => s + 0.015 * th.prob * oppValue(ctx, th), 0);
  const foldEV = -safest.nowCost - fc - 200;
  const diff = push.ev - foldEV;
  out.foldEV = foldEV;
  out.pushEV = push.ev;
  out.push = push;
  if (diff > 400) { out.verdict = "押し"; out.best = push; }
  else if (diff < -600) { out.verdict = "降り"; out.best = safest; }
  else {
    out.verdict = "微妙";
    const soft = [...cands].filter((c) => c.danger <= 0.05).sort((a, b) => b.ev - a.ev)[0];
    out.best = soft || push;
  }
  const vsDealer = threats.some((t) => t.riichi && t.seat === ctx.kyoku.oya);
  const guarding = ctx.kyoku.round >= 4 && rankOf(ctx.st.scores, ctx.seat) === 1 && threats.some((t) => t.riichi);
  const softer = cands.some((c) => c.shanten === push.shanten && c.danger < 0.05);
  if (!endsGame && diff < 200 && (vsDealer || guarding) && push.value < CHEAP_PUSH && push.danger >= 0.05 && !softer && safest.danger <= 0.01) {
    out.verdict = "降り";
    out.best = safest;
    out.cheapFold = vsDealer ? "親の立直に安い手" : "南場のトップ目で安い手";
  }
  const r = out.reasons;
  if (out.cheapFold) r.push(`${out.cheapFold}なので、危険牌は押さない`);
  r.push(push.shanten <= 0 ? "聴牌している" : `${push.shanten}向聴`);
  r.push(`打点の見込み 約${Math.round(push.value / 100) * 100}点`);
  if (push.shanten === 0) r.push(push.goodShape ? "良形の待ち" : "愚形の待ち");
  if (threats.some((t) => t.seat === ctx.kyoku.oya)) r.push("相手は親");
  r.push(`押す牌の放銃率の目安 ${(push.danger * 100).toFixed(1)}%`);
  r.push(`期待値の差 ${diff >= 0 ? "+" : ""}${Math.round(diff)}点`);
  return out;
}

// 副露しても役が残るか
function openYaku(c, melds, ctx) {
  const yk = [31, 32, 33, ctx.roundWind, ctx.seatWind];
  if (melds.some((m) => m.type !== "chi" && yk.includes(m.t)) || yk.some((y) => c[y] >= 3)) return "役牌";
  const tiles = [];
  for (const m of melds) tiles.push(...(m.type === "chi" ? [m.t, m.t + 1, m.t + 2] : [m.t, m.t, m.t]));
  for (let t = 0; t < 34; t++) for (let i = 0; i < c[t]; i++) tiles.push(t);
  const meldSimple = melds.every((m) => !isYaochu(m.t) && !(m.type === "chi" && (m.t % 9 === 6)));
  let yaochu = 0;
  for (let t = 0; t < 34; t++) if (isYaochu(t)) yaochu += c[t];
  if (meldSimple && yaochu <= 1) return "タンヤオ";
  for (let s = 0; s < 3; s++) if (tiles.filter((t) => t < 27 && ((t / 9) | 0) !== s).length <= 1) return "混一色";
  if (melds.every((m) => m.type !== "chi") && c.filter((n) => n >= 2).length + melds.length >= 4) return "対々和";
  if (yk.some((y) => c[y] === 2)) return "役牌（後付け）";
  // 三色・一通は、足りない牌が2枚以内なら役の目があるとみなす
  const have = new Set(tiles);
  const route = (starts) => {
    const need = starts.flatMap((t) => [t, t + 1, t + 2]);
    const outside = melds.filter((m) => !(m.type === "chi" && starts.includes(m.t))).length;
    return outside <= 1 ? need.filter((t) => !have.has(t)).length : 9;
  };
  for (let n = 0; n < 7; n++) {
    const miss = route([n, n + 9, n + 18]);
    if (miss <= 2) return miss ? "三色（未完成）" : "三色";
  }
  for (let s = 0; s < 3; s++) {
    const miss = route([s * 9, s * 9 + 3, s * 9 + 6]);
    if (miss <= 2) return miss ? "一気通貫（未完成）" : "一気通貫";
  }
  return null;
}

/** 他家の打牌に対して鳴くべきか。鳴けないときは null */
export function evaluateCall(ctx, tileId, from) {
  const { st, seat, visible, threats } = ctx;
  if (st.riichi[seat] || st.wall <= 0) return null;
  const t = tileId >> 2;
  const c = countsOf(st.hands[seat]);
  const melds = st.melds[seat];
  const options = [];
  if (c[t] >= 2) options.push({ type: "pon", use: [t, t], meld: { type: "pon", t } });
  if (from === (seat + 3) % 4 && t < 27) {
    const n = t % 9;
    for (const s of [n - 2, n - 1, n]) {
      if (s < 0 || s > 6) continue;
      const base = t - n + s;
      const use = [base, base + 1, base + 2].filter((x) => x !== t);
      if (use.length === 2 && use.every((x) => c[x] > 0)) options.push({ type: "chi", use, meld: { type: "chi", t: base } });
    }
  }
  if (!options.length) return null;
  const before = shanten(c, melds.length);
  const vis = visible.slice();
  for (const o of options) {
    const cc = c.slice();
    for (const u of o.use) cc[u]--;
    const ms = [...meldDefs(melds), o.meld];
    let best = null;
    for (let x = 0; x < 34; x++) {
      if (!cc[x] || x === t) continue;
      cc[x]--;
      const uk = ukeire(cc, ms.length, vis);
      if (!best || uk.shanten < best.shanten || (uk.shanten === best.shanten && uk.total > best.total)) {
        best = { x, shanten: uk.shanten, total: uk.total, yaku: openYaku(cc, ms, ctx), han: estimateHan(cc, ms, { ...ctx, aka: akaCount(st.hands[seat], ctx.game) }).han };
      }
      cc[x]++;
    }
    Object.assign(o, { after: best });
  }
  options.sort((a, b) => (a.after.yaku ? 0 : 1) - (b.after.yaku ? 0 : 1) || a.after.shanten - b.after.shanten || b.after.total - a.after.total);
  const top = options[0];
  const turn = st.rivers[seat].length + 1;
  let rec = "either", reason;
  const yakuhaiPon = top.type === "pon" && [31, 32, 33, ctx.roundWind, ctx.seatWind].includes(t);
  const suit = [0, 1, 2].find((s) => c.reduce((n, x, i) => n + (i >= 27 || ((i / 9) | 0) === s ? x : 0), 0) >= 9);
  const flushAdvances = () => {
    const only = (h) => h.map((x, i) => (i >= 27 || ((i / 9) | 0) === suit ? x : 0));
    const after = c.slice();
    for (const u of top.use) after[u]--;
    after[top.after.x]--;
    return standardShanten(only(after), melds.length + 1) < standardShanten(only(c), melds.length);
  };
  if (top.after.shanten >= before) {
    if (yakuhaiPon && standardShanten(c, melds.length) > top.after.shanten) reason = "七対子の形は崩れるが、面子手は進んで役が確定する";
    else if (top.after.yaku === "混一色" && suit !== undefined && flushAdvances()) reason = "混一色に向けては前進するが、手の進みは変わらない";
    else { rec = "pass"; reason = "鳴いても向聴数が進まない"; }
  }
  else if (!top.after.yaku) { rec = "pass"; reason = "鳴くと役がなくなる"; }
  else if (threats.length && top.after.shanten >= 2) { rec = "pass"; reason = "相手の攻めに対して手が遠いまま"; }
  else if (top.after.yaku.includes("未完成") || top.after.yaku.includes("後付け")) reason = `進むが、役（${top.after.yaku}）は条件付き`;
  else if (top.after.yaku === "役牌" || top.after.shanten === 0 || top.after.han >= 3 || turn >= 8) {
    rec = "call"; reason = `向聴数が進み、役（${top.after.yaku}）もある`;
  } else reason = "進むが打点は下がりやすい。場況しだい";
  return { rec, reason, before, options, top };
}
