// 盤の表示と操作。position を渡すと描く。onMove を渡すと駒を動かせる。
import { Square, PieceType as T } from "../vendor/tsshogi.js";
import { esc, askChoice } from "./ui.js";

const CHAR = { pawn: "歩", lance: "香", knight: "桂", silver: "銀", gold: "金", bishop: "角", rook: "飛", king: "玉",
  promPawn: "と", promLance: "杏", promKnight: "圭", promSilver: "全", horse: "馬", dragon: "龍" };
const PRO = new Set([T.PROM_PAWN, T.PROM_LANCE, T.PROM_KNIGHT, T.PROM_SILVER, T.HORSE, T.DRAGON]);
const ORDER = [T.ROOK, T.BISHOP, T.GOLD, T.SILVER, T.KNIGHT, T.LANCE, T.PAWN];
const RANK = "一二三四五六七八九";

/** arrows: [{usi, label}]  view: 手前に置く側 */
export function drawBoard(el, { pos, view = "black", names = {}, last = null, arrows = [], onMove = null, tsume = false }) {
  let sel = null; // Square または 駒の種類
  const opp = view === "black" ? "white" : "black";
  const at = (row, col) => (view === "black" ? new Square(9 - col, row + 1) : new Square(col + 1, 9 - row));
  const center = (sq) => { const c = view === "black" ? 9 - sq.file : sq.file - 1, r = view === "black" ? sq.rank - 1 : 9 - sq.rank; return [c * 100 + 50, r * 110 + 55]; };
  const lastTo = last ? pos.board && Square.newByUSI(last.slice(2, 4)) : null;

  const hand = (color) => {
    if (tsume && color === opp) return '<div class="hand"><span class="sub">☖ 玉方の持ち駒：残り全部</span></div>';
    const h = pos.hand(color);
    const koma = ORDER.filter((t) => h.count(t)).map((t) =>
      `<button type="button" data-hand="${t}" data-color="${color}" class="${sel === t && color === pos.color ? "sel" : ""}" aria-label="持ち駒 ${CHAR[t]} ${h.count(t)}枚">${CHAR[t]}${h.count(t) > 1 ? `<sub>${h.count(t)}</sub>` : ""}</button>`).join("");
    return `<div class="hand"><span class="who">${color === "black" ? "☗" : "☖"}${esc(names[color] || "")}</span>${koma || '<span class="sub">持ち駒なし</span>'}</div>`;
  };

  const arrow = ({ usi, label }) => {
    const to = center(Square.newByUSI(usi.slice(2, 4)));
    const from = usi[1] === "*" ? null : center(Square.newByUSI(usi.slice(0, 2)));
    const body = from ? (() => {
      const len = Math.hypot(to[0] - from[0], to[1] - from[1]), k = (len - 34) / len;
      return `<line x1="${from[0]}" y1="${from[1]}" x2="${from[0] + (to[0] - from[0]) * k}" y2="${from[1] + (to[1] - from[1]) * k}" stroke="#1b64be" stroke-width="11" stroke-linecap="round" marker-end="url(#ah)" opacity=".75"/>`;
    })() : `<rect x="${to[0] - 44}" y="${to[1] - 49}" width="88" height="98" fill="none" stroke="#1b64be" stroke-width="8" opacity=".8"/>`;
    return body + `<circle cx="${to[0] + 30}" cy="${to[1] - 34}" r="20" fill="#1b64be"/><text x="${to[0] + 30}" y="${to[1] - 24}" text-anchor="middle">${label}</text>`;
  };

  function render() {
    let cells = "";
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
      const sq = at(r, c), p = pos.board.at(sq);
      const cls = [p && p.color !== view && "opp", p && PRO.has(p.type) && "pro", lastTo && lastTo.equals(sq) && "last", sel instanceof Square && sel.equals(sq) && "sel"].filter(Boolean).join(" ");
      cells += `<button type="button" data-sq="${sq.usi}" class="${cls}" aria-label="${sq.file}${RANK[sq.rank - 1]} ${p ? (p.color === "black" ? "先手" : "後手") + CHAR[p.type] : "空"}">${p ? CHAR[p.type] : ""}</button>`;
    }
    const files = Array.from({ length: 9 }, (_, c) => `<span>${at(0, c).file}</span>`).join("");
    el.innerHTML = `<div class="board">${hand(opp)}<div class="files" aria-hidden="true">${files}</div><div class="grid">${cells}${arrows.length ? `<svg viewBox="0 0 900 990" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="ah" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1b64be"/></marker></defs>${arrows.slice().reverse().map(arrow).join("")}</svg>` : ""}</div>${hand(view)}</div>`;
  }

  async function tap(target) {
    const mover = pos.color;
    if (target.dataset.hand) {
      if (target.dataset.color === mover) { sel = sel === target.dataset.hand ? null : target.dataset.hand; render(); }
      return;
    }
    const sq = Square.newByUSI(target.dataset.sq), p = pos.board.at(sq);
    if (p && p.color === mover) { sel = sel instanceof Square && sel.equals(sq) ? null : sq; render(); return; }
    if (!sel) return;
    const mv = pos.createMove(sel, sq);
    const plain = mv && pos.isValidMove(mv), pro = mv && mv.from instanceof Square ? mv.withPromote() : null;
    const canPro = pro && pos.isValidMove(pro);
    sel = null; render();
    if (plain && canPro) {
      const a = await askChoice("成りますか？", [["yes", "成る", true], ["no", "成らない"]]);
      if (a) onMove((a === "yes" ? pro : mv).usi);
    } else if (canPro) onMove(pro.usi);
    else if (plain) onMove(mv.usi);
  }
  el.onclick = onMove ? (e) => { const b = e.target.closest("button"); if (b) tap(b); } : null;
  render();
}
