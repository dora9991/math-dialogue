// 問題（詰将棋・次の一手）。読み込み、出す順番、成績、詰将棋の正誤。画面には触らない。
import { Position } from "../vendor/tsshogi.js";
import { grade, isDue } from "./stats.js";

const KEY = "shogi-karte.practice";
const cache = {};
export async function load(kind) { // "tsume" / "next"
  return (cache[kind] ||= await fetch(new URL(`../data/${kind}.json`, import.meta.url)).then((r) => { if (!r.ok) throw new Error("問題を読み込めませんでした。"); return r.json(); }));
}

let log;
export function records() { if (!log) { try { log = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { log = {}; } } return log; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(log)); } catch { /* 保存できない環境 */ } };

export function record(p, ok) {
  const r = (records()[p.id] ||= { first: ok });
  grade(r, ok); save();
}
/** バックアップからの読み込み。同じ問題は、多く解いているほうを残す */
export function mergeRecords(data) {
  const now = records();
  for (const [id, r] of Object.entries(data || {})) {
    if (!/^[tn][0-9a-z]+$/.test(id) || !r?.srs || !["step", "due", "tries", "hits"].every((k) => Number.isFinite(r.srs[k]))) continue;
    if (!now[id] || now[id].srs.tries < r.srs.tries) now[id] = { first: !!r.first, srs: { step: r.srs.step, due: r.srs.due, tries: r.srs.tries, hits: r.srs.hits } };
  }
  save();
}

/** 次に出す問題：復習の日が来たもの → まだ解いていないもの。なければ null */
export function pick(list, rec = records(), now = Date.now()) {
  const due = list.filter((p) => rec[p.id] && isDue(rec[p.id], now)).sort((a, b) => rec[a.id].srs.due - rec[b.id].srs.due);
  return due[0] || list.find((p) => !rec[p.id]) || null;
}
export function progress(list, rec = records()) {
  const seen = list.filter((p) => rec[p.id]);
  return { total: list.length, seen: seen.length, first: seen.filter((p) => rec[p.id].first).length };
}

/** 詰将棋の1手の判定："ok" / "notcheck"（王手でない）/ "wrong"。played は盤に反映する手 */
export function judgeTsume(p, step, pos, usi) {
  const ans = p.line[step], last = step === p.line.length - 1;
  if (usi === ans || (last && usi === p.alt)) return { result: "ok", played: usi };
  // 歩・角・飛の不成は、成と同じ手として扱う
  if (usi + "+" === ans && ["pawn", "bishop", "rook"].includes(pos.createMoveByUSI(usi)?.pieceType)) return { result: "ok", played: ans };
  const q = Position.newBySFEN(pos.sfen), mv = q.createMoveByUSI(usi);
  q.doMove(mv, { ignoreValidation: true });
  return { result: q.checked ? "wrong" : "notcheck", played: usi };
}
