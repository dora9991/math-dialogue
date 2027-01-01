// 1局まるごとの解析。途中でやめても、続きから再開できる。
import { think } from "./engine.js";
import { positionAt } from "./kifu.js";
import { classify, DUBIOUS, isMyTurn, lossesOf, openingOf, phasesOf, scoreFor, winOf } from "./judge.js";

export const SPEEDS = { fast: { name: "はやい", ms: 300 }, normal: { name: "ふつう", ms: 800 }, deep: { name: "じっくり", ms: 2000 } };

const slim = ({ cp, mate, pv, depth }) => ({ cp, mate, depth, pv: pv.slice(0, 12) });

export async function analyzeGame(game, { speed, onProgress, save, aborted }) {
  const ms = SPEEDS[speed].ms, n = game.moves.length;
  const look = async (i, t, multipv) => {
    const r = await think({ init: game.init, moves: game.moves.slice(0, i), ms: t, multipv }).done;
    return r.map(slim);
  };
  game.evals ||= []; game.deep ||= {};
  // 1周目：全部の局面をざっと見る
  for (let i = game.evals.length; i <= n; i++) {
    if (aborted()) return false;
    game.evals[i] = (await look(i, ms, 1))[0];
    onProgress((i + 1) / (n + 1) * 0.8);
    if (i % 10 === 9) await save();
  }
  // 2周目：勝率が大きく動いた自分の手だけ、長めに読み直して確かめる
  const suspects = lossesOf(game).map((l, i) => [l, i]).filter(([l]) => l >= DUBIOUS * 0.8).map(([, i]) => i);
  for (const [k, i] of suspects.entries()) {
    if (aborted()) return false;
    if (!game.deep[i]) {
      const cands = await look(i, ms * 3, 3);
      game.evals[i] = cands[0];
      game.evals[i + 1] = (await look(i + 1, ms * 3, 1))[0];
      game.deep[i] = cands;
      await save();
    }
    onProgress(0.8 + 0.2 * (k + 1) / suspects.length);
  }
  finish(game);
  await save();
  return true;
}

/** 読み終えた評価値から、ロス・段階・悪手の型をまとめる（エンジンは使わない） */
export function finish(game) {
  const old = new Map((game.mistakes || []).map((m) => [m.ply, m.srs]));
  game.losses = lossesOf(game);
  game.phases = phasesOf(game);
  game.myOpening = openingOf(game, game.side);
  game.opOpening = openingOf(game, game.side === "black" ? "white" : "black");
  game.mistakes = [];
  game.losses.forEach((loss, i) => {
    if (loss == null || loss < DUBIOUS || !game.deep[i]?.[0]?.pv[0] || !isMyTurn(game, i)) return; // 最善が入玉宣言の局面は、比べる手がないので外す
    const before = scoreFor(game, game.side, i), after = scoreFor(game, game.side, i + 1);
    const type = classify({
      pos: positionAt(game, i), side: game.side, played: game.moves[i], before, after,
      bestPv: game.deep[i][0].pv, replyPv: game.evals[i + 1].pv,
    });
    const m = { ply: i, loss, type, phase: game.phases[i], before: winOf(before), after: winOf(after), cands: game.deep[i] };
    if (old.get(i)) m.srs = old.get(i);
    game.mistakes.push(m);
  });
  game.status = "done";
}
