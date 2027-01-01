// やねうら王（WebAssembly 版）とのやりとり。1つずつ順番に考えさせる。
const SRC = new URL("../vendor/yaneuraou/yaneuraou.k-p.js", import.meta.url).href;

let boot = null, listener = null, busy = false, current = null;
const queue = [];

function loadScript(src) {
  return new Promise((ok, ng) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = () => ng(new Error("エンジンのファイルを読み込めませんでした。"));
    document.head.append(s);
  });
}

const withTimeout = (p, ms, msg) => Promise.race([p, new Promise((_, ng) => setTimeout(() => ng(new Error(msg)), ms))]);

export function supported() { return self.crossOriginIsolated && typeof SharedArrayBuffer !== "undefined"; }

export function start() {
  boot ||= (async () => {
    if (!supported()) throw new Error("このブラウザではエンジンを動かせません（スレッド機能が使えません）。");
    await loadScript(SRC);
    const y = await withTimeout(window.YaneuraOu_K_P(), 60000, "エンジンの準備が終わりませんでした。");
    y.addMessageListener((line) => listener && listener(line));
    const ask = (cmd, until) => withTimeout(new Promise((ok) => {
      listener = (l) => { if (l.startsWith(until)) { listener = null; ok(); } };
      y.postMessage(cmd);
    }), 60000, "エンジンが応答しませんでした。");
    await ask("usi", "usiok");
    const threads = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1));
    for (const o of [`Threads value ${threads}`, "USI_Hash value 32", "BookFile value no_book", "PvInterval value 0", "ResignValue value 99999"]) {
      y.postMessage("setoption name " + o);
    }
    await ask("isready", "readyok");
    y.postMessage("usinewgame");
    return { y, threads };
  })();
  boot.catch(() => { boot = null; });
  return boot;
}

const MOVE = /^([1-9][a-i]|[PLNSGBR]\*)[1-9][a-i]\+?$/;
/** info 行を読む。途中経過の値（lowerbound / upperbound）は使わない */
export function parseInfo(line) {
  if (!line.startsWith("info ") || / (lower|upper)bound/.test(line)) return null;
  const score = line.match(/ score (cp|mate) ([+-]?\d*)/), pv = line.match(/ pv (.+)$/);
  if (!score || !pv) return null;
  // 読み筋には指し手のほかに win（入玉宣言）・resign・rep_draw などがまじる。指し手の続くところまでを使う
  const words = pv[1].trim().split(/\s+/), stop = words.findIndex((w) => !MOVE.test(w));
  const s = { depth: +(line.match(/ depth (\d+)/)?.[1] || 0), rank: +(line.match(/ multipv (\d+)/)?.[1] || 1), pv: stop < 0 ? words : words.slice(0, stop) };
  // mate は「何手で詰むか」。手番側が勝つなら正、負けるなら負
  if (score[1] === "cp") s.cp = +score[2];
  else s.mate = (score[2].startsWith("-") ? -1 : 1) * (Math.abs(parseInt(score[2], 10)) || 1);
  return s;
}

async function pump() {
  if (busy || !queue.length) return;
  busy = true;
  const job = (current = queue.shift());
  try {
    const { y } = await start();
    const lines = new Map();
    let best = "";
    if (!job.cancelled) {
      await withTimeout(new Promise((ok) => {
        listener = (l) => {
          const s = parseInfo(l);
          if (s) lines.set(s.rank, s);
          else if (l.startsWith("bestmove")) { best = l.split(" ")[1]; listener = null; ok(); }
        };
        y.postMessage(`setoption name MultiPV value ${job.multipv}`);
        y.postMessage(`position sfen ${job.init}` + (job.moves.length ? " moves " + job.moves.join(" ") : ""));
        y.postMessage(`go ${job.limit || `movetime ${job.ms}`}`);
        job.stop = () => y.postMessage("stop");
      }), job.ms + 30000, "エンジンの応答が止まりました。ページを開き直してください。");
    }
    if (job.cancelled) job.ok(null);
    else {
      let out = [...lines.values()].sort((a, b) => a.rank - b.rank);
      if (best === "win") out = [{ depth: 0, rank: 1, mate: 1, pv: [] }]; // 入玉宣言で勝ち
      else if (MOVE.test(best) && out.length && !out[0].pv.length) out[0].pv = [best];
      else if (!out.length || !out[0].pv.length) out = [{ depth: 0, rank: 1, mate: -1, pv: [] }]; // 合法手なし
      job.ok(out);
    }
  } catch (e) { listener = null; job.ng(e); }
  busy = false; current = null;
  pump();
}

/** 1局面を考える。時間（ms）のかわりに limit（"depth 4" など）でも量を決められる。urgent なら順番待ちの先頭に入る。cancel() で取り消すと null が返る */
export function think({ init, moves, ms, limit = null, multipv = 1, urgent = false }) {
  const job = { init, moves, ms, limit, multipv, cancelled: false };
  const done = new Promise((ok, ng) => { job.ok = ok; job.ng = ng; });
  urgent ? queue.unshift(job) : queue.push(job);
  pump();
  return { done, cancel() { job.cancelled = true; if (current === job && job.stop) job.stop(); } };
}
