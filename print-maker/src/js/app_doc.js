/* ================================================================
   app_doc.js — 書類モデル・履歴・保存・編集操作・おまかせ作成
   ================================================================ */
'use strict';
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
const clamp01 = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const newSeed = () => (Math.floor(Math.random() * 2147483646) + 1);
const ICON = (n) => `<svg class="ic"><use href="#i-${n}"/></svg>`;

const KINDS = {
  print: { name: '演習プリント', suffix: '演習プリント', numStyle: 'flat', showPts: false, showScore: false, time: '', total: 0, target: 14 },
  quiz: { name: '小テスト', suffix: '小テスト', numStyle: 'flat', showPts: false, showScore: true, time: '10分', total: 10, target: 10 },
  test: { name: 'テスト', suffix: 'テスト', numStyle: 'nested', showPts: true, showScore: true, time: '50分', total: 100, target: 20 },
};
/* 用紙サイズ（mm）と余白（上/左右/下）。B4・B5は日本のJIS規格 */
const PAPERS = {
  A4: { name: 'A4', w: 210, h: 297, pt: 13, ps: 15, pb: 15 },
  B5: { name: 'B5', w: 182, h: 257, pt: 11, ps: 13, pb: 13 },
  A5: { name: 'A5', w: 148, h: 210, pt: 9, ps: 11, pb: 11 },
  B4: { name: 'B4', w: 257, h: 364, pt: 15, ps: 18, pb: 17 },
  A3: { name: 'A3', w: 297, h: 420, pt: 17, ps: 20, pb: 19 },
};
function paperDims(doc) {
  const p = PAPERS[doc.paper] || PAPERS.A4, land = doc.orient === 'l';
  return { w: land ? p.h : p.w, h: land ? p.w : p.h, pt: p.pt, ps: p.ps, pb: p.pb };
}
const paperLabel = (doc) => (PAPERS[doc.paper] || PAPERS.A4).name + (doc.orient === 'l' ? ' 横' : ' 縦') + (doc.cols > 1 ? '・' + doc.cols + '段' : '');
function pageVars(doc) {
  const d = paperDims(doc);
  return `--pw:${d.w}mm;--ph:${d.h}mm;--pt:${d.pt}mm;--ps:${d.ps}mm;--pb:${d.pb}mm`;
}
function newDoc(kind) {
  kind = KINDS[kind] ? kind : 'print';
  const k = KINDS[kind];
  return { v: 1, kind, title: '', tAuto: true, sub: '', time: k.time, paper: 'A4', orient: 'p', cols: 1, numStyle: k.numStyle, answerBox: true, font: 'gothic', size: 'M', showName: true, showScore: k.showScore, showPts: k.showPts, blocks: [] };
}

const S = {
  doc: newDoc('print'), sel: null, view: 'q', addCount: 1, unit: 'sei', search: '', zoom: 1, fit: true,
  comp: { units: ['sei'], level: 2, pages: 0, grade: 1 }, hist: [], hp: -1, lastLabel: '', lastT: 0, demo: false,
  printSel: { q: true, a: false, x: false, l: false, e: false }, printVariants: null, drag: null,
};

/* ---------- 検証・正規化（読み込み時） ---------- */
function sanitizeDoc(o) {
  if (o && o.doc && o.app) o = o.doc;
  const d = newDoc(o && KINDS[o.kind] ? o.kind : 'print');
  if (!o || typeof o !== 'object') return d;
  ['title', 'sub', 'time'].forEach((k) => { if (typeof o[k] === 'string') d[k] = o[k]; });
  if (o.cols === 2 || o.cols === 3) d.cols = o.cols;
  if (PAPERS[o.paper]) d.paper = o.paper;
  if (o.orient === 'l') d.orient = 'l';
  if (o.numStyle === 'nested' || o.numStyle === 'flat') d.numStyle = o.numStyle;
  ['answerBox', 'showName', 'showScore', 'showPts', 'tAuto'].forEach((k) => { if (typeof o[k] === 'boolean') d[k] = o[k]; });
  if (o.font === 'mincho') d.font = 'mincho';
  if (o.size === 'S' || o.size === 'L') d.size = o.size;
  const num = (v, dflt) => (typeof v === 'number' && isFinite(v) ? v : dflt);
  const fixFig = (f) => (f && typeof f === 'object' && FIG[f.t] ? { t: f.t, p: (f.p && typeof f.p === 'object') ? f.p : {}, sc: num(f.sc, 1), al: f.al || undefined } : null);
  d.blocks = (Array.isArray(o.blocks) ? o.blocks : []).map((b) => ({
    id: uid(), instr: typeof b.instr === 'string' ? b.instr : '', fig: fixFig(b.fig), grid: [1, 2, 3].includes(b.grid) ? b.grid : 1, gen: b.gen && tplById(b.gen.t) ? b.gen : undefined,
    no: typeof b.no === 'string' ? b.no.slice(0, 8) : undefined,
    items: (Array.isArray(b.items) ? b.items : []).map((it) => ({
      id: uid(), q: String(it.q === undefined ? '' : it.q), a: String(it.a === undefined ? '' : it.a), fig: fixFig(it.fig),
      sp: clamp01(num(it.sp, 16), 0, 120), pts: clamp01(num(it.pts, 0), 0, 99), gen: it.gen && tplById(it.gen.t) ? it.gen : undefined,
      lv: [1, 2, 3, 4].includes(it.lv) ? it.lv : undefined,
      aw: typeof it.aw === 'number' && it.aw >= 20 && it.aw <= 170 ? Math.round(it.aw) : undefined,
      e: typeof it.e === 'string' && it.e.trim() ? it.e : undefined,
      no: typeof it.no === 'string' && it.no ? it.no.slice(0, 8) : undefined,
    })),
  }));
  return d;
}

/* ---------- 履歴（元に戻す／やり直す） ---------- */
const snap = () => JSON.stringify(S.doc);
function histReset() { S.hist = [snap()]; S.hp = 0; S.lastLabel = ''; }
function commit(label) {
  const s = snap();
  if (S.hist[S.hp] === s) { scheduleSave(); return; }
  const now = Date.now();
  if (label && label === S.lastLabel && now - S.lastT < 1500 && S.hp === S.hist.length - 1 && S.hp > 0) S.hist[S.hp] = s;
  else { S.hist = S.hist.slice(0, S.hp + 1); S.hist.push(s); if (S.hist.length > 150) S.hist.shift(); S.hp = S.hist.length - 1; }
  S.lastLabel = label || ''; S.lastT = now;
  scheduleSave();
  updateTopbar();
}
function undo() { if (S.hp > 0) { S.hp--; S.doc = JSON.parse(S.hist[S.hp]); afterHistory(); } }
function redo() { if (S.hp < S.hist.length - 1) { S.hp++; S.doc = JSON.parse(S.hist[S.hp]); afterHistory(); } }
function afterHistory() { if (S.sel && !findSel()) S.sel = null; S.lastLabel = ''; renderAll(true); scheduleSave(); }

/* ---------- 保存（自動） ---------- */
const LS_DOC = 'pm_doc_v1', LS_PREF = 'pm_pref_v1';
let saveT = null;
function scheduleSave() {
  if (S.demo) return;
  clearTimeout(saveT);
  saveT = setTimeout(() => { try { localStorage.setItem(LS_DOC, JSON.stringify(S.doc)); } catch (e) { /* 保存できない環境でも動作は続ける */ } }, 300);
}
function loadSaved() { try { const t = localStorage.getItem(LS_DOC); return t ? sanitizeDoc(JSON.parse(t)) : null; } catch (e) { return null; } }
function loadPrefs() { try { return JSON.parse(localStorage.getItem(LS_PREF) || '{}') || {}; } catch (e) { return {}; } }
function savePrefs(p) { try { localStorage.setItem(LS_PREF, JSON.stringify(Object.assign(loadPrefs(), p))); } catch (e) { /* noop */ } }

/* ---------- 検索ヘルパ ---------- */
const findBlock = (id) => S.doc.blocks.find((b) => b.id === id) || null;
function findItem(id) {
  for (let bi = 0; bi < S.doc.blocks.length; bi++) { const b = S.doc.blocks[bi]; const i = b.items.findIndex((x) => x.id === id); if (i >= 0) return { b, i, it: b.items[i], bi }; }
  return null;
}
function findSel() {
  if (!S.sel) return null;
  if (S.sel.t === 'item') return findItem(S.sel.id);
  const b = findBlock(S.sel.id);
  return b ? { b, bi: S.doc.blocks.indexOf(b) } : null;
}
const allItems = () => S.doc.blocks.reduce((a, b) => a.concat(b.items), []);
const sumPts = (doc) => doc.blocks.reduce((a, b) => a + b.items.reduce((c, it) => c + (it.pts || 0), 0), 0);
const itemSig = (it) => it.q + '|' + (it.fig ? JSON.stringify(it.fig.p).slice(0, 90) : '');
const usedSet = () => new Set(allItems().map(itemSig));
function makeUnique(tpl, used, firstSeed) {
  let it;
  if (firstSeed) { it = genItem(tpl, firstSeed); used.add(itemSig(it)); return it; }
  for (let k = 0; k < 14; k++) { it = genItem(tpl, newSeed()); if (!used.has(itemSig(it))) break; }
  used.add(itemSig(it));
  return it;
}

/* ---------- タイトルの自動づけ ---------- */
function docUnits() {
  const set = new Set();
  S.doc.blocks.forEach((b) => { if (b.gen) { const t = tplById(b.gen.t); if (t) set.add(t.unit); } b.items.forEach((it) => { if (it.gen) { const t = tplById(it.gen.t); if (t) set.add(t.unit); } }); });
  return UNITS.filter((u) => set.has(u.id));
}
/* プリントの学年：使っている問題の単元がすべて同じ学年ならその学年，まざっていれば 0 */
function docGrade(doc) {
  const gs = new Set();
  (doc || S.doc).blocks.forEach((b) => { if (b.gen) { const t = tplById(b.gen.t); if (t) gs.add(unitG(t.unit)); } b.items.forEach((it) => { if (it.gen) { const t = tplById(it.gen.t); if (t) gs.add(unitG(t.unit)); } }); });
  return gs.size === 1 ? [...gs][0] : 0;
}
/* おまかせ作成の学年を切り替える（単元はその学年のものだけ残す） */
function setCompGrade(g) {
  if (!GRADES.includes(g)) return;
  S.comp.grade = g;
  S.comp.units = S.comp.units.filter((u) => unitG(u) === g);
  if (!S.comp.units.length) S.comp.units = [unitsOfG(g)[0].id];
  savePrefs({ grade: g });
}
function autoTitle() {
  if (!S.doc.tAuto) return;
  const us = docUnits().map((u) => u.name);
  const base = us.length === 0 ? '数学' : us.length <= 3 ? us.join('・') : us.slice(0, 2).join('・') + ' ほか';
  S.doc.title = base + '　' + KINDS[S.doc.kind].suffix;
}

/* ---------- 追加 ---------- */
function newBlock(instr, grid) { return { id: uid(), instr: instr || '次の問いに答えなさい。', fig: null, grid: grid || 1, items: [] }; }
function blockIndexAfterSel() {
  const s = findSel();
  return s ? s.bi + 1 : S.doc.blocks.length;
}
/* opts.at = { itemId, before } | { blockId, before } / opts.mode = 'end'（選択位置を無視して最後へ） / opts.seed（最初の1問の乱数の種） */
function addFromTemplate(tplId, count, opts) {
  const tpl = tplById(tplId);
  if (!tpl) return null;
  const doc = S.doc, used = usedSet();
  count = clamp01(count || 1, 1, 12);
  opts = opts || {};
  const at = opts.at, atEnd = opts.mode === 'end';
  const sel = atEnd ? null : findSel();
  let lastId = null, lastKind = 'item';
  if (tpl.kind === 'block') {
    let idx = doc.blocks.length;
    if (at && at.itemId) { const f = findItem(at.itemId); if (f) idx = f.bi + (at.before ? 0 : 1); }
    else if (at && at.blockId) { const bi = doc.blocks.findIndex((b) => b.id === at.blockId); if (bi >= 0) idx = bi + (at.before ? 0 : 1); }
    else if (sel) idx = sel.bi + 1;
    const made = [];
    for (let k = 0; k < count; k++) {
      let b;
      if (k === 0 && opts.seed) b = genBlock(tpl, opts.seed);
      else for (let t = 0; t < 10; t++) { b = genBlock(tpl, newSeed()); if (!used.has(b.instr + '|' + b.items[0].q)) break; }
      used.add(b.instr + '|' + b.items[0].q); made.push(b);
    }
    doc.blocks.splice(idx, 0, ...made);
    lastId = made[made.length - 1].id; lastKind = 'block';
  } else {
    let target = null, pos = 0;
    if (at && at.itemId) { const f = findItem(at.itemId); if (f) { target = f.b; pos = f.i + (at.before ? 0 : 1); } }
    else if (at && at.blockId) { const b = findBlock(at.blockId); if (b) { target = b; pos = at.before ? 0 : b.items.length; } }
    else if (sel && S.sel.t === 'item' && !sel.b.gen && sel.b.instr === tpl.instr) { target = sel.b; pos = sel.i + 1; }
    else if (sel && S.sel.t === 'block' && !sel.b.gen && sel.b.instr === tpl.instr) { target = sel.b; pos = sel.b.items.length; }
    else if (!sel) { const lb = doc.blocks[doc.blocks.length - 1]; if (lb && !lb.gen && lb.instr === tpl.instr) { target = lb; pos = lb.items.length; } }
    if (!target) {
      target = newBlock(tpl.instr, tpl.grid || 1);
      let idx = doc.blocks.length;
      if (at && at.itemId) { const f = findItem(at.itemId); if (f) idx = f.bi + 1; }
      else if (at && at.blockId) { const bi = doc.blocks.findIndex((b) => b.id === at.blockId); if (bi >= 0) idx = bi + (at.before ? 0 : 1); }
      else if (sel) idx = sel.bi + 1;
      doc.blocks.splice(idx, 0, target); pos = 0;
    }
    for (let k = 0; k < count; k++) { const it = makeUnique(tpl, used, k === 0 ? opts.seed : 0); target.items.splice(pos + k, 0, it); lastId = it.id; }
  }
  autoTitle();
  S.sel = { t: lastKind, id: lastId };
  commit('add');
  renderAll(true);
  scrollToSel(true);
  return lastId;
}

function addEmptyItem() {
  const doc = S.doc;
  const s = findSel();
  let target, pos;
  if (s && S.sel.t === 'item') { target = s.b; pos = s.i + 1; }
  else if (s && S.sel.t === 'block') { target = s.b; pos = s.b.items.length; }
  else { target = doc.blocks[doc.blocks.length - 1]; pos = target ? target.items.length : 0; }
  if (!target) { target = newBlock('次の問いに答えなさい。', 1); doc.blocks.push(target); pos = 0; }
  const it = { id: uid(), q: '', a: '', fig: null, sp: 18, pts: 4 };
  target.items.splice(pos, 0, it);
  S.sel = { t: 'item', id: it.id };
  commit('add-empty'); renderAll(true); scrollToSel(true);
  setTimeout(() => { const t = $('#fq'); if (t) t.focus(); }, 30);
}
function addEmptyBlock() {
  const doc = S.doc;
  const idx = findSel() ? blockIndexAfterSel() : doc.blocks.length;
  const b = newBlock('次の問いに答えなさい。', 1);
  b.items.push({ id: uid(), q: '', a: '', fig: null, sp: 18, pts: 4 });
  doc.blocks.splice(idx, 0, b);
  S.sel = { t: 'block', id: b.id };
  commit('add-block'); renderAll(true); scrollToSel(true);
  setTimeout(() => { const t = $('#fi'); if (t) t.focus(); }, 30);
}

/* ---------- 図の貼りつけ（グラフ編集・図形編集から） ---------- */
function figTargetLabel(t) {
  if (!t) return '';
  if (t.t === 'block') { const bi = S.doc.blocks.findIndex((b) => b.id === t.id); return bi >= 0 ? (S.doc.numStyle === 'nested' ? `大問${blkNo(S.doc, bi) || bi + 1}` : `${bi + 1}番目のまとまり`) : ''; }
  const f = findItem(t.id);
  return f ? (S.doc.numStyle === 'nested' ? `大問${blkNo(S.doc, f.bi) || f.bi + 1}の${numbering(S.doc)[f.bi][f.i]}` : numbering(S.doc)[f.bi][f.i]) : '';
}
function figHolder(sel) {
  if (!sel) return null;
  return sel.t === 'item' ? (findItem(sel.id) || {}).it || null : findBlock(sel.id);
}
/* target があればその問題/大問の図を差し替え，なければ図つきの新しい問題を作る */
function attachFigure(fig, target, qText) {
  const h = target ? figHolder(target) : null;
  if (h) {
    h.fig = fig;
    S.sel = { t: target.t, id: target.id };
    commit('fig'); renderAll(true); scrollToSel(true);
    return 'replace';
  }
  const doc = S.doc, s = findSel();
  let blk, pos;
  if (s && S.sel.t === 'item') { blk = s.b; pos = s.i + 1; }
  else if (s && S.sel.t === 'block') { blk = s.b; pos = s.b.items.length; }
  else { blk = doc.blocks[doc.blocks.length - 1]; pos = blk ? blk.items.length : 0; }
  if (!blk) { blk = newBlock('次の問いに答えなさい。', 1); doc.blocks.push(blk); pos = 0; }
  const it = { id: uid(), q: qText || '右の図について，次の問いに答えなさい。', a: '', fig, sp: 16, pts: 4 };
  blk.items.splice(pos, 0, it);
  S.sel = { t: 'item', id: it.id };
  commit('fig-new'); renderAll(true); scrollToSel(true);
  return 'new';
}

/* ---------- 数値の入れ替え ---------- */
function rerollItem(id) {
  const f = findItem(id);
  if (!f || !f.it.gen) return false;
  const tpl = tplById(f.it.gen.t);
  if (!tpl) return false;
  const used = usedSet(); used.delete(itemSig(f.it));
  const n = makeUnique(tpl, used);
  f.it.q = n.q; f.it.a = n.a; f.it.fig = n.fig; f.it.gen = n.gen; copyE(f.it, n);
  if (n.aw) f.it.aw = n.aw; else delete f.it.aw;
  return true;
}
function rerollBlock(id) {
  const b = findBlock(id);
  if (!b || !b.gen) return false;
  const tpl = tplById(b.gen.t);
  if (!tpl) return false;
  const old = b.items.slice();
  const n = genBlock(tpl, newSeed());
  b.instr = n.instr; b.fig = n.fig; b.gen = n.gen;
  b.items = n.items.map((x, i) => Object.assign(x, old[i] ? { id: old[i].id, pts: old[i].pts, sp: old[i].sp } : {}, old[i] && old[i].lv ? { lv: old[i].lv } : {}));
  return true;
}
function rerollSelected() {
  if (!S.sel) return;
  const ok = S.sel.t === 'item' ? rerollItem(S.sel.id) : rerollBlock(S.sel.id);
  if (!ok) { toast('この問題は手で作ったものなので，数値の入れ替えはできません'); return; }
  commit('reroll'); renderAll(true);
}
function rerollAll() {
  let n = 0;
  S.doc.blocks.forEach((b) => { if (b.gen) { if (rerollBlock(b.id)) n++; } else b.items.forEach((it) => { if (rerollItem(it.id)) n++; }); });
  if (!n) { toast('入れ替えできる問題がありません'); return; }
  commit('reroll-all'); renderAll(true); toast('すべての問題の数値を入れ替えました', { undo: true });
}

/* ---------- 並べ替え・複製・削除 ---------- */
function cloneItem(it) { const c = JSON.parse(JSON.stringify(it)); c.id = uid(); return c; }
function dupItem(id) {
  const f = findItem(id); if (!f) return;
  const c = cloneItem(f.it);
  if (f.it.gen) { const t = tplById(f.it.gen.t); if (t && t.kind !== 'block') { const n = makeUnique(t, usedSet()); c.q = n.q; c.a = n.a; c.fig = n.fig; c.gen = n.gen; copyE(c, n); } }
  f.b.items.splice(f.i + 1, 0, c);
  S.sel = { t: 'item', id: c.id };
  commit('dup'); renderAll(true); scrollToSel(true);
}
function delItem(id) {
  const f = findItem(id); if (!f) return;
  f.b.items.splice(f.i, 1);
  const next = f.b.items[f.i] || f.b.items[f.i - 1];
  S.sel = next ? { t: 'item', id: next.id } : { t: 'block', id: f.b.id };
  if (!f.b.items.length && S.doc.blocks.length > 1) { S.doc.blocks.splice(f.bi, 1); S.sel = null; }
  autoTitle();
  commit('del'); renderAll(true); toast('問題を削除しました', { undo: true });
}
function moveItem(id, dir) {
  const f = findItem(id); if (!f) return;
  const bl = S.doc.blocks;
  if (dir < 0) {
    if (f.i > 0) { f.b.items.splice(f.i, 1); f.b.items.splice(f.i - 1, 0, f.it); }
    else if (f.bi > 0) { f.b.items.splice(f.i, 1); bl[f.bi - 1].items.push(f.it); if (!f.b.items.length) bl.splice(f.bi, 1); }
    else return;
  } else {
    if (f.i < f.b.items.length - 1) { f.b.items.splice(f.i, 1); f.b.items.splice(f.i + 1, 0, f.it); }
    else if (f.bi < bl.length - 1) { f.b.items.splice(f.i, 1); bl[f.bi + 1].items.unshift(f.it); if (!f.b.items.length) bl.splice(f.bi, 1); }
    else return;
  }
  commit('move'); renderAll(true); scrollToSel(false);
}
function moveItemTo(id, targetId, before) {
  if (id === targetId) return;
  const f = findItem(id); if (!f) return;
  f.b.items.splice(f.i, 1);
  const t = findItem(targetId);
  if (!t) { f.b.items.splice(f.i, 0, f.it); return; }
  t.b.items.splice(t.i + (before ? 0 : 1), 0, f.it);
  cleanupEmptyBlocks();
  S.sel = { t: 'item', id }; commit('move'); renderAll(true);
}
function moveItemToBlockStart(id, blockId) {
  const f = findItem(id); const b = findBlock(blockId);
  if (!f || !b) return;
  f.b.items.splice(f.i, 1); b.items.unshift(f.it);
  cleanupEmptyBlocks();
  S.sel = { t: 'item', id }; commit('move'); renderAll(true);
}
function cleanupEmptyBlocks() { S.doc.blocks = S.doc.blocks.filter((b) => b.items.length > 0 || b.fig || b.gen); }
function moveBlock(id, dir) {
  const bl = S.doc.blocks, i = bl.findIndex((b) => b.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= bl.length) return;
  const t = bl[i]; bl[i] = bl[j]; bl[j] = t;
  commit('move-block'); renderAll(true); scrollToSel(false);
}
function dupBlock(id) {
  const i = S.doc.blocks.findIndex((b) => b.id === id); if (i < 0) return;
  const c = JSON.parse(JSON.stringify(S.doc.blocks[i])); c.id = uid(); c.items.forEach((x) => { x.id = uid(); });
  S.doc.blocks.splice(i + 1, 0, c); S.sel = { t: 'block', id: c.id };
  commit('dup-block'); renderAll(true); scrollToSel(true);
}
function delBlock(id) {
  const i = S.doc.blocks.findIndex((b) => b.id === id); if (i < 0) return;
  S.doc.blocks.splice(i, 1); S.sel = null; autoTitle();
  commit('del-block'); renderAll(true); toast('大問を削除しました', { undo: true });
}
function adjustSpace(id, delta) {
  const f = findItem(id); if (!f) return;
  f.it.sp = clamp01((f.it.sp || 0) + delta, 0, 120);
  commit('sp:' + id); renderSheet();
}

/* ---------- 配点 ---------- */
function balancePts(total) {
  const items = allItems();
  if (!items.length) return;
  const w = items.map((i) => Math.max(1, i.pts || 1)), sum = w.reduce((a, b) => a + b, 0);
  const pts = w.map((x) => Math.max(1, Math.round((x * total) / sum)));
  let diff = total - pts.reduce((a, b) => a + b, 0), k = 0;
  const order = items.map((_, i) => i).sort((a, b) => w[b] - w[a]);
  while (diff !== 0 && k < 5000) { const ix = order[k % order.length]; if (diff > 0) { pts[ix]++; diff--; } else if (pts[ix] > 1) { pts[ix]--; diff++; } k++; }
  items.forEach((it, i) => { it.pts = pts[i]; });
}

/* ---------- 種類の切り替え ---------- */
function setKind(kind, silent) {
  const k = KINDS[kind]; if (!k) return;
  const d = S.doc;
  S.comp.pages = 0;
  d.kind = kind; d.numStyle = k.numStyle; d.showPts = k.showPts; d.showScore = k.showScore; d.time = k.time;
  if (k.total && sumPts(d) !== k.total && allItems().length) balancePts(k.total);
  autoTitle();
  if (!silent) { commit('kind'); renderAll(true); }
}

/* ---------- おまかせ作成（実際の高さを測って，指定ページ数にちょうど収める） ---------- */
/* 難しさ（1 基本・2 標準・3 応用・4 入試・0 ミックス）ごとに，どの難しさの問題をどれだけの割合で入れるか */
const LVW = {
  practice: { 1: { 1: 1 }, 2: { 1: 0.3, 2: 0.7 }, 3: { 2: 0.35, 3: 0.65 }, 4: { 3: 0.35, 4: 0.65 }, 0: { 1: 0.3, 2: 0.4, 3: 0.2, 4: 0.1 } },
  test: { 1: { 1: 1 }, 2: { 1: 0.4, 2: 0.6 }, 3: { 1: 0.3, 2: 0.4, 3: 0.3 }, 4: { 2: 0.25, 3: 0.3, 4: 0.45 }, 0: { 1: 0.3, 2: 0.35, 3: 0.25, 4: 0.1 } },
};
const PX2MM = 25.4 / 96;
const EST = new Map();
function measureHost() {
  let h = $('#measure');
  if (!h) { h = el('div'); h.id = 'measure'; h.style.cssText = 'position:absolute;left:-10000px;top:0;visibility:hidden'; document.body.appendChild(h); }
  return h;
}
function measureIn(build) {
  const host = measureHost(), d = S.doc, dm = paperDims(d), ncol = d.cols || 1;
  host.innerHTML = '';
  host.style.width = dm.w + 'mm';
  const pg = el('div', 'page s-' + d.size + (d.font === 'mincho' ? ' f-mincho' : ''));
  pg.setAttribute('style', pageVars(d));
  const cols = el('div', 'cols n' + ncol), cs = [];
  for (let k = 0; k < ncol; k++) { const c = el('div', 'col'); c.style.overflow = 'visible'; cols.appendChild(c); cs.push(c); }
  pg.appendChild(cols); host.appendChild(pg);
  const r = build(cs[0]);
  host.innerHTML = '';
  return r;
}
/* テンプレート1つ分の高さ(mm)：{item: 1問あたり, head: 大問見出し} または {block: 大問まるごと} */
function estTpl(t) {
  const d = S.doc, key = [t.id, d.size, d.font, d.numStyle, d.answerBox, d.paper, d.orient, d.cols].join(':');
  if (EST.has(key)) return EST.get(key);
  let out;
  try {
    out = measureIn((col) => {
      const tmp = Object.assign({}, d, { blocks: [] });
      const ctx = { doc: tmp, view: 'q', ans: false, ui: false };
      if (t.kind === 'block') {
        tmp.blocks = [genBlock(t, 4242)];
        let hh = 0;
        buildGroups(ctx).forEach((g) => g.forEach((e) => { col.appendChild(e); hh += e.getBoundingClientRect().height + 8; }));
        return { block: hh * PX2MM + 2 };
      }
      const gn = t.grid || 1, b = newBlock(t.instr, gn);
      for (let i = 0; i < gn; i++) b.items.push(genItem(t, 4242 + i * 17));
      tmp.blocks = [b];
      const groups = buildGroups(ctx);
      groups[0].forEach((e) => col.appendChild(e));
      const head = groups[0][0].classList.contains('bhead') ? groups[0][0].getBoundingClientRect().height * PX2MM + 3 : 0;
      const row = groups[0][groups[0].length - 1].getBoundingClientRect().height * PX2MM;
      return { item: row / gn + 0.4, head };
    });
  } catch (e) { out = t.kind === 'block' ? { block: 90 } : { item: 26, head: 10 }; }
  EST.set(key, out);
  return out;
}
function headerHeightMM() {
  return measureIn((col) => { const h = headerEl({ doc: S.doc, view: 'q', ans: false, ui: false }); col.appendChild(h); return h.getBoundingClientRect().height * PX2MM + 6; });
}
const PAGES_BY_PAPER = { print: { A5: 2, B5: 1, A4: 1, B4: 1, A3: 1 }, quiz: { A5: 1, B5: 1, A4: 1, B4: 1, A3: 1 }, test: { A5: 5, B5: 4, A4: 3, B4: 2, A3: 2 } };
function defaultPages(kind, level) {
  const base = (PAGES_BY_PAPER[kind] || PAGES_BY_PAPER.print)[S.doc.paper] || 1;
  return base + (kind === 'print' && (level === 3 || level === 4 || level === 0) ? 1 : 0);
}

function composePlan(kind, units, level, pages, r) {
  const W = (kind === 'test' ? LVW.test : LVW.practice)[level];
  const dm = paperDims(S.doc), ncol = S.doc.cols || 1, innerH = dm.h - dm.pt - dm.pb;
  const usable = Math.max(60, ncol * (pages * innerH - headerHeightMM()) * 0.93);
  const plan = [], planMap = new Map();
  const put = (t, c) => { if (planMap.has(t)) planMap.get(t).c += c; else { const o = { t, c }; planMap.set(t, o); plan.push(o); } };
  const buckets = [];
  units.forEach((u) => [1, 2, 3, 4].forEach((lv) => { if (W[lv]) buckets.push({ u, lv, share: W[lv] / units.length }); }));
  let carry = 0;
  buckets.forEach((bk) => {
    let bud = usable * bk.share + carry;
    const pool = r.shuffle(TPL.filter((t) => t.unit === bk.u && t.level === bk.lv));
    if (!pool.length) { carry = bud; return; }
    let picked = 0;
    for (let pass = 0; pass < 4 && bud > 6; pass++) {
      for (const t of pool) {
        if (bud <= 6) break;
        const e = estTpl(t);
        if (t.kind === 'block') { if (pass === 0 && e.block <= bud * 1.1) { put(t, 1); bud -= e.block; picked++; } continue; }
        const want = pass === 0 ? (t.rep || 1) : 1;
        for (let k = 0; k < want; k++) {
          const c = e.item + (planMap.has(t) ? 0 : e.head);
          if (c <= bud * 1.1) { put(t, 1); bud -= c; picked++; } else break;
        }
      }
    }
    carry = Math.max(0, bud);
  });
  /* 余りを，やさしい順に細かい問題で埋める */
  const small = r.shuffle(TPL.filter((t) => units.includes(t.unit) && W[t.level] && t.kind !== 'block'));
  for (let g = 0; small.length && carry > 10 && g < 80; g++) {
    const t = small[g % small.length], e = estTpl(t), c = e.item + (planMap.has(t) ? 0 : e.head);
    if (c <= carry) { put(t, 1); carry -= c; }
  }
  if (!plan.length) units.forEach((u) => TPL.filter((t) => t.unit === u && t.kind !== 'block').slice(0, 4).forEach((t) => put(t, 1)));
  /* 単元 → 同じ指示文の問題をひとまとめ（大問にする）→ 易しい順 */
  const instrRank = (t) => { const same = TPL.filter((x) => x.unit === t.unit && x.kind !== 'block'); const i = same.findIndex((x) => x.instr === t.instr); return i < 0 ? 999 : i; };
  plan.sort((a, b) => UNITS.findIndex((x) => x.id === a.t.unit) - UNITS.findIndex((x) => x.id === b.t.unit)
    || (a.t.kind === 'block') - (b.t.kind === 'block') || instrRank(a.t) - instrRank(b.t) || a.t.level - b.t.level || a.t.order - b.t.order);
  return plan;
}
function composeDoc(kind, units, level, pages) {
  const r = rng(newSeed());
  const plan = composePlan(kind, units, level, pages || defaultPages(kind, level), r);
  const used = new Set(), blocks = [];
  plan.forEach(({ t, c }) => {
    if (t.kind === 'block') { for (let k = 0; k < c; k++) blocks.push(genBlock(t, newSeed())); return; }
    let target = blocks[blocks.length - 1];
    if (!target || target.gen || target.instr !== t.instr) { target = newBlock(t.instr, t.grid || 1); blocks.push(target); }
    for (let k = 0; k < c; k++) target.items.push(makeUnique(t, used));
  });
  return blocks;
}
/* 念のための安全装置：指定ページ数を超えたら，余白をつめ，それでも超えたら最後の問題から外す */
function fitToPages(maxPages) {
  const count = () => { renderSheet(); return $$('#pages .page').length; };
  let n = count(), g = 0;
  while (n > maxPages && g++ < 6) {
    let changed = false;
    allItems().forEach((it) => { const ns = Math.max(6, Math.round((it.sp || 0) * 0.82)); if (ns !== it.sp) { it.sp = ns; changed = true; } });
    if (!changed) break;
    n = count();
  }
  g = 0;
  while (n > maxPages && g++ < 40) {
    const bl = S.doc.blocks, last = bl[bl.length - 1];
    if (!last) break;
    if (last.items.length > 1) last.items.pop(); else if (bl.length > 1) bl.pop(); else break;
    n = count();
  }
}
function composeNow() {
  const units = S.comp.units.length ? S.comp.units : ['sei'];
  const kind = S.doc.kind, K = KINDS[kind];
  const pages = S.comp.pages || defaultPages(kind, S.comp.level);
  S.doc.blocks = composeDoc(kind, units, S.comp.level, pages);
  S.doc.time = S.doc.time || K.time;
  /* 配点の重み：基本 1・標準 2・応用 4・入試 6（テストは合計点に合わせてこの比で配る） */
  S.doc.blocks.forEach((b) => b.items.forEach((it) => { const tp = it.gen ? tplById(it.gen.t) : (b.gen ? tplById(b.gen.t) : null); it.pts = (tp && [0, 1, 2, 4, 6][tp.level]) || 2; }));
  if (K.total) balancePts(K.total);
  S.doc.tAuto = true; autoTitle();
  fitToPages(pages);
  if (K.total) balancePts(K.total);
  S.sel = null;
  commit('compose'); renderAll(true);
  const c = $('#center'); if (c) c.scrollTop = 0;
}
function starterDoc() {
  const keep = S.doc;
  S.doc = newDoc('print');
  S.doc.blocks = composeDoc('print', ['sei', 'moji'], 1, 1);
  S.doc.blocks.forEach((b) => b.items.forEach((it) => { it.pts = 3; }));
  S.doc.tAuto = true; autoTitle();
  const out = S.doc; S.doc = keep;
  return out;
}

