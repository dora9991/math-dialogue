// 1半荘を自分の視点で解析して、局ごとの記録と「気になる局面」を作る
import { initState, applyEvent, snapshot, visibleCounts } from "./replay.js";
import { makeContext, evaluateDiscards, evaluateCall, estimateHan } from "./evaluate.js";
import { classify, isGenbutsu, sujiTrap, DEFAULT_RATES } from "./danger.js";
import { shanten, ukeire } from "./shanten.js";
import { rankOf, isAllLast, roundName } from "./situation.js";
import { countsOf, tileName, isRedId } from "./tiles.js";

export const YAKU_NAMES = ["門前清自摸和", "立直", "一発", "槍槓", "嶺上開花", "海底摸月", "河底撈魚", "平和", "断幺九", "一盃口",
  "自風 東", "自風 南", "自風 西", "自風 北", "場風 東", "場風 南", "場風 西", "場風 北", "役牌 白", "役牌 發", "役牌 中",
  "両立直", "七対子", "混全帯幺九", "一気通貫", "三色同順", "三色同刻", "三槓子", "対々和", "三暗刻", "小三元", "混老頭",
  "二盃口", "純全帯幺九", "混一色", "清一色", "人和", "天和", "地和", "大三元", "四暗刻", "四暗刻単騎", "字一色", "緑一色",
  "清老頭", "九蓮宝燈", "純正九蓮宝燈", "国士無双", "国士無双13面", "大四喜", "小四喜", "四槓子", "ドラ", "裏ドラ", "赤ドラ"];

export function gameDate(id) {
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(id || "");
  return m ? `${m[1]}-${m[2]}-${m[3]}` : "";
}

/** 局の打牌・鳴きの場面を順に列挙する（解析と局面検討の両方で使う） */
export function decisionPoints(kyoku, me) {
  const st = initState(kyoku);
  const points = [];
  const ev = kyoku.events;
  for (let i = 0; i < ev.length; i++) {
    const e = ev[i];
    if (e.type === "discard" && e.p === me && !st.riichi[me]) {
      const declared = ev[i - 1]?.type === "riichi" && ev[i - 1].p === me;
      points.push({ kind: "discard", index: i, state: snapshot(st), tile: e.tile, riichi: declared });
    }
    applyEvent(st, e);
    if (e.type === "discard" && e.p !== me) {
      let j = i + 1;
      while (ev[j] && (ev[j].type === "riichi" || ev[j].type === "dora")) j++;
      const next = ev[j];
      const took = next?.type === "call" && next.meld.called === e.tile;
      const ronned = !next && kyoku.agari.length;
      if (!ronned) {
        // 立直宣言牌への鳴きは、相手の立直がかかった状態で判断する
        const state = snapshot(st);
        if (ev[i + 1]?.type === "riichi" && ev[i + 1].step === 2) {
          state.riichi[e.p] = { turn: state.rivers[e.p].length };
          state.scores[e.p] -= 1000;
          state.sticks++;
        }
        points.push({
          kind: "call", index: i, state, tile: e.tile, from: e.p,
          actual: took && next.p === me ? next.meld.type : null,
          preempted: took && next.p !== me && next.meld.type !== "chi",
        });
      }
    }
  }
  return { points, final: st };
}

export function analyzeGame(game, me, rates = DEFAULT_RATES) {
  const records = [], flags = [], empirical = {};
  const stat = { turns: 0, effChecked: 0, effMatch: 0, effLoss: 0, pushSpots: 0, pushAgree: 0, over: 0, under: 0,
    callSpots: 0, callAgree: 0, tenpaiSpots: 0, tenpaiAgree: 0, facing: 0, genbutsuCut: 0, riskCut: 0, riskSum: 0 };

  game.kyokus.forEach((kyoku, ki) => {
    const { points, final } = decisionPoints(kyoku, me);
    // 放銃した牌が片筋だったか、手に安全な牌があったかを添える
    const dealNote = (pts, deal, q) => {
      const last = pts.filter((x) => x.kind === "discard").pop();
      if (!last || !final.riichi[q] || (last.tile >> 2) !== (deal.winTile >> 2)) return "";
      if (!last.state.riichi[q]) return "";
      const trap = sujiTrap(last.state, q, last.tile >> 2);
      const safe = last.state.hands[me].map((id) => id >> 2).find((x) => isGenbutsu(last.state, q, x));
      return (trap ? `。${trap}` : "") + (safe !== undefined ? `。手に現物の${tileName(safe)}がありました` : "");
    };
    const flag = (p, kind, severity, text) => flags.push({ gameId: game.id, kyoku: ki, index: p.index, kind, severity, text });
    let riichiInfo = null;
    let firstShanten = null;
    let call1 = null;
    const trapOf = (st, t, who) => who.map((q) => sujiTrap(st, q, t)).find(Boolean);

    for (const p of points) {
      const ctx = makeContext(game, kyoku, p.state, me, rates);
      if (p.kind === "call") {
        if (p.preempted) continue;
        const r = evaluateCall(ctx, p.tile, p.from);
        if (!r || r.rec === "either") continue;
        const did = !!p.actual && p.actual !== "daiminkan";
        stat.callSpots++;
        if ((r.rec === "call") === did) stat.callAgree++;
        else if (did) flag(p, "鳴き", 900, `${tileName(p.tile >> 2)}を鳴いた：${r.reason}`);
        else flag(p, "鳴き", 700, `${tileName(p.tile >> 2)}をスルー：${r.reason}`);
        continue;
      }

      const res = evaluateDiscards(ctx);
      const t = p.tile >> 2;
      const chosen = res.cands.find((c) => c.t === t);
      stat.turns++;
      const open = p.state.melds[me].filter((m) => m.type !== "ankan");
      if (!call1 && open.length === 1) {
        // 1回目の鳴きの直後：手の遠さと打点を記録する
        const c = countsOf(p.state.hands[me]);
        c[t]--;
        const meldIds = p.state.melds[me].flatMap((m) => m.tiles);
        const aka = [...p.state.hands[me], ...meldIds].filter((id) => isRedId(id, game.aka)).length;
        const han = estimateHan(c, p.state.melds[me], { ...ctx, aka }).han;
        call1 = { far: chosen.shanten >= 2, cheap: han < 2.5 };
        const dealerLast = kyoku.oya === me && isAllLast(game, kyoku);
        if (call1.far && call1.cheap && !dealerLast && !flags.some((f) => f.kind === "鳴き" && f.kyoku === ki)) flag(p, "鳴き", 800, `遠くて安い鳴き（鳴いて${chosen.shanten}向聴・約${Math.max(1, Math.round(han))}翻）`);
      }
      if (p.riichi) {
        const c = countsOf(p.state.hands[me]);
        c[t]--;
        const u = ukeire(c, p.state.melds[me].length, ctx.visible);
        const theoretical = u.tiles.reduce((s, x) => s + 4 - c[x.t], 0);
        riichiInfo = {
          turn: p.state.rivers[me].length + 1,
          first: !p.state.riichi.some(Boolean),
          good: theoretical >= 5,
          live: u.total,
        };
      }

      if (ctx.threats.some((x) => x.riichi)) {
        stat.facing++;
        if (chosen.danger === 0) stat.genbutsuCut++;
        else { stat.riskCut++; stat.riskSum += chosen.danger; }
      }

      const loss = chosen.ev < res.best.ev ? res.best.ev - chosen.ev : 0;
      if (!ctx.threats.length) {
        stat.effChecked++;
        const back = chosen.shanten - res.efficiency.shanten;
        const ukeLoss = back > 0 ? res.efficiency.ukeire : res.efficiency.ukeire - chosen.ukeire;
        if (back <= 0 && ukeLoss <= 0) stat.effMatch++;
        else {
          stat.effLoss += Math.max(0, ukeLoss);
          const alt = [res.best, res.efficiency].find((a) => a.ev > chosen.ev + 200 && (a.shanten < chosen.shanten || (a.shanten === chosen.shanten && a.ukeire - chosen.ukeire >= 6)));
          if (alt && !(res.endsGame && res.best.shanten === 0 && chosen.shanten > 0)) {
            flag(p, "牌効率", alt.ev - chosen.ev, alt.shanten < chosen.shanten
              ? `${tileName(alt.t)}切りなら${alt.shanten === 0 ? "聴牌" : alt.shanten + "向聴"}でした（実戦は${tileName(t)}切り）`
              : `${tileName(t)}切り → ${tileName(alt.t)}切りが有力（受け入れ ${chosen.ukeire}枚 → ${alt.ukeire}枚${back > 0 ? "・向聴戻し" : ""}）`);
          }
        }
      } else if (res.verdict !== "微妙") {
        stat.pushSpots++;
        const safer = res.safest.danger + 0.03 < chosen.danger;
        if (res.verdict === "降り" && chosen.danger >= 0.05 && safer) {
          stat.over++;
          const trap = trapOf(p.state, t, ctx.threats.filter((x) => x.riichi).map((x) => x.seat));
          const why = res.cheapFold ? `${res.cheapFold}。` : "";
          flag(p, "押し引き", loss + (res.cheapFold ? 5000 : 500), `${why}降り推奨の場面で${tileName(t)}（放銃率目安${(chosen.danger * 100).toFixed(0)}%）。安全なのは${tileName(res.safest.t)}${trap ? "。" + trap : ""}`);
        } else if (res.verdict === "押し" && chosen.shanten > res.push.shanten && loss > 600) {
          stat.under++;
          flag(p, "押し引き", loss, `押せる場面で${tileName(t)}切り（手を崩した）。${tileName(res.push.t)}で前に出られる`);
        } else stat.pushAgree++;
      }

      if (res.endsGame && res.best.shanten === 0 && chosen.shanten > 0) {
        flag(p, "点数状況", 20000, `最終局：和了ればトップで終了。${tileName(res.best.t)}切りで聴牌だった（実戦は${tileName(t)}切り）`);
      }

      if (chosen.shanten === 0 && chosen.modes && p.state.melds[me].every((m) => m.type === "ankan")) {
        const did = p.riichi ? "riichi" : "dama";
        const riichiEv = chosen.modes.find((m) => m.mode === "riichi");
        const damaEv = chosen.modes.find((m) => m.mode === "dama");
        if (riichiEv && damaEv) {
          stat.tenpaiSpots++;
          const rec = riichiEv.ev >= damaEv.ev ? "riichi" : "dama";
          if (rec === did || Math.abs(riichiEv.ev - damaEv.ev) < 300) stat.tenpaiAgree++;
          else flag(p, "聴牌判断", Math.abs(riichiEv.ev - damaEv.ev), rec === "riichi" ? "ダマにしたが立直が有力" : "立直したがダマが有力");
        }
      }
    }

    // 局の結果
    const win = kyoku.agari.find((a) => a.who === me);
    const deal = kyoku.agari.find((a) => a.from === me && a.who !== me);
    const tsumoHit = kyoku.agari.find((a) => a.who === a.from && a.who !== me);
    const myMelds = final.melds[me];
    const open = myMelds.filter((m) => m.type !== "ankan").length;
    let delta = 0;
    for (const a of kyoku.agari) delta += a.deltas[me];
    if (kyoku.ryuukyoku) delta += kyoku.ryuukyoku.deltas[me];
    if (final.riichi[me]) delta -= 1000;

    const start = initState(kyoku);
    firstShanten = shanten(countsOf(start.hands[me]), 0);
    const turns = final.rivers[me].length;
    const rec = {
      gameId: game.id, kyoku: ki, round: kyoku.round, name: roundName(kyoku.round) + (kyoku.honba ? ` ${kyoku.honba}本場` : ""),
      dealer: kyoku.oya === me, rank: rankOf(kyoku.scores, me), allLast: isAllLast(game, kyoku), haipai: firstShanten,
      turns, open, called: open > 0, call1, riichi: !!final.riichi[me], riichiInfo,
      facedRiichi: [0, 1, 2, 3].some((q) => q !== me && final.riichi[q]),
      won: !!win, dealt: !!deal, tsumoHit: !!tsumoHit, draw: !!kyoku.ryuukyoku, delta,
    };
    if (win) {
      const names = win.yaku.filter((y) => y.han > 0).map((y) => YAKU_NAMES[y.id]);
      Object.assign(rec, {
        winTsumo: win.who === win.from, winPoints: win.points, winTurn: turns + (win.who === win.from ? 1 : 0),
        winStyle: final.riichi[me] ? "立直" : open ? "副露" : "ダマ",
        yaku: [...names, ...win.yakuman.map((y) => YAKU_NAMES[y])],
        ippatsu: win.yaku.some((y) => y.id === 2),
        ura: win.yaku.some((y) => y.id === 53 && y.han > 0),
      });
    }
    if (deal) {
      const q = deal.who;
      const c = countsOf(final.hands[me]);
      rec.dealPoints = deal.points;
      rec.dealTo = final.riichi[q] ? "立直" : final.melds[q].some((m) => m.type !== "ankan") ? "副露" : "ダマ";
      rec.dealWhile = final.riichi[me] ? "立直中" : open ? "副露中" : "門前";
      rec.dealShanten = c.reduce((s, x) => s + x, 0) % 3 === 1 ? shanten(c, myMelds.length) : null;
      const last = points.filter((p) => p.kind === "discard").pop();
      flags.push({ gameId: game.id, kyoku: ki, index: last ? last.index : 0, kind: "放銃", severity: deal.points, text: `${deal.points}点を${rec.dealTo}に放銃${dealNote(points, deal, q)}` });
    }
    if (kyoku.ryuukyoku && kyoku.ryuukyoku.type === "") rec.tenpaiAtDraw = !!kyoku.ryuukyoku.hands[me];
    records.push(rec);
    collectEmpirical(kyoku, empirical);
  });

  let placement = null, score = null;
  if (game.final) { score = game.final[me]; placement = rankOf(game.final, me); }
  return { records, flags, stat, empirical, game: { id: game.id, date: gameDate(game.id), placement, score, name: game.names[me] } };
}

// 読み込んだ牌譜から、立直に対する実際の放銃率を数える（全員の打牌が対象）
export function collectEmpirical(kyoku, out) {
  const st = initState(kyoku);
  const ev = kyoku.events;
  let lastDiscardIndex = -1;
  for (let i = 0; i < ev.length; i++) if (ev[i].type === "discard") lastDiscardIndex = i;
  for (let i = 0; i < ev.length; i++) {
    const e = ev[i];
    if (e.type === "discard" && !st.riichi[e.p]) {
      const visible = visibleCounts(st, e.p);
      for (let q = 0; q < 4; q++) {
        if (q === e.p || !st.riichi[q]) continue;
        const { cls } = classify(st, q, e.tile >> 2, visible);
        const slot = (out[cls] ||= [0, 0]);
        slot[0]++;
        if (i === lastDiscardIndex && kyoku.agari.some((a) => a.who === q && a.from === e.p)) slot[1]++;
      }
    }
    applyEvent(st, e);
  }
}
