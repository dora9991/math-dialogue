/* ================================================================
   app_presets.js — 「テンプレートから作る」の画面と，「問題を差し替える」の画面
   どちらも，問題ライブラリと同じ大きな別ウィンドウ（左：しぼりこみ／中：一覧／右：紙面）。
   ================================================================ */
'use strict';

/* ---- 共通：大問1つを，用紙の1段の幅で見せる ---- */
function pvBlockInto(page, blk, view) {
  const doc = Object.assign({}, S.doc, { blocks: [blk] });
  const nc = doc.cols === 3 ? 3 : doc.cols === 2 ? 2 : 1;
  const ctx = { doc, view, ans: view === 'a', ui: false };
  page.className = 'page pvpage' + (doc.font === 'mincho' ? ' f-mincho' : '') + ' s-' + (doc.size || 'M');
  page.setAttribute('style', pageVars(doc) + `;--pc:${nc};--pg:${nc > 1 ? 4.5 : 0}mm`);
  page.innerHTML = '';
  const cols = el('div', 'cols n' + nc), col = el('div', 'col');
  cols.appendChild(col); page.appendChild(cols);
  const groups = buildGroups(ctx);
  groups.forEach((g) => g.forEach((e) => col.appendChild(e)));
  groups.forEach(fitWide);
}
/* 見本を，わくの幅に合わせて縮める */
function pvFitTo(wrap, sc, inner, maxK) {
  if (!wrap || !sc || !inner) return;
  const pw = inner.offsetWidth || 700, avail = wrap.clientWidth - 28;
  const k = Math.min(maxK || 1.05, avail / pw);
  sc.style.transform = `scale(${k})`;
  sc.style.width = pw + 'px';
  sc.style.height = Math.ceil(inner.offsetHeight * k) + 'px';
}

/* ================================================================
   テンプレートから作る
   ================================================================ */
const Ps = { kind: 'test', grade: 1, unit: 'all', sel: null, pv: 'q', docs: new Map(), pages: new Map() };

/* いまの用紙の設定（大きさ・段組・書体など）を引きついだ書類にする */
function psMake(p) {
  const d = presetDoc(p), cur = S.doc;
  ['paper', 'orient', 'cols'].forEach((k) => { if (p[k] === undefined) d[k] = cur[k]; });
  ['font', 'size', 'answerBox', 'showName'].forEach((k) => { d[k] = cur[k]; });
  return d;
}
function psDoc(p) {
  if (!Ps.docs.has(p.id)) Ps.docs.set(p.id, psMake(p));
  return Ps.docs.get(p.id);
}
const psKinds = () => ['test', 'print', 'quiz'].filter((k) => PRESETS.some((p) => p.kind === k));
function psList(ignoreUnit) {
  const ui = (u) => UNITS.findIndex((x) => x.id === u);
  return PRESETS.filter((p) => p.kind === Ps.kind && unitG(p.unit) === Ps.grade && (ignoreUnit || Ps.unit === 'all' || p.unit === Ps.unit))
    .sort((a, b) => ui(a.unit) - ui(b.unit) || a.order - b.order);
}
function psCardHTML(p) {
  const d = psDoc(p), st = levelStats(d), u = UNITS.find((x) => x.id === p.unit) || { hue: 214, name: '' };
  const heads = d.blocks.slice(0, 7).map((b, i) => `<span><b>${i + 1}</b>${esc(plainText(b.instr).slice(0, 26))}<i>${b.items.length}問</i></span>`).join('');
  return `<div class="bc pc${Ps.sel === p.id ? ' sel' : ''}" data-ps="${esc(p.id)}" tabindex="0" style="--h:${u.hue}">
    <div class="bc-h"><span class="bc-n">${esc(p.name)}</span><span class="bdg">${st.count}問</span>${st.total ? `<span class="bdg">${st.total}点</span>` : ''}</div>
    ${p.memo ? `<div class="pc-memo">${esc(p.memo)}</div>` : ''}
    <div class="pc-lv">${levelBarHTML(st, { short: true })}</div>
    <div class="pc-heads">${heads}${d.blocks.length > 7 ? '<span>…</span>' : ''}</div></div>`;
}
function psRenderTree() {
  const kinds = psKinds();
  const base = psList(true), cnt = {};
  base.forEach((p) => { cnt[p.unit] = (cnt[p.unit] || 0) + 1; });
  let h = kinds.length > 1 ? `<div class="bt-gr ps-kind">${kinds.map((k) => `<button class="${Ps.kind === k ? 'on' : ''}" data-ps-kind="${k}">${PRESET_KIND[k]}</button>`).join('')}</div>` : '';
  h += `<div class="bt-gr">${GRADES.map((g) => `<button class="${Ps.grade === g ? 'on' : ''}" data-ps-grade="${g}">中${g}</button>`).join('')}</div>`;
  h += `<button class="bt-all${Ps.unit === 'all' ? ' on' : ''}" data-ps-unit="all">中${Ps.grade}のすべて<i>${base.length}</i></button>`;
  unitsOfG(Ps.grade).forEach((u) => {
    h += `<div class="bt-u" style="--h:${u.hue}"><button class="bt-uh${Ps.unit === u.id ? ' on' : ''}" data-ps-unit="${u.id}"><span class="dot"></span>${u.name}<i>${cnt[u.id] || 0}</i></button></div>`;
  });
  h += `<div class="bt-f"><p class="note" style="margin:0">テンプレートは「ひな形」です。選んだあと，数値の入れ替え・問題の差し替え・配点の変更が自由にできます。</p></div>`;
  $('#psTree').innerHTML = h;
}
function psRenderList() {
  const list = psList(), host = $('#psList');
  $('#psCnt').textContent = list.length + ' 件';
  if (!list.length) { host.innerHTML = `<div class="empty big">中${Ps.grade}の${PRESET_KIND[Ps.kind]}のテンプレートは，まだありません。<br>左の「① おまかせで作る」なら，どの単元でも作れます。</div>`; return; }
  const groups = []; let cur = null;
  list.forEach((p) => { if (!cur || cur.unit !== p.unit) { cur = { unit: p.unit, items: [] }; groups.push(cur); } cur.items.push(p); });
  host.innerHTML = groups.map((g) => { const u = UNITS.find((x) => x.id === g.unit) || { hue: 214, name: g.unit }; return `<section class="bg" style="--h:${u.hue}"><h4 class="bg-h"><span class="dot"></span>${u.name}<i>${g.items.length}</i></h4><div class="bc-grid">${g.items.map(psCardHTML).join('')}</div></section>`; }).join('');
}
function psRenderPreview() {
  const p = presetById(Ps.sel), host = $('#psPages'), info = $('#psInfo');
  $$('#psSeg button').forEach((b) => b.classList.toggle('on', b.dataset.pspv === Ps.pv));
  $('#psUse').disabled = !p;
  if (!p) { host.innerHTML = '<div class="empty" style="padding:40px 10px">一覧のテンプレートをクリックすると，<br>ここに紙面が出ます。</div>'; info.innerHTML = ''; return; }
  const d = psDoc(p);
  const n = renderPages(host, { doc: d, view: Ps.pv, ans: Ps.pv === 'a', ui: false }, false);
  const st = levelStats(d);
  info.innerHTML = `<div class="bp-t">${esc(p.name)}</div>
    <div class="bp-m">${paperLabel(d)}で ${n} ページ　／　${d.blocks.length} 大問・${st.count} 問${st.total ? '・' + st.total + ' 点' : ''}${d.time && d.kind !== 'print' ? '　／　' + esc(d.time) : ''}</div>
    <div class="ps-lv">${levelBarHTML(st, { pct: true })}</div>`;
  pvFitTo($('#psWrap'), $('#psScaler'), host, 1);
}
function psFit() { pvFitTo($('#psWrap'), $('#psScaler'), $('#psPages'), 1); }
function psEnsureSel() { const list = psList(); if (!Ps.sel || !list.some((p) => p.id === Ps.sel)) Ps.sel = list[0] ? list[0].id : null; }
function psRefresh() { psEnsureSel(); psRenderTree(); psRenderList(); psRenderPreview(); const l = $('#psList'); if (l) l.scrollTop = 0; }
function psSelect(id) {
  Ps.sel = id;
  $$('#psList .bc.sel').forEach((c) => c.classList.remove('sel'));
  const c = $(`#psList .bc[data-ps="${id}"]`); if (c) c.classList.add('sel');
  psRenderPreview();
}
/* 別の数値で作り直す（選んでいるテンプレートだけ） */
function psReroll() {
  const p = presetById(Ps.sel); if (!p) return;
  Ps.docs.delete(p.id);
  const c = $(`#psList .bc[data-ps="${p.id}"]`); if (c) c.outerHTML = psCardHTML(p);
  psRenderPreview();
}
/* 選んだテンプレートを，編集する書類にする */
function psUse() {
  const p = presetById(Ps.sel); if (!p) return;
  const d = psDoc(p);
  Ps.docs.delete(p.id);
  S.doc = d; S.sel = null; S.view = 'q';
  if (GRADES.includes(unitG(p.unit))) { setCompGrade(unitG(p.unit)); S.comp.units = [p.unit]; }
  bigClose();
  commit('preset'); renderAll(true); fitZoom();
  const c = $('#center'); if (c) c.scrollTop = 0;
  toast(`「${p.name}」を作りました。問題をクリックすると，差し替え・数値の入れ替え・配点の変更ができます`, { undo: true });
}
function psKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); bigClose(); return; }
  const tag = e.target.tagName;
  if (e.key === 'Enter' && (tag !== 'BUTTON' || e.target.classList.contains('bc'))) { e.preventDefault(); psUse(); return; }
  if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); psReroll(); return; }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const list = psList(), i = list.findIndex((p) => p.id === Ps.sel);
    if (!list.length) return;
    e.preventDefault();
    const step = e.key === 'ArrowDown' ? 2 : e.key === 'ArrowUp' ? -2 : e.key === 'ArrowRight' ? 1 : -1;
    const j = Math.max(0, Math.min(list.length - 1, (i < 0 ? 0 : i) + step));
    psSelect(list[j].id);
    const c = $(`#psList .bc[data-ps="${list[j].id}"]`); if (c) c.scrollIntoView({ block: 'nearest' });
  }
}
function psOpen(o) {
  o = o || {};
  if (!PRESETS.length) { toast('テンプレートは，まだ入っていません'); return; }
  Ps.docs.clear();
  const kinds = psKinds();
  if (o.kind && kinds.includes(o.kind)) Ps.kind = o.kind;
  else if (!kinds.includes(Ps.kind)) Ps.kind = kinds[0];
  Ps.grade = S.comp.grade; Ps.unit = 'all'; Ps.pv = 'q';
  const w = bigOpen('br ps', `
    <div class="bw-hd">
      <h2>${ICON('tpl')}テンプレートから作る</h2>
      <span class="ps-lead">単元テスト・プリントのひな形を選んで，そこから直して使います</span>
      <span class="cnt" id="psCnt"></span>
      <button class="bw-x" data-ps-act="close" title="閉じる（Esc）">${ICON('x')}</button>
    </div>
    <div class="br-tree" id="psTree"></div>
    <div class="br-list" id="psList"></div>
    <div class="br-prev">
      <div class="bp-h"><b>このテンプレートの紙面</b><div class="seg sm" id="psSeg"><button data-pspv="q">問題</button><button data-pspv="a">解答つき</button></div></div>
      <div class="bp-paperwrap" id="psWrap"><div class="bp-scaler" id="psScaler"><div class="ps-pages" id="psPages"></div></div></div>
      <div class="bp-info" id="psInfo"></div>
      <div class="bp-ctl"><button class="btn sm" data-ps-act="reroll" title="Rキー">${ICON('dice')}別の数値で見る</button><span class="note">作ったあとも，数値は何度でも入れ替えられます</span></div>
    </div>
    <div class="bw-ft">
      <div class="ft-l"><span class="note">いまのプリントは，新しいテンプレートに置きかわります（「元に戻す」で戻せます）。</span></div>
      <div class="ft-r"><button class="btn" data-ps-act="close">閉じる <kbd>Esc</kbd></button>
        <button class="btn pri lg" data-ps-act="use" id="psUse">${ICON('wand')}このテンプレートで作る <kbd>Enter</kbd></button></div>
    </div>`, 'presets');
  Big.onKey = psKey;
  w.addEventListener('click', (e) => {
    const k = e.target.closest('[data-ps-kind]');
    if (k) { Ps.kind = k.dataset.psKind; Ps.unit = 'all'; psRefresh(); return; }
    const g = e.target.closest('[data-ps-grade]');
    if (g) { Ps.grade = Number(g.dataset.psGrade); Ps.unit = 'all'; psRefresh(); return; }
    const u = e.target.closest('[data-ps-unit]');
    if (u) { Ps.unit = Ps.unit === u.dataset.psUnit ? 'all' : u.dataset.psUnit; psRefresh(); return; }
    const pv = e.target.closest('[data-pspv]');
    if (pv) { Ps.pv = pv.dataset.pspv; psRenderPreview(); return; }
    const card = e.target.closest('.bc[data-ps]');
    if (card) { psSelect(card.dataset.ps); return; }
    const a = e.target.closest('[data-ps-act]');
    if (a) { ({ close: bigClose, use: psUse, reroll: psReroll })[a.dataset.psAct](); }
  });
  w.addEventListener('dblclick', (e) => { const card = e.target.closest('.bc[data-ps]'); if (card) { psSelect(card.dataset.ps); psUse(); } });
  $('#bigwin').onclick = (e) => { if (e.target === $('#bigwin') && Big.cur === 'presets') bigClose(); };
  /* いまの学年にテンプレートがなければ，ある学年を開く */
  if (!psList(true).length) { const g = GRADES.find((x) => PRESETS.some((p) => p.kind === Ps.kind && unitG(p.unit) === x)); if (g) Ps.grade = g; }
  psRefresh();
  window.addEventListener('resize', psFit);
  Big.onClose = () => window.removeEventListener('resize', psFit);
}

/* ================================================================
   問題を差し替える
   ================================================================ */
const Sw = { info: null, levels: {}, sel: null, pv: 'q', target: null };

function swList() {
  if (!Sw.info) return [];
  const si = (t) => (SUBUNITS[t.unit] || []).findIndex((s) => s.id === t.sub);
  const same = (t) => (Sw.info.mode === 'item' && Sw.info.cur && t.instr === Sw.info.cur.instr ? 0 : 1);
  return Sw.info.list.filter((t) => Sw.levels[t.level]).sort((a, b) => a.level - b.level || same(a) - same(b) || si(a) - si(b) || a.order - b.order);
}
function swCardHTML(t) {
  const s = brSample(t), u = unitOf(t);
  const body = s.block
    ? `<div class="bc-q"><b class="bc-in">${renderText(s.instr)}</b>${s.items.slice(0, 2).map((x, i) => `<span class="bc-sub"><span>(${i + 1})</span>${renderText(x.q)}</span>`).join('')}</div>`
    : `<div class="bc-q">${renderText(s.q)}</div>`;
  const fig = brFigOf(s);
  const sz = fig ? figSize(fig) : null, wide = sz && sz.w / sz.h > 2.2;
  const figH = fig ? `<div class="bc-f">${figHTML(Object.assign({}, fig, { al: 'c', sc: (fig.sc || 1) * (wide ? 0.72 : 0.62) }), false)}</div>` : '';
  const split = Sw.info.mode === 'item' && Sw.info.cur && t.instr !== Sw.info.cur.instr && Sw.target && Sw.target.multi;
  return `<div class="bc${Sw.sel === t.id ? ' sel' : ''}" data-sw="${t.id}" tabindex="0" style="--h:${u.hue}">
    <div class="bc-h"><span class="bc-n">${esc(t.name)}</span><span class="lv lv${t.level}">${LVNAME[t.level]}</span></div>
    <div class="bc-b${wide ? ' wide' : ''}">${body}${figH}</div>
    <div class="bc-t"><span class="sub">${esc(subNameOf(t))}</span>${split ? '<span class="bdg" title="指示文がちがうので，大問を分けて入れます">大問を分ける</span>' : ''}${s.hasFig ? '<span class="bdg">図</span>' : ''}</div></div>`;
}
function swRenderSide() {
  const inf = Sw.info, cnt = { 1: 0, 2: 0, 3: 0, 4: 0 };
  inf.list.forEach((t) => { cnt[t.level]++; });
  const u = unitOf(inf.cur);
  $('#swTree').innerHTML = `<div class="sw-cur" style="--h:${u.hue}"><div class="lab">いまの問題</div>
      <div class="sw-n">${esc(inf.cur.name)}<span class="lv lv${inf.cur.level}">${LVNAME[inf.cur.level]}</span></div>
      <div class="bp-m">${u.name} › ${esc(subNameOf(inf.cur))}</div><div class="bp-m">${esc(Sw.target.label)}${Sw.target.pts ? '　' + Sw.target.pts + '点' : ''}</div></div>
    <div class="bt-f"><div class="lab">候補の難しさ</div><div class="bt-lv">${[1, 2, 3, 4].map((l) => `<button class="lvchip lv${l}${Sw.levels[l] ? ' on' : ''}" data-sw-lv="${l}">${LVNAME[l]} ${cnt[l]}</button>`).join('')}</div>
      <p class="note" style="margin:0">はじめは，いまと同じ難しさの問題だけを出しています。配点はそのまま引きつぎます。</p>
      <button class="btn sm" data-sw-act="library">${ICON('search')}ほかの単元からも探す</button></div>`;
}
function swRenderList() {
  const list = swList(), host = $('#swList');
  $('#swCnt').textContent = list.length + ' 件';
  if (!list.length) { host.innerHTML = '<div class="empty big">この難しさの候補は，ありません。<br>左の「候補の難しさ」を広げてみてください。</div>'; return; }
  const groups = []; let cur = null;
  list.forEach((t) => { if (!cur || cur.level !== t.level) { cur = { level: t.level, items: [] }; groups.push(cur); } cur.items.push(t); });
  const u = unitOf(Sw.info.cur);
  host.innerHTML = groups.map((g) => `<section class="bg" style="--h:${u.hue}"><h4 class="bg-h"><span class="dot"></span>${u.name}<em>›</em>${LVNAME[g.level]}<i>${g.items.length}</i></h4><div class="bc-grid">${g.items.map(swCardHTML).join('')}</div></section>`).join('');
}
function swRenderPreview() {
  const t = tplById(Sw.sel), page = $('#swPage'), info = $('#swInfo');
  $$('#swSeg button').forEach((b) => b.classList.toggle('on', b.dataset.swpv === Sw.pv));
  $('#swDo').disabled = !t;
  if (!t) { page.innerHTML = '<div class="empty" style="padding:40px 10px">一覧の問題をクリックすると，<br>ここに用紙でのレイアウトが出ます。</div>'; info.innerHTML = ''; pvFitTo($('#swWrap'), $('#swScaler'), page); return; }
  const seed = brSeed(t);
  let blk;
  if (t.kind === 'block') blk = genBlock(t, seed);
  else { blk = newBlock(t.instr, t.grid || 1); blk.items.push(genItem(t, seed)); }
  pvBlockInto(page, blk, Sw.pv);
  info.innerHTML = `<div class="bp-t">${esc(t.name)}<span class="lv lv${t.level}">${LVNAME[t.level]}</span></div>
    <div class="bp-m">${unitOf(t).name} › ${esc(subNameOf(t))}${t.kind === 'block' ? '　／　大問（複数の小問つき）' : ''}</div>
    ${t.kw ? `<div class="bp-k">${t.kw.split(/\s+/).map((k) => `<span>${esc(k)}</span>`).join('')}</div>` : ''}`;
  pvFitTo($('#swWrap'), $('#swScaler'), page);
}
function swFit() { pvFitTo($('#swWrap'), $('#swScaler'), $('#swPage')); }
function swEnsureSel() { const list = swList(); if (!Sw.sel || !list.some((t) => t.id === Sw.sel)) Sw.sel = list[0] ? list[0].id : null; }
function swRefresh() { swEnsureSel(); swRenderSide(); swRenderList(); swRenderPreview(); const l = $('#swList'); if (l) l.scrollTop = 0; }
function swSelect(id, scroll) {
  Sw.sel = id;
  $$('#swList .bc.sel').forEach((c) => c.classList.remove('sel'));
  const c = $(`#swList .bc[data-sw="${id}"]`);
  if (c) { c.classList.add('sel'); if (scroll) c.scrollIntoView({ block: 'nearest' }); }
  swRenderPreview();
}
function swReroll() {
  const t = tplById(Sw.sel); if (!t) return;
  Br.seeds.set(t.id, newSeed());
  const c = $(`#swList .bc[data-sw="${t.id}"]`); if (c) c.outerHTML = swCardHTML(t);
  swRenderPreview();
}
function swDo() {
  const t = tplById(Sw.sel), tg = Sw.target;
  if (!t || !tg) return;
  const seed = brSeed(t);
  const ok = tg.mode === 'item' ? swapItem(tg.id, t.id, seed) : swapBlock(tg.id, t.id, seed);
  Br.seeds.set(t.id, newSeed());
  bigClose();
  if (!ok) { toast('差し替えできませんでした'); return; }
  commit('swap'); renderAll(true); scrollToSel(true);
  toast(`「${t.name}」に差し替えました`, { undo: true });
}
function swKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); bigClose(); return; }
  const tag = e.target.tagName;
  if (e.key === 'Enter' && (tag !== 'BUTTON' || e.target.classList.contains('bc'))) { e.preventDefault(); swDo(); return; }
  if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); swReroll(); return; }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const list = swList(), i = list.findIndex((t) => t.id === Sw.sel);
    if (!list.length) return;
    e.preventDefault();
    const step = e.key === 'ArrowDown' ? 2 : e.key === 'ArrowUp' ? -2 : e.key === 'ArrowRight' ? 1 : -1;
    swSelect(list[Math.max(0, Math.min(list.length - 1, (i < 0 ? 0 : i) + step))].id, true);
  }
}
/* いま選んでいる問題（または大問）の差し替えの画面を開く */
function swOpen() {
  const s = findSel();
  if (!s) { toast('先に，差し替えたい問題をクリックしてください'); return; }
  const inf = swapInfo();
  if (!inf || !inf.cur) { toast('この問題は手で作ったものなので，差し替えの候補を出せません（「問題をさがす」から選べます）'); return; }
  const nums = numbering(S.doc), nested = S.doc.numStyle === 'nested';
  let target;
  if (inf.mode === 'item') target = { mode: 'item', id: s.it.id, pts: s.it.pts || 0, multi: s.b.items.length > 1, label: (nested ? `大問${s.bi + 1}の` : '') + nums[s.bi][s.i] };
  else target = { mode: 'block', id: s.b.id, pts: s.b.items.reduce((a, it) => a + (it.pts || 0), 0), multi: false, label: nested ? `大問${s.bi + 1}（まるごと）` : `${s.bi + 1}番目のまとまり（まるごと）` };
  Sw.info = inf; Sw.target = target; Sw.pv = 'q'; Sw.sel = null;
  Sw.levels = { 1: false, 2: false, 3: false, 4: false };
  Sw.levels[inf.level || inf.cur.level] = true;
  /* 同じ難しさの候補がないときは，となりの難しさも出す */
  if (!swList().length) [1, 2, 3, 4].forEach((l) => { if (Math.abs(l - (inf.level || inf.cur.level)) <= 1) Sw.levels[l] = true; });
  if (!swList().length) [1, 2, 3, 4].forEach((l) => { Sw.levels[l] = true; });
  const w = bigOpen('br sw', `
    <div class="bw-hd">
      <h2>${ICON('swap')}問題を差し替える</h2>
      <span class="ps-lead">同じ単元の，別の問題と入れかえます（配点はそのまま）</span>
      <span class="cnt" id="swCnt"></span>
      <button class="bw-x" data-sw-act="close" title="閉じる（Esc）">${ICON('x')}</button>
    </div>
    <div class="br-tree" id="swTree"></div>
    <div class="br-list" id="swList"></div>
    <div class="br-prev">
      <div class="bp-h"><b>この問題のレイアウト</b><div class="seg sm" id="swSeg"><button data-swpv="q">問題</button><button data-swpv="a">解答つき</button></div></div>
      <div class="bp-paperwrap" id="swWrap"><div class="bp-scaler" id="swScaler"><div class="page pvpage" id="swPage"></div></div></div>
      <div class="bp-info" id="swInfo"></div>
      <div class="bp-ctl"><button class="btn sm" data-sw-act="reroll" title="Rキー">${ICON('dice')}別の数値で見る</button></div>
    </div>
    <div class="bw-ft">
      <div class="ft-l"><span class="note">差し替えたあとも，「元に戻す」で戻せます。</span></div>
      <div class="ft-r"><button class="btn" data-sw-act="close">やめる <kbd>Esc</kbd></button>
        <button class="btn pri lg" data-sw-act="do" id="swDo">${ICON('swap')}この問題に差し替える <kbd>Enter</kbd></button></div>
    </div>`, 'swap');
  Big.onKey = swKey;
  w.addEventListener('click', (e) => {
    const lv = e.target.closest('[data-sw-lv]');
    if (lv) { const l = Number(lv.dataset.swLv); Sw.levels[l] = !Sw.levels[l]; if (![1, 2, 3, 4].some((k) => Sw.levels[k])) Sw.levels[l] = true; swRefresh(); return; }
    const pv = e.target.closest('[data-swpv]');
    if (pv) { Sw.pv = pv.dataset.swpv; swRenderPreview(); return; }
    const card = e.target.closest('.bc[data-sw]');
    if (card) { swSelect(card.dataset.sw, false); return; }
    const a = e.target.closest('[data-sw-act]');
    if (!a) return;
    if (a.dataset.swAct === 'close') bigClose();
    else if (a.dataset.swAct === 'do') swDo();
    else if (a.dataset.swAct === 'reroll') swReroll();
    else if (a.dataset.swAct === 'library') { const u = Sw.info.cur.unit; bigClose(); brOpen({ unit: u }); }
  });
  w.addEventListener('dblclick', (e) => { const card = e.target.closest('.bc[data-sw]'); if (card) { swSelect(card.dataset.sw, false); swDo(); } });
  $('#bigwin').onclick = (e) => { if (e.target === $('#bigwin') && Big.cur === 'swap') bigClose(); };
  swRefresh();
  window.addEventListener('resize', swFit);
  Big.onClose = () => window.removeEventListener('resize', swFit);
}
