// コンピュータとの対局のきまり。強さの段階・手の選び方・終局の判定。画面にもエンジンにも触らない。
import { Record, Position, Square, handPieceTypes, judgeJishogiDeclaration, JishogiDeclarationRule } from "../vendor/tsshogi.js";
import { winOf } from "./judge.js";
import { INIT, other } from "./kifu.js";

// limit=読む量、multipv=比べる候補の数、wobble=緩い手を選ぶ度合い（期待勝率の差。0なら最善手だけ）
export const LEVELS = [
  { name: "Lv1", note: "入門", limit: "depth 1", multipv: 12, wobble: 0.2 },
  { name: "Lv2", note: "入門", limit: "depth 1", multipv: 10, wobble: 0.11 },
  { name: "Lv3", note: "初級", limit: "depth 1", multipv: 8, wobble: 0.06 },
  { name: "Lv4", note: "初級", limit: "depth 2", multipv: 6, wobble: 0.045 },
  { name: "Lv5", note: "中級", limit: "depth 3", multipv: 6, wobble: 0.035 },
  { name: "Lv6", note: "中級", limit: "depth 4", multipv: 5, wobble: 0.025 },
  { name: "Lv7", note: "上級", limit: "depth 5", multipv: 5, wobble: 0.02 },
  { name: "Lv8", note: "上級", limit: "depth 6", multipv: 4, wobble: 0.015 },
  { name: "Lv9", note: "強豪", limit: "nodes 35000", multipv: 2, wobble: 0.008 },
  { name: "Lv10", note: "強豪", limit: "nodes 120000", multipv: 2, wobble: 0.004 },
  { name: "Lv11", note: "最強", limit: "nodes 400000", multipv: 1, wobble: 0 },
  { name: "Lv12", note: "全力・約3秒", limit: "movetime 3000", multipv: 1, wobble: 0 },
];
/** 序盤は、強い段階でも互角の手から散らして、毎回ちがう将棋にする */
export const settingOf = (lv, ply) => (ply < 12 && !LEVELS[lv].wobble ? { ...LEVELS[lv], multipv: 4, wobble: 0.01 } : LEVELS[lv]);

/** 候補の中から指す手を選ぶ。勝率の差が小さい手ほど選ばれやすい */
export function choose(lines, wobble, rnd = Math.random) {
  const c = lines.filter((x) => x.pv[0]);
  if (!c.length) return null;
  if (!wobble || c[0].mate > 0) return c[0].pv[0]; // 詰みが見えたら逃さない
  const w = c.map((x) => Math.exp(-Math.max(0, winOf(c[0]) - winOf(x)) / wobble));
  let r = rnd() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < c.length; i++) if ((r -= w[i]) <= 0) return c[i].pv[0];
  return c[0].pv[0];
}

/** 手番側に合法手が1つでもあるか */
export function hasMove(pos) {
  const ok = (m) => m && (pos.isValidMove(m) || (m.from instanceof Square && pos.isValidMove(m.withPromote())));
  for (const from of Square.all) if (pos.board.at(from)?.color === pos.color) for (const to of Square.all) if (ok(pos.createMove(from, to))) return true;
  for (const t of handPieceTypes) if (pos.hand(pos.color).count(t)) for (const to of Square.all) if (ok(pos.createMove(t, to))) return true;
  return false;
}

/** 指し手の列から局面を作る。指せない手がまじっていたら null */
export function replay(moves) {
  const rec = new Record(Position.newBySFEN(INIT));
  for (const u of moves) { const m = rec.position.createMoveByUSI(u); if (!m || !rec.append(m)) return null; }
  return rec;
}

/** 終局していれば { winner, why }。続いていれば null */
export function ending(rec) {
  const pos = rec.position;
  if (!hasMove(pos)) return { winner: other(pos.color), why: "詰み" };
  if (rec.repetition) {
    const p = rec.perpetualCheck; // 王手を続けた側（反則負け）
    return p ? { winner: other(p), why: "連続王手の千日手" } : { winner: "draw", why: "千日手" };
  }
  return null;
}
/** 手番側が入玉宣言で勝てるか（27点法） */
export const canDeclare = (pos) => judgeJishogiDeclaration(JishogiDeclarationRule.GENERAL27, pos, pos.color) === "win";
