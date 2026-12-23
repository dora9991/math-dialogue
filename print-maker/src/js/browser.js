/* ================================================================
   browser.js — 問題ライブラリ（手前に開く大きな別ウィンドウ）
   単元→小単元で絞り込み／2列の大きなカード／クリックで用紙でのレイアウトを表示／
   右下の「問題を挿入」または Enter で挿入
   ================================================================ */
'use strict';

/* ---- 共通：大きな別ウィンドウ ---- */
const Big = { cur: null, onKey: null, onClose: null };
function bigOpen(cls, html, name) {
  const w = $('#bigwin');
  w.onclick = null;
  w.innerHTML = `<div class="bw ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  w.classList.add('on');
  document.body.classList.add('bigopen');
  Big.cur = name;
  return $('.bw', w);
}
function bigClose() {
  const w = $('#bigwin');
  w.classList.remove('on'); w.innerHTML = '';
  document.body.classList.remove('bigopen');
  Big.cur = null; Big.onKey = null;
  if (Big.onClose) { const f = Big.onClose; Big.onClose = null; f(); }
}
document.addEventListener('keydown', (e) => { if (Big.cur && Big.onKey) Big.onKey(e); }, true);

/* ---- 状態 ---- */
const Br = { added: {}, grade: 1, unit: 'all', sub: '', levels: { 1: true, 2: true, 3: true, 4: true }, figOnly: false, q: '', sel: null, count: 1, dest: 'auto', pv: 'q', big: false, seeds: new Map(), cache: new Map(), inserted: 0, msg: '' };
const BR_SEED0 = newSeed();
function brSeed(t) {
  if (!Br.seeds.has(t.id)) Br.seeds.set(t.id, ((BR_SEED0 + t.order * 7919) % 2147483646) + 1);
  return Br.seeds.get(t.id);
}
function brSample(t) {
  const seed = brSeed(t), key = t.id + ':' + seed;
  if (Br.cache.has(key)) return Br.cache.get(key);
  let s;
  try {
    if (t.kind === 'block') {
      const b = genBlock(t, seed);
      s = { block: true, instr: b.instr, fig: b.fig, items: b.items, hasFig: !!(b.fig || b.items.some((i) => i.fig)) };
    } else {
      const it = genItem(t, seed);
      s = { block: false, q: it.q, a: it.a, fig: it.fig, hasFig: !!it.fig };
    }
  } catch (e) { s = { block: false, q: '（見本を作れませんでした）', a: '', fig: null, hasFig: false }; }
  Br.cache.set(key, s);
  return s;
}
function figSize(fig) {
  try { const r = FIG[fig.t].draw(fig.p || {}, false); if (r.w) return { w: r.w * (fig.sc || 1), h: r.h * (fig.sc || 1) }; } catch (e) { /* 表など */ }
  return { w: 300, h: 90 };
}
const brFigOf = (s) => (s.block ? (s.fig || (s.items.find((i) => i.fig) || {}).fig) : s.fig) || null;

/* ---- 絞り込み ---- */
function brMatch(t, q) {
  if (!Br.levels[t.level]) return false;
  const s = brSample(t);
  if (Br.figOnly && !s.hasFig) return false;
  if (q) {
    const hay = (t.name + ' ' + (t.kw || '') + ' ' + subNameOf(t) + ' ' + unitOf(t).name + ' ' + plainText(s.block ? s.instr + ' ' + s.items.map((i) => i.q).join(' ') : s.q)).toLowerCase();
    return q.split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
  }
  return true;
}
function brList(ignoreUnit) {
  const q = Br.q.trim().toLowerCase();
  const ui = (u) => UNITS.findIndex((x) => x.id === u);
  const si = (t) => (SUBUNITS[t.unit] || []).findIndex((s) => s.id === t.sub);
  return TPL.filter((t) => unitG(t.unit) === Br.grade && brMatch(t, q) && (ignoreUnit || ((Br.unit === 'all' || t.unit === Br.unit) && (!Br.sub || t.sub === Br.sub))))
    .sort((a, b) => ui(a.unit) - ui(b.unit) || si(a) - si(b) || a.order - b.order);
}

/* ---- 描画 ---- */
function brCardHTML(t) {
  const s = brSample(t), u = unitOf(t);
  const body = s.block
    ? `<div class="bc-q"><b class="bc-in">${renderText(s.instr)}</b>${s.items.slice(0, 2).map((x, i) => `<span class="bc-sub"><span>(${i + 1})</span>${renderText(x.q)}</span>`).join('')}</div>`
    : `<div class="bc-q">${renderText(s.q)}</div>`;
  const fig = brFigOf(s);
  const sz = fig ? figSize(fig) : null, wide = sz && sz.w / sz.h > 2.2;
  const figH = fig ? `<div class="bc-f">${figHTML(Object.assign({}, fig, { al: 'c', sc: (fig.sc || 1) * (wide ? 0.72 : 0.62) }), false)}</div>` : '';
  return `<div class="bc${Br.sel === t.id ? ' sel' : ''}" data-tpl="${t.id}" data-demo="bc-${t.id}" tabindex="0" style="--h:${u.hue}">
    <div class="bc-h"><span class="bc-n">${esc(t.name)}</span><span class="lv lv${t.level}">${LVNAME[t.level]}</span></div>
    <div class="bc-b${wide ? ' wide' : ''}">${body}${figH}</div>
    <div class="bc-t"><span class="sub">${esc(subNameOf(t))}</span>${Br.added[t.id] ? `<span class="bdg ok">追加済み ×${Br.added[t.id]}</span>` : ''}${t.kind === 'block' ? '<span class="bdg">大問</span>' : ''}${s.hasFig ? '<span class="bdg">図</span>' : ''}</div></div>`;
}
function brRenderTree() {
  const base = brList(true), cnt = {};
  base.forEach((t) => { cnt[t.unit] = (cnt[t.unit] || 0) + 1; cnt[t.unit + ':' + t.sub] = (cnt[t.unit + ':' + t.sub] || 0) + 1; });
  let h = `<div class="bt-gr" role="tablist">${GRADES.map((g) => `<button class="${Br.grade === g ? 'on' : ''}" data-bt-grade="${g}" data-demo="bt-grade-${g}">${gradeName(g)}</button>`).join('')}</div>`;
  h += `<button class="bt-all${Br.unit === 'all' ? ' on' : ''}" data-bt="all" data-demo="bt-all">${gradeName(Br.grade)}のすべての問題<i>${base.length}</i></button>`;
  let grp = '';
  unitsOfG(Br.grade).filter((u) => !u.mix).forEach((u) => {
    const on = Br.unit === u.id;
    if (u.grp && u.grp !== grp) { grp = u.grp; h += `<div class="bt-grp">${esc(grp)}</div>`; }
    h += `<div class="bt-u${on ? ' open' : ''}" style="--h:${u.hue}"><button class="bt-uh${on && !Br.sub ? ' on' : ''}" data-bt-unit="${u.id}" data-demo="bt-${u.id}"><span class="dot"></span>${u.name}${ICON('chev')}<i>${cnt[u.id] || 0}</i></button>`;
    if (on) h += `<div class="bt-subs">${SUBUNITS[u.id].map((s) => `<button class="bt-s${Br.sub === s.id ? ' on' : ''}" data-bt-sub="${s.id}" data-demo="bts-${u.id}-${s.id}">${esc(s.name)}<i>${cnt[u.id + ':' + s.id] || 0}</i></button>`).join('')}</div>`;
    h += '</div>';
  });
  h += `<div class="bt-f"><div class="lab">難しさ</div><div class="bt-lv">${[1, 2, 3, 4].map((l) => `<button class="lvchip lv${l}${Br.levels[l] ? ' on' : ''}" data-bt-lv="${l}">${LVNAME[l]}</button>`).join('')}</div>
    <label class="tgl"><input type="checkbox" id="brFig"${Br.figOnly ? ' checked' : ''}>図のある問題だけ</label>
    <button class="btn sm ghost" data-br="resetf">絞り込みをやめる</button></div>`;
  $('#brTree').innerHTML = h;
}
function brRenderList() {
  const list = brList(), host = $('#brList');
  $('#brCnt').textContent = list.length + ' 件';
  if (!list.length) { host.innerHTML = '<div class="empty big">条件に合う問題がありません。<br><button class="btn" data-br="resetf">絞り込みをやめる</button></div>'; return; }
  const groups = []; let cur = null;
  list.forEach((t) => {
    const key = t.unit + ':' + t.sub;
    if (!cur || cur.key !== key) { cur = { key, unit: unitOf(t), sub: subNameOf(t), items: [] }; groups.push(cur); }
    cur.items.push(t);
  });
  host.innerHTML = groups.map((g) => `<section class="bg" style="--h:${g.unit.hue}"><h4 class="bg-h"><span class="dot"></span>${g.unit.name}<em>›</em>${esc(g.sub)}<i>${g.items.length}</i></h4><div class="bc-grid">${g.items.map(brCardHTML).join('')}</div></section>`).join('');
}
function brRenderPreview() {
  const t = tplById(Br.sel), page = $('#bpPage'), info = $('#bpInfo');
  $$('#bpSeg button').forEach((b) => b.classList.toggle('on', b.dataset.pv === Br.pv));
  $$('#bpCnt button').forEach((b) => b.classList.toggle('on', Number(b.dataset.cnt) === Br.count));
  $('#bpZoom').textContent = Br.big ? '全体を小さく' : '拡大して見る';
  if (!t) {
    page.innerHTML = '<div class="empty" style="padding:40px 10px">一覧の問題をクリックすると，<br>ここに用紙でのレイアウトが出ます。</div>';
    info.innerHTML = ''; brFitPreview(); return;
  }
  const seed = brSeed(t);
  let blk;
  if (t.kind === 'block') blk = genBlock(t, seed);
  else {
    blk = newBlock(t.instr, t.grid || 1);
    const n = Math.max(1, Math.min(Br.count, 4));
    for (let k = 0; k < n; k++) blk.items.push(genItem(t, k === 0 ? seed : ((seed + k * 7919) % 2147483646) + 1));
  }
  /* 実際に問題が入る「1段分の幅」で見せる（段組・用紙サイズに合わせる） */
  const doc = Object.assign({}, S.doc, { blocks: [blk] });
  const nc = doc.cols === 3 ? 3 : doc.cols === 2 ? 2 : 1;
  const ctx = { doc, view: Br.pv, ans: Br.pv === 'a', ui: false };
  page.className = 'page pvpage' + (doc.font === 'mincho' ? ' f-mincho' : '') + ' s-' + (doc.size || 'M');
  page.setAttribute('style', pageVars(doc) + `;--pc:${nc};--pg:${nc > 1 ? 4.5 : 0}mm`);
  page.innerHTML = '';
  const cols = el('div', 'cols n' + nc), col = el('div', 'col');
  cols.appendChild(col); page.appendChild(cols);
  const groups = buildGroups(ctx);
  groups.forEach((g) => g.forEach((e) => col.appendChild(e)));
  groups.forEach(fitWide);
  const u = unitOf(t);
  info.innerHTML = `<div class="bp-t">${esc(t.name)}<span class="lv lv${t.level}">${LVNAME[t.level]}</span></div>
    <div class="bp-m">${u.name} › ${esc(subNameOf(t))}${t.kind === 'block' ? '　／　大問（複数の小問つき）' : ''}</div>
    ${t.kw ? `<div class="bp-k">${t.kw.split(/\s+/).map((k) => `<span>${esc(k)}</span>`).join('')}</div>` : ''}`;
  brFitPreview();
}
function brFitPreview() {
  const wrap = $('#bpWrap'), sc = $('#bpScaler'), page = $('#bpPage');
  if (!wrap || !sc) return;
  const pw = page.offsetWidth || 700;
  const avail = wrap.clientWidth - 28;
  const k = Br.big ? Math.max(0.9, Math.min(1.1, avail / pw + 0.32)) : Math.min(1.05, avail / pw);
  sc.style.transform = `scale(${k})`;
  sc.style.width = pw + 'px';
  sc.style.height = Math.ceil(page.offsetHeight * k) + 'px';
  sc.parentElement.style.setProperty('--k', k);
}
function brDestOptions() {
  const o = [], s = findSel();
  const lab = s && S.sel.t === 'item' ? '選択中の問題のあと' : s && S.sel.t === 'block' ? '選択中の大問の最後' : 'プリントの最後';
  o.push(['auto', lab]);
  if (lab !== 'プリントの最後') o.push(['end', 'プリントの最後']);
  S.doc.blocks.forEach((b, bi) => o.push(['blk:' + b.id, (S.doc.numStyle === 'nested' ? '大問' + (bi + 1) : (bi + 1) + '番目のまとまり') + 'の最後（' + instrHead(b.instr).slice(0, 12) + '…）']));
  return o;
}
function brRenderFoot() {
  const opts = brDestOptions();
  if (!opts.some((x) => x[0] === Br.dest)) Br.dest = 'auto';
  $('#brDest').innerHTML = opts.map(([v, n]) => `<option value="${esc(v)}"${v === Br.dest ? ' selected' : ''}>${esc(n)}</option>`).join('');
  $('#brMsg').textContent = Br.msg;
  $('#brInsert').disabled = !Br.sel;
}
function brRenderAll() { brRenderTree(); brRenderList(); brRenderPreview(); brRenderFoot(); }

/* ---- 操作 ---- */
function brSelect(id, o) {
  Br.sel = id;
  $$('#brList .bc.sel').forEach((c) => c.classList.remove('sel'));
  const c = $(`#brList .bc[data-tpl="${id}"]`);
  if (c) { c.classList.add('sel'); if (!o || o.scroll !== false) c.scrollIntoView({ block: 'nearest' }); }
  brRenderPreview(); brRenderFoot();
}
function brEnsureSel() {
  const list = brList();
  if (!Br.sel || !list.some((t) => t.id === Br.sel)) Br.sel = list[0] ? list[0].id : null;
}
function brRefilter() {
  brEnsureSel(); brRenderTree(); brRenderList(); brRenderPreview(); brRenderFoot();
  const l = $('#brList'); if (l) l.scrollTop = 0;
}
function brInsert() {
  const t = tplById(Br.sel);
  if (!t) return;
  const o = { seed: brSeed(t) };
  if (Br.dest === 'end') o.mode = 'end';
  else if (Br.dest.startsWith('blk:')) o.at = { blockId: Br.dest.slice(4), before: false };
  addFromTemplate(t.id, Br.count, o);
  Br.inserted += Br.count;
  Br.added[t.id] = (Br.added[t.id] || 0) + Br.count;
  Br.msg = `✓「${t.name}」を ${Br.count}${t.kind === 'block' ? '大問' : '問'} 挿入しました（この画面から合計 ${Br.inserted}）`;
  Br.seeds.set(t.id, newSeed());
  const c = $(`#brList .bc[data-tpl="${t.id}"]`);
  if (c) c.outerHTML = brCardHTML(t);
  brRenderPreview(); brRenderFoot();
  const btn = $('#brInsert'); if (btn) { btn.classList.remove('pulse'); void btn.offsetWidth; btn.classList.add('pulse'); }
}
function brReroll() {
  const t = tplById(Br.sel);
  if (!t) return;
  Br.seeds.set(t.id, newSeed());
  const c = $(`#brList .bc[data-tpl="${t.id}"]`);
  if (c) c.outerHTML = brCardHTML(t);
  brRenderPreview();
}
function brMove(key) {
  const cards = $$('#brList .bc');
  if (!cards.length) return;
  const curEl = $(`#brList .bc[data-tpl="${Br.sel}"]`);
  if (!curEl) { brSelect(cards[0].dataset.tpl); return; }
  const r = curEl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let best = null, bd = Infinity;
  cards.forEach((c) => {
    if (c === curEl) return;
    const q = c.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2;
    let ok = false, d = 0;
    if (key === 'ArrowRight') { ok = x > cx + 20 && Math.abs(y - cy) < r.height * 0.6; d = x - cx + Math.abs(y - cy) * 2; }
    else if (key === 'ArrowLeft') { ok = x < cx - 20 && Math.abs(y - cy) < r.height * 0.6; d = cx - x + Math.abs(y - cy) * 2; }
    else if (key === 'ArrowDown') { ok = y > cy + 20; d = y - cy + Math.abs(x - cx) * 1.5; }
    else { ok = y < cy - 20; d = cy - y + Math.abs(x - cx) * 1.5; }
    if (ok && d < bd) { bd = d; best = c; }
  });
  if (best) brSelect(best.dataset.tpl);
}
function brKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); brClose(); return; }
  const tag = e.target.tagName, isText = tag === 'INPUT' && (e.target.type === 'text' || e.target.type === 'search');
  if (e.key === 'Enter') {
    if (tag === 'SELECT' || (tag === 'BUTTON' && !e.target.classList.contains('bc'))) return;
    e.preventDefault(); brInsert(); return;
  }
  if (e.key.indexOf('Arrow') === 0) {
    if (tag === 'SELECT' || (isText && (e.key === 'ArrowLeft' || e.key === 'ArrowRight'))) return;
    e.preventDefault(); brMove(e.key); return;
  }
  if (!isText && tag !== 'SELECT' && (e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); brReroll(); }
}
function brClose() { bigClose(); }

function brOpen(o) {
  o = o || {};
  Br.dest = o.dest || 'auto';
  Br.q = '';
  if (o.unit) { Br.unit = o.unit; Br.sub = o.sub || ''; Br.grade = unitG(o.unit); }
  else if (Br.grade !== S.comp.grade) { Br.grade = S.comp.grade; Br.unit = 'all'; Br.sub = ''; }
  Br.inserted = 0; Br.msg = ''; Br.added = {};
  const w = bigOpen('br', `
    <div class="bw-hd">
      <h2>${ICON('search')}問題をさがす</h2>
      <div class="br-search">${ICON('search')}<input id="brQ" type="text" placeholder="キーワードで探す（例：分数，おうぎ形，速さ，グラフ）" autocomplete="off" value="${esc(Br.q)}"></div>
      <span class="cnt" id="brCnt"></span>
      <button class="bw-x" data-br="close" title="閉じる（Esc）">${ICON('x')}</button>
    </div>
    <div class="br-tree" id="brTree"></div>
    <div class="br-list" id="brList"></div>
    <div class="br-prev">
      <div class="bp-h"><b>この問題のレイアウト</b><div class="seg sm" id="bpSeg"><button data-pv="q">問題</button><button data-pv="a">解答つき</button></div></div>
      <div class="bp-paperwrap" id="bpWrap"><div class="bp-scaler" id="bpScaler"><div class="page pvpage" id="bpPage"></div></div></div>
      <div class="bp-info" id="bpInfo"></div>
      <div class="bp-ctl"><span class="lab">一度に入れる数</span><div class="seg sm" id="bpCnt">${[1, 3, 5].map((n) => `<button data-cnt="${n}">${n}問</button>`).join('')}</div>
        <button class="btn sm" data-br="reroll" title="Rキー">${ICON('dice')}別の数値で見る</button><button class="btn sm ghost" data-br="zoom" id="bpZoom">拡大して見る</button></div>
    </div>
    <div class="bw-ft">
      <div class="ft-l"><label for="brDest">追加先</label><select id="brDest"></select><span class="ft-msg" id="brMsg"></span></div>
      <div class="ft-r"><button class="btn" data-br="close">閉じる <kbd>Esc</kbd></button>
        <button class="btn pri lg" data-br="insert" id="brInsert" data-demo="br-insert">${ICON('plus')}問題を挿入 <kbd>Enter</kbd></button></div>
    </div>`, 'browser');
  Big.onKey = brKey;
  w.addEventListener('click', (e) => {
    const bg = e.target.closest('[data-bt-grade]');
    if (bg) { const g = Number(bg.dataset.btGrade); if (g !== Br.grade) { Br.grade = g; Br.unit = 'all'; Br.sub = ''; setCompGrade(g); refreshComposeLabel(); brRefilter(); } return; }
    const bt = e.target.closest('[data-bt]');
    if (bt) { Br.unit = 'all'; Br.sub = ''; brRefilter(); return; }
    const bu = e.target.closest('[data-bt-unit]');
    if (bu) { const u = bu.dataset.btUnit; if (Br.unit === u && !Br.sub) { Br.unit = 'all'; } else { Br.unit = u; Br.sub = ''; } brRefilter(); return; }
    const bs = e.target.closest('[data-bt-sub]');
    if (bs) { Br.sub = Br.sub === bs.dataset.btSub ? '' : bs.dataset.btSub; brRefilter(); return; }
    const bl = e.target.closest('[data-bt-lv]');
    if (bl) { const l = Number(bl.dataset.btLv); Br.levels[l] = !Br.levels[l]; if (![1, 2, 3, 4].some((k) => Br.levels[k])) Br.levels[l] = true; brRefilter(); return; }
    const pv = e.target.closest('[data-pv]');
    if (pv) { Br.pv = pv.dataset.pv; brRenderPreview(); return; }
    const cn = e.target.closest('#bpCnt [data-cnt]');
    if (cn) { Br.count = Number(cn.dataset.cnt); brRenderPreview(); return; }
    const card = e.target.closest('.bc');
    if (card) { brSelect(card.dataset.tpl, { scroll: false }); return; }
    const b = e.target.closest('[data-br]');
    if (b) {
      switch (b.dataset.br) {
        case 'close': brClose(); break;
        case 'insert': brInsert(); break;
        case 'reroll': brReroll(); break;
        case 'zoom': Br.big = !Br.big; brRenderPreview(); break;
        case 'resetf': Br.unit = 'all'; Br.sub = ''; Br.q = ''; Br.figOnly = false; Br.levels = { 1: true, 2: true, 3: true, 4: true }; $('#brQ').value = ''; brRefilter(); break;
      }
      return;
    }
  });
  w.addEventListener('dblclick', (e) => { const card = e.target.closest('.bc'); if (card) { brSelect(card.dataset.tpl, { scroll: false }); brInsert(); } });
  w.addEventListener('input', (e) => { if (e.target.id === 'brQ') { Br.q = e.target.value; brRefilter(); } });
  w.addEventListener('change', (e) => {
    if (e.target.id === 'brDest') Br.dest = e.target.value;
    if (e.target.id === 'brFig') { Br.figOnly = e.target.checked; brRefilter(); }
  });
  $('#bigwin').onclick = (e) => { if (e.target === $('#bigwin') && Big.cur === 'browser') brClose(); };
  brEnsureSel();
  brRenderAll();
  const q = $('#brQ'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  window.addEventListener('resize', brFitPreview);
  Big.onClose = () => window.removeEventListener('resize', brFitPreview);
}

