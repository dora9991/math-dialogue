/* ================================================================
   app_swap.js — 選んだ問題の上に出る操作バーと，「差し替え」のポップアップ
   ・問題（または大問）を選ぶと，その上に「差し替え・数値・編集・複製・上下・削除」のバーが出る。
   ・「差し替え」を押すと，問題のすぐ横にポップアップが出る。
     はじめは「類似の問題」→「同じ小単元の問題」。上のタブで，ほかの小単元・単元すべて，
     単元の切りかえ，難しさ・キーワードでのしぼりこみができる。
   ・候補を押すと，その場で紙面が入れかわる（ポップアップは開いたまま。「元に戻す」で戻せる）。
   ================================================================ */
'use strict';

const selNode = () => (S.sel ? (S.sel.t === 'item' ? $(`#pages .item[data-id="${S.sel.id}"]`) : $(`#pages .bhead[data-blk="${S.sel.id}"]`)) : null);

/* ================================================================
   選んだ問題の上の操作バー
   ================================================================ */
let selBarKey = '';
function selBarEl() {
  let e = $('#selBar');
  if (e) return e;
  e = el('div'); e.id = 'selBar';
  document.body.appendChild(e);
  e.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-act]');
    if (!b || !S.sel) return;
    runAct(b.dataset.act);
  });
  return e;
}
function selBarHTML() {
  const s = findSel(), tg = swapTarget();
  const btn = (act, icon, label, cls, title) => `<button data-act="${act}" class="${cls || ''}" title="${title || label}">${ICON(icon)}${label ? `<span>${label}</span>` : ''}</button>`;
  if (S.sel.t === 'item') {
    const big = !!s.b.gen;
    return (tg ? btn('swap', 'swap', big ? '大問を差し替え' : '差し替え', 'pri', '別の問題に差し替える（X）') : '')
      + (s.it.gen ? btn('reroll', 'dice', '数値', '', '数値だけ入れ替える（R）') : big ? btn('breroll', 'dice', '数値', '', '大問の数値を入れ替える') : '')
      + btn('edit', 'edit', '', '', '文を編集（Enter）') + btn('dup', 'copy', '', '', '複製（Ctrl+D）')
      + btn('up', 'up', '', '', '上へ（Alt+↑）') + btn('down', 'down', '', '', '下へ（Alt+↓）')
      + '<i class="sb-sep"></i>' + btn('del', 'trash', '削除', 'del', 'この問題を削除（Delete）');
  }
  return (tg ? btn('swap', 'swap', '大問を差し替え', 'pri', '別の問題に差し替える（X）') : '')
    + (s.b.gen ? btn('breroll', 'dice', '数値', '', '数値だけ入れ替える（R）') : '')
    + btn('bedit', 'edit', '', '', '指示文を編集（Enter）') + btn('bdup', 'copy', '', '', '大問を複製')
    + btn('bup', 'up', '', '', '大問を上へ') + btn('bdown', 'down', '', '', '大問を下へ')
    + '<i class="sb-sep"></i>' + btn('bdel', 'trash', '大問を削除', 'del', 'この大問を削除（Delete）');
}
/* 選んでいるものの上（入らなければ下）にバーを置く。選択・再描画・スクロール・拡大のたびに呼ぶ */
function placeSelBar() {
  const bar = selBarEl();
  const node = (!Big.cur && S.sel && findSel()) ? selNode() : null;
  if (!node) { bar.classList.remove('on'); selBarKey = ''; if (Sw.on) swSync(); return; }
  const s = findSel();
  const key = S.sel.t + ':' + S.sel.id + ':' + (S.sel.t === 'item' ? (s.it.gen ? 1 : 0) : (s.b.gen ? 1 : 0) + ':' + s.b.items.length) + ':' + (s.b.gen ? 1 : 0);
  if (key !== selBarKey) { bar.innerHTML = selBarHTML(); selBarKey = key; }
  const c = $('#center').getBoundingClientRect(), r = node.getBoundingClientRect();
  if (r.bottom < c.top + 6 || r.top > c.bottom - 6) { bar.classList.remove('on'); if (Sw.on) swSync(); return; }
  bar.classList.add('on');
  const bw = bar.offsetWidth, bh = bar.offsetHeight;
  let top = r.top - bh - 7;
  if (top < c.top + 4) top = Math.min(r.bottom + 7, c.bottom - bh - 4);
  const left = Math.max(c.left + 6, Math.min(r.left, c.right - bw - 8));
  bar.style.top = Math.round(top) + 'px'; bar.style.left = Math.round(left) + 'px';
  if (Sw.on) swSync();
}

/* ================================================================
   差し替えのポップアップ
   ================================================================ */
const Sw = { on: false, hold: false, key: '', orig: null, unit: '', view: '@rec', levels: { 1: true, 2: true, 3: true, 4: true }, q: '', applied: null, swaps: 0, stack: [], mode: 'item' };
const SW_REC = 6.5;   /* 「類似」とみなす点 */

function swPopEl() {
  let e = $('#swPop');
  if (e) return e;
  e = el('div'); e.id = 'swPop';
  e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', '問題を差し替える');
  document.body.appendChild(e);
  e.addEventListener('click', (ev) => {
    const c = ev.target.closest('[data-swt]');
    if (c) { swApply(c.dataset.swt); return; }
    const v = ev.target.closest('[data-swv]');
    if (v) { Sw.view = v.dataset.swv; swRenderTabs(); swRenderList(true); return; }
    const l = ev.target.closest('[data-swl]');
    if (l) {
      const k = l.dataset.swl;
      if (k === 'all') Sw.levels = { 1: true, 2: true, 3: true, 4: true };
      else { const n = Number(k); const allOn = [1, 2, 3, 4].every((x) => Sw.levels[x]); if (allOn) { Sw.levels = { 1: false, 2: false, 3: false, 4: false }; Sw.levels[n] = true; } else { Sw.levels[n] = !Sw.levels[n]; if (![1, 2, 3, 4].some((x) => Sw.levels[x])) Sw.levels = { 1: true, 2: true, 3: true, 4: true }; } }
      swRenderFilters(); swRenderList(true); return;
    }
    const a = ev.target.closest('[data-swa]');
    if (!a) return;
    switch (a.dataset.swa) {
      case 'close': swClose(); break;
      case 'undo': swUndo(); break;
      case 'reroll': { const s = findSel(); runAct(s && s.b.gen ? 'breroll' : 'reroll'); swRenderHead(); break; }
      case 'del': { const t = S.sel && S.sel.t; swClose(); if (t === 'item') { const s = findSel(); if (s && s.b.gen) delBlock(s.b.id); else delItem(S.sel.id); } else if (t) delBlock(S.sel.id); break; }
      case 'library': { const u = Sw.unit; swClose(); brOpen({ unit: u }); break; }
    }
  });
  e.addEventListener('input', (ev) => { if (ev.target.id === 'swQ') { Sw.q = ev.target.value; swRenderList(true); } });
  e.addEventListener('change', (ev) => {
    if (ev.target.id !== 'swUnit') return;
    Sw.unit = ev.target.value;
    Sw.view = Sw.orig && Sw.orig.unit === Sw.unit ? '@rec' : '@all';
    swRenderTabs(); swRenderList(true);
  });
  e.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); swClose(); } });
  return e;
}

/* ---- 候補 ---- */
function swMatch(t) {
  if (!Sw.levels[t.level]) return false;
  const q = Sw.q.trim().toLowerCase();
  if (!q) return true;
  const s = brSample(t);
  const hay = (t.name + ' ' + (t.kw || '') + ' ' + subNameOf(t) + ' ' + plainText(s.block ? s.instr + ' ' + s.items.map((i) => i.q).join(' ') : s.q)).toLowerCase();
  return q.split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}
/* [{ title, note, items:[tpl] }] */
function swSections() {
  const c = Sw.orig, subs = SUBUNITS[Sw.unit] || [];
  const si = (t) => subs.findIndex((s) => s.id === t.sub);
  const near = (t) => (c ? Math.abs(t.level - c.level) : 0);
  const pool = TPL.filter((t) => t.unit === Sw.unit && (!c || t.id !== c.id) && swMatch(t));
  const byLv = (a, b) => near(a) - near(b) || a.level - b.level || a.order - b.order;
  if (Sw.view === '@rec' && c && c.unit === Sw.unit) {
    /* 類似：点が高く，難しさが1段までのちがい */
    const scored = pool.map((t) => ({ t, s: swapScore(c, t) })).filter((x) => x.s >= SW_REC && near(x.t) <= 1).sort((a, b) => b.s - a.s || a.t.order - b.t.order).slice(0, 6).map((x) => x.t);
    const inRec = new Set(scored.map((t) => t.id));
    const sameSub = pool.filter((t) => t.sub === c.sub && !inRec.has(t.id)).sort(byLv);
    const out = [];
    if (scored.length) out.push({ title: '類似の問題', note: '小単元・難しさ・形が近いもの', items: scored });
    if (sameSub.length) out.push({ title: `同じ小単元「${subNameOf(c)}」`, note: '', items: sameSub });
    return out;
  }
  if (Sw.view === '@all' || Sw.view === '@rec') {
    return subs.map((s) => ({ title: s.name, note: '', items: pool.filter((t) => t.sub === s.id).sort((a, b) => a.level - b.level || a.order - b.order) })).filter((g) => g.items.length);
  }
  const s = subs.find((x) => x.id === Sw.view);
  const items = pool.filter((t) => t.sub === Sw.view).sort((a, b) => a.level - b.level || a.order - b.order);
  return items.length ? [{ title: s ? s.name : '', note: '', items }] : [];
}
function swCardHTML(t) {
  const s = brSample(t);
  const body = s.block
    ? `<b>${renderText(s.instr)}</b>${s.items.slice(0, 2).map((x, i) => `<span class="swc-sub"><i>(${i + 1})</i>${renderText(x.q)}</span>`).join('')}${s.items.length > 2 ? `<span class="swc-more">… 小問 ${s.items.length} 個</span>` : ''}`
    : renderText(s.q);
  const fig = brFigOf(s);
  const figH = fig ? `<span class="swc-f">${figHTML(Object.assign({}, fig, { al: 'c', sc: (fig.sc || 1) * 0.5 }), false)}</span>` : '';
  const on = Sw.applied === t.id;
  return `<div class="swc${on ? ' on' : ''}" data-swt="${t.id}" tabindex="0" role="button" title="${on ? 'もう一度押すと，数値がちがう問題になります' : 'この問題に差し替える'}">
    <div class="swc-h"><span class="lv lv${t.level}">${LVNAME[t.level]}</span><span class="swc-n">${esc(t.name)}</span>${t.kind === 'block' ? '<span class="bdg">大問</span>' : ''}${on ? '<span class="bdg ok">✓ いまの問題</span>' : ''}</div>
    <div class="swc-b"><span class="swc-q">${body}</span>${figH}</div></div>`;
}
function swRenderList(top) {
  const host = $('#swList'); if (!host) return;
  const secs = swSections();
  const n = secs.reduce((a, g) => a + g.items.length, 0);
  $('#swCnt').textContent = n + ' 件';
  if (!n) {
    const other = Sw.view !== '@all';
    host.innerHTML = `<div class="empty">この条件に合う問題は，ありません。<br>${other ? '上のタブで「単元すべて」を選ぶか，' : ''}難しさ・キーワードのしぼりこみを外してみてください。</div>`;
  } else {
    host.innerHTML = secs.map((g) => `<div class="sw-sec"><h5>${esc(g.title)}<i>${g.items.length}</i>${g.note ? `<small>${esc(g.note)}</small>` : ''}</h5>${g.items.map(swCardHTML).join('')}</div>`).join('');
  }
  if (top) host.scrollTop = 0;
}
function swRenderTabs() {
  const subs = SUBUNITS[Sw.unit] || [], c = Sw.orig;
  const tab = (v, name) => `<button data-swv="${v}" class="${Sw.view === v ? 'on' : ''}">${esc(name)}</button>`;
  $('#swTabs').innerHTML = (c && c.unit === Sw.unit ? tab('@rec', 'おすすめ') : '') + subs.map((s) => tab(s.id, s.name)).join('') + tab('@all', '単元すべて');
  const sel = $('#swUnit'); if (sel) sel.value = Sw.unit;
}
function swRenderFilters() {
  const all = [1, 2, 3, 4].every((x) => Sw.levels[x]);
  $('#swLv').innerHTML = `<button class="lvchip all${all ? ' on' : ''}" data-swl="all">すべて</button>` + [1, 2, 3, 4].map((l) => `<button class="lvchip lv${l}${!all && Sw.levels[l] ? ' on' : ''}" data-swl="${l}">${LVNAME[l]}</button>`).join('');
}
function swRenderHead() {
  const tg = swapTarget(), h = $('#swHead'); if (!h) return;
  const cur = tg ? tg.cur : null;
  const what = tg && tg.mode === 'block' ? '大問まるごと' : '小問';
  h.innerHTML = `<div class="sw-t">${ICON('swap')}<b>問題を差し替える</b><span class="cnt" id="swCnt"></span><button class="sw-x" data-swa="close" title="閉じる（Esc）">${ICON('x')}</button></div>
    <div class="sw-cur"><span class="lab">いま</span>${cur ? `<span class="lv lv${cur.level}">${LVNAME[cur.level]}</span><span class="sw-cn">${esc(cur.name)}</span>` : '<span class="sw-cn">手で作った問題</span>'}<span class="sw-cm">${what}${tg && tg.pts ? '・' + tg.pts + '点' : ''}</span></div>
    <div class="sw-acts">${Sw.swaps > 0 ? `<button class="btn sm" data-swa="undo">${ICON('undo')}元に戻す</button>` : ''}${cur ? `<button class="btn sm" data-swa="reroll" title="同じ問題のまま，数値だけ変える">${ICON('dice')}数値だけ入れ替え</button>` : ''}<span style="flex:1"></span><button class="btn sm danger" data-swa="del">${ICON('trash')}削除</button></div>`;
}

/* ---- 置く場所：問題のすぐ右（入らなければ左，それも無理なら画面の右はし）。せまい画面では下から出す ---- */
function swPlace() {
  const pop = $('#swPop'), node = selNode();
  if (!pop || !node) return;
  const vw = window.innerWidth, vh = window.innerHeight;
  pop.classList.toggle('sheet', vw < 820);
  if (vw < 820) { pop.style.left = ''; pop.style.top = ''; pop.removeAttribute('data-side'); return; }
  const r = node.getBoundingClientRect(), W = pop.offsetWidth, H = pop.offsetHeight;
  let left, side = '';
  if (vw - r.right >= W + 26) { left = r.right + 14; side = 'r'; }
  else if (r.left >= W + 26) { left = r.left - W - 14; side = 'l'; }
  else left = vw - W - 12;
  const top = Math.max(62, Math.min(r.top - 30, vh - H - 12));
  pop.style.left = Math.round(left) + 'px'; pop.style.top = Math.round(top) + 'px';
  if (side) { pop.dataset.side = side; pop.style.setProperty('--ay', Math.round(Math.max(22, Math.min(H - 22, r.top + Math.min(r.height / 2, 30) - top))) + 'px'); } else pop.removeAttribute('data-side');
}
/* 選んでいるものが変わったら，その問題のポップアップに作り直す。選択がなくなったら閉じる */
function swSync() {
  if (!Sw.on || Sw.hold) return;
  const tg = S.sel && findSel() ? swapTarget() : null;
  if (!tg) { swClose(); return; }
  const key = tg.mode + ':' + tg.id;
  if (key !== Sw.key) { swInit(tg); return; }
  swPlace();
}
function swInit(tg) {
  const pop = swPopEl();
  Sw.key = tg.mode + ':' + tg.id; Sw.orig = tg.cur; Sw.mode = tg.mode; Sw.applied = null; Sw.swaps = 0; Sw.stack = []; Sw.q = '';
  Sw.levels = { 1: true, 2: true, 3: true, 4: true };
  const du = docUnits();
  Sw.unit = tg.cur ? tg.cur.unit : (du[0] ? du[0].id : (S.comp.units[0] || 'sei'));
  Sw.view = tg.cur ? '@rec' : '@all';
  pop.innerHTML = `<div class="sw-arrow"></div>
    <div id="swHead"></div>
    <div class="sw-f">
      <select id="swUnit" title="単元を変える">${GRADES.map((g) => `<optgroup label="${gradeName(g)}">${unitsOfG(g).filter((u) => !u.mix).map((u) => `<option value="${u.id}">${u.name}</option>`).join('')}</optgroup>`).join('')}</select>
      <div class="sw-q">${ICON('search')}<input id="swQ" type="text" placeholder="キーワード" autocomplete="off"></div>
    </div>
    <div class="sw-tabs" id="swTabs"></div>
    <div class="sw-lv"><span class="lab">難しさ</span><div id="swLv"></div></div>
    <div class="sw-list" id="swList"></div>
    <div class="sw-ft"><span class="note">押すと，その場で入れかわります。配点はそのまま。</span><button class="btn sm ghost" data-swa="library">${ICON('search')}大きな画面で探す</button></div>`;
  swRenderHead(); swRenderTabs(); swRenderFilters(); swRenderList(true);
  /* おすすめが空のときは，単元すべてを出す */
  if (Sw.view === '@rec' && !swSections().length) { Sw.view = '@all'; swRenderTabs(); swRenderList(true); }
  pop.classList.remove('on'); void pop.offsetWidth; pop.classList.add('on');
  swPlace();
}
function swOpen() {
  if (Sw.on) { swClose(); return; }
  if (!S.sel || !findSel()) { toast('先に，差し替えたい問題をクリックしてください'); return; }
  const tg = swapTarget();
  if (!tg) { toast('大問の中の問題を1つ選んでから，差し替えてください'); return; }
  Sw.on = true;
  swInit(tg);
  scrollToSel(false);
}
function swClose() {
  Sw.on = false; Sw.key = '';
  const pop = $('#swPop'); if (pop) { pop.classList.remove('on'); pop.innerHTML = ''; }
}
/* 候補を押した：その場で差し替える。いまの問題をもう一度押すと，数値のちがう問題にする */
function swApply(tplId) {
  const t = tplById(tplId);
  if (!t) return;
  if (Sw.applied === tplId) Br.seeds.set(t.id, newSeed());
  const seed = brSeed(t), before = { t: S.sel.t, id: S.sel.id };
  if (!swapSelTo(tplId, seed)) { toast('差し替えできませんでした'); return; }
  Sw.applied = tplId; Sw.swaps++; Sw.stack.push(before);
  const tg = swapTarget();
  Sw.key = tg ? tg.mode + ':' + tg.id : '';
  commit('swap:' + Date.now());
  renderAll(true);
  scrollToSel(true);
  swRenderHead();
  const keep = $('#swList').scrollTop;
  swRenderList(false);
  $('#swList').scrollTop = keep;
  swPlace();
}

/* ポップアップの中の「元に戻す」：1つ前の差し替えを取り消し，同じ問題を選んだままにする */
function swUndo() {
  if (Sw.swaps <= 0) return;
  const prev = Sw.stack.pop();
  Sw.swaps--; Sw.applied = null;
  Sw.hold = true; undo(); Sw.hold = false;
  if (prev) S.sel = prev;
  const tg = S.sel && findSel() ? swapTarget() : null;
  if (!tg) { swClose(); renderAll(true); return; }
  Sw.key = tg.mode + ':' + tg.id;
  renderAll(true);
  swRenderHead(); swRenderList(false);
}

/* 画面のほかの場所を押したら閉じる（用紙の上は，別の問題を選べばそちらに切りかわる） */
document.addEventListener('mousedown', (e) => {
  if (!Sw.on) return;
  const pop = $('#swPop');
  if ((pop && pop.contains(e.target)) || e.target.closest('#selBar') || e.target.closest('#pages') || e.target.closest('#toast')) return;
  swClose();
}, true);
window.addEventListener('resize', () => { placeSelBar(); });
window.addEventListener('DOMContentLoaded', () => { const c = $('#center'); if (c) c.addEventListener('scroll', placeSelBar, { passive: true }); });
