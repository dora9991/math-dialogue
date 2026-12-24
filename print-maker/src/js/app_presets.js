/* ================================================================
   app_presets.js — 「テンプレートから作る」の画面
   問題ライブラリと同じ大きな別ウィンドウ（左：しぼりこみ／中：一覧／右：紙面）。
   ================================================================ */
'use strict';

/* ---- 共通：大問1つを，用紙の1段の幅で見せる ---- */
function pvBlockInto(page, blk, view) {
  const doc = Object.assign({}, S.doc, { blocks: [blk] });
  const nc = doc.cols === 3 ? 3 : doc.cols === 2 ? 2 : 1;
  const ctx = viewCtx(doc, view, false);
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
  const cur = S.doc, lim = p.pages || PS_PAGES[p.kind] || 0;
  let d = null;
  /* 問題はそのつど引くので，まれに 1 ページ多くなる引きがある。A4 縦・1 段のときは，決めたページ数に収まる引きを選ぶ */
  for (let k = 0; k < 6; k++) {
    d = presetDoc(p);
    ['paper', 'orient', 'cols'].forEach((key) => { if (p[key] === undefined) d[key] = cur[key]; });
    ['font', 'size', 'answerBox', 'showName'].forEach((key) => { d[key] = cur[key]; });
    if (!lim || d.paper !== 'A4' || d.orient === 'l' || d.cols > 1 || d.size === 'L' || psCountPages(d) <= lim) break;
  }
  return d;
}
/* 単元テストは 4 ページ，演習プリントは 2 ページ，小テストは 1 ページまで（check.cjs と同じ決まり） */
const PS_PAGES = { test: 4, print: 2, quiz: 1, hoshu: 2 };
/* 書類のページ数を，画面の外で数える */
function psCountPages(d) {
  const host = el('div');
  host.style.cssText = 'position:absolute;left:-20000px;top:0;visibility:hidden;pointer-events:none';
  document.body.appendChild(host);
  let n = 0;
  try { n = renderPages(host, { doc: d, view: 'q', ans: false, ui: false }, false); } catch (e) { n = 0; }
  host.remove();
  return n;
}
function psDoc(p) {
  if (!Ps.docs.has(p.id)) Ps.docs.set(p.id, psMake(p));
  return Ps.docs.get(p.id);
}
/* 種類の切りかえ（3 つ以上あるときは短い名前） */
const PS_TAB = { test: '単元テスト', print: '演習', quiz: '小テスト', hoshu: '補習' };
const psKinds = () => ['test', 'print', 'quiz', 'hoshu'].filter((k) => PRESETS.some((p) => p.kind === k));
/* その種類のテンプレートがある学年（補習プリントは「補習」だけ） */
const psGrades = () => GRADES.filter((g) => PRESETS.some((p) => p.kind === Ps.kind && unitG(p.unit) === g));
function psList(ignoreUnit) {
  const ui = (u) => UNITS.findIndex((x) => x.id === u);
  return PRESETS.filter((p) => p.kind === Ps.kind && unitG(p.unit) === Ps.grade && (ignoreUnit || Ps.unit === 'all' || p.unit === Ps.unit))
    .sort((a, b) => ui(a.unit) - ui(b.unit) || psSubIx(a) - psSubIx(b) || a.order - b.order);
}
/* 小単元の並び順（小単元のないテンプレートは先頭） */
function psSubIx(p) { if (!p.sub) return -1; const i = (SUBUNITS[p.unit] || []).findIndex((s) => s.id === p.sub); return i < 0 ? 999 : i; }
function psSubName(p) { const s = (SUBUNITS[p.unit] || []).find((x) => x.id === p.sub); return s ? s.name : ''; }
function psCardHTML(p) {
  const d = psDoc(p), st = levelStats(d), u = UNITS.find((x) => x.id === p.unit) || { hue: 214, name: '' };
  const heads = d.blocks.slice(0, 7).map((b, i) => `<span><b>${esc(typeof b.no === 'string' ? b.no || '・' : String(i + 1))}</b>${esc(instrHead(b.instr).slice(0, 26))}<i>${b.items.length}問</i></span>`).join('');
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
  let h = kinds.length > 1 ? `<div class="bt-gr ps-kind">${kinds.map((k) => `<button class="${Ps.kind === k ? 'on' : ''}" data-ps-kind="${k}">${kinds.length > 2 ? PS_TAB[k] : PRESET_KIND[k]}</button>`).join('')}</div>` : '';
  const gs = psGrades();
  if (gs.length > 1) h += `<div class="bt-gr">${gs.map((g) => `<button class="${Ps.grade === g ? 'on' : ''}" data-ps-grade="${g}">${gradeName(g)}</button>`).join('')}</div>`;
  h += `<button class="bt-all${Ps.unit === 'all' ? ' on' : ''}" data-ps-unit="all">${gradeName(Ps.grade)}のすべて<i>${base.length}</i></button>`;
  let grp = '';
  unitsOfG(Ps.grade).forEach((u) => {
    if (!cnt[u.id] && Ps.grade === 0) return;
    if (u.grp && u.grp !== grp) { grp = u.grp; h += `<div class="bt-grp">${esc(grp)}</div>`; }
    h += `<div class="bt-u" style="--h:${u.hue}"><button class="bt-uh${Ps.unit === u.id ? ' on' : ''}" data-ps-unit="${u.id}"><span class="dot"></span>${u.name}<i>${cnt[u.id] || 0}</i></button></div>`;
  });
  h += `<div class="bt-f"><p class="note" style="margin:0">テンプレートは「ひな形」です。選んだあと，数値の入れ替え・問題の差し替え・配点の変更が自由にできます。</p></div>`;
  $('#psTree').innerHTML = h;
}
function psRenderList() {
  const list = psList(), host = $('#psList');
  $('#psCnt').textContent = list.length + ' 件';
  if (!list.length) { host.innerHTML = `<div class="empty big">${gradeName(Ps.grade)}の${PRESET_KIND[Ps.kind]}のテンプレートは，まだありません。<br>左の「おまかせで作る」なら，どの単元でも作れます。</div>`; return; }
  const groups = []; let cur = null;
  list.forEach((p) => { if (!cur || cur.unit !== p.unit) { cur = { unit: p.unit, items: [] }; groups.push(cur); } cur.items.push(p); });
  host.innerHTML = groups.map((g) => {
    const u = UNITS.find((x) => x.id === g.unit) || { hue: 214, name: g.unit };
    /* 小単元つき（演習プリント）は，小単元ごとに小見出しを入れる */
    const subs = []; let sc = null;
    g.items.forEach((p) => { const k = p.sub || ''; if (!sc || sc.k !== k) { sc = { k, name: psSubName(p), items: [] }; subs.push(sc); } sc.items.push(p); });
    const body = subs.map((s) => (s.name ? `<h5 class="bg-sub">${esc(s.name)}<i>${s.items.length}</i></h5>` : '') + `<div class="bc-grid">${s.items.map(psCardHTML).join('')}</div>`).join('');
    return `<section class="bg" style="--h:${u.hue}"><h4 class="bg-h"><span class="dot"></span>${u.name}<i>${g.items.length}</i></h4>${body}</section>`;
  }).join('');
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
function psEnsureSel() { const gs = psGrades(); if (gs.length && !gs.includes(Ps.grade)) { Ps.grade = gs[0]; Ps.unit = 'all'; } const list = psList(); if (!Ps.sel || !list.some((p) => p.id === Ps.sel)) Ps.sel = list[0] ? list[0].id : null; }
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
  if (o.grade !== undefined && GRADES.includes(o.grade)) Ps.grade = o.grade;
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
