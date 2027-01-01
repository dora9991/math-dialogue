// 強さの段階どうしを戦わせて、番号の大きいほうが強いことを確かめる（段位との対応を測るものではない）
// 使い方: node shogi-karte/tools/level-match.mjs <エンジンのフォルダ> <段階A> <段階B> <局数> <秒>   段階は1〜12
import { createRequire } from "node:module";
import path from "node:path";
const [dir, a, b, n, sec] = process.argv.slice(2), require = createRequire(import.meta.url);
const A = (f) => import(new URL(`../../public/shogi-karte/js/${f}`, import.meta.url));
const { settingOf, choose, replay, ending } = await A("play.js"), { parseInfo } = await A("engine.js"), { INIT } = await A("kifu.js");
const y = await require(path.resolve(dir))(); let on = null; y.addMessageListener((l) => on && on(l));
const ask = (cmd, until) => new Promise((ok) => { on = (l) => { if (l.startsWith(until)) { on = null; ok(); } }; y.postMessage(cmd); });
await ask("usi", "usiok");
for (const o of ["Threads value 1", "USI_Hash value 32", "BookFile value no_book", "PvInterval value 0", "ResignValue value 99999"]) y.postMessage("setoption name " + o);
await ask("isready", "readyok");
const think = (moves, s) => new Promise((ok) => {
  const m = new Map(); on = (l) => { const x = parseInfo(l); if (x) m.set(x.rank, x); else if (l.startsWith("bestmove")) { on = null; if (l.startsWith("bestmove win")) ok("win"); else ok([...m.values()].sort((p, q) => p.rank - q.rank)); } };
  y.postMessage(`setoption name MultiPV value ${s.multipv}`); y.postMessage(`position sfen ${INIT}` + (moves.length ? " moves " + moves.join(" ") : "")); y.postMessage("go " + s.limit);
});
const end = Date.now() + sec * 1000; let w = 0, l = 0, d = 0;
for (let g = 0; g < n && Date.now() < end; g++) {
  y.postMessage("usinewgame"); const moves = [], aBlack = g % 2 === 0; let over = null;
  while (!over && moves.length < 300) {
    const black = moves.length % 2 === 0, s = settingOf((black === aBlack ? a : b) - 1, moves.length), lines = await think(moves, s);
    if (lines === "win") { over = { winner: black ? "black" : "white" }; break; } // 入玉宣言
    const u = choose(lines, s.wobble);
    if (!u) { over = { winner: black ? "white" : "black" }; break; }
    moves.push(u); over = ending(replay(moves));
  }
  if (!over || over.winner === "draw") d++; else if ((over.winner === "black") === aBlack) w++; else l++;
}
console.log(`Lv${a} 対 Lv${b}：${w}勝${l}敗${d}分`); process.exit(0);
