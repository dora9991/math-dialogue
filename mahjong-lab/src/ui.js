// 画面
import { tileName, typeOf, isRedId, countsOf } from "./tiles.js";
import { ukeire } from "./shanten.js";
import { parseMjlog, parseLogRefs } from "./parse.js";
import { makeContext, evaluateDiscards, evaluateCall, estimateHan } from "./evaluate.js";
import { analyzeGame, decisionPoints, gameDate } from "./analyze.js";
import { basic, detail, gameSummary, mergeStats, mergeEmpirical, insights, callQuality, byDayOrder, CONDITIONS } from "./stats.js";
import { DEFAULT_RATES, CLASS_LABEL, sujiTrap } from "./danger.js";
import { goalList } from "./goals.js";
import { roundName, overtakeConditions, policy, isAllLast } from "./situation.js";
import { SAMPLE_GAMES } from "./sample-data.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pct = (v) => (v === null || v === undefined ? "–" : (v * 100).toFixed(1) + "%");
const pts = (v) => (v === null || v === undefined ? "–" : Math.round(v).toLocaleString("ja-JP"));
const signed = (v) => (v === null || v === undefined ? "–" : (v >= 0 ? "+" : "") + pts(v));

const state = {
  logs: new Map(), // id -> {id, xml, seat, game, sample}
  pending: [], // {id, seat}
  me: "",
  rates: { ...DEFAULT_RATES },
  results: [],
  view: { log: null, kyoku: 0, point: 0, reveal: false, flagKind: "すべて", flagLimit: 100 },
};

// ---------- 保存（使えない環境では黙って省略） ----------
let db = null;
function openDb() {
  return new Promise((done) => {
    try {
      const req = indexedDB.open("mahjong-lab", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("logs", { keyPath: "id" });
      req.onsuccess = () => { db = req.result; done(); };
      req.onerror = () => done();
    } catch { done(); }
  });
}
const store = () => db.transaction("logs", "readwrite").objectStore("logs");
const saveLog = (l) => { if (db && !l.sample) store().put({ id: l.id, xml: l.xml, seat: l.seat }); };
const loadSaved = () => new Promise((done) => {
  if (!db) return done([]);
  const req = store().getAll();
  req.onsuccess = () => done(req.result);
  req.onerror = () => done([]);
});
const pref = {
  get: (k) => { try { return JSON.parse(localStorage.getItem("mahjong-lab." + k)); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem("mahjong-lab." + k, JSON.stringify(v)); } catch { /* 保存できない環境 */ } },
};

// ---------- 読み込み ----------
async function textOf(file) {
  const buf = new Uint8Array(await file.arrayBuffer());
  if (buf[0] === 0x1f && buf[1] === 0x8b) {
    const stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).text();
  }
  return new TextDecoder().decode(buf);
}
function hashId(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 7) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return "file-" + (h >>> 0).toString(16) + "-" + s.length;
}
function addLog(xml, ref = {}, sample = false) {
  const id = ref.id || hashId(xml);
  const game = parseMjlog(xml, id);
  const log = { id, xml, seat: ref.seat ?? null, game, sample };
  state.logs.set(id, log);
  state.pending = state.pending.filter((p) => p.id !== id);
  saveLog(log);
}
async function addFiles(files) {
  const errors = [];
  let n = 0;
  for (const f of files) {
    try {
      addLog(await textOf(f), parseLogRefs(f.name)[0] || {});
      n++;
    } catch (e) { errors.push(`${f.name}: ${e.message}`); }
  }
  dropSample();
  message(`${n}件読み込みました。` + (errors.length ? ` 失敗：${errors.join(" / ")}` : ""));
  await refresh();
}
function dropSample() {
  if ([...state.logs.values()].some((l) => !l.sample)) {
    for (const [k, l] of state.logs) if (l.sample) state.logs.delete(k);
  }
}
const message = (t) => { $("msg").textContent = t; };

async function download() {
  const refs = parseLogRefs($("urls").value).filter((r) => !state.logs.has(r.id) || state.logs.get(r.id).sample);
  if (!refs.length) return message("新しい牌譜のURLが見つかりませんでした。");
  let n = 0;
  state.pending = [];
  for (const ref of refs) {
    message(`ダウンロード中 ${n + state.pending.length + 1}/${refs.length}…`);
    try {
      if (!location.protocol.startsWith("http")) throw new Error("no server");
      const res = await fetch(`api/log?id=${encodeURIComponent(ref.id)}`);
      const text = await res.text();
      if (!res.ok || !text.includes("<mjloggm")) throw new Error("fetch failed");
      addLog(text, ref);
      n++;
      await new Promise((r) => setTimeout(r, 700)); // 相手のサーバーに負荷をかけない
    } catch { state.pending.push(ref); }
  }
  dropSample();
  message(`${n}件ダウンロードしました。` + (state.pending.length ? ` ${state.pending.length}件は下の手順で取り込んでください。` : ""));
  await refresh();
}

function renderPending() {
  $("pending").innerHTML = state.pending.length
    ? `<h3>自動で取れなかった牌譜</h3><p>①リンクを開く ②表示された内容を全部コピー（または保存）③下の欄に貼って「取り込む」。</p>` +
      state.pending.map((p, i) => `<div class="pend"><a href="https://tenhou.net/0/log/?${esc(p.id)}" target="_blank" rel="noopener">${esc(p.id)}</a>
        <textarea data-i="${i}" rows="2" placeholder="&lt;mjloggm ...&gt; から始まる内容を貼り付け"></textarea><button data-paste="${i}">取り込む</button></div>`).join("")
    : "";
}

// ---------- 解析 ----------
function playerNames() {
  const n = new Map();
  for (const l of state.logs.values()) for (const name of l.game.names) n.set(name, (n.get(name) || 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1]);
}
function seatOf(log) {
  const i = log.game.names.indexOf(state.me);
  return i >= 0 ? i : null;
}
function chooseMe() {
  const names = playerNames();
  if (names.some(([n]) => n === state.me)) return;
  const tw = new Map();
  for (const l of state.logs.values()) if (l.seat !== null) tw.set(l.game.names[l.seat], (tw.get(l.game.names[l.seat]) || 0) + 1);
  const best = [...tw.entries()].sort((a, b) => b[1] - a[1])[0];
  state.me = best ? best[0] : names[0]?.[0] || "";
}

const analysisCache = new Map();
let running = 0;
async function refresh() {
  const token = ++running;
  chooseMe();
  $("me").innerHTML = playerNames().map(([n, c]) => `<option value="${esc(n)}" ${n === state.me ? "selected" : ""}>${esc(n || "（名前なし）")}（${c}戦）</option>`).join("");
  renderPending();
  const rateKey = JSON.stringify(state.rates);
  const results = [];
  const logs = [...state.logs.values()].sort((a, b) => a.id.localeCompare(b.id));
  for (let i = 0; i < logs.length; i++) {
    const seat = seatOf(logs[i]);
    if (seat === null) continue;
    const key = `${logs[i].id}|${seat}|${rateKey}`;
    if (!analysisCache.has(key)) {
      $("progress").textContent = `解析中 ${i + 1}/${logs.length}…`;
      await new Promise((r) => setTimeout(r, 0));
      if (token !== running) return;
      try { analysisCache.set(key, analyzeGame(logs[i].game, seat, state.rates)); }
      catch (e) { message(`${logs[i].id} の解析に失敗しました：${e.message}`); continue; }
    }
    results.push(analysisCache.get(key));
  }
  $("progress").textContent = "";
  state.results = results;
  $("samplenote").hidden = !logs.some((l) => l.sample);
  if (!state.logs.has(state.view.log)) Object.assign(state.view, { log: logs[0]?.id ?? null, kyoku: 0, point: 0 });
  renderList();
  renderStats();
  renderFlags();
  renderReview();
  renderSettings();
}

function renderList() {
  const rows = state.results.map((r) => `<tr><td>${esc(r.game.date || "–")}</td><td>${r.game.placement ? r.game.placement + "位" : "–"}</td>
    <td class="num">${pts(r.game.score)}</td><td class="num">${r.records.length}局</td>
    <td><button data-open="${esc(r.game.id)}">見る</button> <button data-del="${esc(r.game.id)}">削除</button></td></tr>`).join("");
  $("list").innerHTML = state.results.length
    ? `<div class="scroll"><table><tr><th>日付</th><th>順位</th><th>点数</th><th>局数</th><th></th></tr>${rows}</table></div>`
    : "<p>まだ牌譜がありません。</p>";
}

// ---------- 成績 ----------
const tile = (label, value, sub = "") => `<div class="stat"><span>${label}</span><b>${value}</b><small>${sub}</small></div>`;
const bars = (items) => {
  const max = Math.max(...items.map((i) => i.v), 0.001);
  return `<div class="bars">` + items.map((i) => `<div class="bar" title="${esc(i.label)}：${esc(i.text)}"><span>${esc(i.label)}</span><i><u style="width:${(i.v / max) * 100}%"></u></i><em>${esc(i.text)}</em></div>`).join("") + `</div>`;
};

function renderStats() {
  const recs = state.results.flatMap((r) => r.records);
  if (!recs.length) { $("stats").innerHTML = "<p>牌譜を読み込むと成績が表示されます。</p>"; return; }
  const b = basic(recs);
  const g = gameSummary(state.results.map((r) => r.game));
  const st = mergeStats(state.results.map((r) => r.stat));
  const d = detail(recs);
  const fmt = (v, u) => (u === "%" ? pct(v) : v === null ? "–" : u === "点" ? pts(v) + "点" : v.toFixed(1) + u);
  const cond = CONDITIONS.map(([name, f]) => {
    const x = basic(recs.filter(f));
    return `<tr><th>${name}</th><td>${x.n}</td><td>${pct(x.win)}</td><td>${pct(x.deal)}</td><td>${pct(x.riichi)}</td><td>${pct(x.call)}</td><td>${pts(x.winPoints)}</td><td>${pts(x.dealPoints)}</td><td>${signed(x.delta)}</td></tr>`;
  }).join("");
  const section = (name) => `<div class="card"><h3>${name}</h3><table>${d[name].map(([l, v, u]) => `<tr><th>${l}</th><td class="num">${fmt(v, u)}</td></tr>`).join("")}</table></div>`;
  $("stats").innerHTML = `
    <div class="stats">
      ${tile("対局・局", `${g.games}<small>戦</small> ${b.n}<small>局</small>`)}
      ${tile("平均順位", g.average?.toFixed(2) ?? "–", `トビ率 ${pct(g.tobi)}`)}
      ${tile("和了率", pct(b.win), `平均 ${pts(b.winPoints)}点`)}
      ${tile("放銃率", pct(b.deal), `平均 ${pts(b.dealPoints)}点`)}
      ${tile("立直率", pct(b.riichi))}
      ${tile("副露率", pct(b.call))}
      ${tile("局収支", signed(b.delta), "点／局")}
    </div>
    <div class="card"><h3>振り返りのヒント</h3><ul class="hints">${insights(b, st, b.n).map((i) => `<li class="${i.tone}"><b>${{ good: "✓ 良い", watch: "▲ 確認", note: "ℹ 参考" }[i.tone]}</b>${esc(i.text)}</li>`).join("")}</ul></div>
    <div class="card"><h3>判断の一致率（このアプリの推定との比較）</h3><table>
      <tr><th>牌効率（脅威がない場面で受け入れ最大を選んだ）</th><td class="num">${pct(st.effChecked ? st.effMatch / st.effChecked : null)}</td><td class="num">${st.effChecked}場面</td></tr>
      <tr><th>押し引き</th><td class="num">${pct(st.pushSpots ? st.pushAgree / st.pushSpots : null)}</td><td class="num">${st.pushSpots}場面</td></tr>
      <tr><th>聴牌判断（立直かダマか）</th><td class="num">${pct(st.tenpaiSpots ? st.tenpaiAgree / st.tenpaiSpots : null)}</td><td class="num">${st.tenpaiSpots}場面</td></tr>
      <tr><th>鳴き判断</th><td class="num">${pct(st.callSpots ? st.callAgree / st.callSpots : null)}</td><td class="num">${st.callSpots}場面</td></tr>
      <tr><th>他家立直に現物を切った</th><td class="num">${pct(st.facing ? st.genbutsuCut / st.facing : null)}</td><td class="num">${st.facing}打</td></tr>
      <tr><th>現物以外を切ったときの危険度（平均の目安）</th><td class="num">${pct(st.riskCut ? st.riskSum / st.riskCut : null)}</td><td class="num">${st.riskCut}打</td></tr>
    </table></div>
    <div class="card"><h3>強い人との比較</h3><div class="scroll"><table><tr><th></th><th>あなた</th><th>天鳳位の平均</th><th>鳳凰卓全体</th></tr>
      <tr><th>和了率</th><td class="num">${pct(b.win)}</td><td class="num">–</td><td class="num">21.1%</td></tr>
      <tr><th>放銃率</th><td class="num">${pct(b.deal)}</td><td class="num">11%台が多い</td><td class="num">12.4%</td></tr>
      <tr><th>立直率</th><td class="num">${pct(b.riichi)}</td><td class="num">16.9%</td><td class="num">18.4%</td></tr>
      <tr><th>副露率</th><td class="num">${pct(b.call)}</td><td class="num">34.1%</td><td class="num">32.6%</td></tr>
      <tr><th>平均打点</th><td class="num">${pts(b.winPoints)}</td><td class="num">–</td><td class="num">5,789</td></tr></table></div>
      <p class="muted">公開されている集計値です。<a href="https://note.com/u_nada_sasuke/n/n972a30a8580e" target="_blank" rel="noopener">歴代天鳳位（2023年1月時点）</a>／<a href="https://blog.kobalab.net/entry/2024/11/04/215201" target="_blank" rel="noopener">鳳凰卓（2023年）</a>。卓のレベルと時期が違うので目安です。</p></div>
    <div class="card"><h3>鳴きの場面ごと（1回目の鳴き）</h3><div class="scroll"><table><tr><th>場面</th><th>回数</th><th>和了率</th><th>放銃率</th><th>局収支</th></tr>${callQuality(recs).map((q) => `<tr><th>${q.label}</th><td class="num">${q.n}</td><td class="num">${pct(q.win)}</td><td class="num">${pct(q.deal)}</td><td class="num">${signed(q.delta)}</td></tr>`).join("")}</table></div>
      <p class="muted">近い＝鳴いて1向聴以下。高い＝およそ3翻以上。回数が少ないうちは大きくぶれます。</p></div>
    <div class="card"><h3>その日の何戦目か（疲れの影響）</h3><div class="scroll"><table><tr><th></th><th>対局</th><th>平均順位</th><th>和了率</th><th>放銃率</th></tr>${byDayOrder(state.results).map((x) => `<tr><th>${x.label}</th><td class="num">${x.games}</td><td class="num">${x.place?.toFixed(2) ?? "–"}</td><td class="num">${pct(x.win)}</td><td class="num">${pct(x.deal)}</td></tr>`).join("")}</table></div>
      <p class="muted">読み込んだ牌譜の中での順番です。同じ時間帯の対局は順番が入れ替わることがあります。</p></div>
    <div class="card"><h3>条件ごとの比較</h3><div class="scroll"><table class="cond"><tr><th>条件</th><th>局数</th><th>和了率</th><th>放銃率</th><th>立直率</th><th>副露率</th><th>和了打点</th><th>放銃点</th><th>局収支</th></tr>${cond}</table></div></div>
    <div class="grid">${["和了", "立直", "副露", "守備", "流局"].map(section).join("")}
      <div class="card"><h3>順位の分布</h3>${g.games ? bars(g.places.map((n, i) => ({ label: `${i + 1}位`, v: n, text: `${n}回` }))) : "<p>–</p>"}</div>
      <div class="card"><h3>和了した役（目標の形の傾向）</h3>${d.yaku.length ? bars(d.yaku.map((y) => ({ label: y.name, v: y.n, text: `${y.n}回 ${pct(y.share)}` }))) : "<p>–</p>"}</div>
      <div class="card"><h3>配牌の向聴数ごと</h3><table><tr><th>配牌</th><th>局数</th><th>和了率</th><th>放銃率</th></tr>${d.haipai.map((h) => `<tr><th>${h.s === 0 ? "聴牌" : h.s + (h.s === 6 ? "向聴以上" : "向聴")}</th><td class="num">${h.n}</td><td class="num">${pct(h.win)}</td><td class="num">${pct(h.deal)}</td></tr>`).join("")}</table></div>
    </div>
    <p><button id="csv">局ごとのデータをCSVで出力（欄からコピーもできます）</button></p><textarea id="csvbox" rows="4" hidden></textarea>`;
}

function csvText() {
  const head = ["日付", "牌譜ID", "局", "親", "開始順位", "配牌向聴", "和了", "放銃", "立直", "副露数", "和了点", "放銃点", "収支", "役"];
  const rows = state.results.flatMap((r) => r.records.map((x) => [r.game.date, x.gameId, x.name, x.dealer ? 1 : 0, x.rank, x.haipai, x.won ? 1 : 0, x.dealt ? 1 : 0, x.riichi ? 1 : 0, x.open, x.winPoints ?? "", x.dealPoints ?? "", x.delta, (x.yaku || []).join(" ")]));
  return [head, ...rows].map((r) => r.join(",")).join("\n");
}

// ---------- 気になる局面 ----------
function renderFlags() {
  const all = state.results.flatMap((r) => r.flags.map((f) => ({ ...f, date: r.game.date, name: r.records[f.kyoku].name })));
  const kinds = ["すべて", "点数状況", "放銃", "押し引き", "牌効率", "聴牌判断", "鳴き"];
  const list = all.filter((f) => state.view.flagKind === "すべて" || f.kind === state.view.flagKind).sort((a, b) => b.severity - a.severity);
  $("flags").innerHTML = `<div class="chips">${kinds.map((k) => `<button data-kind="${k}" class="${k === state.view.flagKind ? "on" : ""}">${k} ${k === "すべて" ? all.length : all.filter((f) => f.kind === k).length}</button>`).join("")}</div>
    <p class="muted">影響が大きそうな順です。推定による指摘なので、「なぜそう打ったか」を思い出しながら見てください。</p>
    <ul class="flags">${list.slice(0, state.view.flagLimit).map((f) => `<li><button data-flag="${esc(f.gameId)}|${f.kyoku}|${f.index}"><b>${f.kind}</b><span>${esc(f.date)} ${f.name}</span>${esc(f.text)}</button></li>`).join("")}</ul>
    ${list.length > state.view.flagLimit ? `<button id="more">さらに表示（残り${list.length - state.view.flagLimit}件）</button>` : ""}`;
}

// ---------- 局面検討 ----------
const KAN = ["一", "二", "三", "四", "五", "六", "七", "八", "九"];
function tileHtml(t, { red = false, cls = "" } = {}) {
  const suit = t >= 27 ? "z" : "mps"[(t / 9) | 0];
  const face = t >= 27 ? `<b>${tileName(t)}</b>` : `<b>${suit === "m" ? KAN[t % 9] : (t % 9) + 1}</b><i>${{ m: "萬", p: "筒", s: "索" }[suit]}</i>`;
  return `<span class="tile ${suit}${t === 32 ? " hatsu" : t === 33 ? " chun" : ""}${red ? " red" : ""} ${cls}" title="${red ? "赤" : ""}${tileName(t)}">${face}</span>`;
}
const idHtml = (id, game, cls) => tileHtml(typeOf(id), { red: isRedId(id, game.aka), cls });
const typesHtml = (list) => list.map((t) => tileHtml(t)).join("");

function currentPoints() {
  const log = state.logs.get(state.view.log);
  if (!log) return null;
  const seat = seatOf(log);
  if (seat === null) return null;
  const kyoku = log.game.kyokus[state.view.kyoku];
  const { points } = decisionPoints(kyoku, seat);
  const usable = points.filter((p) => {
    if (p.kind === "discard") return true;
    if (p.preempted) return false;
    return !!evaluateCall(makeContext(log.game, kyoku, p.state, seat, state.rates), p.tile, p.from);
  });
  return { log, seat, kyoku, points: usable };
}

function renderBoard(log, seat, kyoku, p) {
  const st = p.state, game = log.game;
  const panel = (q) => {
    const rel = ["自分", "下家", "対面", "上家"][(q - seat + 4) % 4];
    const hand = st.hands[q];
    const c = countsOf(hand);
    let waits = "";
    if (q !== seat && state.view.reveal) {
      if (hand.length % 3 === 1) {
        const u = ukeire(c, st.melds[q].length, c);
        waits = u.shanten === 0 ? `<div class="waits">待ち ${typesHtml(u.tiles.map((x) => x.t))}</div>` : `<div class="waits">${u.shanten}向聴</div>`;
      }
      waits = `<div class="hand small">${hand.map((id) => idHtml(id, game)).join("")}</div>` + waits;
    }
    return `<div class="seat ${q === seat ? "me" : ""}">
      <div class="who"><b>${rel}</b> ${esc(game.names[q])} <span class="num">${pts(st.scores[q])}</span>${q === kyoku.oya ? " <em>親</em>" : ""}${st.riichi[q] ? " <em class='riichi'>立直</em>" : ""}</div>
      <div class="river">${st.rivers[q].map((d) => idHtml(d.tile, game, `${d.riichi ? "side" : ""} ${d.tsumogiri ? "tsumogiri" : ""} ${d.called ? "called" : ""}`)).join("")}</div>
      ${st.melds[q].length ? `<div class="melds">${st.melds[q].map((m) => `<span class="meld">${m.tiles.map((id) => idHtml(id, game)).join("")}</span>`).join("")}</div>` : ""}
      ${waits}</div>`;
  };
  return `<div class="info">${roundName(kyoku.round)} ${kyoku.honba}本場／供託${st.sticks}／残り${st.wall}枚／ドラ表示 ${st.doraInd.map((id) => idHtml(id, game)).join("")}</div>
    <div class="board">${[3, 2, 1].map((k) => panel((seat + k) % 4)).join("")}${panel(seat)}</div>`;
}

function renderDiscardAdvice(ctx, p, game) {
  const res = evaluateDiscards(ctx, { deep: true });
  const chosen = typeOf(p.tile);
  const hasThreat = ctx.threats.length > 0;
  const rows = [...res.cands].sort((a, b) => b.ev - a.ev).map((c) => {
    const tags = [c.t === chosen ? "実戦" : "", c.t === res.best.t ? "推奨" : "", c.t === res.efficiency.t ? "受入最大" : "", hasThreat && c.t === res.safest.t ? "最安全" : ""].filter(Boolean);
    const safety = c.dangerPer?.map((d) => `${["", "下家", "対面", "上家"][(d.seat - ctx.seat + 4) % 4]}:${CLASS_LABEL[d.cls]}`).join(" ") || "";
    return `<tr class="${c.t === chosen ? "chosen" : ""}"><td>${tileHtml(c.t)} ${tags.map((t) => `<span class="tag">${t}</span>`).join("")}</td>
      <td class="num">${c.shanten === 0 ? "聴牌" : c.shanten}</td><td class="num">${c.ukeire}枚</td>
      <td class="num">${hasThreat ? pct(c.danger) : "–"}<small>${safety}</small></td>
      <td class="num">${pct(c.pWin)}</td><td class="num">${pts(Math.round(c.value / 100) * 100)}</td><td class="num">${signed(Math.round(c.ev / 10) * 10)}</td></tr>`;
  }).join("");
  const best = res.best;
  const riichiText = best.modes && best.modes.length > 1
    ? `<div class="card"><h3>聴牌判断（${tileName(best.t)}切りの場合）</h3><table><tr><th></th><th>和了率</th><th>平均打点</th><th>期待値</th></tr>${best.modes.map((m) => `<tr><th>${m.mode === "riichi" ? "立直" : "ダマ"}</th><td class="num">${pct(m.pWin)}</td><td class="num">${pts(Math.round(m.value / 100) * 100)}</td><td class="num">${signed(Math.round(m.ev / 10) * 10)}</td></tr>`).join("")}</table></div>` : "";
  const waits = best.waits?.length
    ? `<div class="card"><h3>待ちと打点（${tileName(best.t)}切り${best.goodShape ? "・良形" : "・愚形"}）</h3><table><tr><th>待ち</th><th>残り</th><th>ロン</th><th>ツモ</th><th>役（立直時は立直込み）</th></tr>${best.waits.map((w) => `<tr><td>${tileHtml(w.t)}</td><td class="num">${w.n}</td><td class="num">${w.ron ? pts(w.ron) : "役なし"}</td><td class="num">${w.tsumo ? pts(w.tsumo) : "役なし"}</td><td>${w.yaku.join("・")}</td></tr>`).join("")}</table></div>` : "";
  const chosenCand = res.cands.find((c) => c.t === chosen);
  const trap = ctx.threats.filter((t) => t.riichi).map((t) => sujiTrap(p.state, t.seat, chosen)).find(Boolean);
  const accept = chosenCand.ukeireTiles.filter((x) => x.n);
  return `<div class="verdict"><div>実戦 ${idHtml(p.tile, game)}${p.riichi ? " <em class='riichi'>立直宣言</em>" : ""}　推奨 ${tileHtml(best.t)}${best.mode === "riichi" ? " で立直" : best.mode === "dama" ? " でダマ" : ""}</div>
      ${res.endsGame ? "<div><b>最終局：和了ればトップで終了。打点より和了りやすさを優先して評価しています。</b></div>" : ""}
      ${res.verdict ? `<div><b class="judge">${res.verdict}</b> ${res.reasons.join("／")}</div>` : ""}
      ${trap ? `<div>▲ ${trap}</div>` : ""}</div>
    <div class="card"><h3>打牌の比較</h3><div class="scroll"><table><tr><th>打牌</th><th>向聴</th><th>受け入れ</th><th>放銃率の目安</th><th>和了率</th><th>打点</th><th>期待値</th></tr>${rows}</table></div>
      <p>実戦の受け入れ：${accept.length ? accept.map((x) => `${tileHtml(x.t)}<small>${x.n}</small>`).join("") : "なし"}</p></div>
    ${riichiText}${waits}`;
}

function renderCallAdvice(ctx, p, game) {
  const r = evaluateCall(ctx, p.tile, p.from);
  const label = { call: "鳴き推奨", pass: "スルー推奨", either: "どちらもあり" }[r.rec];
  const rows = r.options.map((o) => `<tr><td>${o.type === "pon" ? "ポン" : "チー"} ${typesHtml(o.meld.type === "chi" ? [o.meld.t, o.meld.t + 1, o.meld.t + 2] : [o.meld.t, o.meld.t, o.meld.t])}</td>
    <td class="num">${r.before} → ${o.after.shanten}</td><td>その後の打牌 ${tileHtml(o.after.x)}</td><td class="num">${o.after.total}枚</td><td>${o.after.yaku || "役なし"}</td></tr>`).join("");
  return `<div class="verdict"><div>${["", "下家", "対面", "上家"][(p.from - ctx.seat + 4) % 4]}の ${idHtml(p.tile, game)}　実戦：${p.actual ? "鳴いた" : "スルー"}</div>
    <div><b class="judge">${label}</b> ${r.reason}</div></div>
    <div class="card"><h3>鳴いた場合</h3><div class="scroll"><table><tr><th>鳴き方</th><th>向聴</th><th>打牌</th><th>受け入れ</th><th>役</th></tr>${rows}</table></div></div>`;
}

function renderSide(ctx, p, kyoku, game, seat) {
  const st = p.state;
  const hand = st.hands[seat];
  const melds = st.melds[seat];
  const c = countsOf(hand);
  const goals = goalList(c, melds.map((m) => ({ type: m.type, t: m.t })), ctx.roundWind, ctx.seatWind).slice(0, 8);
  const sh = ukeire(c, melds.length, ctx.visible).shanten;
  const aka = [...hand, ...melds.flatMap((m) => m.tiles)].filter((id) => isRedId(id, game.aka)).length;
  const est = estimateHan(c, melds, { ...ctx, aka });
  const pol = policy({ game, kyoku, scores: st.scores, seat, shanten: sh, han: est.han, turn: st.rivers[seat].length + 1, threats: ctx.threats });
  const cond = overtakeConditions(st.scores, seat, kyoku.oya, kyoku.honba, st.sticks);
  const who = (q) => ["自分", "下家", "対面", "上家"][(q - seat + 4) % 4];
  return `<div class="card"><h3>方針</h3><p><b>${pol.label}</b></p><p class="muted">${pol.reasons.join("・") || "特に急ぐ理由はなし"}</p></div>
    <div class="card"><h3>目標の形</h3><table><tr><th>役</th><th>聴牌まで</th><th>翻</th></tr>${goals.map((g) => `<tr><td>${g.name}</td><td class="num">${g.shanten <= 0 ? "聴牌" : g.shanten + "向聴"}</td><td class="num">${g.han}</td></tr>`).join("")}</table>
      <p class="muted">ドラ・赤 ${est.dora}枚／打点の見込み 約${est.han.toFixed(1)}翻</p></div>
    <div class="card"><h3>点数状況${isAllLast(game, kyoku) ? "（オーラス）" : ""}</h3><table>${[0, 1, 2, 3].sort((a, b) => st.scores[b] - st.scores[a]).map((q) => `<tr><td>${who(q)}</td><td class="num">${pts(st.scores[q])}</td><td class="num">${q === seat ? "" : signed(st.scores[q] - st.scores[seat])}</td></tr>`).join("")}</table>
      ${cond.map((x) => `<p>${who(x.target)}を抜くには：直撃 <b>${x.direct}</b>／他からロン <b>${x.other}</b>／ツモ <b>${x.tsumo}</b></p>`).join("") || "<p>現在トップ目です。</p>"}</div>`;
}

function renderReview() {
  const box = $("review");
  const logs = [...state.logs.values()].filter((l) => seatOf(l) !== null).sort((a, b) => a.id.localeCompare(b.id));
  if (!logs.length) { box.innerHTML = "<p>牌譜を読み込むと局面を検討できます。</p>"; return; }
  if (!logs.some((l) => l.id === state.view.log)) Object.assign(state.view, { log: logs[0].id, kyoku: 0, point: 0 });
  const cur = currentPoints();
  const { log, seat, kyoku, points } = cur;
  state.view.point = Math.max(0, Math.min(state.view.point, points.length - 1));
  const p = points[state.view.point];
  const res = state.results.find((r) => r.game.id === log.id);
  const controls = `<div class="controls">
    <select id="selLog">${logs.map((l, i) => `<option value="${esc(l.id)}" ${l.id === log.id ? "selected" : ""}>${gameDate(l.id) || "対局"} #${i + 1}</option>`).join("")}</select>
    <select id="selKyoku">${log.game.kyokus.map((k, i) => { const r = res?.records[i]; return `<option value="${i}" ${i === state.view.kyoku ? "selected" : ""}>${roundName(k.round)} ${k.honba}本場${r ? (r.won ? "・和了" : r.dealt ? "・放銃" : "") : ""}</option>`; }).join("")}</select>
    <button data-step="-1">◀ 前</button><span class="num">${points.length ? state.view.point + 1 : 0}/${points.length}</span><button data-step="1">次 ▶</button>
    <label><input type="checkbox" id="reveal" ${state.view.reveal ? "checked" : ""}> 相手の手を見る（答え合わせ）</label></div>`;
  if (!p) { box.innerHTML = controls + "<p>この局には自分の判断場面がありません。</p>"; return; }
  const ctx = makeContext(log.game, kyoku, p.state, seat, state.rates);
  const hand = p.state.hands[seat];
  const handHtml = `<div class="hand">${hand.filter((id) => id !== p.state.draw).map((id) => idHtml(id, log.game)).join("")}${p.state.draw !== null && hand.includes(p.state.draw) ? `<span class="draw">${idHtml(p.state.draw, log.game)}</span>` : ""}${p.state.melds[seat].map((m) => `<span class="meld">${m.tiles.map((id) => idHtml(id, log.game)).join("")}</span>`).join("")}</div>`;
  box.innerHTML = controls + renderBoard(log, seat, kyoku, p) + handHtml +
    `<div class="review"><div>${p.kind === "discard" ? renderDiscardAdvice(ctx, p, log.game) : renderCallAdvice(ctx, p, log.game)}</div><div>${renderSide(ctx, p, kyoku, log.game, seat)}</div></div>`;
}

// ---------- 設定 ----------
function renderSettings() {
  const emp = mergeEmpirical(state.results.map((r) => r.empirical));
  $("rates").innerHTML = `<div class="scroll"><table><tr><th>牌の種類</th><th>使用中の目安(%)</th><th>読み込んだ牌譜での実測</th></tr>${Object.keys(DEFAULT_RATES).map((k) => {
    const [n, h] = emp[k] || [0, 0];
    return `<tr><th>${CLASS_LABEL[k]}</th><td><input type="number" min="0" max="50" step="0.5" data-rate="${k}" value="${state.rates[k]}"></td><td class="num">${n ? `${pct(h / n)}（${h}/${n}打）` : "–"}</td></tr>`;
  }).join("")}</table></div><button id="resetRates">初期値に戻す</button>`;
}

// ---------- 操作 ----------
function tab(name) {
  for (const s of document.querySelectorAll("main > section")) s.hidden = s.id !== "tab-" + name;
  for (const b of document.querySelectorAll("nav button")) b.classList.toggle("on", b.dataset.tab === name);
}
function openPosition(id, kyoku, index) {
  Object.assign(state.view, { log: id, kyoku, point: 0 });
  const cur = currentPoints();
  const i = cur.points.findIndex((p) => p.index >= index);
  state.view.point = i < 0 ? cur.points.length - 1 : i;
  tab("review");
  renderReview();
  window.scrollTo(0, 0);
}

document.addEventListener("click", async (e) => {
  const el = e.target.closest("button");
  if (!el) return;
  const d = el.dataset;
  if (d.tab) tab(d.tab);
  else if (el.id === "download") download();
  else if (el.id === "sample") {
    for (const s of SAMPLE_GAMES) addLog(s.xml, { id: s.id, seat: 0 }, true);
    await refresh();
    tab("stats");
  } else if (d.paste !== undefined) {
    const ref = state.pending[Number(d.paste)];
    const text = document.querySelector(`textarea[data-i="${d.paste}"]`).value.trim();
    try { addLog(text, ref); dropSample(); message("取り込みました。"); await refresh(); }
    catch (err) { message(err.message); }
  } else if (d.del) {
    state.logs.delete(d.del);
    if (db) store().delete(d.del);
    await refresh();
  } else if (d.open) openPosition(d.open, 0, 0);
  else if (d.flag) { const [id, k, i] = d.flag.split("|"); openPosition(id, Number(k), Number(i)); }
  else if (d.kind) { state.view.flagKind = d.kind; state.view.flagLimit = 100; renderFlags(); }
  else if (el.id === "more") { state.view.flagLimit += 100; renderFlags(); }
  else if (d.step) { state.view.point += Number(d.step); renderReview(); }
  else if (el.id === "resetRates") { state.rates = { ...DEFAULT_RATES }; pref.set("rates", state.rates); await refresh(); }
  else if (el.id === "csv") {
    const text = csvText();
    const box = $("csvbox");
    box.hidden = false;
    box.value = text;
    box.select();
    try {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv" }));
      a.download = "mahjong-lab.csv";
      a.click();
    } catch { /* 保存できない環境では欄からコピー */ }
  }
});
document.addEventListener("change", async (e) => {
  const el = e.target;
  if (el.id === "files") { await addFiles(el.files); el.value = ""; }
  else if (el.id === "me") { state.me = el.value; pref.set("me", state.me); await refresh(); }
  else if (el.id === "selLog") { Object.assign(state.view, { log: el.value, kyoku: 0, point: 0 }); renderReview(); }
  else if (el.id === "selKyoku") { state.view.kyoku = Number(el.value); state.view.point = 0; renderReview(); }
  else if (el.id === "reveal") { state.view.reveal = el.checked; renderReview(); }
  else if (el.dataset.rate) { state.rates[el.dataset.rate] = Number(el.value) || 0; pref.set("rates", state.rates); await refresh(); }
});
document.addEventListener("keydown", (e) => {
  if ($("tab-review").hidden || e.target.matches("input,select,textarea")) return;
  if (e.key === "ArrowLeft") { state.view.point--; renderReview(); }
  if (e.key === "ArrowRight") { state.view.point++; renderReview(); }
});
document.addEventListener("dragover", (e) => e.preventDefault());
document.addEventListener("drop", (e) => { e.preventDefault(); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });

(async () => {
  state.me = pref.get("me") || "";
  state.rates = { ...DEFAULT_RATES, ...(pref.get("rates") || {}) };
  await openDb();
  for (const l of await loadSaved()) {
    try { state.logs.set(l.id, { ...l, game: parseMjlog(l.xml, l.id), sample: false }); } catch { /* 壊れた保存データは無視 */ }
  }
  await refresh();
})();
