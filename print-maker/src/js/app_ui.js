/* ================================================================
   app_ui.js — 左パネル・右パネル・上部バー・ドラッグ・ショートカット・保存/印刷ダイアログ
   ================================================================ */
'use strict';

/* ---------- トースト・モーダル ---------- */
let toastT = null;
function toast(msg, o) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>` + (o && o.undo ? '<button data-toast="undo">元に戻す</button>' : '');
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), o && o.undo ? 5200 : 2600);
}
function openModal(html) { const m = $('#modal'); m.innerHTML = `<div class="dlg">${html}</div>`; m.classList.add('on'); }
function closeModal() { $('#modal').classList.remove('on'); }

/* ---------- 上部バー・概要 ---------- */
function updateTopbar() {
  $$('#viewSeg button').forEach((b) => b.classList.toggle('on', b.dataset.view === S.view));
  const u = $('#btnUndo'), r = $('#btnRedo');
  if (u) u.disabled = S.hp <= 0;
  if (r) r.disabled = S.hp >= S.hist.length - 1;
  const zl = $('#zoomLab'); if (zl) zl.textContent = Math.round(S.zoom * 100) + '%';
  const pl = $('#paperLab'); if (pl && typeof paperLabel === 'function') pl.textContent = paperLabel(S.doc);
}
function updateSummary() {
  const s = $('#sumBox');
  if (!s) return;
  s.innerHTML = `<div><b>${S.doc.blocks.length}</b><span>大問</span></div><div><b>${allItems().length}</b><span>問題数</span></div><div><b>${sumPts(S.doc)}</b><span>合計点</span></div>`;
  const lb = $('#lvBox');
  if (lb) {
    const st = levelStats(S.doc), bar = levelBarHTML(st, { pct: true });
    lb.innerHTML = bar ? `<div class="lab">難しさの内訳（${st.total > 0 ? '配点' : '問題数'}）${S.doc.kind === 'test' ? `<small>めやす：基本${TEST_MIX[1]}・標準${TEST_MIX[2]}・応用${TEST_MIX[3]}・入試${TEST_MIX[4]}</small>` : ''}</div>${bar}` : '';
  }
}
function refreshComposeLabel() {
  const l = $('#composeLab'); if (l) l.textContent = KINDS[S.doc.kind].name + 'を作る';
  $$('#kindSeg button').forEach((b) => b.classList.toggle('on', b.dataset.kind === S.doc.kind));
  $$('#gradeSeg button').forEach((b) => b.classList.toggle('on', Number(b.dataset.grade) === S.comp.grade));
  $$('#cUnits .chip').forEach((b) => { b.classList.toggle('on', S.comp.units.includes(b.dataset.cunit)); b.hidden = Number(b.dataset.g) !== S.comp.grade; });
  $$('#lvSeg button').forEach((b) => b.classList.toggle('on', Number(b.dataset.lv) === S.comp.level));
  const pv = $('#pgv'); if (pv) pv.textContent = (S.comp.pages || defaultPages(S.doc.kind, S.comp.level)) + 'ページ';
}

/* ---------- 左パネル（クリックで開くアコーディオン） ---------- */
function buildLeft() {
  const acc = S.acc;
  $('#left').innerHTML = `
  <div class="lsec">
    <div class="lsec-h"><span class="n">1</span><span class="t">作り方を選ぶ</span><span class="d">3つのどれかで始めます</span></div>
    <button class="way" data-open="presets" data-demo="open-presets">${ICON('tpl')}<span class="wt"><b>テンプレートから選ぶ</b><small>単元テスト・プリントのひな形から</small></span>${ICON('ext')}</button>
    <div class="acc wacc${acc.compose ? ' open' : ''}" data-accid="compose">
      <button class="way" data-acc="compose" data-demo="acc-compose">${ICON('wand')}<span class="wt"><b>おまかせで作る</b><small>条件を選んで1クリック</small></span>${ICON('chev')}</button>
      <div class="acc-b compose-in">
      <div class="row"><span class="lab">種類</span><div class="seg" id="kindSeg">${Object.keys(KINDS).map((k) => `<button data-kind="${k}" data-demo="kind-${k}">${KINDS[k].name}</button>`).join('')}</div></div>
      <div class="row"><span class="lab">学年</span><div class="seg" id="gradeSeg">${GRADES.map((g) => `<button data-grade="${g}" data-demo="grade-${g}">${gradeName(g)}</button>`).join('')}</div></div>
      <div class="row"><span class="lab">単元</span><div class="chips" id="cUnits">${UNITS.filter((u) => !u.mix).map((u) => `<button class="chip" data-cunit="${u.id}" data-g="${u.g}" data-demo="cunit-${u.id}" style="--h:${u.hue}">${u.name}</button>`).join('')}</div></div>
      <div class="row"><span class="lab">難しさ</span><div class="seg sm" id="lvSeg">${[[1, '基本'], [2, '標準'], [3, '応用'], [4, '入試'], [0, 'ミックス']].map(([v, n]) => `<button data-lv="${v}" data-demo="lv-${v}">${n}</button>`).join('')}</div></div>
      <div class="row"><span class="lab">量</span><div class="stepper"><button data-pg="-1" title="ページ数を減らす">−</button><span id="pgv">1ページ</span><button data-pg="1" title="ページ数を増やす">＋</button></div><span class="note">この量に自動で収めます</span></div>
      <button class="btn pri go" id="btnCompose" data-demo="compose">${ICON('wand')}<span id="composeLab">演習プリントを作る</span></button>
      </div>
    </div>
    <button class="way" data-open="browser" data-demo="open-browser">${ICON('search')}<span class="wt"><b>自分で問題を選んで作る</b><small>大きな画面で探して挿入</small></span>${ICON('ext')}</button>
  </div>
  <div class="lsec"><a class="way" href="https://dora9991.github.io/math-dialogue/print-maker/tobidougu/" target="_blank" rel="noopener">${ICON('wand')}<span class="wt"><b>飛び道具プリント</b><small>50分の数学ゲーム（生徒用・先生用のPDF）</small></span>${ICON('ext')}</a></div>
  <div class="acc${acc.outline ? ' open' : ''}" data-accid="outline">
    <button class="acc-h" data-acc="outline" data-demo="acc-outline"><span class="n">2</span><span class="t">プリントの構成</span><span class="d" id="olSum"></span>${ICON('chev')}</button>
    <div class="acc-b"><div class="ol" id="olBody"></div>
      <div class="ol-add"><button class="btn sm" data-foot="item">${ICON('plus')}空の問題</button><button class="btn sm" data-foot="block">${ICON('plus')}空の大問</button></div></div>
  </div>`;
  refreshComposeLabel();
  renderOutline();
}
function toggleAcc(id) {
  S.acc[id] = !S.acc[id];
  const e = $(`.acc[data-accid="${id}"]`); if (e) e.classList.toggle('open', S.acc[id]);
  savePrefs({ acc: S.acc });
}
function openAcc(id) { if (!S.acc[id]) toggleAcc(id); }

/* 構成（アウトライン）：クリックで用紙の該当箇所へ／ドラッグで並べ替え／大問ごとに＋で追加 */
function renderOutline() {
  const host = $('#olBody');
  if (!host) return;
  const d = S.doc, nums = numbering(d);
  const sum = $('#olSum'); if (sum) sum.textContent = d.blocks.length ? `${d.blocks.length}大問・${allItems().length}問・${sumPts(d)}点` : 'まだ空です';
  if (!d.blocks.length) { host.innerHTML = '<div class="ol-empty">まだ問題がありません。<br>上の「① 作り方を選ぶ」から始めてください。</div>'; return; }
  const isB = (id) => S.sel && S.sel.t === 'block' && S.sel.id === id, isI = (id) => S.sel && S.sel.t === 'item' && S.sel.id === id;
  host.innerHTML = d.blocks.map((b, bi) => `<div class="ol-b" data-blk="${b.id}">
    <div class="ol-bh${isB(b.id) ? ' sel' : ''}" data-olb="${b.id}"><span class="bn">${d.numStyle === 'nested' ? esc(blkNo(d, bi) || '・') : '▪'}</span><span class="bt">${esc(instrHead(b.instr) || '（指示文なし）')}</span><button data-oladd="${b.id}" title="この大問に問題を追加">＋</button></div>
    ${b.items.map((it, ii) => `<div class="ol-i${isI(it.id) ? ' sel' : ''}" data-oli="${it.id}" draggable="true"><span class="on">${nums[bi][ii]}</span><span class="oq">${esc(plainText(it.q).slice(0, 46) || '（空の問題）')}</span></div>`).join('')}</div>`).join('');
}
/* ---------- 用紙サイズのポップオーバー ---------- */
function paperPopHTML() {
  const d = S.doc;
  return `<div class="pp-t">用紙サイズ</div>
  <div class="pp-sizes">${Object.keys(PAPERS).map((k) => { const p = PAPERS[k]; return `<button class="pp-s${d.paper === k ? ' on' : ''}" data-paper="${k}" data-demo="paper-${k}"><b>${p.name}</b><small>${p.w}×${p.h}</small></button>`; }).join('')}</div>
  <div class="pp-t">向き</div>
  <div class="seg sm"><button data-orient="p" data-demo="orient-p" class="${d.orient !== 'l' ? 'on' : ''}">縦</button><button data-orient="l" data-demo="orient-l" class="${d.orient === 'l' ? 'on' : ''}">横</button></div>
  <div class="pp-t">段組（用紙を何列に分けるか）</div>
  <div class="seg sm">${[1, 2, 3].map((n) => `<button data-pcols="${n}" data-demo="pcols-${n}" class="${(d.cols || 1) === n ? 'on' : ''}">${n}段</button>`).join('')}</div>
  <p class="note" style="margin:10px 0 0">印刷の画面でも同じ用紙サイズを選んでください（自動で合うことが多いです）。B4・A3 を横・2段にすると，本物のテストのような紙面になります。</p>`;
}
function closePaperPop() { const p = $('#paperPop'); if (p) p.remove(); }
function closeMenus() { $$('.menu').forEach((m) => m.remove()); }
function toggleFileMenu() {
  if ($('#fileMenu')) { closeMenus(); return; }
  closePaperPop();
  const btn = $('#btnFile'), r = btn.getBoundingClientRect(), m = el('div', 'menu'); m.id = 'fileMenu';
  m.style.top = Math.round(r.bottom + 8) + 'px'; m.style.left = Math.max(8, Math.min(window.innerWidth - 270, Math.round(r.left))) + 'px';
  m.innerHTML = `<button data-fm="new">${ICON('new')}<span>新しいプリントを作る<small>今の内容は「元に戻す」で戻せます</small></span></button>
    <button data-fm="presets">${ICON('tpl')}<span>テンプレートから作る…<small>単元テスト・プリントのひな形を選ぶ</small></span></button>
    <button data-fm="open">${ICON('open')}<span>ファイルを開く…<small>保存したプリント（.json）を読み込む</small></span></button>
    <button data-fm="save">${ICON('save')}<span>ファイルに保存<small>Ctrl+S ／ 自動でも保存されています</small></span></button>
    ${typeof openDocxDialog === 'function' ? `<button data-fm="word">${ICON('word')}<span>Word ファイルに出す…<small>.docx にして，Word で直せるようにする</small></span></button>` : ''}`;
  m.addEventListener('click', (e) => { const b = e.target.closest('[data-fm]'); if (!b) return; closeMenus(); ({ new: newDocAction, presets: () => psOpen(), open: openFileDialog, save: saveFile, word: () => openDocxDialog() })[b.dataset.fm](); });
  document.body.appendChild(m);
}
function togglePaperPop() {
  if ($('#paperPop')) { closePaperPop(); return; }
  closeMenus();
  const btn = $('#btnPaper'), r = btn.getBoundingClientRect();
  const pop = el('div', 'pop'); pop.id = 'paperPop';
  pop.style.top = Math.round(r.bottom + 8) + 'px';
  pop.style.left = Math.max(8, Math.min(window.innerWidth - 342, Math.round(r.left))) + 'px';
  pop.innerHTML = paperPopHTML();
  pop.addEventListener('click', (e) => {
    const a = e.target.closest('[data-paper]'), o = e.target.closest('[data-orient]'), c = e.target.closest('[data-pcols]');
    if (!a && !o && !c) return;
    if (a) S.doc.paper = a.dataset.paper;
    if (o) S.doc.orient = o.dataset.orient;
    if (c) S.doc.cols = Number(c.dataset.pcols);
    commit('paper'); renderAll(true);
    if (S.fit) fitZoom();
    pop.innerHTML = paperPopHTML();
  });
  document.body.appendChild(pop);
}
document.addEventListener('mousedown', (e) => {
  const p = $('#paperPop'); if (p && !p.contains(e.target) && !e.target.closest('#btnPaper')) closePaperPop();
  const m = $('#fileMenu'); if (m && !m.contains(e.target) && !e.target.closest('#btnFile')) closeMenus();
}, true);

function openTool(name) {
  if (name === 'browser') brOpen();
  else if (name === 'presets') psOpen();
  else if (name === 'graph') { if (typeof openGraphEditor === 'function') openGraphEditor(); else toast('グラフ編集ツールは準備中です'); }
  else if (name === 'shape') { if (typeof openShapeEditor === 'function') openShapeEditor(); else toast('図形編集ツールは準備中です'); }
}

/* ---------- 右パネル（インスペクタ） ---------- */
const FIGDEF = {
  numline: { min: -6, max: 6, pts: [{ l: 'A', v: -3 }, { l: 'B', v: 2 }] },
  coord: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, fns: [{ l: '', e: '2x' }], pts: [{ l: 'A', x: 2, y: 4 }] },
  sector: { deg: 120, rl: '6cm', dl: '120°' }, circle: { rl: '5cm' }, composite: { kind: 'leaf', label: '6cm' },
  cylinder: { r: 3, h: 5, rl: '3cm', hl: '5cm' }, cone: { r: 3, h: 6, rl: '3cm', hl: '6cm' }, sphere: { rl: '4cm' },
  cuboid: { a: 6, b: 4, c: 3, la: '6cm', lb: '4cm', lc: '3cm' }, triprism: { a: 4, b: 3, la: '4cm', lb: '3cm', lh: '6cm' }, pyramid: { a: 6, h: 6, la: '6cm', lh: '6cm' },
  rotate: { kind: 'tri', a: 4, b: 3, hl: '4cm', wl: '3cm' }, hist: { edges: [0, 10, 20, 30, 40], freq: [3, 7, 6, 4], xl: '', yl: '（人）' },
  table: { rows: [['x', '1', '2', '3'], ['y', '2', '4', '6']] }, match: { shape: 'sq', n: 3 }, construct: { kind: 'perpbis', tilt: 12 },
};
const MTOOLS = [
  ['$…$', 'wrap', '', 0, 'w', false, '数式にする（$で囲む）'], ['分数', 'frac', '\\frac{}{}', 6, 'w', false, '分数'], ['x²', 'sup', '^{}', 2, '', false, '累乗（上つき）'],
  ['√', 'sqrt', '\\sqrt{}', 6, '', false, '平方根'], ['×', 'x', '×', 1, '', true], ['÷', 'd', '÷', 1, '', true], ['±', 'pm', '±', 1, '', true],
  ['≦', 'le', '≦', 1, '', true], ['≧', 'ge', '≧', 1, '', true], ['π', 'pi', 'π', 1, '', true], ['°', 'deg', '°', 1, '', true],
  ['∠', 'ang', '∠', 1, '', true], ['△', 'tri', '△', 1, '', true], ['∥', 'par', '∥', 1, '', true], ['⊥', 'perp', '⊥', 1, '', true], ['□', 'sq', '□', 1, '', true],
  ['（　）', 'paren', '（　　）', 2, 'w', true, '空欄のかっこ'],
];
const mtbHTML = () => `<div class="mtb">${MTOOLS.map((t) => `<button type="button" class="${t[4]}" data-ins="${t[1]}" title="${t[6] || t[0]}">${t[0]}</button>`).join('')}</div>`;
const countDollars = (str) => { let n = 0; for (let i = 0; i < str.length; i++) if (str[i] === '$' && str[i - 1] !== '\\') n++; return n; };
function insertTok(id) {
  const t = MTOOLS.find((x) => x[1] === id); if (!t) return;
  const ta = S.lastTA && document.body.contains(S.lastTA) ? S.lastTA : ($('#fq') || $('#fi'));
  if (!ta) return;
  ta.focus();
  const s = ta.selectionStart, e = ta.selectionEnd, v = ta.value;
  const inMath = countDollars(v.slice(0, s)) % 2 === 1;
  let text = t[2], caret = t[3];
  if (id === 'wrap') { text = '$' + v.slice(s, e) + '$'; caret = s === e ? 1 : text.length; }
  else if (!inMath && !t[5]) { text = '$' + text + '$'; caret += 1; }
  ta.value = v.slice(0, s) + text + v.slice(e);
  ta.selectionStart = ta.selectionEnd = s + caret;
  ta.dispatchEvent(new Event('input', { bubbles: true }));
}
function onDollarKey(e) {
  const ta = e.target;
  if (e.key !== '$' || e.ctrlKey || e.metaKey || e.isComposing || ta.selectionStart !== ta.selectionEnd) return;
  const s = ta.selectionStart, v = ta.value, inMath = countDollars(v.slice(0, s)) % 2 === 1;
  if (inMath && v[s] === '$') { ta.selectionStart = ta.selectionEnd = s + 1; e.preventDefault(); return; }
  if (!inMath) { ta.value = v.slice(0, s) + '$$' + v.slice(s); ta.selectionStart = ta.selectionEnd = s + 1; e.preventDefault(); ta.dispatchEvent(new Event('input', { bubbles: true })); }
}

function figSectionHTML(obj) {
  if (!obj.fig) {
    return `<div class="fld"><div class="lab">図</div><select id="figadd"><option value="">＋ 図を追加…</option><option value="__graph">📈 グラフを作る（編集ツール）</option><option value="__shape">△ 図形を描く（編集ツール）</option>${Object.keys(FIG).filter((k) => k !== 'draw' && !FIG[k].hidden).map((k) => `<option value="${k}">${FIG[k].label}</option>`).join('')}</select></div>`;
  }
  const f = obj.fig, def = FIG[f.t];
  const fields = def.fields.map((fd) => {
    const val = fd.get ? fd.get(f.p) : (f.p[fd.k] === undefined ? '' : f.p[fd.k]);
    if (fd.t === 'sel') return `<div class="fld"><label>${fd.l}</label><select data-figk="${fd.k}">${fd.o.map((o) => `<option value="${o[0]}"${String(val) === String(o[0]) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></div>`;
    if (fd.t === 'area') return `<div class="fld"><label>${fd.l}</label><textarea data-figk="${fd.k}" rows="4" spellcheck="false">${esc(val)}</textarea></div>`;
    return `<div class="fld"><label>${fd.l}</label><input type="${fd.t === 'num' ? 'number' : 'text'}" step="any" data-figk="${fd.k}" value="${esc(val)}" placeholder="${esc(fd.hint || '')}"></div>`;
  }).join('');
  const al = figAl(f);
  return `<div class="fld"><div class="lab">図：${def.label}</div>
    <div class="two"><div><div class="lab" style="margin-bottom:3px">大きさ</div><input type="range" id="figsc" min="0.4" max="1.8" step="0.05" value="${f.sc || 1}"></div>
    <div><div class="lab" style="margin-bottom:3px">位置</div><select id="figal"><option value="right"${al === 'right' ? ' selected' : ''}>右にそえる</option><option value="c"${al === 'c' ? ' selected' : ''}>中央（下）</option><option value="left"${al === 'left' ? ' selected' : ''}>左にそえる</option></select></div></div></div>
    ${fields}
    <div class="acts">${def.editor ? `<button class="btn sm pri" data-act="figedit">${ICON('edit')}編集ツールで開く</button>` : ''}<button class="btn sm danger" data-act="figdel">${ICON('trash')}図を削除</button></div>`;
}

function renderInspector() {
  const root = $('#right');
  if (!root) return;
  const s = findSel();
  if (!s) S.sel = null;
  if (S.sel && S.sel.t === 'item' && s) return inspectItem(root, s);
  if (S.sel && S.sel.t === 'block' && s) return inspectBlock(root, s);
  return inspectDoc(root);
}
function closeRightIfNarrow() { if (window.innerWidth <= 1180) $('#right').classList.remove('open'); }

function inspectItem(root, s) {
  const it = s.it, nums = numbering(S.doc), label = nums[s.bi][s.i];
  root.innerHTML = `<div class="ins">
    <h4>問題を編集 <span class="tag">${S.doc.numStyle === 'nested' ? `大問${s.bi + 1}・` : ''}${label}</span><span style="flex:1"></span><button class="btn sm ghost" data-act="deselect" title="選択をやめる（Esc）">${ICON('x')}</button></h4>
    <div class="fld"><div class="lab">問題文　<span style="font-weight:500">$ ではさんだ部分が数式になります</span></div>${mtbHTML()}
      <textarea id="fq" rows="4" spellcheck="false">${esc(it.q)}</textarea><div class="pvbox" id="pvq"></div></div>
    <div class="fld"><div class="lab">答え</div><textarea id="fa" class="short" spellcheck="false">${esc(it.a)}</textarea><div class="pvbox a" id="pva"></div></div>
    <div class="fld"><div class="lab">解説　<span style="font-weight:500">「解説つき」で印刷されます。改行もそのまま出ます</span></div><textarea id="fe" class="short" rows="3" spellcheck="false">${esc(it.e || '')}</textarea><div class="pvbox e" id="pve"></div></div>
    <div class="fld"><div class="two"><div><div class="lab" style="margin-bottom:3px">配点</div><input type="number" id="fpts" min="0" max="99" value="${it.pts || 0}"></div>
      <div><div class="lab" style="margin-bottom:3px">途中式の余白（mm）</div><div class="stepper"><button data-sp="-4">−</button><span id="spv">${it.sp || 0}</span><button data-sp="4">＋</button></div></div></div></div>
    <div class="acts">
      ${it.gen ? `<button class="btn sm" data-act="reroll" data-demo="ins-reroll">${ICON('dice')}数値を入れ替え</button>` : ''}
      <button class="btn sm" data-act="swap" data-demo="ins-swap">${ICON('swap')}別の問題に差し替え</button>
      <button class="btn sm" data-act="dup">${ICON('copy')}複製</button>
      <button class="btn sm" data-act="up">${ICON('up')}</button><button class="btn sm" data-act="down">${ICON('down')}</button>
      <button class="btn sm danger" data-act="del">${ICON('trash')}削除</button></div>
    <div class="hr"></div>
    <div id="figSec">${figSectionHTML(it)}</div>
    <div class="hr"></div>
    <div class="acts"><button class="btn sm" data-act="selblk">この大問の設定へ →</button></div>
  </div>`;
  $('#pvq').innerHTML = renderText(it.q); $('#pva').innerHTML = renderText(it.a); $('#pve').innerHTML = renderText(it.e || '');
  S.lastTA = $('#fq');
}
function inspectBlock(root, s) {
  const b = s.b;
  root.innerHTML = `<div class="ins">
    <h4>大問を編集 <span class="tag">大問${s.bi + 1}</span><span style="flex:1"></span><button class="btn sm ghost" data-act="deselect">${ICON('x')}</button></h4>
    <div class="fld"><div class="lab">指示文・問題の説明</div>${mtbHTML()}<textarea id="fi" rows="4" spellcheck="false">${esc(b.instr)}</textarea><div class="pvbox" id="pvi"></div></div>
    <div class="fld"><div class="lab">小問の並べ方（用紙が1段のとき）</div><div class="seg" id="gridSeg">${[1, 2, 3].map((n) => `<button data-grid="${n}" class="${(b.grid || 1) === n ? 'on' : ''}">${n}列</button>`).join('')}</div></div>
    <div class="acts">
      ${b.gen ? `<button class="btn sm" data-act="breroll">${ICON('dice')}数値を入れ替え</button>` : ''}
      ${b.gen || b.items.length === 1 ? `<button class="btn sm" data-act="swap">${ICON('swap')}別の問題に差し替え</button>` : ''}
      <button class="btn sm" data-act="badd">${ICON('plus')}小問を追加</button>
      <button class="btn sm" data-act="bdup">${ICON('copy')}複製</button>
      <button class="btn sm" data-act="bup">${ICON('up')}</button><button class="btn sm" data-act="bdown">${ICON('down')}</button>
      <button class="btn sm danger" data-act="bdel">${ICON('trash')}大問を削除</button></div>
    <div class="hr"></div>
    <div id="figSec">${figSectionHTML(b)}</div>
    <p class="note">この大問には小問が ${b.items.length} 個あります。小問は用紙の上でクリックすると編集できます。</p>
  </div>`;
  $('#pvi').innerHTML = renderText(b.instr);
  S.lastTA = $('#fi');
}
function inspectDoc(root) {
  const d = S.doc, K = KINDS[d.kind];
  const seg = (key, opts) => `<div class="seg sm">${opts.map(([v, n]) => `<button data-dset="${key}" data-v="${v}" class="${String(d[key]) === String(v) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  root.innerHTML = `<div class="ins">
    <h4>書類の設定 <span class="tag">${K.name}</span></h4>
    <div class="sum" id="sumBox"></div>
    <div id="lvBox"></div>
    <div class="fld"><label>タイトル</label><input type="text" id="dTitle" value="${esc(d.title)}" placeholder="例：正負の数 演習プリント"></div>
    <div class="fld"><label>サブタイトル（範囲・日付など）</label><input type="text" id="dSub" value="${esc(d.sub)}" placeholder="例：第2回　1学期"></div>
    <div class="fld"><label>種類</label><div class="seg sm">${Object.keys(KINDS).map((k) => `<button data-dkind="${k}" class="${d.kind === k ? 'on' : ''}">${KINDS[k].name}</button>`).join('')}</div></div>
    <div class="fld"><div class="two"><div><label class="lab">制限時間</label><input type="text" id="dTime" value="${esc(d.time)}" placeholder="50分"></div>
      ${d.showPts || d.showScore ? `<div><label class="lab">満点にそろえる</label><div class="stepper"><button data-bal="-5">−</button><span id="balv">${sumPts(d)}</span><button data-bal="5">＋</button></div></div>` : ''}</div></div>
    <div class="fld"><label>用紙サイズ</label>${seg('paper', Object.keys(PAPERS).map((k) => [k, PAPERS[k].name]))}</div>
    <div class="fld"><div class="two"><div><label class="lab">向き</label>${seg('orient', [['p', '縦'], ['l', '横']])}</div><div><label class="lab">段組</label>${seg('cols', [[1, '1段'], [2, '2段'], [3, '3段']])}</div></div></div>
    <div class="fld"><label>番号のつけ方</label>${seg('numStyle', [['flat', '①②③ 通し番号'], ['nested', '大問1 ＋ (1)']])}</div>
    <div class="fld"><label>答えの欄</label>${seg('answerBox', [['true', '答の枠あり'], ['false', '枠なし']])}</div>
    <div class="fld"><label>書体・文字の大きさ</label><div class="two">${seg('font', [['gothic', 'ゴシック'], ['mincho', '明朝']])}${seg('size', [['S', '小'], ['M', '中'], ['L', '大']])}</div></div>
    <div class="fld"><label class="tgl"><input type="checkbox" data-dtog="showName" ${d.showName ? 'checked' : ''}>名前欄を表示</label>
      <label class="tgl"><input type="checkbox" data-dtog="showScore" ${d.showScore ? 'checked' : ''}>得点欄を表示</label>
      <label class="tgl"><input type="checkbox" data-dtog="showPts" ${d.showPts ? 'checked' : ''}>各問の配点を表示</label></div>
    <div class="hr"></div>
    <div class="acts"><button class="btn sm" data-top="rerollAll">${ICON('dice')}全問の数値を入れ替え</button><button class="btn sm danger" data-act="clearall">${ICON('trash')}全部消す</button></div>
    <p class="note">用紙の問題をクリックすると，ここが「その問題の編集」に切り替わります。収録問題はすべてオリジナル（入試・問題集の出題パターンを参考にした自作）です。</p>
  </div>`;
  updateSummary();
}

/* ---------- 選択 ---------- */
function select(t, id, o) {
  S.sel = t ? { t, id } : null;
  applySelClass();
  renderInspector();
  if (t && window.innerWidth <= 1180) $('#right').classList.add('open'); else closeRightIfNarrow();
  if (o && o.scroll) scrollToSel(false);
}
function selectRelative(dir) {
  const items = allItems();
  if (!items.length) return;
  let i = S.sel && S.sel.t === 'item' ? items.findIndex((x) => x.id === S.sel.id) : (dir > 0 ? -1 : items.length);
  i = Math.max(0, Math.min(items.length - 1, i + dir));
  select('item', items[i].id, { scroll: true });
}

/* ---------- ファイル ---------- */
function saveFile() {
  const blob = new Blob([JSON.stringify({ app: 'math-print-maker', v: 1, doc: S.doc }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const d = new Date(), stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  a.download = (S.doc.title || 'プリント').replace(/[\\/:*?"<>|\s]+/g, '_') + '_' + stamp + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast('保存しました（ダウンロードフォルダのJSONファイル）');
}
function openFileDialog() { $('#fileIn').click(); }
function onFileChosen(ev) {
  const f = ev.target.files && ev.target.files[0];
  if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try { S.doc = sanitizeDoc(JSON.parse(String(rd.result))); S.sel = null; commit('open'); renderAll(true); fitZoom(); toast('「' + (S.doc.title || 'プリント') + '」を開きました'); }
    catch (e) { toast('このファイルは読み込めませんでした'); }
  };
  rd.readAsText(f);
  ev.target.value = '';
}
function newDocAction() {
  S.doc = newDoc(S.doc.kind); S.sel = null; S.view = 'q';
  commit('new'); renderAll(true);
  toast('新しいプリントを作りました', { undo: true });
}

/* ---------- 印刷・ヘルプのダイアログ ---------- */
/* 印刷・Word で選ぶ用紙（複数選ぶと続けて出る）。pre は チェックボックスの ID の頭（p・dx） */
function sheetChoicesHTML(pre, sel) {
  const L = [
    ['q', '問題', '生徒に配る用紙'],
    ['a', '解答つき', '問題＋赤字の答え'],
    ['x', '解説つき', '問題＋答え＋解説。すべて入り'],
    ['l', '解答一覧', '答えだけのコンパクトな表'],
    ['e', '解説一覧', '解説だけ。問題文なし'],
  ];
  const miss = S.doc.blocks.reduce((t, b) => t + b.items.filter((it) => !it.e).length, 0);
  return L.map(([k, n, d]) => `<label class="tgl" style="margin:6px 0"><input type="checkbox" id="${pre}${k}" ${sel[k] ? 'checked' : ''}><b>${n}</b>　${d}</label>`).join('\n') +
    `<p class="note" style="margin:8px 0 0">複数選ぶと，続けて出ます（例：問題＋解答一覧＋解説一覧）。` +
    (miss ? `この用紙には，まだ解説の無い問題が ${miss} 問あります（解説のかわりに答えが出ます）。` : '') + '</p>';
}
function openPrintDialog() {
  const p = S.printSel;
  openModal(`<h3>${ICON('print')} 印刷する</h3>
    <p style="margin:0 0 10px;color:#56607a">印刷したいものを選んでください（複数なら続けて印刷されます）。</p>
    ${sheetChoicesHTML('p', p)}
    <p class="note" style="margin-top:12px">印刷の画面で「PDFに保存」を選ぶと PDF ファイルになります。用紙は A4・縦，余白は「なし」，倍率は「100%」にしてください。</p>
    <div class="btnrow"><button class="btn" data-modal="close">やめる</button><button class="btn pri" data-modal="print" id="btnDoPrint">${ICON('print')}印刷する</button></div>`);
}
function openHelp() {
  const ex = (src) => renderText(src);
  openModal(`<h3>${ICON('keyboard')} 使い方のヒント</h3>
    <table>
      <tr><td><kbd>クリック</kbd></td><td>問題を選ぶ → 右側で編集</td></tr>
      <tr><td><kbd>N</kbd></td><td>問題ライブラリ（大きな画面）を開く</td></tr>
      <tr><td><kbd>R</kbd></td><td>選んだ問題の数値を入れ替え</td></tr>
      <tr><td><kbd>X</kbd></td><td>選んだ問題を，類似の問題・同じ小単元の問題などに差し替え</td></tr>
      <tr><td><kbd>Delete</kbd> / <kbd>Ctrl</kbd>+<kbd>D</kbd></td><td>削除 / 複製</td></tr>
      <tr><td><kbd>↑</kbd><kbd>↓</kbd> / <kbd>Alt</kbd>+<kbd>↑</kbd><kbd>↓</kbd></td><td>選ぶ問題を移動 / 順番を入れ替え</td></tr>
      <tr><td><kbd>Enter</kbd> / <kbd>Esc</kbd></td><td>文章を編集 / 選択をやめる</td></tr>
      <tr><td><kbd>V</kbd></td><td>問題・解答つき・解説つき・解答一覧・解説一覧を切り替え</td></tr>
      <tr><td><kbd>Ctrl</kbd>+<kbd>Z</kbd> / <kbd>Y</kbd></td><td>元に戻す / やり直す</td></tr>
      <tr><td><kbd>Ctrl</kbd>+<kbd>P</kbd> / <kbd>S</kbd></td><td>印刷 / 保存</td></tr>
    </table>
    <h3 style="margin-top:16px;font-size:15px">問題ライブラリ（大きな画面）の操作</h3>
    <table>
      <tr><td><kbd>クリック</kbd></td><td>問題を選ぶ → 右に用紙でのレイアウトが出ます</td></tr>
      <tr><td><kbd>Enter</kbd> ／ ダブルクリック</td><td>選んだ問題を挿入（続けて何問でも追加できます）</td></tr>
      <tr><td><kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd></td><td>問題を選ぶ位置を動かす</td></tr>
      <tr><td><kbd>R</kbd></td><td>別の数値で見る　／　<kbd>Esc</kbd> 閉じる</td></tr>
    </table>
    <h3 style="margin-top:16px;font-size:15px">数式の書き方（$ではさむ）</h3>
    <table>
      <tr><td><code>$\\frac{3}{4}$</code> または <code>$3/4$</code></td><td>${ex('$\\frac{3}{4}$')}</td></tr>
      <tr><td><code>$x^2$　$x^{10}$</code></td><td>${ex('$x^2$　$x^{10}$')}</td></tr>
      <tr><td><code>$\\sqrt{2}$</code></td><td>${ex('$\\sqrt{2}$')}</td></tr>
      <tr><td><code>$60^\\circ$　$\\angle ABC$</code></td><td>${ex('$60^\\circ$　$\\angle ABC$')}</td></tr>
      <tr><td><code>$\\times$ $\\div$ $\\leqq$ $\\pi$</code></td><td>${ex('$\\times$ $\\div$ $\\leqq$ $\\pi$')}</td></tr>
      <tr><td><code>$(-3)^2$　$-\\frac{1}{2}$</code></td><td>${ex('$(-3)^2$　$-\\frac{1}{2}$')}</td></tr>
      <tr><td><code>$\\arc{AB}$　$AB\\parallel CD$</code></td><td>${ex('$\\arc{AB}$　$AB\\parallel CD$')}</td></tr>
    </table>
    <p class="note">編集画面のボタン（分数・x²・√…）を押すと，書き方を覚えなくても入力できます。全角の数字や記号もそのまま使えます。</p>
    <div class="btnrow"><button class="btn pri" data-modal="close">閉じる</button></div>`);
}

/* ---------- 上部バーとパネルのイベント ---------- */
function bindEvents() {
  /* 上部バー */
  $('#top').addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]');
    if (v) { S.view = v.dataset.view; renderAll(false); return; }
    const op = e.target.closest('[data-open]');
    if (op) { openTool(op.dataset.open); return; }
    const t = e.target.closest('[data-top]');
    if (!t) return;
    switch (t.dataset.top) {
      case 'browser': brOpen(); break;
      case 'paper': togglePaperPop(); break;
      case 'filemenu': toggleFileMenu(); break;
      case 'new': newDocAction(); break;
      case 'open': openFileDialog(); break;
      case 'save': saveFile(); break;
      case 'undo': undo(); break;
      case 'redo': redo(); break;
      case 'zoomout': setZoom(S.zoom - 0.1); break;
      case 'zoomin': setZoom(S.zoom + 0.1); break;
      case 'fit': fitZoom(); break;
      case 'rerollAll': rerollAll(); break;
      case 'help': openHelp(); break;
      case 'demo': if (typeof Demo !== 'undefined') Demo.start(); break;
      case 'print': openPrintDialog(); break;
      case 'panel': $('#right').classList.toggle('open'); break;
    }
  });
  $('#fileIn').addEventListener('change', onFileChosen);

  /* 左パネル */
  const left = $('#left');
  left.addEventListener('click', (e) => {
    const ah = e.target.closest('[data-acc]');
    if (ah) { toggleAcc(ah.dataset.acc); return; }
    const op = e.target.closest('[data-open]');
    if (op) { openTool(op.dataset.open); return; }
    const k = e.target.closest('[data-kind]');
    if (k) { setKind(k.dataset.kind); return; }
    const gr = e.target.closest('[data-grade]');
    if (gr) { setCompGrade(Number(gr.dataset.grade)); refreshComposeLabel(); return; }
    const cu = e.target.closest('[data-cunit]');
    if (cu) {
      const id = cu.dataset.cunit, i = S.comp.units.indexOf(id);
      if (i >= 0) { if (S.comp.units.length > 1) S.comp.units.splice(i, 1); } else S.comp.units.push(id);
      S.comp.units.sort((a, b) => UNITS.findIndex((x) => x.id === a) - UNITS.findIndex((x) => x.id === b));
      refreshComposeLabel(); return;
    }
    const pg = e.target.closest('[data-pg]');
    if (pg) { const cur = S.comp.pages || defaultPages(S.doc.kind, S.comp.level); S.comp.pages = Math.max(1, Math.min(6, cur + Number(pg.dataset.pg))); refreshComposeLabel(); return; }
    const lv = e.target.closest('[data-lv]');
    if (lv) { S.comp.level = Number(lv.dataset.lv); refreshComposeLabel(); return; }
    if (e.target.closest('#btnCompose')) { composeNow(); toast(KINDS[S.doc.kind].name + 'を作りました。🎲や✎で自由に直せます', { undo: true }); return; }
    const ft = e.target.closest('[data-foot]');
    if (ft) { if (ft.dataset.foot === 'item') addEmptyItem(); else addEmptyBlock(); return; }
    const oa = e.target.closest('[data-oladd]');
    if (oa) { brOpen({ dest: 'blk:' + oa.dataset.oladd }); return; }
    const ob = e.target.closest('[data-olb]');
    if (ob) { select('block', ob.dataset.olb, { scroll: true }); return; }
    const oi = e.target.closest('[data-oli]');
    if (oi) { select('item', oi.dataset.oli, { scroll: true }); }
  });
  left.addEventListener('dragstart', (e) => {
    const c = e.target.closest && e.target.closest('[data-oli]');
    if (!c) return;
    S.drag = { t: 'item', id: c.dataset.oli };
    e.dataTransfer.setData('text/plain', 'pm-item:' + c.dataset.oli); e.dataTransfer.effectAllowed = 'move';
    c.classList.add('dragging');
  });
  left.addEventListener('dragover', (e) => {
    if (!S.drag || S.drag.t !== 'item') return;
    const tgt = e.target.closest('[data-oli], [data-olb]');
    if (!tgt) return;
    e.preventDefault(); clearDropMarks();
    const r = tgt.getBoundingClientRect();
    tgt.classList.add(tgt.hasAttribute('data-olb') ? 'drop-after' : (e.clientY < r.top + r.height / 2 ? 'drop-before' : 'drop-after'));
  });
  left.addEventListener('drop', (e) => {
    if (!S.drag || S.drag.t !== 'item') return;
    const tgt = e.target.closest('[data-oli], [data-olb]');
    if (!tgt) return;
    e.preventDefault();
    const d = S.drag; S.drag = null; clearDropMarks();
    if (tgt.hasAttribute('data-olb')) moveItemToBlockStart(d.id, tgt.dataset.olb);
    else { const r = tgt.getBoundingClientRect(); moveItemTo(d.id, tgt.dataset.oli, e.clientY < r.top + r.height / 2); }
  });
  left.addEventListener('dragend', () => { S.drag = null; $$('.ol-i.dragging').forEach((c) => c.classList.remove('dragging')); clearDropMarks(); });

  /* 用紙 */
  const pages = $('#pages');
  pages.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (b) {
      const itemEl2 = b.closest('.item'), headEl2 = b.closest('.bhead');
      if (itemEl2) { S.sel = { t: 'item', id: itemEl2.dataset.id }; runAct(b.dataset.act); }
      else if (headEl2) { S.sel = { t: 'block', id: headEl2.dataset.blk }; runAct(b.dataset.act); }
      return;
    }
    if (e.target.closest('.ttl')) return;
    const it = e.target.closest('.item');
    if (it) { select('item', it.dataset.id); return; }
    const hd = e.target.closest('.bhead');
    if (hd) { select('block', hd.dataset.blk); return; }
    if (S.sel) select(null);
  });
  pages.addEventListener('input', (e) => {
    if (e.target.classList && e.target.classList.contains('ttl')) { S.doc.title = e.target.textContent.replace(/\n/g, ''); S.doc.tAuto = false; commit('title'); }
  });
  pages.addEventListener('keydown', (e) => { if (e.target.classList && e.target.classList.contains('ttl') && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
  pages.addEventListener('paste', (e) => {
    if (e.target.classList && e.target.classList.contains('ttl')) { e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text').replace(/\s+/g, ' '); document.execCommand('insertText', false, t); }
  });
  pages.addEventListener('focusout', (e) => { if (e.target.classList && e.target.classList.contains('ttl')) { const d = $('#dTitle'); if (d) d.value = S.doc.title; } });

  /* ドラッグ＆ドロップ */
  pages.addEventListener('dragstart', (e) => {
    const g = e.target.closest && e.target.closest('.grip');
    if (!g) return;
    const it = g.closest('.item');
    S.drag = { t: 'item', id: it.dataset.id };
    e.dataTransfer.setData('text/plain', 'pm-item:' + it.dataset.id); e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setDragImage(it, 24, 12); } catch (er) { /* noop */ }
  });
  pages.addEventListener('dragover', (e) => {
    if (!S.drag) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = S.drag.t === 'tpl' ? 'copy' : 'move';
    clearDropMarks();
    const tgt = e.target.closest('.item, .bhead');
    if (!tgt) return;
    const r = tgt.getBoundingClientRect();
    tgt.classList.add(e.clientY < r.top + r.height / 2 ? 'drop-before' : 'drop-after');
  });
  pages.addEventListener('dragleave', (e) => { if (!pages.contains(e.relatedTarget)) clearDropMarks(); });
  pages.addEventListener('drop', (e) => {
    if (!S.drag) return;
    e.preventDefault();
    const tgt = e.target.closest('.item, .bhead');
    let before = false;
    if (tgt) { const r = tgt.getBoundingClientRect(); before = e.clientY < r.top + r.height / 2; }
    const d = S.drag; S.drag = null; clearDropMarks();
    if (d.t === 'item') {
      if (tgt && tgt.classList.contains('item')) moveItemTo(d.id, tgt.dataset.id, before);
      else if (tgt && tgt.classList.contains('bhead')) moveItemToBlockStart(d.id, tgt.dataset.blk);
      else { const last = allItems().pop(); if (last) moveItemTo(d.id, last.id, false); }
    }
  });

  /* 右パネル */
  const right = $('#right');
  right.addEventListener('focusin', (e) => { if (e.target.tagName === 'TEXTAREA') S.lastTA = e.target; });
  right.addEventListener('keydown', (e) => { if (e.target.tagName === 'TEXTAREA') onDollarKey(e); });
  right.addEventListener('input', onRightInput);
  right.addEventListener('change', onRightChange);
  right.addEventListener('click', onRightClick);

  /* トースト・モーダル */
  $('#toast').addEventListener('click', (e) => { if (e.target.dataset.toast === 'undo') { undo(); $('#toast').classList.remove('on'); } });
  $('#modal').addEventListener('click', (e) => {
    if (e.target === $('#modal')) { closeModal(); return; }
    const m = e.target.closest('[data-modal]');
    if (!m) return;
    if (m.dataset.modal === 'close') closeModal();
    if (m.dataset.modal === 'print') {
      const v = []; const p = {}; VIEWS.forEach((k) => { p[k] = !!($('#p' + k) && $('#p' + k).checked); if (p[k]) v.push(k); });
      if (!v.length) { toast('印刷するものを選んでください'); return; }
      S.printSel = p; savePrefs({ printSel: p }); closeModal(); doPrint(v);
    }
  });

  window.addEventListener('resize', () => { if (S.fit) fitZoom(); });
  document.addEventListener('keydown', onKey);
}
function clearDropMarks() { $$('.drop-before,.drop-after').forEach((e) => e.classList.remove('drop-before', 'drop-after')); }

function runAct(act) {
  const id = S.sel && S.sel.id;
  switch (act) {
    case 'grip': select('item', id); break;
    case 'reroll': rerollSelected(); break;
    case 'breroll': { const s = findSel(); if (S.sel.t === 'item' && s && s.b.gen) { if (rerollBlock(s.b.id)) { commit('reroll'); renderAll(true); } } else rerollSelected(); break; }
    case 'swap': swOpen(); break;
    case 'edit': select('item', id); setTimeout(() => { const t = $('#fq'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, 20); break;
    case 'bedit': select('block', id); setTimeout(() => { const t = $('#fi'); if (t) t.focus(); }, 20); break;
    case 'dup': dupItem(id); break;
    case 'up': moveItem(id, -1); break;
    case 'down': moveItem(id, 1); break;
    case 'del': delItem(id); break;
    case 'bup': moveBlock(id, -1); break;
    case 'bdown': moveBlock(id, 1); break;
    case 'bdup': dupBlock(id); break;
    case 'bdel': delBlock(id); break;
    case 'badd': { const b = findBlock(id); if (b) { const it = { id: uid(), q: '', a: '', fig: null, sp: 16, pts: 4 }; b.items.push(it); S.sel = { t: 'item', id: it.id }; commit('add-empty'); renderAll(true); scrollToSel(true); setTimeout(() => { const t = $('#fq'); if (t) t.focus(); }, 30); } break; }
    case 'deselect': select(null); break;
    case 'selblk': { const f = findItem(id); if (f) select('block', f.b.id, { scroll: true }); break; }
    case 'clearall': S.doc.blocks = []; S.sel = null; autoTitle(); commit('clear'); renderAll(true); toast('すべて消しました', { undo: true }); break;
    case 'figedit': { const o = S.sel.t === 'item' ? findItem(id).it : findBlock(id); if (o && o.fig) { if (o.fig.t === 'coord') openGraphEditor({ fig: o.fig, target: { t: S.sel.t, id } }); else if (o.fig.t === 'draw') openShapeEditor({ fig: o.fig, target: { t: S.sel.t, id } }); } break; }
    case 'figdel': { const o = S.sel.t === 'item' ? findItem(id).it : findBlock(id); o.fig = null; commit('fig'); renderAll(true); break; }
  }
}

function currentFigHolder() {
  if (!S.sel) return null;
  return S.sel.t === 'item' ? (findItem(S.sel.id) || {}).it : findBlock(S.sel.id);
}
function onRightInput(e) {
  const t = e.target, holder = currentFigHolder();
  if (t.id === 'fq' && holder) { holder.q = t.value; $('#pvq').innerHTML = renderText(t.value); commit('q:' + holder.id); renderSheet(); return; }
  if (t.id === 'fa' && holder) { holder.a = t.value; $('#pva').innerHTML = renderText(t.value); commit('a:' + holder.id); renderSheet(); return; }
  if (t.id === 'fe' && holder) { if (t.value.trim()) holder.e = t.value; else delete holder.e; $('#pve').innerHTML = renderText(t.value); commit('e:' + holder.id); renderSheet(); return; }
  if (t.id === 'fi' && holder) { holder.instr = t.value; $('#pvi').innerHTML = renderText(t.value); commit('i:' + holder.id); renderSheet(); return; }
  if (t.id === 'fpts' && holder) { holder.pts = clamp01(parseInt(t.value, 10) || 0, 0, 99); commit('pts:' + holder.id); renderSheet(); return; }
  if (t.id === 'figsc' && holder && holder.fig) { holder.fig.sc = parseFloat(t.value) || 1; commit('figsc'); renderSheet(); return; }
  if (t.dataset && t.dataset.figk !== undefined && holder && holder.fig) {
    const def = FIG[holder.fig.t], fd = def.fields.find((x) => x.k === t.dataset.figk);
    if (!fd) return;
    if (fd.set) fd.set(holder.fig.p, t.value);
    else if (fd.t === 'num') { const n = parseFloat(t.value); if (isNaN(n)) delete holder.fig.p[fd.k]; else holder.fig.p[fd.k] = n; }
    else holder.fig.p[fd.k] = t.value;
    commit('fig:' + fd.k); renderSheet(); return;
  }
  if (t.id === 'dTitle') { S.doc.title = t.value; S.doc.tAuto = false; commit('title'); renderSheet(); return; }
  if (t.id === 'dSub') { S.doc.sub = t.value; commit('sub'); renderSheet(); return; }
  if (t.id === 'dTime') { S.doc.time = t.value; commit('time'); renderSheet(); }
}
function onRightChange(e) {
  const t = e.target, holder = currentFigHolder();
  if (t.id === 'figadd' && holder && (t.value === '__graph' || t.value === '__shape')) {
    const which = t.value === '__graph' ? 'graph' : 'shape', target = { t: S.sel.t, id: S.sel.id };
    t.value = '';
    if (which === 'graph') openGraphEditor({ target }); else if (typeof openShapeEditor === 'function') openShapeEditor({ target }); else toast('図形編集ツールは準備中です');
    return;
  }
  if (t.id === 'figadd' && holder && t.value) { holder.fig = { t: t.value, p: JSON.parse(JSON.stringify(FIGDEF[t.value] || {})), sc: 1 }; commit('fig'); renderAll(true); return; }
  if (t.id === 'figal' && holder && holder.fig) { holder.fig.al = t.value; commit('fig'); renderSheet(); return; }
  if (t.dataset && t.dataset.figk !== undefined && t.tagName === 'SELECT' && holder && holder.fig) {
    holder.fig.p[t.dataset.figk] = t.value; commit('fig'); renderAll(true); return;
  }
  if (t.dataset && t.dataset.dtog) { S.doc[t.dataset.dtog] = t.checked; commit('dtog'); renderSheet(); return; }
}
function onRightClick(e) {
  const t = e.target;
  const ins = t.closest('[data-ins]');
  if (ins) { insertTok(ins.dataset.ins); return; }
  const act = t.closest('[data-act]');
  if (act) { runAct(act.dataset.act); return; }
  const sp = t.closest('[data-sp]');
  if (sp && S.sel && S.sel.t === 'item') { adjustSpace(S.sel.id, Number(sp.dataset.sp)); const f = findItem(S.sel.id); if (f) $('#spv').textContent = f.it.sp; return; }
  const gd = t.closest('[data-grid]');
  if (gd && S.sel && S.sel.t === 'block') { const b = findBlock(S.sel.id); b.grid = Number(gd.dataset.grid); commit('grid'); renderAll(true); return; }
  const ds = t.closest('[data-dset]');
  if (ds) {
    const k = ds.dataset.dset; let v = ds.dataset.v;
    if (k === 'cols') v = Number(v); if (k === 'answerBox') v = v === 'true';
    S.doc[k] = v; commit('dset'); renderAll(true); if (S.fit && (k === 'paper' || k === 'orient')) fitZoom(); return;
  }
  const dk = t.closest('[data-dkind]');
  if (dk) { setKind(dk.dataset.dkind); return; }
  const bl = t.closest('[data-bal]');
  if (bl) {
    /* ＋−は「次の5の倍数」へ（104点から−で100点に戻れる） */
    const cur = sumPts(S.doc), want = Number(bl.dataset.bal) < 0 ? Math.ceil(cur / 5) * 5 - 5 : Math.floor(cur / 5) * 5 + 5;
    balancePts(Math.max(allItems().length, want)); commit('bal'); renderAll(true); return;
  }
  const tp = t.closest('[data-top]');
  if (tp && tp.dataset.top === 'rerollAll') rerollAll();
}

/* ---------- キーボード ---------- */
function onKey(e) {
  if (S.demo || Big.cur) return;
  const tag = (e.target.tagName || '').toLowerCase();
  const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
  const mod = e.metaKey || e.ctrlKey, k = e.key;
  if ($('#modal').classList.contains('on')) { if (k === 'Escape') closeModal(); return; }
  if (mod && k.toLowerCase() === 'p') { e.preventDefault(); openPrintDialog(); return; }
  if (mod && k.toLowerCase() === 's') { e.preventDefault(); saveFile(); return; }
  if (typing) {
    if (k === 'Escape') { e.target.blur(); }
    return;
  }
  if (mod && k.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
  if (mod && (k.toLowerCase() === 'y' || (k.toLowerCase() === 'z' && e.shiftKey))) { e.preventDefault(); redo(); return; }
  if (mod && k.toLowerCase() === 'd') { e.preventDefault(); if (S.sel && S.sel.t === 'item') dupItem(S.sel.id); else if (S.sel) dupBlock(S.sel.id); return; }
  if (mod) return;
  if (k === 'Delete' || k === 'Backspace') { if (S.sel) { e.preventDefault(); if (S.sel.t === 'item') delItem(S.sel.id); else delBlock(S.sel.id); } return; }
  if (k === 'ArrowDown' || k === 'ArrowUp') {
    e.preventDefault();
    const d = k === 'ArrowDown' ? 1 : -1;
    if (e.altKey) { if (S.sel && S.sel.t === 'item') moveItem(S.sel.id, d); else if (S.sel) moveBlock(S.sel.id, d); }
    else selectRelative(d);
    return;
  }
  if (k === 'Enter') { if (S.sel) { e.preventDefault(); runAct(S.sel.t === 'item' ? 'edit' : 'bedit'); } return; }
  if (k === 'Escape') { if (Sw.on) swClose(); else if (S.sel) select(null); return; }
  const kl = k.toLowerCase();
  if (kl === 'x') { swOpen(); return; }
  if (kl === 'r') { if (S.sel) rerollSelected(); else toast('先に入れ替えたい問題をクリックしてから R キーを押してください（全部は上の「全問を入れ替え」）'); return; }
  if (kl === 'v') { S.view = VIEWS[(VIEWS.indexOf(S.view) + 1) % VIEWS.length]; renderAll(false); return; }
  if (kl === 'n' || k === '/') { e.preventDefault(); brOpen(); return; }
  if (k === '?') { openHelp(); }
}

/* ---------- 起動 ---------- */
function init() {
  const pref = loadPrefs();
  S.acc = Object.assign({ compose: true, outline: true }, pref.acc || {});
  if (pref.printSel) S.printSel = Object.assign(S.printSel, pref.printSel);
  if (GRADES.includes(pref.grade)) setCompGrade(pref.grade);
  buildLeft();
  bindEvents();
  const saved = loadSaved();
  S.doc = saved || starterDoc();
  histReset();
  renderAll(true);
  fitZoom();
  const qs = new URLSearchParams(location.search);
  const auto = qs.has('demo') || (!qs.has('nodemo') && pref.demoAuto !== false);
  if (auto && typeof Demo !== 'undefined') setTimeout(() => Demo.start(), 600);
}
window.addEventListener('DOMContentLoaded', init);

