// 画面のつなぎ役
import { parseKifu, makeGame, INIT, guessSide, positionAt, moveText, pvText, other } from "./kifu.js";
import { winOf, scoreFor, flip, TYPES, PHASES, gradeOf, BLUNDER, DUBIOUS } from "./judge.js";
import { summarize, findings, resultOf, gameLoss, sortKey, MIN_GAMES, isDue, grade } from "./stats.js";
import { analyzeGame, finish, SPEEDS } from "./analyze.js";
import * as engine from "./engine.js";
import { LEVELS, settingOf, choose, replay, ending, canDeclare } from "./play.js";
import * as practice from "./practice.js";
import { Position } from "../vendor/tsshogi.js";
import * as store from "./store.js";
import { drawBoard } from "./board.js";
import { $, esc, pt, askChoice, evalGraph, trendGraph } from "./ui.js";

const main = $("#main");
let games = [], conf = store.settings(), draft = "", live = null, leave = null;
const RESULT = { win: "勝ち", lose: "負け", draw: "引き分け" };
const title = (g) => `${g.black} 対 ${g.white}`;
const day = (g) => (g.date || g.addedAt).slice(0, 10).replaceAll("-", "/");
const scoreText = (s) => (!s ? "–" : s.mate != null ? (s.mate > 0 ? "詰みあり" : "詰まされる") : (s.cp > 0 ? "+" : "") + s.cp);

// ───────── 解析（1局ずつ順番に。画面を移っても続く） ─────────
let running = null, wake = null, jobError = "";
const waiting = () => games.filter((g) => g.status !== "done");

async function work() {
  if (running || !engine.supported()) return;
  const g = waiting().find((x) => !x.failed);
  if (!g) return;
  const job = (running = { id: g.id, stop: false, p: 0 });
  jobError = ""; bar();
  try {
    wake ||= await navigator.wakeLock?.request("screen").catch(() => null);
    await analyzeGame(g, {
      speed: conf.speed, aborted: () => job.stop, save: () => (job.stop ? null : store.putGame(g)),
      onProgress: (p) => { job.p = p; bar(); },
    });
  } catch (e) { g.failed = true; jobError = e.message; }
  running = null;
  if (!waiting().some((x) => !x.failed)) { wake?.release().catch(() => {}); wake = null; }
  bar();
  const page = location.hash.slice(1);
  if (!job.stop && (["", "karte", "games"].includes(page) || page.split("/")[1] === g.id)) render();
  work();
}

function bar() {
  const el = $("#jobbar"), show = running || jobError;
  el.hidden = !show; document.body.classList.toggle("busy", !!show);
  if (running) {
    const g = games.find((x) => x.id === running.id);
    el.innerHTML = `解析中：${esc(g ? title(g) : "")}　${Math.round(running.p * 100)}%${waiting().length > 1 ? `（残り${waiting().length}局）` : ""}<progress max="1" value="${running.p}"></progress>`;
  } else if (jobError) el.innerHTML = `<span class="error">解析が止まりました：${esc(jobError)}</span>`;
}

// ───────── カルテ ─────────
const SCOPES = { all: "すべて", human: "人と", cpu: "コンピュータと" };
/** カルテで見る対局。両方の対局があるときだけ、絞り込みが効く */
function scoped() {
  const done = games.filter((g) => g.status === "done"), mixed = done.some((g) => g.cpu) && done.some((g) => !g.cpu);
  const scope = mixed ? conf.scope || "human" : "all";
  return { mixed, scope, list: games.filter((g) => scope === "all" || (scope === "cpu") === !!g.cpu) };
}

function viewKarte() {
  const { mixed, scope, list } = scoped(), s = summarize(list);
  if (!s.games.length) {
    main.innerHTML = `<h1>将棋カルテ</h1><div class="card"><p>対局の棋譜を貼ると、この端末の中で全部の手を解析します。対局が溜まるほど、自分の癖が見えてきます。</p>
      <a class="btn main" href="#add">棋譜を追加する</a></div>${waiting().length ? `<p class="sub">解析待ちの対局が${waiting().length}局あります。</p>` : ""}`;
    return;
  }
  const f = findings(s), maxP = Math.max(...s.phases.map((p) => p.loss || 0), 0.001), maxT = Math.max(...s.types.map((t) => t.count), 1);
  const due = s.mistakes.filter((x) => isDue(x.m)).length;
  const rows = s.games.map((g) => ({ id: g.id, loss: gameLoss(g), label: `${day(g)} ${title(g)}：${pt(gameLoss(g))}ポイント` })).filter((r) => r.loss != null).slice(-30);
  const table = (head, list) => `<table><thead><tr><th scope="col">${head}</th><th scope="col">局数</th><th scope="col">勝敗</th><th scope="col">平均ロス</th></tr></thead><tbody>${list.map((o) => `<tr><td>${esc(o.name)}</td><td>${o.games}</td><td>${o.win}勝${o.lose}敗</td><td>${pt(o.loss)}</td></tr>`).join("")}</tbody></table>`;
  main.innerHTML = `<div class="row between"><h1>将棋カルテ</h1><a class="btn main" href="#add">棋譜を追加</a></div>
  ${mixed ? `<div class="seg" role="group" aria-label="どの対局を見るか">${Object.entries(SCOPES).map(([k, v]) => `<label><input type="radio" name="scope" value="${k}" ${scope === k ? "checked" : ""}><span>${v}</span></label>`).join("")}</div>` : ""}
  <div class="card"><div class="tiles"><div><span class="sub">対局</span><b>${s.games.length}<small>局</small></b><span class="sub">${s.win}勝${s.lose}敗</span></div>
    <div><span class="sub">1手平均ロス</span><b>${pt(s.loss)}</b><span class="sub">小さいほど良い</span></div>
    <div><span class="sub">悪手</span><b>${s.blunders.toFixed(1)}<small>回</small></b><span class="sub">1局あたり</span></div></div></div>
  <section class="card"><h2>見えてきた傾向</h2>${s.games.length < MIN_GAMES
    ? `<p>あと${MIN_GAMES - s.games.length}局で、傾向をまとめはじめます。下の数字は、まだ1局ごとのばらつきが大きい段階です。</p>`
    : f.length ? f.map((x, i) => `<div class="finding"><div>${esc(x.text)}</div>${x.filter ? `<button data-f="${i}">その局面を見る</button>` : ""}</div>`).join("") : "<p>目立った偏りは出ていません。</p>"}</section>
  ${due ? `<section class="card row between"><div><h2 style="margin:0">自分のミスを復習</h2><span class="sub">復習できる局面が${due}問あります</span></div><a class="btn" href="#drill/mine">解く</a></section>` : ""}
  ${rows.length > 1 ? `<section class="card"><h2>1手平均ロスの移り変わり</h2>${trendGraph(rows)}<p class="sub">1手ごとに期待勝率を平均何ポイント下げたか。下に行くほど良い内容です。</p></section>` : ""}
  <section class="card"><h2>どの段階で崩れるか（1手平均ロス）</h2>${s.phases.filter((p) => p.moves).map((p) => `<button class="bar" data-phase="${p.key}"><span class="head"><span>${p.name} <span class="sub">${p.moves}手・ミス${p.count}回</span></span><b>${pt(p.loss)}</b></span><i style="width:${(p.loss / maxP) * 100}%"></i></button>`).join("")}</section>
  ${s.types.length ? `<section class="card"><h2>ミスの型（疑問手と悪手の回数）</h2>${s.types.map((t) => `<button class="bar" data-type="${t.key}"><span class="head"><span>${t.name}<br><span class="sub">${t.hint}</span></span><b>${t.count}回</b></span><i style="width:${(t.count / maxT) * 100}%"></i></button>`).join("")}<p class="sub" style="margin-top:8px">型は読み筋と駒の動きから機械的に分けた目安です。</p></section>` : ""}
  <section class="card"><h2>自分の戦法ごと</h2>${table("戦法", s.mine)}</section>
  <section class="card"><h2>相手の戦法ごと</h2>${table("戦法", s.versus)}</section>`;
  main.onchange = (e) => { if (e.target.name === "scope") { conf.scope = e.target.value; store.saveSettings(conf); render(); } };
  const go = (o) => { location.hash = "mistakes/" + new URLSearchParams(o); };
  main.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.f) go(f[b.dataset.f].filter);
    if (b.dataset.phase) go({ phase: b.dataset.phase });
    if (b.dataset.type) go({ type: b.dataset.type });
  };
}

function viewMistakes(q) {
  const o = Object.fromEntries(new URLSearchParams(q)), s = summarize(scoped().list);
  const ok = (x) => (o.type == null || x.m.type === o.type) && (o.phase == null || x.m.phase === +o.phase) && (!o.collapse || s.collapses.includes(x.g));
  const list = s.mistakes.filter(ok).reverse();
  const name = o.type ? TYPES[o.type]?.name : o.phase != null ? PHASES[o.phase] + "のミス" : o.collapse ? "逆転負けした対局のミス" : "ミスの一覧";
  main.innerHTML = `<h1>${esc(name)}（${list.length}回）</h1><div class="card list">${list.map(({ g, m }, i) => `<button data-i="${i}">${mistakeText(g, m)}<br><span class="sub">${day(g)} ${esc(title(g))}</span></button>`).join("") || "ありません。"}</div>`;
  main.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) { const { g, m } = list[b.dataset.i]; location.hash = `game/${g.id}/${m.ply}`; } };
}

function mistakeText(g, m) {
  const pos = positionAt(g, m.ply);
  return `<span class="g ${m.loss >= BLUNDER ? "blunder" : ""}">${gradeOf(m.loss)}</span> ${m.ply + 1}手目 ${moveText(pos, g.moves[m.ply])}（${pt(m.before, 0)}%→${pt(m.after, 0)}%）<br><span class="sub">${TYPES[m.type].name}・${PHASES[m.phase]}</span>`;
}

// ───────── 対局の一覧・追加 ─────────
function viewGames() {
  const list = games.slice().sort((a, b) => (sortKey(a) < sortKey(b) ? 1 : -1));
  main.innerHTML = `<div class="row between"><h1>棋譜</h1><a class="btn main" href="#add">棋譜を追加</a></div>${list.map((g) => {
    const r = resultOf(g);
    return `<a class="card item" href="#game/${g.id}"><div class="row between"><b class="grow">${esc(title(g))}</b><span class="chip ${r || ""}">${r ? RESULT[r] : "勝敗不明"}</span></div>
    <span class="sub">${day(g)}・${g.moves.length}手${g.status === "done" ? `・${esc(g.myOpening)}・平均ロス${pt(gameLoss(g))}・悪手${g.mistakes.filter((m) => m.loss >= BLUNDER).length}回` : "・解析待ち"}</span></a>`;
  }).join("") || '<div class="card">まだ対局がありません。</div>'}`;
}

async function readFile(f) {
  const buf = await f.arrayBuffer();
  try { return new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch { return new TextDecoder("shift_jis").decode(buf); }
}

async function addGame(g, side, winner, more = {}) {
  const rec = { ...g, ...more, side, winner, addedAt: new Date().toISOString(), status: "wait", evals: [], deep: {}, mistakes: [] };
  await store.putGame(rec); games.push(rec);
  navigator.storage?.persist?.().catch(() => {});
}

function viewAdd() {
  let parsed = null;
  main.innerHTML = `<h1>棋譜を追加</h1><div class="card"><p class="sub">将棋ウォーズやぴよ将棋などで棋譜をコピーして、ここに貼り付けます（KIF・KI2・CSA形式）。</p>
    <textarea id="kifu" aria-label="棋譜" placeholder="ここに棋譜を貼り付け">${esc(draft)}</textarea>
    <div class="row" style="margin-top:10px"><button id="paste">貼り付け</button><button id="file">ファイルから</button><input id="files" type="file" multiple hidden accept=".kif,.kifu,.ki2,.csa,.txt,.jkf,text/plain"></div>
    <p id="msg" role="status" style="margin-top:10px"></p></div><div id="confirm"></div>`;
  const ta = $("#kifu"), msg = $("#msg"), box = $("#confirm");

  const check = () => {
    draft = ta.value; msg.textContent = ""; msg.className = ""; box.innerHTML = ""; parsed = null;
    if (!draft.trim()) return;
    try { parsed = parseKifu(draft); } catch (e) { msg.className = "error"; msg.textContent = e.message; return; }
    if (games.some((g) => g.id === parsed.id)) { msg.textContent = "この対局は、もう入っています。"; return; }
    const side = guessSide(parsed, conf.name);
    const radio = (n, v, t, on) => `<label><input type="radio" name="${n}" value="${v}" ${on ? "checked" : ""}><span>${t}</span></label>`;
    box.innerHTML = `<form class="card"><h2>${parsed.moves.length}手の対局${parsed.date ? `（${parsed.date}）` : ""}</h2>
      <span class="sub">自分はどちら？</span><div class="seg">${radio("side", "black", "☗ " + esc(parsed.black), side === "black")}${radio("side", "white", "☖ " + esc(parsed.white), side === "white")}</div>
      <span class="sub">勝ったのは？${parsed.winner ? "" : "（棋譜からは分かりませんでした）"}</span><div class="seg">${radio("win", "black", "☗ 先手", parsed.winner === "black")}${radio("win", "white", "☖ 後手", parsed.winner === "white")}${radio("win", "draw", "引き分け", parsed.winner === "draw")}${radio("win", "", "不明", !parsed.winner)}</div>
      ${engine.supported() ? "" : '<p class="error">このブラウザではエンジンを動かせないため、保存だけになります。</p>'}
      <button class="main" style="width:100%">保存して解析する</button><p class="error" id="need" role="alert"></p></form>`;
    $("form", box).onchange = () => { $("#need").textContent = ""; };
    $("form", box).onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target), side2 = fd.get("side");
      if (!side2) { $("#need").textContent = "自分の側を選んでください。"; return; }
      if (!conf.name && !["先手", "後手"].includes(parsed[side2])) { conf.name = parsed[side2].replace(/[\s(（].*$/, ""); store.saveSettings(conf); }
      const g = parsed;
      await addGame(g, side2, fd.get("win") || null);
      draft = ""; location.hash = "game/" + g.id; work();
    };
  };
  ta.oninput = check; check();
  $("#paste").onclick = async () => {
    try { ta.value = await navigator.clipboard.readText(); check(); } catch { msg.textContent = "枠を長押しして「ペースト」を選んでください。"; ta.focus(); }
  };
  $("#file").onclick = () => $("#files").click();
  $("#files").onchange = async (e) => {
    const fs = [...e.target.files];
    if (fs.length === 1) { ta.value = await readFile(fs[0]); check(); return; }
    let added = 0; const skip = [];
    for (const f of fs) {
      try {
        const g = parseKifu(await readFile(f)), side = guessSide(g, conf.name);
        if (games.some((x) => x.id === g.id)) skip.push(f.name + "：もう入っています");
        else if (!side) skip.push(f.name + "：自分の側が分かりません");
        else { await addGame(g, side, g.winner); added++; }
      } catch (err) { skip.push(f.name + "：" + err.message); }
    }
    msg.innerHTML = `${added}局を追加しました。${skip.length ? `<br>入れなかったもの（自分の側が分からないときは、設定で名前を登録するか、1つずつ選んでください）：<br>${skip.map(esc).join("<br>")}` : ""}`;
    work();
  };
}

// ───────── 1局の振り返り ─────────
function viewGame(id, at) {
  const g = games.find((x) => x.id === id);
  if (!g) { main.innerHTML = "<h1>対局が見つかりません</h1>"; return; }
  let ply = Math.min(+at || 0, g.moves.length), extra = [], cands = null, seq = 0, timer, auto = at != null;
  const wins = g.moves.map((_, i) => i).concat(g.moves.length).map((i) => winOf(scoreFor(g, g.side, i)));
  const done = g.status === "done", r = resultOf(g);
  main.innerHTML = `<h1>${esc(title(g))}</h1><p class="sub">${day(g)}・${r ? RESULT[r] : "勝敗不明"}${done ? `・${esc(g.myOpening)}（相手は${esc(g.opOpening)}）・1手平均ロス${pt(gameLoss(g))}` : ""}</p>
  ${done ? "" : `<div class="card">${g.failed ? '解析が止まっています。<button id="retry">もう一度試す</button>' : "解析しています。終わるとグラフと悪手が出ます。このまま盤を動かして見られます。"}</div>`}
  <div class="card"><div id="g"></div><div id="b"></div><div class="nav"><button data-go="first" aria-label="最初">|◀</button><button data-go="-1" aria-label="1手戻る">◀</button><button data-go="1" aria-label="1手進む">▶</button><button data-go="last" aria-label="最後">▶|</button>${done && g.mistakes.length ? '<button data-go="next">次のミス</button>' : ""}</div>
  <div id="info" aria-live="polite"></div><div id="c"></div></div>
  ${done ? `<div class="card"><h2>自分のミス（${g.mistakes.length}回）</h2><div class="list" id="ms">${g.mistakes.map((m) => `<button data-ply="${m.ply}">${mistakeText(g, m)}</button>`).join("") || "疑問手・悪手はありませんでした。"}</div></div>` : ""}
  <button class="danger" id="del">この対局を削除</button>`;

  const draw = () => {
    const pos = positionAt(g, ply, extra), m = extra.length ? null : (g.mistakes || []).find((x) => x.ply === ply);
    if (m && !cands) cands = m.cands;
    const last = extra.length ? extra[extra.length - 1] : g.moves[ply - 1];
    drawBoard($("#b"), { pos, view: g.side, names: { black: g.black, white: g.white }, last, arrows: (cands || []).filter((c) => c.pv[0]).map((c, i) => ({ usi: c.pv[0], label: i + 1 })), onMove: play });
    if (done) $("#g").innerHTML = evalGraph(wins, g.mistakes, ply);
    const next = g.moves[ply];
    $("#info").innerHTML = extra.length
      ? `<p>${ply}手目から自分で動かしています（${extra.length}手）<br><button id="back">本譜に戻る</button></p>`
      : `<p>${ply}手目${ply ? ` ${moveText(positionAt(g, ply - 1), last)} まで` : "（開始）"}${wins[ply] != null ? `　自分の期待勝率 ${pt(wins[ply], 0)}%（${scoreText(scoreFor(g, g.side, ply))}）` : ""}${next ? `<br><span class="sub">実際の次の手：${moveText(pos, next)}${m ? ` ← ${gradeOf(m.loss)}（${TYPES[m.type].name}）` : ""}</span>` : ""}</p>`;
    const mine = pos.color === g.side;
    $("#c").innerHTML = cands
      ? cands.filter((c) => c.pv[0]).map((c, i) => { const s = mine ? c : flip(c); return `<button class="cand" data-c="${i}"><span class="num">${i + 1}</span><b>${moveText(pos, c.pv[0])}</b>　${scoreText(s)}（自分 ${pt(winOf(s), 0)}%）<br><span class="sub">${pvText(pos, c.pv)}</span></button>`; }).join("") || "<p>ここから指せる手がありません（詰み）。</p>"
      : engine.supported() ? `<button id="ask" style="width:100%">${auto ? "考えています…" : "この局面の候補手を3つ出す"}</button>` : "";
    $("#ms")?.querySelectorAll("button").forEach((b) => (!extra.length && +b.dataset.ply === ply ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    clearTimeout(timer);
    if (auto && !cands && engine.supported()) timer = setTimeout(ask, 350);
  };
  const ask = async () => {
    const my = ++seq; live?.cancel();
    if ($("#ask")) $("#ask").textContent = "考えています…";
    live = engine.think({ init: g.init, moves: [...g.moves.slice(0, ply), ...extra], ms: 1500, multipv: 3, urgent: true });
    try { const res = await live.done; if (res && my === seq) { cands = res; draw(); } }
    catch (e) { if (my === seq) { auto = false; $("#c").innerHTML = `<p class="error">${esc(e.message)}</p>`; } }
  };
  const move = (p) => { seq++; live?.cancel(); ply = Math.max(0, Math.min(g.moves.length, p)); extra = []; cands = null; draw(); };
  const play = (usi) => { seq++; live?.cancel(); if (!extra.length && usi === g.moves[ply]) ply++; else extra.push(usi); cands = null; auto = true; draw(); };
  main.onclick = async (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.dataset;
    if (d.go === "first") move(0); else if (d.go === "last") move(g.moves.length);
    else if (d.go === "next") move((g.mistakes.find((m) => m.ply > ply) || g.mistakes[0]).ply);
    else if (d.go === "-1" && extra.length) { seq++; live?.cancel(); extra.pop(); cands = null; draw(); }
    else if (d.go) move(ply + +d.go);
    else if (d.ply) { move(+d.ply); $("#b").scrollIntoView({ block: "center", behavior: "smooth" }); }
    else if (d.c) play(cands.filter((c) => c.pv[0])[d.c].pv[0]);
    else if (b.id === "ask") { auto = true; ask(); } else if (b.id === "back") move(ply);
    else if (b.id === "retry") { g.failed = false; render(); work(); }
    else if (b.id === "del" && await askChoice("この対局と解析結果を削除しますか？", [["yes", "削除する"], ["no", "やめる", true]]) === "yes") {
      if (running?.id === g.id) running.stop = true;
      await store.deleteGame(g.id); games = games.filter((x) => x !== g); location.hash = "games";
    }
  };
  const seek = (e) => {
    const s = $("#graph"); if (!s || !e.target.closest("#graph")) return;
    const k = s.getBoundingClientRect(), vx = ((e.clientX - k.left) / k.width) * s.dataset.w;
    const p = Math.round(((vx - s.dataset.l) / (s.dataset.w - s.dataset.l - 8)) * s.dataset.n);
    if (p !== ply || extra.length) move(p);
  };
  $("#g").onpointerdown = seek; $("#g").onpointermove = (e) => { if (e.buttons) seek(e); };
  const key = (e) => { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === "ArrowLeft") $('[data-go="-1"]').click(); if (e.key === "ArrowRight") $('[data-go="1"]').click(); };
  addEventListener("keydown", key);
  leave = () => { seq++; clearTimeout(timer); live?.cancel(); removeEventListener("keydown", key); };
  draw();
}

// ───────── 問題 ─────────
const TSUME = [3, 5, 7, 9], STARS = { 1: "★", 2: "★★", 3: "★★★" };

async function viewDrill(kind, sub) {
  let alive = true; leave = () => { alive = false; };
  if (kind === "mine") return quizMine();
  main.innerHTML = '<p class="sub">問題を読み込んでいます…</p>';
  let tsume, next;
  try { [tsume, next] = await Promise.all([practice.load("tsume"), practice.load("next")]); }
  catch (e) { if (alive) main.innerHTML = `<div class="card error">${esc(e.message)}</div>`; return; }
  if (!alive) return;
  if (kind === "tsume") return quizTsume(tsume.filter((p) => p.n === +sub), +sub);
  if (kind === "next") return quizNext(next.filter((p) => p.star === +sub), +sub);
  const mine = summarize(games).mistakes.filter((x) => isDue(x.m)).length;
  const row = (href, name, list) => {
    const g = practice.progress(list);
    return `<a class="item quiz" href="#drill/${href}"><b>${name}</b><span class="sub">${g.seen} / ${g.total}問${g.seen ? `・初回正解${Math.round((g.first / g.seen) * 100)}%` : ""}</span></a>`;
  };
  main.innerHTML = `<h1>問題</h1>
  <section class="card"><h2>自分のミスから</h2>${mine ? `<a class="item quiz" href="#drill/mine"><b>もっと良い手は？</b><span class="sub">${mine}問</span></a>` : `<p class="sub">${games.some((g) => g.mistakes?.length) ? "今日の復習は終わりです。" : "対局を解析すると、自分のミスがここに問題として並びます。"}</p>`}</section>
  <section class="card"><h2>詰将棋</h2>${TSUME.map((n) => [n, tsume.filter((p) => p.n === n)]).filter(([, l]) => l.length).map(([n, l]) => row(`tsume/${n}`, `${n}手詰`, l)).join("")}</section>
  <section class="card"><h2>次の一手</h2>${[1, 2, 3].map((n) => [n, next.filter((p) => p.star === n)]).filter(([, l]) => l.length).map(([n, l]) => row(`next/${n}`, STARS[n], l)).join("")}<p class="sub" style="margin-top:8px">★は駒を取る・成る・王手の手、★★は静かな手、★★★は浅い読みでは見えない手が正解です。</p></section>
  <p class="sub">間違えた問題は翌日、正解した問題は日をあけてまた出ます。</p>`;
}

const finished = (name) => { main.innerHTML = `<h1>${name}</h1><div class="card"><p>今日の分は全部解きました。復習の日が来たら、また出ます。</p><a class="btn" href="#drill">問題の一覧へ</a></div>`; };

function quizTsume(list, n) {
  const p = practice.pick(list);
  if (!p) return finished(`${n}手詰`);
  const start = () => Position.newBySFEN(p.sfen);
  let pos = start(), step = 0, graded = false, shown = null, busy = false, alive = true;
  leave = () => { alive = false; };
  const g = practice.progress(list);
  main.innerHTML = `<h1>${n}手詰 <span class="sub">${g.seen} / ${g.total}問</span></h1><div class="card"><div id="b"></div><div id="a" aria-live="polite" style="margin-top:12px"></div><div class="row" id="ctl"><button id="give">答えを見る</button><button id="again">最初から</button></div></div>`;
  const say = (html) => { $("#a").innerHTML = html; };
  const show = (last, onMove) => drawBoard($("#b"), { pos, view: "black", tsume: true, last, onMove });
  const once = (ok) => { if (!graded) { graded = true; practice.record(p, ok); } };
  const act = (usi) => pos.doMove(pos.createMoveByUSI(usi), { ignoreValidation: true });
  const line = () => {
    const q = start();
    return p.line.map((u) => { const t = moveText(q, u); q.doMove(q.createMoveByUSI(u), { ignoreValidation: true }); return t; }).join(" ");
  };
  const end = (head) => { // 手順を1手ずつ見返せるようにして終わる
    shown = p.line.length;
    say(`<p class="verdict">${head}</p><p>${line()} まで${n}手詰</p>`);
    $("#ctl").innerHTML = '<button data-s="-1" aria-label="1手戻る">◀</button><button data-s="1" aria-label="1手進む">▶</button><button class="main" id="nx">次の問題</button>';
    replay();
  };
  const replay = () => { pos = start(); p.line.slice(0, shown).forEach(act); show(p.line[shown - 1], null); };
  const reset = () => { pos = start(); step = 0; say(`<p>☗の手番です。王手を続けて${n}手で詰ませてください。</p>`); show(null, move); };
  const move = async (usi) => {
    if (busy) return;
    const r = practice.judgeTsume(p, step, pos, usi), name = moveText(pos, usi);
    if (r.result === "notcheck") { say(`<p>${name} は王手になりません。詰将棋は王手の連続で詰ませます。</p>`); return; }
    if (r.result === "wrong") { once(false); pos = start(); step = 0; show(null, move); say(`<p class="verdict">× ちがう手です</p><p>${name} では、${n}手で詰みません。最初から考えてみてください。</p>`); return; }
    act(r.played); step++; show(r.played, null);
    if (step >= p.line.length) { const clean = !graded; once(true); end(clean ? "○ 正解" : "○ 詰みました"); return; }
    busy = true; say(`<p>${name}。その手です。玉方の応手は…</p>`);
    await new Promise((ok) => setTimeout(ok, 500));
    busy = false; if (!alive || shown != null || step % 2 === 0) return;
    const reply = p.line[step], t = moveText(pos, reply);
    act(reply); step++; show(reply, move); say(`<p>${t}。続きをどうぞ（残り${p.line.length - step}手）。</p>`);
  };
  main.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.id === "give") { once(false); end("答え"); } else if (b.id === "again") { if (!busy) reset(); }
    else if (b.id === "nx") render();
    else if (b.dataset.s) { shown = Math.max(0, Math.min(p.line.length, shown + +b.dataset.s)); replay(); }
  };
  reset();
}

/** 次の一手の共通部分。候補にない手は、その場でエンジンに読ませて確かめる */
function moveQuiz({ head, lead, pos, view, names, last, cands, think, actual, foot, link, onGrade }) {
  let alive = true; leave = () => { alive = false; };
  main.innerHTML = `<h1>${head}</h1><div class="card"><p>${lead}</p><div id="b"></div><div id="a" aria-live="polite" style="margin-top:12px"><button id="give">答えを見る</button></div></div>`;
  const show = (opt) => drawBoard($("#b"), { pos, view, names, last, ...opt });
  const close = async (ok, text, usi) => {
    await onGrade(ok);
    if (!alive) return;
    show({ arrows: [{ usi: cands[0].pv[0], label: 1 }] });
    $("#a").innerHTML = `<p class="verdict">${ok ? "○ 正解" : usi ? "× もっと良い手がありました" : "答え"}</p><p>${text}</p><p>最善手：<b>${moveText(pos, cands[0].pv[0])}</b>（${pt(winOf(cands[0]), 0)}%）<br><span class="sub">${pvText(pos, cands[0].pv)}</span></p><p class="sub">${foot}</p><div class="row"><button class="main" id="nx">次の問題</button>${link || ""}</div>`;
    $("#nx").onclick = render;
  };
  show({ onMove: async (usi) => {
    show({}); const best = winOf(cands[0]), mine = moveText(pos, usi);
    if (usi === actual) return close(false, `${mine} は、実戦で指した手です。`, usi);
    const c = cands.find((x) => x.pv[0] === usi);
    let w = c ? winOf(c) : null;
    if (w == null) {
      $("#a").textContent = "その手を確かめています…";
      try { const res = await engine.think({ ...think(usi), ms: 1200, urgent: true }).done; w = res && 1 - winOf(res[0]); } catch { /* 下で扱う */ }
      if (!alive) return;
      if (w == null) { $("#a").innerHTML = '<p class="error">エンジンを動かせず、この手は確かめられませんでした。</p><button id="nx">やり直す</button>'; $("#nx").onclick = render; return; }
    }
    const ok = usi === cands[0].pv[0] || best - w <= 0.05;
    close(ok, `${mine}：期待勝率${pt(w, 0)}%${ok && usi !== cands[0].pv[0] ? "。最善手とほぼ同じです。" : ""}`, usi);
  } });
  $("#give").onclick = () => close(false, "明日また出します。", null);
}

function quizMine() {
  const pool = summarize(games).mistakes.filter((x) => isDue(x.m)).sort((a, b) => b.m.loss - a.m.loss);
  if (!pool.length) return finished("自分のミスから");
  const { g, m } = pool[0], pos = positionAt(g, m.ply);
  moveQuiz({
    head: `自分のミスから <span class="sub">残り${pool.length}問</span>`,
    lead: `${day(g)}の対局、${m.ply + 1}手目。この局面でもっと良い手は？<br><span class="sub">${PHASES[m.phase]}・自分の期待勝率${pt(m.before, 0)}%。駒を押して、動かす先を押します。</span>`,
    pos, view: g.side, names: { black: g.black, white: g.white }, last: g.moves[m.ply - 1], cands: m.cands, actual: g.moves[m.ply],
    think: (usi) => ({ init: g.init, moves: [...g.moves.slice(0, m.ply), usi] }),
    foot: `実戦では ${moveText(pos, g.moves[m.ply])}（${pt(m.after, 0)}%）… ${TYPES[m.type].name}`,
    link: `<a class="btn" href="#game/${g.id}/${m.ply}">この対局で見る</a>`,
    onGrade: (ok) => { grade(m, ok); return store.putGame(g); },
  });
}

function quizNext(list, star) {
  const p = practice.pick(list);
  if (!p) return finished(`次の一手 ${STARS[star]}`);
  const pos = Position.newBySFEN(p.sfen), g = practice.progress(list);
  moveQuiz({
    head: `次の一手 ${STARS[star]} <span class="sub">${g.seen} / ${g.total}問</span>`,
    lead: `${pos.color === "black" ? "☗先手" : "☖後手"}の番です。いちばん良い手は？<br><span class="sub">${PHASES[p.phase]}・最善手なら期待勝率${pt(winOf(p.cands[0]), 0)}%。駒を押して、動かす先を押します。</span>`,
    pos, view: pos.color, names: {}, last: p.last, cands: p.cands, actual: null,
    think: (usi) => ({ init: p.sfen, moves: [usi] }),
    foot: `2番手は ${moveText(pos, p.cands[1].pv[0])}（${pt(winOf(p.cands[1]), 0)}%）`,
    onGrade: (ok) => practice.record(p, ok),
  });
}

// ───────── コンピュータと指す ─────────
const PLAY = "shogi-karte.play";
function savedPlay() {
  try {
    const p = JSON.parse(localStorage.getItem(PLAY));
    return p && LEVELS[p.level] && ["black", "white"].includes(p.side) && Array.isArray(p.moves) && replay(p.moves) ? p : null;
  } catch { return null; }
}
const keepPlay = (p) => { try { p ? localStorage.setItem(PLAY, JSON.stringify(p)) : localStorage.removeItem(PLAY); } catch { /* 保存できない環境 */ } };

function viewPlay() {
  if (!engine.supported()) { main.innerHTML = '<h1>指す</h1><div class="card error">このブラウザではエンジンを動かせないため、対局できません。</div>'; return; }
  const p = savedPlay();
  if (p) return playGame(p);
  const lv = LEVELS[conf.level] ? conf.level : 4;
  main.innerHTML = `<h1>コンピュータと指す</h1><form class="card"><h2>強さ</h2><div class="levels">${LEVELS.map((l, i) => `<label><input type="radio" name="level" value="${i}" ${i === lv ? "checked" : ""}><span><b>${l.name}</b><small>${l.note}</small></span></label>`).join("")}</div>
    <h2>手番</h2><div class="seg">${[["black", "☗ 先手"], ["white", "☖ 後手"], ["any", "振り駒"]].map(([v, t]) => `<label><input type="radio" name="side" value="${v}" ${v === "any" ? "checked" : ""}><span>${t}</span></label>`).join("")}</div>
    <button class="main" style="width:100%">対局を始める</button><p class="sub" style="margin:10px 0 0">持ち時間はありません。途中で閉じても、続きから指せます。</p></form>`;
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target), side = fd.get("side");
    conf.level = +fd.get("level"); store.saveSettings(conf);
    keepPlay({ side: side === "any" ? (Math.random() < 0.5 ? "black" : "white") : side, level: conf.level, moves: [], start: Date.now() });
    render();
  };
}

function playGame(p) {
  let alive = true, job = null, seq = 0;
  leave = () => { alive = false; job?.cancel(); };
  const cpu = `コンピュータ ${LEVELS[p.level].name}`, me = conf.name || "あなた";
  const names = p.side === "black" ? { black: me, white: cpu } : { black: cpu, white: me };
  main.innerHTML = `<h1>${cpu} <span class="sub">${LEVELS[p.level].note}</span></h1><div class="card"><div id="b"></div><p id="st" aria-live="polite" style="margin:10px 0"></p><div class="row" id="ctl"></div></div>`;

  const draw = () => {
    const rec = replay(p.moves), pos = rec.position, last = p.moves[p.moves.length - 1], over = p.over || ending(rec), mine = pos.color === p.side;
    drawBoard($("#b"), { pos, view: p.side, names, last, onMove: !over && mine ? push : null });
    const said = last ? `${p.moves.length}手目 ${moveText(replay(p.moves.slice(0, -1)).position, last)}` : "";
    if (over) return finishPlay(over, said);
    $("#st").textContent = `${said}${said ? "。" : ""}${mine ? (pos.checked ? "王手です。あなたの番です。" : "あなたの番です。") : "コンピュータが考えています…"}`;
    $("#ctl").innerHTML = `<button id="undo" ${p.moves.some((_, i) => (i % 2 === 0) === (p.side === "black")) ? "" : "disabled"}>待った</button>${mine && canDeclare(pos) ? '<button id="declare">入玉宣言で勝つ</button>' : ""}<button id="resign" class="danger">投了</button>`;
    if (!mine) reply(pos);
  };
  const push = (usi) => { p.moves.push(usi); keepPlay(p); draw(); };
  const reply = async (pos) => {
    const my = ++seq, set = settingOf(p.level, p.moves.length), t = Date.now();
    job = engine.think({ init: INIT, moves: p.moves, ms: 3000, limit: set.limit, multipv: set.multipv, urgent: true });
    try {
      const lines = await job.done;
      if (!lines || my !== seq || !alive) return;
      const usi = choose(lines, set.wobble);
      await new Promise((ok) => setTimeout(ok, Math.max(0, 500 - (Date.now() - t))));
      if (my !== seq || !alive) return;
      if (usi) push(usi);
      else end(lines[0].mate > 0 && canDeclare(pos) ? { winner: pos.color, why: "入玉宣言" } : { winner: p.side, why: "投了" });
    } catch (e) {
      if (my !== seq || !alive) return;
      $("#st").innerHTML = `<span class="error">${esc(e.message)}</span> <button id="again">もう一度考えさせる</button>`;
    }
  };
  const end = (over) => { seq++; job?.cancel(); p.over = over; keepPlay(p); draw(); };
  const finishPlay = (over, said) => {
    const r = over.winner === "draw" ? "引き分け" : over.winner === p.side ? "あなたの勝ち" : "コンピュータの勝ち";
    $("#st").innerHTML = `<span class="verdict">${r}</span><br>${p.moves.length}手・${over.why}<br><span class="sub">${said}</span>`;
    $("#ctl").innerHTML = `${p.moves.length ? '<button class="main" id="keep">保存して感想戦へ</button>' : ""}<button id="new">保存せずに終わる</button>`;
    p.over = over; keepPlay(p);
  };
  main.onclick = async (e) => {
    const id = e.target.closest("button")?.id;
    if (id === "undo") { // 自分の番に戻るまで取り消す
      seq++; job?.cancel();
      do p.moves.pop(); while (p.moves.length && (p.moves.length % 2 === 0) !== (p.side === "black"));
      keepPlay(p); draw();
    } else if (id === "resign") {
      if (await askChoice("投了しますか？", [["yes", "投了する"], ["no", "続ける", true]]) === "yes" && alive && !p.over) end({ winner: p.side === "black" ? "white" : "black", why: "投了" });
    } else if (id === "declare") end({ winner: p.side, why: "入玉宣言" });
    else if (id === "again") draw();
    else if (id === "new") { keepPlay(null); render(); }
    else if (id === "keep") {
      e.target.disabled = true;
      const d = new Date(p.start), z = (x) => String(x).padStart(2, "0");
      const g = makeGame({ date: `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`, ...names, init: INIT, moves: p.moves, winner: p.over.winner });
      if (!games.some((x) => x.id === g.id)) await addGame(g, p.side, g.winner, { cpu: p.level + 1 });
      keepPlay(null); location.hash = "game/" + g.id; work();
    }
  };
  draw();
}

// ───────── 設定 ─────────
function viewSettings() {
  main.innerHTML = `<h1>設定</h1><div class="card"><label>対局で使っている自分の名前<input type="text" id="name" value="${esc(conf.name)}" autocomplete="off"></label><p class="sub" style="margin-top:6px">棋譜の先手・後手から自分の側を自動で選びます。</p></div>
  <div class="card"><span>解析のていねいさ</span><div class="seg">${Object.entries(SPEEDS).map(([k, v]) => `<label><input type="radio" name="sp" value="${k}" ${conf.speed === k ? "checked" : ""}><span>${v.name}<br>${v.ms / 1000}秒/手</span></label>`).join("")}</div><p class="sub">100手の対局なら「ふつう」で2分ほど。画面を閉じると止まり、次に開いたとき続きから進みます。</p></div>
  <div class="card"><h2>バックアップ</h2><p class="sub">対局と解析結果は、この端末のブラウザの中だけにあります。iPhoneのSafariは、しばらく使わないサイトのデータを消すことがあります。ホーム画面に追加して使い、ときどき書き出してください。</p><div class="row"><button id="out">書き出す</button><button id="in">読み込む</button><input type="file" id="inf" hidden accept=".json,application/json"></div><p id="bm" role="status"></p></div>
  <div class="card sub"><b>数字の見方</b><p>「期待勝率」は評価値を換算したもの（1 ÷ (1 + e<sup>−評価値/600</sup>)）。1手で${DUBIOUS * 100}ポイント以上下げた手を疑問手、${BLUNDER * 100}ポイント以上を悪手としています。</p><b>使っているソフト</b><p>思考エンジン：<a href="https://github.com/yaneurao/YaneuraOu">やねうら王</a>（GPLv3）の WebAssembly 版 <a href="https://www.npmjs.com/package/@mizarjp/yaneuraou.k-p">@mizarjp/yaneuraou.k-p</a>。評価関数は SuishoPetite（たややん＠水匠 氏）。棋譜の読み書き：<a href="https://github.com/sunfish-shogi/tsshogi">tsshogi</a>（MIT）。このアプリ自体も <a href="vendor/yaneuraou/LICENSE.md">GPLv3</a> で、<a href="https://github.com/dora9991/math-dialogue/tree/main/public/shogi-karte">ソース</a>を公開しています。</p></div>`;
  $("#name").onchange = (e) => { conf.name = e.target.value.trim(); store.saveSettings(conf); };
  main.onchange = (e) => { if (e.target.name === "sp") { conf.speed = e.target.value; store.saveSettings(conf); } };
  $("#out").onclick = () => {
    const a = document.createElement("a"), d = new Date();
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "shogi-karte", version: 1, games, practice: practice.records() })], { type: "application/json" }));
    a.download = `shogi-karte-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}.json`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  $("#in").onclick = () => $("#inf").click();
  $("#inf").onchange = async (e) => {
    try {
      const data = JSON.parse(await e.target.files[0].text());
      if (data.app !== "shogi-karte" || !Array.isArray(data.games)) throw new Error("将棋カルテのバックアップではありません。");
      let n = 0;
      for (const x of data.games) {
        if (!/^[0-9a-z]+$/.test(x.id) || !Array.isArray(x.moves) || !x.moves.every((u) => /^([1-9][a-i]|[PLNSGBR]\*)[1-9][a-i]\+?$/.test(u)) || !["black", "white"].includes(x.side) || typeof x.addedAt !== "string") throw new Error("壊れている対局があります。");
        if (games.some((g) => g.id === x.id)) continue;
        if (x.status === "done") finish(x); // 型などは保存値を信用せず、評価値から作り直す
        await store.putGame(x); games.push(x); n++;
      }
      practice.mergeRecords(data.practice);
      $("#bm").textContent = `${n}局を読み込みました。`; work();
    } catch (err) { $("#bm").textContent = "読み込めませんでした：" + err.message; }
  };
}

// ───────── 画面の切り替え ─────────
function render() {
  leave?.(); leave = null; main.onclick = null; main.onchange = null;
  const [page, a, b] = location.hash.slice(1).split("/");
  ({ play: viewPlay, games: viewGames, add: viewAdd, game: () => viewGame(a, b), mistakes: () => viewMistakes(a), drill: () => viewDrill(a, b), settings: viewSettings }[page] || viewKarte)();
  const tab = { play: "play", games: "games", add: "games", game: "games", drill: "drill", settings: "settings" }[page] || "karte";
  document.querySelectorAll("#tabs a").forEach((t) => (t.hash === "#" + tab ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current")));
}

async function boot() {
  // エンジンに必要なヘッダーはサービスワーカーが付ける。初回だけ1度読み込み直す
  if ("serviceWorker" in navigator) {
    try {
      await navigator.serviceWorker.register("sw.js");
      await navigator.serviceWorker.ready;
      if (!self.crossOriginIsolated && !sessionStorage.getItem("sk-reloaded")) { sessionStorage.setItem("sk-reloaded", "1"); location.reload(); return; }
      if (self.crossOriginIsolated) sessionStorage.removeItem("sk-reloaded");
    } catch { /* サービスワーカーなしでも、記録を見ることはできる */ }
  }
  try { games = await store.allGames(); } catch { main.innerHTML = '<div class="card error">この端末では保存領域を使えません。プライベートブラウズを解除して開き直してください。</div>'; return; }
  games.forEach((g) => { g.failed = false; });
  addEventListener("hashchange", () => { render(); scrollTo(0, 0); });
  document.addEventListener("visibilitychange", async () => { if (!document.hidden && running) wake = await navigator.wakeLock?.request("screen").catch(() => null); });
  render(); work();
}
boot();
