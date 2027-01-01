// 生成した問題を検算し、似すぎたものを除いて public/shogi-karte/data/ に書く。
// 使い方: node shogi-karte/tools/build-problems.mjs <詰将棋のJSONLが入ったフォルダ> <次の一手のJSONLが入ったフォルダ>
// 詰将棋は tsume-gen とは別の実装（tsshogi の合法手判定）で、作意の全部の手・王手の連続・詰め上がりを確かめ直す。
import fs from "node:fs";
import path from "node:path";
const A = (f) => import(new URL(`../../public/shogi-karte/${f}`, import.meta.url));
const { Position, Square, handPieceTypes } = await A("vendor/tsshogi.js");
const { winOf } = await A("js/judge.js");
const MAX = { 3: 80, 5: 120, 7: 100, 9: 50 };
const read = (d) => [...new Set(fs.readdirSync(d).flatMap((f) => fs.readFileSync(path.join(d, f), "utf8").split("\n").filter((l) => l.endsWith("}"))))].map((l) => JSON.parse(l));
const hash = (s) => { let a = 5381, b = 52711; for (const ch of s) { const c = ch.charCodeAt(0); a = (a * 33) ^ c; b = (b * 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };

/** 手番側に合法手が1つでもあるか */
export function hasMove(pos) {
  const ok = (m) => m && (pos.isValidMove(m) || pos.isValidMove(m.withPromote()));
  for (const from of Square.all) if (pos.board.at(from)?.color === pos.color) for (const to of Square.all) if (ok(pos.createMove(from, to))) return true;
  for (const t of handPieceTypes) if (pos.hand(pos.color).count(t)) for (const to of Square.all) { const m = pos.createMove(t, to); if (m && pos.isValidMove(m)) return true; }
  return false;
}
export function checkTsume(p) {
  for (const line of [p.line, ...(p.alt ? [[...p.line.slice(0, -1), p.alt]] : [])]) {
    const pos = Position.newBySFEN(p.sfen);
    if (!pos || line.length !== p.n) return "形";
    for (const [i, u] of line.entries()) {
      const m = pos.createMoveByUSI(u);
      if (!m || !pos.isValidMove(m) || !pos.doMove(m)) return `${i + 1}手目 ${u} が指せない`;
      if (i % 2 === 0 && !pos.checked) return `${i + 1}手目が王手でない`;
    }
    if (hasMove(pos)) return "詰んでいない";
    if (pos.blackHand.counts.some((c) => c.count)) return "駒が余る";
  }
  return null;
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [td, nd] = process.argv.slice(2), out = new URL("../../public/shogi-karte/data/", import.meta.url), bad = [];
  const tsume = [];
  for (const n of Object.keys(MAX).map(Number)) {
    const themes = new Map(), keep = [];
    for (const p of read(td).filter((x) => x.n === n)) {
      const e = checkTsume(p); if (e) { bad.push(`${p.sfen} ${e}`); continue; }
      // 手順が玉の位置から見て同じもの・盤面がほとんど同じものは、続けて解いても面白くないので減らす
      const kinds = p.line.filter((_, i) => i % 2 === 0).map((u) => (u[1] === "*" ? u[0] + "*" : "") + u.slice(2, 4)).join();
      if (themes.has(kinds)) continue; themes.set(kinds, 1);
      const cells = new Set(p.sfen.split(" ")[0].split("/").flatMap((r, y) => { let x = 0; return [...r.replace(/\+(.)/g, (_, c) => String.fromCharCode(c.charCodeAt(0) + 200))].flatMap((c) => (/\d/.test(c) ? ((x += +c), []) : [`${x++},${y},${c}`])); }));
      const near = keep.filter((k) => { const same = [...cells].filter((c) => k.cells.has(c)).length; return same / Math.max(cells.size, k.cells.size) >= 0.75; }).length;
      if (near >= 2) continue;
      keep.push({ p, cells, score: p.sac * 2 - cells.size * 0.3 });
    }
    keep.sort((a, b) => b.score - a.score);
    const sel = keep.slice(0, MAX[n]).map(({ p }) => ({ id: "t" + hash(p.sfen), n, sfen: p.sfen, line: p.line, ...(p.alt ? { alt: p.alt } : {}) }));
    sel.sort((a, b) => (a.id < b.id ? -1 : 1)); tsume.push(...sel);
    console.log(`${n}手詰：${sel.length}問（候補${keep.length}）`);
  }
  const next = read(nd).filter((p) => winOf(p.cands[0]) <= 0.97).map((p) => {
    const pos = Position.newBySFEN(p.sfen), best = p.cands[0].pv[0], after = pos.clone(); after.doMove(after.createMoveByUSI(best));
    // ★駒を取る・成る・王手の手　★★静かな手　★★★浅い読みでは最善手にたどり着かない
    const loud = p.take || best.endsWith("+") || after.checked, star = p.found >= 3 ? 3 : loud ? 1 : 2;
    for (const c of p.cands) { const m = pos.createMoveByUSI(c.pv[0]); if (!m || !pos.isValidMove(m)) bad.push(p.sfen + " " + c.pv[0]); }
    return { id: "n" + hash(p.sfen), star, phase: p.phase, sfen: p.sfen, last: p.last, cands: p.cands };
  }).sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const s of [1, 2, 3]) console.log(`次の一手 ${"★".repeat(s)}：${next.filter((p) => p.star === s).length}問`);
  if (bad.length) { console.log("検算で落ちたもの", bad.length, bad.slice(0, 5)); }
  fs.mkdirSync(out, { recursive: true });
  const write = (f, l) => fs.writeFileSync(new URL(f, out), "[\n" + l.map((x) => JSON.stringify(x)).join(",\n") + "\n]\n");
  write("tsume.json", tsume); write("next.json", next);
}
