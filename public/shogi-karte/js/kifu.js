// 棋譜の読み込み（KIF / KI2 / CSA / USI など）。画面には触らない。
import {
  detectRecordFormat, RecordFormatType as F, importKIF, importKI2, importCSA, importJKFString,
  Record, RecordMetadataKey as K, SpecialMoveType as S, Move, Color, Position, formatMove,
  getBlackPlayerName, getWhitePlayerName,
} from "../vendor/tsshogi.js";

const LOSE = new Set([S.RESIGN, S.MATE, S.TIMEOUT, S.FOUL_LOSE, S.LOSE_BY_DEFAULT]);
const WIN = new Set([S.FOUL_WIN, S.ENTERING_OF_KING, S.WIN_BY_DEFAULT, S.TRY]);
const DRAW = new Set([S.DRAW, S.REPETITION_DRAW, S.IMPASS, S.MAX_MOVES]);

export const INIT = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1";
export const other = (c) => (c === "black" ? "white" : "black");

function parseRecord(text) {
  switch (detectRecordFormat(text)) {
    case F.KIF: return importKIF(text);
    case F.KI2: return importKI2(text);
    case F.CSA: return importCSA(text);
    case F.JKF: return importJKFString(text);
    case F.USEN: return Record.newByUSEN(text);
    default: return Record.newByUSI(text);
  }
}

/** 勝った側："black" / "white" / "draw" / null（棋譜からは分からない） */
function findWinner(record, text) {
  const last = record.moves[record.moves.length - 1];
  const turn = record.position.color; // 最後の局面の手番
  if (last && !(last.move instanceof Move)) {
    if (LOSE.has(last.move.type)) return other(turn);
    if (WIN.has(last.move.type)) return turn;
    if (DRAW.has(last.move.type)) return "draw";
  }
  const m = text.match(/(先手|後手|下手|上手)の(反則)?勝ち/);
  if (m) return m[1] === "先手" || m[1] === "下手" ? "black" : "white";
  if (/千日手|持将棋/.test(text)) return "draw";
  return null;
}

function findDate(record) {
  const md = record.metadata;
  const s = md.getStandardMetadata(K.START_DATETIME) || md.getStandardMetadata(K.DATE) || "";
  const m = s.match(/(\d{4})[/\-年](\d{1,2})[/\-月](\d{1,2})(?:\D+(\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  const p = (x) => String(x).padStart(2, "0");
  return `${m[1]}-${p(m[2])}-${p(m[3])}` + (m[4] ? ` ${p(m[4])}:${m[5]}` : "");
}

function hash(s) {
  let a = 5381, b = 52711;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31) ^ c; }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}

/** 棋譜の文字列 → 保存する形。読めなければ Error を投げる */
export function parseKifu(raw) {
  const text = raw.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
  if (!text) throw new Error("棋譜が空です。");
  if (/^https?:\/\/\S+$/.test(text)) {
    throw new Error("URLからは読み込めません。棋譜そのもの（KIF形式など）をコピーして貼り付けてください。");
  }
  let record;
  try { record = parseRecord(text); } catch (e) { record = e; }
  if (!(record instanceof Record)) {
    throw new Error("棋譜を読み取れませんでした。" + (record && record.message ? `（${record.message}）` : ""));
  }
  record.goto(Number.MAX_SAFE_INTEGER);
  const moves = record.moves.filter((n) => n.move instanceof Move).map((n) => n.move.usi);
  if (!moves.length) throw new Error("指し手が見つかりませんでした。KIF・KI2・CSA形式の棋譜を貼り付けてください。");
  const init = record.initialPosition.sfen;
  const date = findDate(record);
  const black = getBlackPlayerName(record.metadata) || "先手";
  const white = getWhitePlayerName(record.metadata) || "後手";
  return makeGame({ date, black, white, init, moves, winner: findWinner(record, text) });
}

/** 対局の形にそろえる。番号は中身から決まるので、同じ対局は同じ番号になる */
export const makeGame = ({ date, black, white, init, moves, winner }) => ({ id: hash([init, moves.join(" "), date, black, white].join("|")), date, black, white, init, moves, winner });

/** 登録した自分の名前から、自分の側を推定（「名前 二段」のように段級が付いていてもよい） */
export function guessSide(game, myName) {
  const norm = (s) => s.normalize("NFKC").toLowerCase().trim();
  const me = norm(myName || "");
  if (!me) return null;
  const hit = (n) => { const x = norm(n); return x === me || (x.startsWith(me) && /^[\s(]/.test(x.slice(me.length))); };
  const b = hit(game.black), w = hit(game.white);
  return b === w ? null : b ? "black" : "white";
}

export function positionAt(game, ply, extra = []) {
  const pos = Position.newBySFEN(game.init);
  for (const usi of [...game.moves.slice(0, ply), ...extra]) {
    const mv = pos.createMoveByUSI(usi);
    if (!mv || !pos.doMove(mv, { ignoreValidation: true })) break;
  }
  return pos;
}

const mark = (c) => (c === Color.BLACK ? "☗" : "☖");

/** USI の指し手 → 「☗７六歩」 */
export function moveText(pos, usi) {
  const mv = pos.createMoveByUSI(usi);
  return mv ? mark(mv.color) + formatMove(pos, mv).replace(/^[☗☖▲△]/, "") : usi;
}

export function pvText(pos, pv, max = 7) {
  const p = pos.clone(), out = [];
  for (const usi of pv.slice(0, max)) {
    const mv = p.createMoveByUSI(usi);
    if (!mv) break;
    out.push(moveText(p, usi));
    if (!p.doMove(mv, { ignoreValidation: true })) break;
  }
  return out.join(" ");
}
