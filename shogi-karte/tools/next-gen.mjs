// 次の一手の問題を作る。エンジン同士を、ときどき緩い手を混ぜて指させ、
// 「最善手だけがはっきり良い」局面を拾い、長く読み直して確かめる。
// 使い方: node shogi-karte/tools/next-gen.mjs <エンジンのフォルダ(@mizarjp/yaneuraou.k-p)> <秒> <乱数の種>  → 1行に JSON を1問
import { createRequire } from "node:module";
import path from "node:path";
const [dir, sec, seed0] = process.argv.slice(2);
const require = createRequire(import.meta.url);
const A = (f) => import(new URL(`../../public/shogi-karte/${f}`, import.meta.url));
const { Position, PieceType: T } = await A("vendor/tsshogi.js");
const { winOf, phaseOf } = await A("js/judge.js");
const { parseInfo } = await A("js/engine.js");
let seed = +seed0 * 7919 + 1; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const INIT = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1";

const y = await require(path.resolve(dir))();
let on = null; y.addMessageListener((l) => on && on(l));
const ask = (cmd, until) => new Promise((ok) => { on = (l) => { if (l.startsWith(until)) { on = null; ok(); } }; y.postMessage(cmd); });
await ask("usi", "usiok");
for (const o of ["Threads value 1", "USI_Hash value 64", "BookFile value no_book", "PvInterval value 0", "ResignValue value 99999"]) y.postMessage("setoption name " + o);
await ask("isready", "readyok");
function think(pos, ms, multipv) { // pos: "sfen ..." の文字列
  return new Promise((ok) => {
    const last = new Map(), tops = [];
    on = (l) => {
      const s = parseInfo(l);
      if (s) { last.set(s.rank, s); if (s.rank === 1) tops[s.depth] = s.pv[0]; } else if (l.startsWith("bestmove")) { on = null; ok({ c: [...last.values()].sort((a, b) => a.rank - b.rank), tops }); }
    };
    y.postMessage(`setoption name MultiPV value ${multipv}`); y.postMessage("position sfen " + pos); y.postMessage(`go movetime ${ms}`);
  });
}
const end = Date.now() + sec * 1000;
while (Date.now() < end) {
  y.postMessage("usinewgame");
  const pos = Position.newBySFEN(INIT), moves = []; let lastTo = null, gap = 0;
  while (moves.length < 160 && Date.now() < end) {
    const { c } = await think(INIT + (moves.length ? " moves " + moves.join(" ") : ""), 35, 4);
    if (!c.length || !c[0].pv.length || c[0].pv[0] === "resign") break;
    const w = winOf(c[0]), w2 = c[1] ? winOf(c[1]) : 1, best = c[0].pv[0];
    if (moves.length >= 24 && gap <= 0 && w >= 0.4 && w < 1 && w - w2 >= 0.15 && best.slice(2, 4) !== lastTo && !pos.checked) {
      // 長く読み直す。難しさは「最善手にたどり着いた深さ」で測る
      const { c: d, tops } = await think(pos.getSFEN(1), 1500, 3);
      const a = winOf(d[0]), b = d[1] ? winOf(d[1]) : 0;
      if (d[0].pv[0] === best && d[1] && a >= 0.45 && a - b >= 0.15 && d[0].pv.length >= 3 && d[0].mate == null) {
        let found = 1; tops.forEach((m, i) => { if (m && m !== best) found = i + 1; });
        const mv = pos.createMoveByUSI(best);
        console.log(JSON.stringify({ sfen: pos.getSFEN(1), found, phase: phaseOf(pos, moves.length), take: mv.capturedPieceType ? 1 : 0, last: moves.at(-1),
          cands: d.map(({ cp, mate, pv }) => ({ cp, mate, pv: pv.slice(0, 9) })) }));
        gap = 6;
      }
    }
    gap--;
    // 序盤は互角の手から散らし、そのあとはときどき緩い手を混ぜる
    const early = moves.length < 30, ok = c.filter((x) => w - winOf(x) <= (early ? 0.07 : 0.2));
    const pick = early || rnd() < 0.25 ? ok[Math.floor(rnd() * ok.length)] : c[0];
    const mv = pos.createMoveByUSI(pick.pv[0]); if (!mv || !pos.doMove(mv)) break;
    moves.push(pick.pv[0]); lastTo = pick.pv[0].slice(2, 4);
    if (w > 0.97 || w < 0.03) break;
  }
}
process.exit(0);
