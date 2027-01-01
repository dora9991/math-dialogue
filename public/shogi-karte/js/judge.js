// 判定と分類。「何を悪手と呼ぶか」「型をどう決めるか」は全部ここ。画面にもエンジンにも触らない。
import { PieceType as T, Square } from "../vendor/tsshogi.js";
import { positionAt, other } from "./kifu.js";

// 評価値 → 期待勝率（0〜1）。将棋ソフトで広く使われる換算（600点で約73%）
export function winOf(s) {
  if (!s) return null;
  if (s.mate != null) return s.mate > 0 ? 1 : 0;
  return 1 / (1 + Math.exp(-s.cp / 600));
}

export const BLUNDER = 0.2; // 期待勝率が20ポイント以上下がったら「悪手」
export const DUBIOUS = 0.1; // 10ポイント以上で「疑問手」
export const gradeOf = (loss) => (loss >= BLUNDER ? "悪手" : "疑問手");

export const PHASES = ["序盤", "中盤", "終盤"];
export const TYPES = {
  missmate: { name: "詰みを逃した", hint: "相手玉に詰みがあったのに、別の手を指した" },
  mated: { name: "自玉の詰みを見落とした", hint: "指した手のあと、自分の玉が詰む形になった" },
  drop: { name: "駒損を見落とした", hint: "指した手のあと、読み筋どおりに進むと駒を損する" },
  missgain: { name: "駒得を逃した", hint: "最善手なら駒を得する変化があった" },
  defend: { name: "受けるべき所で受けなかった", hint: "最善手は自玉のまわりの手だったが、別の方面を指した" },
  attack: { name: "攻めるべき所で攻めなかった", hint: "最善手は攻めの手だったが、ゆるめた" },
  other: { name: "形・方針のちがい", hint: "上のどれにも当てはまらない" },
};

const VALUE = {
  [T.PAWN]: 1, [T.LANCE]: 3, [T.KNIGHT]: 4, [T.SILVER]: 5, [T.GOLD]: 6, [T.BISHOP]: 8, [T.ROOK]: 10, [T.KING]: 0,
  [T.PROM_PAWN]: 5, [T.PROM_LANCE]: 5, [T.PROM_KNIGHT]: 5, [T.PROM_SILVER]: 6, [T.HORSE]: 11, [T.DRAGON]: 13,
};
const PROMOTED = new Set([T.PROM_PAWN, T.PROM_LANCE, T.PROM_KNIGHT, T.PROM_SILVER, T.HORSE, T.DRAGON]);

function material(pos, side) {
  let v = 0;
  for (const sq of pos.board.listNonEmptySquares()) {
    const p = pos.board.at(sq);
    v += (p.color === side ? 1 : -1) * VALUE[p.type];
  }
  for (const c of [side, other(side)]) pos.hand(c).forEach((t, n) => { v += (c === side ? 1 : -1) * VALUE[t] * n; });
  return v;
}

/** 読み筋を plies 手進めたときの、side から見た駒の損得 */
function swing(pos, line, side, plies) {
  const p = pos.clone(), base = material(p, side);
  for (const usi of line.slice(0, plies)) {
    const mv = p.createMoveByUSI(usi);
    if (!mv || !p.doMove(mv, { ignoreValidation: true })) break;
  }
  return material(p, side) - base;
}

/** 序盤＝大きな駒の取り合いが始まる前（30手まで）／終盤＝成駒や金銀飛の持ち駒が増えたあと。目安の区分 */
export function phaseOf(pos, ply) {
  let taken = 0, promoted = 0;
  for (const c of ["black", "white"]) pos.hand(c).forEach((t, n) => { if (t !== T.PAWN && t !== T.BISHOP) taken += n; });
  for (const sq of pos.board.listNonEmptySquares()) if (PROMOTED.has(pos.board.at(sq).type)) promoted++;
  if (taken >= 3 || promoted >= 2) return 2;
  return ply < 30 && taken === 0 && promoted === 0 ? 0 : 1;
}

export function phasesOf(game) {
  const out = []; let now = 0;
  for (let i = 0; i < game.moves.length; i++) { now = Math.max(now, phaseOf(positionAt(game, i), i)); out.push(now); }
  return out; // 一度終盤に入ったら戻らない
}

function direction(pos, usi, side) {
  const mv = pos.createMoveByUSI(usi);
  if (!mv) return "none";
  if (mv.pieceType === T.KING) return "defend";
  const rank = side === "black" ? mv.to.rank : 10 - mv.to.rank;
  const dist = (c) => { const k = pos.board.findKing(c); return k ? Math.max(Math.abs(k.file - mv.to.file), Math.abs(k.rank - mv.to.rank)) : 9; };
  const after = pos.clone(); after.doMove(mv, { ignoreValidation: true });
  if (after.checked || rank <= 3 || dist(other(side)) <= 2) return "attack";
  return dist(side) <= 2 ? "defend" : "none";
}

/**
 * 悪手の型。before=最善手の評価、after=指した後の評価（どちらも自分から見た値）
 * bestPv は最善手から始まる読み筋、replyPv は指した手のあとの相手の手から始まる読み筋
 */
export function classify({ pos, side, played, before, after, bestPv, replyPv }) {
  if (before.mate > 0 && !(after.mate > 0)) return "missmate";
  if (after.mate != null && after.mate <= 0 && !(before.mate != null && before.mate <= 0)) return "mated";
  const mine = swing(pos, [played, ...replyPv], side, 6);
  const best = swing(pos, bestPv, side, 6);
  if (best - mine >= 3) return mine <= -2 ? "drop" : "missgain";
  const a = direction(pos, bestPv[0], side), b = direction(pos, played, side);
  if (a === "defend" && b !== "defend") return "defend";
  if (a === "attack" && b !== "attack") return "attack";
  return "other";
}

/** 飛車の位置から戦法を見る（30手目まで）。自陣にいる飛車が5〜8筋に振られたら振り飛車 */
export function openingOf(game, side) {
  if (!game.init.startsWith("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b")) return "駒落ち・途中図";
  const names = { 5: "中飛車", 6: "四間飛車", 7: "三間飛車", 8: "向かい飛車" };
  for (let i = 1; i <= Math.min(30, game.moves.length); i++) {
    const pos = positionAt(game, i);
    for (const sq of Square.all) {
      const p = pos.board.at(sq);
      if (!p || p.type !== T.ROOK || p.color !== side) continue;
      const file = side === "black" ? sq.file : 10 - sq.file, rank = side === "black" ? sq.rank : 10 - sq.rank;
      if (rank >= 8 && names[file]) return names[file];
    }
  }
  return "居飛車";
}

export const flip = (s) => (s && s.mate != null ? { mate: s.mate === 0 ? 0.5 : -s.mate } : s ? { cp: -s.cp } : s);

/** i手目の局面の評価を、side から見た値にする。evals は手番側から見た値で持つ */
export function scoreFor(game, side, i) {
  const e = game.evals[i];
  if (!e) return null;
  const turn = (game.init.split(" ")[1] === "b") === (i % 2 === 0) ? "black" : "white";
  return turn === side ? { cp: e.cp, mate: e.mate } : flip(e);
}

export const isMyTurn = (game, i) => ((game.init.split(" ")[1] === "b") === (i % 2 === 0) ? "black" : "white") === game.side;

/** 自分の手ごとの、期待勝率の下がり幅（相手の手は null） */
export function lossesOf(game) {
  return game.moves.map((usi, i) => {
    if (!isMyTurn(game, i)) return null;
    const e = game.evals[i];
    if (!e || !game.evals[i + 1]) return null;
    if (e.pv && e.pv[0] === usi) return 0;
    return Math.max(0, winOf(scoreFor(game, game.side, i)) - winOf(scoreFor(game, game.side, i + 1)));
  });
}
