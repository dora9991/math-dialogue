// 溜めた対局から傾向を出す。画面には触らない。
import { PHASES, TYPES, winOf, scoreFor, BLUNDER } from "./judge.js";

const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
export const resultOf = (g) => (!g.winner ? null : g.winner === "draw" ? "draw" : g.winner === g.side ? "win" : "lose");
export const gameLoss = (g) => avg(g.losses.filter((x) => x != null));
export const sortKey = (g) => g.date || g.addedAt;
export const MIN_GAMES = 5; // これ未満では「傾向」と呼ばない

/** 優勢（期待勝率80%以上）が2局面続いたあとに負けた */
export function isCollapse(g) {
  if (resultOf(g) !== "lose") return false;
  let run = 0;
  for (let i = 0; i < g.evals.length; i++) { run = winOf(scoreFor(g, g.side, i)) >= 0.8 ? run + 1 : 0; if (run >= 2) return true; }
  return false;
}

export function summarize(all) {
  const games = all.filter((g) => g.status === "done").sort((a, b) => (sortKey(a) < sortKey(b) ? -1 : 1));
  const decided = games.filter((g) => ["win", "lose"].includes(resultOf(g)));
  const mistakes = games.flatMap((g) => g.mistakes.map((m) => ({ g, m })));

  const phases = PHASES.map((name, p) => {
    const ls = games.flatMap((g) => g.losses.filter((x, i) => x != null && g.phases[i] === p));
    return { name, key: p, moves: ls.length, loss: avg(ls), count: mistakes.filter((x) => x.m.phase === p).length };
  });
  const types = Object.entries(TYPES)
    .map(([key, t]) => ({ key, ...t, count: mistakes.filter((x) => x.m.type === key).length }))
    .filter((t) => t.count).sort((a, b) => b.count - a.count);

  const group = (keyOf) => {
    const map = new Map();
    for (const g of games) { const k = keyOf(g); map.set(k, [...(map.get(k) || []), g]); }
    return [...map].map(([name, gs]) => ({
      name, games: gs.length, win: gs.filter((g) => resultOf(g) === "win").length,
      lose: gs.filter((g) => resultOf(g) === "lose").length, loss: avg(gs.map(gameLoss).filter((x) => x != null)),
    })).sort((a, b) => b.games - a.games);
  };

  return {
    games, mistakes, phases, types,
    win: decided.filter((g) => resultOf(g) === "win").length,
    lose: decided.filter((g) => resultOf(g) === "lose").length,
    loss: avg(games.map(gameLoss).filter((x) => x != null)),
    blunders: avg(games.map((g) => g.mistakes.filter((m) => m.loss >= BLUNDER).length)),
    collapses: games.filter(isCollapse),
    mine: group((g) => g.myOpening), versus: group((g) => g.opOpening),
  };
}

/** 所見（文章）。数が足りないものは書かない */
export function findings(s) {
  const out = [], pt = (x) => (x * 100).toFixed(1);
  if (s.games.length < MIN_GAMES) return out;
  const ph = s.phases.filter((p) => p.moves >= 30).sort((a, b) => b.loss - a.loss);
  if (ph.length >= 2 && ph[0].loss >= ph[ph.length - 1].loss * 1.3) {
    out.push({ text: `いちばん崩れやすいのは${ph[0].name}。1手あたり平均${pt(ph[0].loss)}ポイント下がっています（${ph[ph.length - 1].name}は${pt(ph[ph.length - 1].loss)}）。`, filter: { phase: ph[0].key } });
  }
  const t = s.types.filter((x) => x.key !== "other")[0];
  if (t && t.count >= 3) out.push({ text: `多いミスの型は「${t.name}」。${s.mistakes.length}回のうち${t.count}回です。`, filter: { type: t.key } });
  if (s.lose >= 3 && s.collapses.length) {
    out.push({ text: `負けた${s.lose}局のうち${s.collapses.length}局は、期待勝率80%以上の優勢からの逆転負けでした。`, filter: { collapse: true } });
  }
  if (s.games.length >= 10) {
    const k = Math.min(10, Math.floor(s.games.length / 2));
    const a = avg(s.games.slice(-k).map(gameLoss)), b = avg(s.games.slice(-2 * k, -k).map(gameLoss));
    if (Math.abs(a - b) >= 0.005) out.push({ text: `最近${k}局の1手平均ロスは${pt(a)}ポイント。その前の${k}局（${pt(b)}）より${a < b ? "良くなっています" : "増えています"}。` });
  }
  return out;
}

// ── 復習（次の一手）の間隔 ──
const STEPS = [1, 3, 7, 14, 30, 60];
const DAY = 86400000;
export const isDue = (m, now = Date.now()) => !m.srs || m.srs.due <= now;
export function grade(m, ok, now = Date.now()) {
  const step = ok ? Math.min((m.srs ? m.srs.step : -1) + 1, STEPS.length - 1) : -1;
  m.srs = { step, due: now + (ok ? STEPS[step] : 1) * DAY, tries: (m.srs?.tries || 0) + 1, hits: (m.srs?.hits || 0) + (ok ? 1 : 0) };
}
