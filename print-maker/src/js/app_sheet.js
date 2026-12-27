/* ================================================================
   app_sheet.js — 用紙の組み立て（A4）・ページ割り・拡大縮小・印刷
   ================================================================ */
'use strict';

/* 表示の種類：q 問題／a 解答つき（問題＋答え）／x 解説つき（問題＋答え＋解説）／l 解答一覧（答えだけ）／e 解説一覧（解説だけ） */
const VIEWS = ['q', 'a', 'x', 'l', 'e'];
const VIEW_NAME = { q: '問題', a: '解答つき', x: '解説つき', l: '解答一覧', e: '解説一覧' };
const viewCtx = (doc, v, ui) => ({ doc, view: v, ans: v === 'a' || v === 'x', expl: v === 'x' || v === 'e', ui: !!ui });
/* 解説の枠（解説が無い問題は，かわりに答えを赤で出す：解説一覧で空にならないように） */
/* 解説は 1 行ずつ .el にする（長い式の行だけを，はみ出さないように縮めるため：fitWide） */
const explLines = (src) => String(src).split('\n').map((ln) => `<div class="el">${renderText(ln) || '&nbsp;'}</div>`).join('');
const explHTML = (it, fallbackAns) => (it.e ? `<div class="expl"><span class="elbl">解説</span><div class="etx">${explLines(it.e)}</div></div>`
  : fallbackAns ? `<div class="expl noe"><span class="elbl">答</span><div class="etx">${renderText(it.a)}</div></div>` : '');
const hasExpl = (doc) => doc.blocks.some((b) => b.items.some((it) => !!it.e));

function numbering(doc) {
  let flat = 0;
  /* it.no（「問1」「(2)」など）があれば，その番号を使う（学推対策など，もとの問題の番号をそのまま出すとき） */
  return doc.blocks.map((b) => b.items.map((it, ii) => { flat++; return typeof it.no === 'string' && it.no ? it.no : doc.numStyle === 'flat' ? circled(flat) : '(' + (ii + 1) + ')'; }));
}
/* 大問の番号。b.no（文字）があればそれ（'' なら番号を出さない），なければ 1, 2, 3 … */
const blkNo = (doc, bi) => { const b = doc.blocks[bi]; return b && typeof b.no === 'string' ? b.no : String(bi + 1); };
/* 「問1」「問10」のように 2 字以上の番号：番号のらんを広げる */
const wideNo = (it) => typeof it.no === 'string' && it.no.length >= 2 && !/^\(\d+\)$/.test(it.no);
const figAl = (fig) => (fig ? (fig.al || (FIG[fig.t] && FIG[fig.t].al) || 'right') : '');
const isFloat = (al) => al === 'right' || al === 'left';

function toolsHTML(kind, obj) {
  /* マウスをのせたときに出る小さなボタン。問題文をかくさないように，つかむ・差し替え・数値・削除だけにする。
     編集・複製・上下は，問題を選んだときに上に出るバー（app_swap.js）にある */
  if (kind === 'item') {
    return '<div class="tools" contenteditable="false">' +
      `<span class="grip" draggable="true" data-act="grip" title="ドラッグで移動">${ICON('grip')}</span>` +
      `<button data-act="swap" title="別の問題に差し替える（X）">${ICON('swap')}</button>` +
      (obj.gen ? `<button data-act="reroll" title="数値を入れ替える（R）">${ICON('dice')}</button>` : '') +
      `<button class="del" data-act="del" title="削除（Delete）">${ICON('trash')}</button></div>`;
  }
  return '<div class="tools" contenteditable="false">' +
    (obj.gen || (obj.items && obj.items.length === 1) ? `<button data-act="swap" title="別の問題に差し替える（X）">${ICON('swap')}</button>` : '') +
    (obj.gen ? `<button data-act="breroll" title="数値を入れ替える">${ICON('dice')}</button>` : '') +
    `<button class="del" data-act="bdel" title="大問を削除">${ICON('trash')}</button></div>`;
}

function itemEl(ctx, b, it, label) {
  const doc = ctx.doc;
  const d = el('div', 'item' + (doc.answerBox ? '' : ' nobox') + (wideNo(it) ? ' wno' : ''));
  d.dataset.id = it.id;
  const pts = doc.showPts && it.pts ? `<span class="pts">（${it.pts}点）</span>` : '';
  const al = figAl(it.fig);
  const figH = it.fig ? figHTML(Object.assign({}, it.fig, { al }), ctx.ans) : '';
  const ansH = renderText(it.a);
  let ansRow = '';
  /* 答えのらんの幅（it.aw mm）：問題の面だけ。せまい段では，段の幅まで自動で縮む（flex-shrink） */
  const awS = it.aw && !ctx.ans ? ` style="width:${it.aw}mm"` : '';
  /* 解説つき：書く場所（sp）のかわりに解説を出す。解説のない問題は答えだけ */
  const ex = ctx.expl ? explHTML(it, false) : '';
  if (doc.answerBox && !(figOnlyAns(it) && !ctx.ans)) ansRow = `<div class="ansrow"><span class="albl">答</span><span class="abox${ctx.ans ? ' ans' : ''}"${awS}>${ctx.ans ? ansH : ''}</span></div>`;
  else if (ctx.ans) ansRow = `<div class="ansrow"><span class="albl">答</span><span class="abox ans free">${ansH}</span></div>`;
  d.innerHTML = (ctx.ui ? toolsHTML('item', it) : '') + `<div class="ino">${label}</div>` +
    (isFloat(al) ? figH : '') + `<div class="q">${renderText(it.q)}${pts}</div>` + (!isFloat(al) ? figH : '') +
    ex + `<div class="wa" style="min-height:${ctx.expl ? 0 : (it.sp || 0)}mm">${ansRow}</div>`;
  return d;
}

/* ポイントの枠：1 行ずつ。行の先頭の【ポイント】などは，小さな色つきの見出しにする */
function tipHTML(tip) {
  if (!tip) return '';
  const rows = String(tip).split('\n').map((ln) => {
    const m = ln.match(/^【([^】]{1,8})】\s*/);
    return `<div class="tl${m ? '' : ' cont'}">${m ? `<b class="tk">${esc(m[1])}</b>` : ''}<span class="tx">${renderText(m ? ln.slice(m[0].length) : ln) || '&nbsp;'}</span></div>`;
  }).join('');
  return `<div class="tip">${rows}</div>`;
}
function headEl(ctx, b, bi) {
  const doc = ctx.doc;
  if (!ctx.ui && !b.instr && !b.fig) return null;
  const d = el('div', 'bhead' + (doc.numStyle === 'flat' ? ' flat' : ''));
  d.dataset.blk = b.id;
  const al = figAl(b.fig);
  const figH = b.fig ? figHTML(Object.assign({}, b.fig, { al }), ctx.ans) : '';
  const bn = blkNo(doc, bi), bno = doc.numStyle === 'nested' && bn ? `<span class="bno">${esc(bn)}</span>` : '';
  /* 指示文の【ポイント】【例】…から後ろは，見出しの下のうすい枠に出す */
  const sp = splitTip(b.instr);
  const instr = sp.head ? renderText(sp.head) : (ctx.ui && !sp.tip ? '<span style="color:#9aa3b8;font-weight:400">（指示文なし）</span>' : '');
  d.innerHTML = (ctx.ui ? toolsHTML('block', b) : '') + (isFloat(al) ? figH : '') +
    (instr || bno ? `<div class="binner">${bno}<div class="instr">${instr}</div></div>` : '') + tipHTML(sp.tip) + (!isFloat(al) ? figH : '');
  return d;
}

/* プリント上部。種類（単元テスト・小テスト・演習プリント）ごとに見た目を変える：
   ［学年タグ］［タイトル］［得点らん／日付］ の上段と，［副題（時間・満点）｜組・番・名前］ の帯 */
function headerEl(ctx) {
  const doc = ctx.doc, total = sumPts(doc), g = docGrade(doc);
  const kind = doc.kind === 'print' ? 'print' : doc.kind === 'quiz' ? 'quiz' : 'test';
  const d = el('div', 'hd k-' + kind);
  const tag = ctx.view === 'a' ? '<span class="anstag">解答</span>' : ctx.view === 'x' ? '<span class="anstag">解答・解説</span>' : ctx.view === 'l' ? '<span class="anstag">解答一覧</span>' : ctx.view === 'e' ? '<span class="anstag">解説一覧</span>' : '';
  const parts = [];
  if (doc.sub) parts.push(esc(doc.sub));
  if (doc.time && kind !== 'print') parts.push('時間 ' + esc(doc.time));
  if (doc.showScore && total > 0) parts.push('満点 ' + total + '点');
  if (kind === 'print') { const n = doc.blocks.reduce((t, b) => t + b.items.length, 0); if (n) parts.push('できた数　<span class="blank"></span> ／ ' + n + ' 問'); }
  const edit = ctx.ui ? ' contenteditable="true" spellcheck="false" title="クリックしてタイトルを書き換え"' : '';
  if (!doc.showScore) d.classList.add('noscore');
  const gtag = `<div class="hd-tag">${g ? `<b>中${g}</b><i>数学</i>` : '<b>数学</b>'}</div>`;
  const right = doc.showScore ? `<div class="hd-score"><span class="lbl">得点</span>${total > 0 ? `<span class="tot">/ ${total}</span>` : ''}</div>`
    : (kind === 'print' ? '<div class="hd-date">月　　日（　　）</div>' : '');
  const grade = g ? `中学${g}年` : '中学　　年';
  d.innerHTML = `<div class="hd-top">${gtag}<div class="hd-main"><span class="ttl"${edit}>${esc(doc.title || '')}</span>${tag}</div>${right}</div>` +
    `<div class="hd-band"><div class="sub">${parts.join('<span class="sep"></span>')}</div>` +
    `<div class="who"><span>${grade}</span><span>組</span><span>番</span>${doc.showName ? '<span class="who-name">名前<span class="nm"></span></span>' : ''}</div></div>`;
  return d;
}

function buildGroups(ctx) {
  const doc = ctx.doc, groups = [];
  if (ctx.view === 'l') {
    const nums = numbering(doc);
    doc.blocks.forEach((b, bi) => {
      const row = el('div', 'lrow');
      row.dataset.blk = b.id;
      row.innerHTML = `<b>${esc(blkNo(doc, bi))}</b>` + b.items.map((it, ii) => `<span class="lit"><span class="no">${nums[bi][ii]}</span>${renderText(it.a)}</span>`).join('');
      groups.push([row]);
    });
    return groups;
  }
  if (ctx.view === 'e') {
    /* 解説一覧：問題文なしで，番号と解説だけ（入れ子の番号のときは，大問の番号を見出しに） */
    const nums = numbering(doc);
    doc.blocks.forEach((b, bi) => b.items.forEach((it, ii) => {
      const row = el('div', 'erow');
      row.dataset.id = it.id;
      row.innerHTML = `<span class="no">${nums[bi][ii]}</span>${explHTML(it, true)}`;
      if (ii === 0 && doc.numStyle !== 'flat' && blkNo(doc, bi)) { const h = el('div', 'eblk'); h.innerHTML = `<b>${esc(blkNo(doc, bi))}</b>`; groups.push([h, row]); } else groups.push([row]);
    }));
    return groups;
  }
  const nums = numbering(doc);
  doc.blocks.forEach((b, bi) => {
    const head = headEl(ctx, b, bi);
    const gn = doc.cols >= 2 ? 1 : (b.grid || 1);
    const rows = [];
    for (let i = 0; i < b.items.length; i += gn) {
      const row = el('div', 'row g' + gn + (doc.numStyle === 'flat' ? ' flat' : ''));
      b.items.slice(i, i + gn).forEach((it, k) => row.appendChild(itemEl(ctx, b, it, nums[bi][i + k])));
      rows.push(row);
    }
    if (!rows.length) { if (head) groups.push([head]); return; }
    if (head) groups.push([head, rows[0]]); else groups.push([rows[0]]);
    rows.slice(1).forEach((r) => groups.push([r]));
  });
  return groups;
}

/* 段の幅より広い表・式は，はみ出さないように縮小する（最小 55%） */
function fitWide(group) {
  const shrink = (node, box) => {
    node.style.zoom = '';
    const avail = box.clientWidth, need = Math.max(node.scrollWidth, node.offsetWidth);
    if (avail > 0 && need > avail + 1) node.style.zoom = Math.max(0.55, avail / need).toFixed(3);
  };
  group.forEach((e) => {
    if (!e.querySelectorAll) return;
    e.querySelectorAll('.ftab').forEach((t) => shrink(t, t.parentElement));
    e.querySelectorAll('.item > .q, .bhead .instr, .bhead .tip .tx').forEach((q) => { if (q.scrollWidth > q.clientWidth + 1) shrink(q, q); });
    /* 解説の行：長い式（折り返せない）が枠より広いときは，その行だけ縮める */
    e.querySelectorAll('.expl .el').forEach((q) => { if (q.scrollWidth > q.clientWidth + 1) shrink(q, q); });
  });
}

/* host へページを流し込む。host は表示中（測定可能）であること */
function renderPages(host, ctx, append) {
  if (!append) host.innerHTML = '';
  const doc = ctx.doc, ncol = doc.cols === 3 ? 3 : doc.cols === 2 ? 2 : 1;
  const pages = [];
  const cls = 'page' + (doc.font === 'mincho' ? ' f-mincho' : '') + ' s-' + (doc.size || 'M');
  const newPage = (first) => {
    const pg = el('div', cls);
    pg.setAttribute('style', pageVars(doc));
    if (first) { const h = el('div', 'phead'); h.appendChild(headerEl(ctx)); pg.appendChild(h); }
    const cols = el('div', 'cols n' + ncol), cs = [];
    for (let k = 0; k < ncol; k++) { const c = el('div', 'col'); cols.appendChild(c); cs.push(c); }
    pg.appendChild(cols);
    const ft = el('div', 'pfoot'); pg.appendChild(ft);
    host.appendChild(pg);
    const o = { pg, cs, ft }; pages.push(o); return o;
  };
  let P = newPage(true), ci = 0;
  const groups = buildGroups(ctx);
  if (!groups.length && ctx.ui) {
    const h = el('div', 'empty-hint');
    h.innerHTML = '<div class="big">まだ問題がありません</div>左の <b>「① 作り方を選ぶ」</b> から始めます。<br><b>テンプレートから選ぶ</b>・<b>おまかせで作る</b>・<b>自分で問題を選んで作る</b> の3つがあります。<br><small>用紙サイズは上の「A4 縦」から変えられます。</small>';
    P.cs[0].appendChild(h);
  }
  for (const g of groups) {
    for (let guard = 0; guard < 40; guard++) {
      const col = P.cs[ci];
      g.forEach((e) => col.appendChild(e));
      fitWide(g);
      if (col.scrollHeight <= col.clientHeight + 1) break;
      if (col.children.length === g.length) break;
      g.forEach((e) => col.removeChild(e));
      if (ci + 1 < ncol) ci++; else { P = newPage(false); ci = 0; }
    }
  }
  pages.forEach((p, i) => { p.ft.textContent = (i + 1) + ' / ' + pages.length; });
  return pages.length;
}

/* ---------- 画面の再描画 ---------- */
let renderLock = false;
function renderSheet() {
  const host = $('#pages'), c = $('#center');
  if (!host) return;
  const top = c.scrollTop;
  const ctx = viewCtx(S.doc, S.view, true);
  renderPages(host, ctx, false);
  applySelClass();
  applyZoom();
  c.scrollTop = top;
  updateSummary();
}
function renderAll(inspector) {
  renderSheet();
  if (inspector) renderInspector();
  updateTopbar();
  refreshComposeLabel();
}
function applySelClass() {
  if (typeof renderOutline === 'function') renderOutline();
  $$('.item.sel, .bhead.sel').forEach((e) => e.classList.remove('sel'));
  const e = S.sel ? (S.sel.t === 'item' ? $(`.item[data-id="${S.sel.id}"]`) : $(`.bhead[data-blk="${S.sel.id}"]`)) : null;
  if (e) e.classList.add('sel');
  if (typeof placeSelBar === 'function') placeSelBar();
}
function scrollToSel(flash) {
  const e = S.sel ? (S.sel.t === 'item' ? $(`.item[data-id="${S.sel.id}"]`) : $(`.bhead[data-blk="${S.sel.id}"]`)) : null;
  if (!e) return;
  const c = $('#center'), cr = c.getBoundingClientRect(), r = e.getBoundingClientRect();
  if (r.top < cr.top + 70 || r.bottom > cr.bottom - 50) c.scrollTo({ top: c.scrollTop + (r.top - cr.top) - cr.height / 3, behavior: 'smooth' });
  if (flash) { e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); }
}

/* ---------- 拡大縮小 ---------- */
function applyZoom() {
  const pages = $('#pages'), box = $('#zoomBox');
  if (!pages || !box) return;
  const w = pages.offsetWidth || 794, h = pages.scrollHeight || pages.offsetHeight;
  pages.style.transform = `scale(${S.zoom})`;
  box.style.width = Math.round(w * S.zoom) + 'px';
  box.style.height = Math.round(h * S.zoom) + 'px';
  const zl = $('#zoomLab'); if (zl) zl.textContent = Math.round(S.zoom * 100) + '%';
  if (typeof placeSelBar === 'function') placeSelBar();
}
function fitZoom() {
  const c = $('#center'), pages = $('#pages');
  if (!c || !pages) return;
  const w = pages.offsetWidth || 794;
  S.zoom = Math.max(0.35, Math.min(1.4, (c.clientWidth - 56) / w));
  S.fit = true;
  applyZoom();
}
function setZoom(z) { S.zoom = Math.max(0.35, Math.min(2, z)); S.fit = false; applyZoom(); }

/* ---------- 印刷 ---------- */
function buildPrintRoot(variants) {
  const root = $('#printRoot');
  root.innerHTML = '';
  variants.forEach((v) => renderPages(root, viewCtx(S.doc, v, false), true));
}
function setPrintPageSize() {
  let st = $('#pmPage');
  if (!st) { st = document.createElement('style'); st.id = 'pmPage'; document.head.appendChild(st); }
  const d = paperDims(S.doc);
  st.textContent = `@page { size: ${d.w}mm ${d.h}mm; margin: 0; }`;
}
window.addEventListener('beforeprint', () => {
  setPrintPageSize();
  const v = S.printVariants && S.printVariants.length ? S.printVariants : [S.view];
  buildPrintRoot(v);
  S._title = document.title; document.title = S.doc.title || '数学プリント';
});
window.addEventListener('afterprint', () => {
  const r = $('#printRoot'); if (r) r.innerHTML = '';
  S.printVariants = null;
  if (S._title) document.title = S._title;
});
function doPrint(variants) {
  S.printVariants = variants;
  setTimeout(() => window.print(), 60);
}

