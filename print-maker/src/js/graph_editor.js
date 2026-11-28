/* ================================================================
   graph_editor.js — 関数（グラフ）編集ツール
   比例・反比例・一次関数・縦横の線・任意の式，点（クリックで打つ／ドラッグで動かす），
   点を結んだ図形，目盛り範囲を編集し，座標平面の図として問題に貼りつける。
   ================================================================ */
'use strict';

const GE = { p: null, view: 'q', tab: 'fn', tool: 'select', snap: 1, sel: null, target: null, editing: false, sc: 1, al: 'right', hist: [], hp: 0, dirty: false, lastLabel: '', lastT: 0, confirm: false, geom: null, drag: null, k: 1 };
const GE_FLAB = ['ア', 'イ', 'ウ', 'エ', 'オ'];
const GE_PLAB = 'ABCDEFGHIJKLMNPQRSTUVWXYZ'.split('');
const geClone = (o) => JSON.parse(JSON.stringify(o));
const geFmt = (v) => String(Math.round(v * 1000) / 1000);
function geNum(s) {
  s = String(s).trim().replace(/[−ー－]/g, '-').replace(/／/g, '/');
  if (s === '') return null;
  const m = /^(-?\d*\.?\d+)\s*\/\s*(-?\d*\.?\d+)$/.exec(s);
  if (m) { const d = parseFloat(m[2]); return d === 0 ? null : parseFloat(m[1]) / d; }
  const v = Number(s);
  return isFinite(v) ? v : null;
}
function geDefault() { return { xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 26, grid: true, ticks: true, xl: 'x', yl: 'y', ol: true, fns: [], pts: [], polys: [] }; }

/* ---------- 保存形式 ⇄ 編集形式 ---------- */
function geFnFrom(f, show) {
  const o = { k: f.k, a: f.a !== undefined ? String(f.a) : '', b: f.b !== undefined ? String(f.b) : '', e: f.e || '', l: f.l || '', show, dash: !!f.dash };
  if (!o.k) {
    const e = String(f.e || '').replace(/\s+/g, '').replace(/−/g, '-');
    let m;
    if ((m = /^\((-?[\d.]+(?:\/[\d.]+)?)\)\*x$/.exec(e)) || (m = /^(-?[\d.]+\/[\d.]+)\*x$/.exec(e)) || (m = /^(-?[\d.]+)\*?x$/.exec(e))) { o.k = 'prop'; o.a = m[1]; }
    else if ((m = /^(-?[\d.]+)\/x$/.exec(e))) { o.k = 'inv'; o.a = m[1]; }
    else if ((m = /^x=(-?[\d.]+)$/.exec(e))) { o.k = 'vx'; o.b = m[1]; }
    else if ((m = /^y=(-?[\d.]+)$/.exec(e))) { o.k = 'hy'; o.b = m[1]; }
    else { o.k = 'expr'; o.e = String(f.e || ''); }
  }
  return o;
}
function geFromFig(fig) {
  const src = (fig && fig.p) || {}, p = geDefault();
  ['xmin', 'xmax', 'ymin', 'ymax', 'cell', 'cellY', 'sx', 'sy', 'tk', 'tkx', 'tky'].forEach((k) => { if (typeof src[k] === 'number') p[k] = src[k]; });
  if (src.grid === false) p.grid = false;
  if (src.ticks === false) p.ticks = false;
  if (src.ol === false) p.ol = false;
  if (src.xl !== undefined) p.xl = src.xl;
  if (src.yl !== undefined) p.yl = src.yl;
  (src.fns || []).forEach((f) => p.fns.push(geFnFrom(f, 'q')));
  (src.afns || []).forEach((f) => p.fns.push(geFnFrom(f, 'a')));
  const pp = (list, show) => (list || []).forEach((q) => p.pts.push({ l: q.l || '', x: q.x, y: q.y, show, g: !!q.g, co: !!q.co }));
  pp(src.pts, 'q'); pp(src.apts, 'a');
  const pg = (list, show) => (list || []).forEach((pl) => p.polys.push({ ref: pl.ref || (pl.n && pl.n.length ? pl.n.join(',') : ''), pp: pl.p, show, fill: pl.f !== 'none' && !pl.open, open: !!pl.open, dash: !!pl.dash }));
  pg(src.polys, 'q'); pg(src.apolys, 'a');
  return p;
}
function geFnExpr(f) {
  const n = (s) => { const v = geNum(s); return v === null ? '0' : String(v); };
  switch (f.k) {
    case 'prop': return `(${n(f.a)})*x`;
    case 'inv': return `(${n(f.a)})/x`;
    case 'lin': return `(${n(f.a)})*x+(${n(f.b)})`;
    case 'vx': return `x=${n(f.b)}`;
    case 'hy': return `y=${n(f.b)}`;
    default: return f.e || '0';
  }
}
function geFnBad(f) {
  if (f.k === 'prop' || f.k === 'inv') { if (geNum(f.a) === null) return true; }
  if (f.k === 'lin') { if (geNum(f.a) === null || geNum(f.b) === null) return true; }
  if (f.k === 'vx' || f.k === 'hy') { if (geNum(f.b) === null) return true; }
  try { parseCurve(geFnExpr(f)); return false; } catch (e) { return true; }
}
function gePolyCoords(pl, P) {
  if (!pl.ref) return pl.pp && pl.pp.length >= 2 ? pl.pp : null;
  const out = [];
  for (const nmz of pl.ref.split(/[,、\s]+/).filter(Boolean)) {
    if (nmz === 'O' || nmz === 'o') out.push([0, 0]);
    else { const q = P.pts.find((z) => z.l === nmz); if (!q) return null; out.push([q.x, q.y]); }
  }
  return out.length >= 2 ? out : null;
}
function geToFig() {
  const P = GE.p;
  const out = { xmin: P.xmin, xmax: P.xmax, ymin: P.ymin, ymax: P.ymax, cell: P.cell, grid: P.grid, ticks: P.ticks, xl: P.xl, yl: P.yl, ol: P.ol, fns: [], afns: [], pts: [], apts: [], polys: [], apolys: [] };
  P.fns.forEach((f) => { if (geFnBad(f)) return; (f.show === 'a' ? out.afns : out.fns).push({ l: f.l, e: geFnExpr(f), dash: f.dash || undefined, k: f.k, a: f.a, b: f.b }); });
  P.pts.forEach((q) => { (q.show === 'a' ? out.apts : out.pts).push({ l: q.l, x: q.x, y: q.y, g: q.g || undefined, co: q.co || undefined }); });
  ['cellY', 'sx', 'sy', 'tk', 'tkx', 'tky'].forEach((k) => { if (P[k] !== undefined) out[k] = P[k]; });
  P.polys.forEach((pl) => { const c = gePolyCoords(pl, P); if (!c) return; (pl.show === 'a' ? out.apolys : out.polys).push({ p: c, n: [], f: pl.fill ? undefined : 'none', ref: pl.ref, open: pl.open || undefined, dash: pl.dash || undefined }); });
  return { t: 'coord', p: out, sc: GE.sc, al: GE.al };
}

/* ---------- 履歴 ---------- */
const geSnap = () => JSON.stringify(GE.p);
function geChanged(label, noTab) {
  GE.dirty = true;
  const s = geSnap(), now = Date.now();
  if (GE.hist[GE.hp] !== s) {
    if (label && label === GE.lastLabel && now - GE.lastT < 900 && GE.hp === GE.hist.length - 1 && GE.hp > 0) GE.hist[GE.hp] = s;
    else { GE.hist = GE.hist.slice(0, GE.hp + 1); GE.hist.push(s); GE.hp = GE.hist.length - 1; }
    GE.lastLabel = label || ''; GE.lastT = now;
  }
  geRenderCanvas(); geUpdateBar();
  if (!noTab) geRenderTab();
}
function geUndo() { if (GE.hp > 0) { GE.hp--; GE.p = JSON.parse(GE.hist[GE.hp]); GE.sel = null; geRenderAll(); } }
function geRedo() { if (GE.hp < GE.hist.length - 1) { GE.hp++; GE.p = JSON.parse(GE.hist[GE.hp]); GE.sel = null; geRenderAll(); } }

/* ---------- 部品の追加 ---------- */
function geNextPtLabel() { const used = GE.p.pts.map((q) => q.l); return GE_PLAB.find((x) => !used.includes(x)) || ''; }
function geAddFn(k) {
  const used = GE.p.fns.map((f) => f.l);
  const def = { prop: { a: '2' }, inv: { a: '6' }, lin: { a: '1', b: '2' }, vx: { b: '3' }, hy: { b: '2' }, expr: { e: 'x' } }[k];
  GE.p.fns.push(Object.assign({ k, a: '', b: '', e: '', l: GE_FLAB.find((x) => !used.includes(x)) || '', show: 'q', dash: false }, def));
  GE.sel = { k: 'fn', i: GE.p.fns.length - 1 };
  GE.tab = 'fn';
  syncTabs(); geChanged('addfn');
}
function geAddPt(x, y, show) {
  GE.p.pts.push({ l: geNextPtLabel(), x, y, show: show || 'q', g: false, co: false });
  GE.sel = { k: 'pt', i: GE.p.pts.length - 1 };
}
function geFnFunc(f) { try { return parseCurve(geFnExpr(f)); } catch (e) { return null; } }
function geIntersections() {
  const P = GE.p, fs = P.fns.filter((f) => !geFnBad(f)).map((f) => ({ f, c: geFnFunc(f) })).filter((z) => z.c);
  const out = [];
  for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) {
    const A = fs[i].c, B = fs[j].c;
    if (A.vert !== undefined && B.vert !== undefined) continue;
    if (A.vert !== undefined) { const y = B.f(A.vert); if (isFinite(y)) out.push([A.vert, y]); continue; }
    if (B.vert !== undefined) { const y = A.f(B.vert); if (isFinite(y)) out.push([B.vert, y]); continue; }
    const d = (x) => A.f(x) - B.f(x);
    const step = (P.xmax - P.xmin) / 1200;
    let x0 = P.xmin, d0 = d(x0);
    for (let x = P.xmin + step; x <= P.xmax + 1e-9; x += step) {
      const d1 = d(x);
      if (isFinite(d0) && isFinite(d1) && d0 * d1 <= 0 && Math.abs(d0) < 1e4 && Math.abs(d1) < 1e4 && Math.abs(A.f(x) - A.f(x0)) < 3 && Math.abs(B.f(x) - B.f(x0)) < 3) {
        let lo = x0, hi = x;
        for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (d(lo) * d(mid) <= 0) hi = mid; else lo = mid; }
        const xr = (lo + hi) / 2, yr = A.f(xr);
        if (isFinite(yr) && yr >= P.ymin - 1 && yr <= P.ymax + 1) out.push([Math.round(xr * 1000) / 1000, Math.round(yr * 1000) / 1000]);
      }
      x0 = x; d0 = d1;
    }
  }
  return out;
}

/* ---------- 描画：キャンバス ---------- */
function geRenderCanvas() {
  const svg = $('#geSvg'), box = $('#geCanvas');
  if (!svg || !box) return;
  const fig = geToFig(), r = FIG.coord.draw(fig.p, GE.view === 'a'), g = coordGeom(fig.p);
  let ov = '';
  GE.p.pts.forEach((q, i) => {
    if (GE.view === 'q' && q.show === 'a') return;
    const on = GE.sel && GE.sel.k === 'pt' && GE.sel.i === i;
    ov += `<circle class="ge-h${on ? ' on' : ''}" data-pt="${i}" cx="${fx(g.X(q.x))}" cy="${fx(g.Y(q.y))}" r="13"/>`;
  });
  svg.setAttribute('viewBox', `0 0 ${fx(r.w)} ${fx(r.h)}`);
  svg.innerHTML = r.body + `<g class="ge-ov">${ov}</g>`;
  const k = Math.max(0.3, Math.min((box.clientWidth - 40) / r.w, (box.clientHeight - 40) / r.h, 2.4));
  svg.setAttribute('width', Math.round(r.w * k)); svg.setAttribute('height', Math.round(r.h * k));
  GE.geom = g; GE.k = k;
  const empty = !GE.p.fns.length && !GE.p.pts.length;
  let h = box.querySelector('.hint');
  if (empty && !h) { h = el('div', 'hint'); h.innerHTML = '左の「＋ 比例」「＋ 反比例」などで<br>グラフを追加できます<br><small>「クリックで点を打つ」で座標平面に点も置けます</small>'; box.appendChild(h); }
  if (!empty && h) h.remove();
  box.classList.toggle('pointmode', GE.tool === 'point');
}
function geUpdateBar() {
  $$('#geView button').forEach((b) => b.classList.toggle('on', b.dataset.ga === 'view:' + GE.view));
  $$('#geSnap button').forEach((b) => b.classList.toggle('on', Number(b.dataset.v) === GE.snap));
  const tb = $('#geToolPt'); if (tb) tb.classList.toggle('pri', GE.tool === 'point');
  const u = $('#geUndo'), r = $('#geRedo');
  if (u) u.disabled = GE.hp <= 0;
  if (r) r.disabled = GE.hp >= GE.hist.length - 1;
}
function syncTabs() { $$('#geTabs button').forEach((b) => b.classList.toggle('on', b.dataset.ga === 'tab:' + GE.tab)); geRenderTab(); }

/* ---------- 描画：左のタブ ---------- */
function geFnCard(f, i) {
  const kinds = [['prop', '比例 y=ax'], ['inv', '反比例 y=a/x'], ['lin', '一次関数 y=ax+b'], ['vx', '縦の線 x=k'], ['hy', '横の線 y=k'], ['expr', '式を直接入力']];
  const bad = geFnBad(f);
  let fields;
  if (f.k === 'prop' || f.k === 'inv') fields = `<label>a =<input data-ge="fn.a" data-i="${i}" value="${esc(f.a)}" placeholder="2 や 3/2"></label>`;
  else if (f.k === 'lin') fields = `<label>a =<input data-ge="fn.a" data-i="${i}" value="${esc(f.a)}"></label><label>b =<input data-ge="fn.b" data-i="${i}" value="${esc(f.b)}"></label>`;
  else if (f.k === 'vx' || f.k === 'hy') fields = `<label>${f.k === 'vx' ? 'x =' : 'y ='}<input data-ge="fn.b" data-i="${i}" value="${esc(f.b)}"></label>`;
  else fields = `<label class="wide">y =<input data-ge="fn.e" data-i="${i}" value="${esc(f.e)}" placeholder="例 -2x+3 ，6/x"></label>`;
  const on = GE.sel && GE.sel.k === 'fn' && GE.sel.i === i;
  return `<div class="gcard${on ? ' on' : ''}${bad ? ' bad' : ''}" data-gsel="fn:${i}">
    <div class="gc-h"><input class="ge-lab" data-ge="fn.l" data-i="${i}" value="${esc(f.l)}" title="グラフの名前（ア・イ・ℓ など）"><select data-ge="fn.k" data-i="${i}">${kinds.map(([v, n]) => `<option value="${v}"${f.k === v ? ' selected' : ''}>${n}</option>`).join('')}</select><button class="gc-x" data-ga="delfn:${i}" title="削除">✕</button></div>
    <div class="gc-b">${fields}</div>
    <div class="gc-f"><select data-ge="fn.show" data-i="${i}"><option value="q"${f.show === 'q' ? ' selected' : ''}>問題にも表示</option><option value="a"${f.show === 'a' ? ' selected' : ''}>解答にだけ表示</option></select>
      <label><input type="checkbox" data-ge="fn.dash" data-i="${i}"${f.dash ? ' checked' : ''}>破線</label>${bad ? '<span style="color:#d23f6b;font-weight:700">式を直してください</span>' : ''}</div></div>`;
}
function gePtCard(q, i) {
  const on = GE.sel && GE.sel.k === 'pt' && GE.sel.i === i;
  return `<div class="gcard${on ? ' on' : ''}" data-gsel="pt:${i}">
    <div class="gc-h"><input class="ge-lab" data-ge="pt.l" data-i="${i}" value="${esc(q.l)}" title="点の名前（A・B など）"><span style="flex:1;font-weight:700;color:#3a4460">( <input data-ge="pt.x" data-i="${i}" value="${geFmt(q.x)}" style="width:62px"> , <input data-ge="pt.y" data-i="${i}" value="${geFmt(q.y)}" style="width:62px"> )</span><button class="gc-x" data-ga="delpt:${i}" title="削除">✕</button></div>
    <div class="gc-f"><select data-ge="pt.show" data-i="${i}"><option value="q"${q.show === 'q' ? ' selected' : ''}>問題にも表示</option><option value="a"${q.show === 'a' ? ' selected' : ''}>解答にだけ表示</option></select>
      <label><input type="checkbox" data-ge="pt.g" data-i="${i}"${q.g ? ' checked' : ''}>軸への点線</label><label><input type="checkbox" data-ge="pt.co" data-i="${i}"${q.co ? ' checked' : ''}>座標を書く</label></div></div>`;
}
function geRenderTab() {
  const host = $('#geTab'), P = GE.p;
  if (!host) return;
  let h = '';
  if (GE.tab === 'fn') {
    h += `<h5>グラフを追加</h5><div class="ed-btns">${[['prop', '比例'], ['inv', '反比例'], ['lin', '一次関数'], ['vx', '縦の線 x=k'], ['hy', '横の線 y=k'], ['expr', '式を入力']].map(([k, n]) => `<button class="btn" data-ga="addfn:${k}" data-demo="ge-add-${k}">${ICON('plus')}${n}</button>`).join('')}</div>`;
    h += P.fns.length ? P.fns.map(geFnCard).join('') : '<p class="note">まだグラフがありません。上のボタンで追加します。</p>';
    if (P.fns.length >= 2) h += `<div class="ed-btns"><button class="btn" data-ga="inter" data-demo="ge-inter">${ICON('wand')}2つのグラフの交点に点を打つ</button></div>`;
  } else if (GE.tab === 'pt') {
    h += `<h5>点を追加</h5><div class="ed-btns"><button class="btn" data-ga="addpt" data-demo="ge-add-pt">${ICON('plus')}点を追加</button><button class="btn${GE.tool === 'point' ? ' pri' : ''}" data-ga="tool:point" id="geToolPt2">クリックで点を打つ</button></div>`;
    h += P.pts.length ? P.pts.map(gePtCard).join('') : '<p class="note">まだ点がありません。座標平面をクリックしても置けます（「クリックで点を打つ」）。</p>';
    if (P.fns.length) {
      h += `<h5>グラフの上に点を置く</h5><div class="ed-btns" style="align-items:center"><select id="geOnFn">${P.fns.map((f, i) => `<option value="${i}">${esc(f.l || 'グラフ' + (i + 1))}</option>`).join('')}</select><span>x =</span><input id="geOnX" style="width:64px" value="2"><button class="btn" data-ga="onfn">点を置く</button></div>`;
    }
  } else if (GE.tab === 'poly') {
    h += `<h5>点を結んで図形をつくる</h5><p class="note">点の名前を「,」で区切って書きます（O は原点）。例： O,A,B　→　三角形OAB</p><div class="ed-btns"><button class="btn" data-ga="addpoly" data-demo="ge-add-poly">${ICON('plus')}図形を追加</button></div>`;
    h += P.polys.length ? P.polys.map((pl, i) => `<div class="gcard" data-gsel="poly:${i}"><div class="gc-h"><span style="font-weight:800">図形${i + 1}</span><input data-ge="poly.ref" data-i="${i}" value="${esc(pl.ref)}" placeholder="O,A,B" style="flex:1"${!pl.ref && pl.pp ? ' disabled title="座標が固定の図形です"' : ''}><button class="gc-x" data-ga="delpoly:${i}" title="削除">✕</button></div>
      <div class="gc-f"><select data-ge="poly.show" data-i="${i}"><option value="q"${pl.show === 'q' ? ' selected' : ''}>問題にも表示</option><option value="a"${pl.show === 'a' ? ' selected' : ''}>解答にだけ表示</option></select><label><input type="checkbox" data-ge="poly.fill" data-i="${i}"${pl.fill ? ' checked' : ''}>色をつける</label><label><input type="checkbox" data-ge="poly.open" data-i="${i}"${pl.open ? ' checked' : ''}>折れ線（閉じない）</label>${gePolyCoords(pl, P) ? '' : '<span style="color:#d23f6b;font-weight:700">点が見つかりません</span>'}</div></div>`).join('') : '<p class="note">まだ図形がありません。</p>';
  } else {
    h += `<h5>表示する範囲</h5><div class="row2">${[['xmin', 'xの最小'], ['xmax', 'xの最大'], ['ymin', 'yの最小'], ['ymax', 'yの最大']].map(([k, n]) => `<label>${n}<input data-ge="ax.${k}" value="${P[k]}"></label>`).join('')}</div>
    <div class="ed-btns" style="margin-top:8px">${[['-6,6,-6,6', '−6〜6'], ['-8,8,-8,8', '−8〜8'], ['-10,10,-10,10', '−10〜10'], ['0,10,0,10', '第1象限 0〜10'], ['0,8,0,8', '第1象限 0〜8']].map(([v, n]) => `<button class="btn" data-ga="range:${v}">${n}</button>`).join('')}</div>
    <h5>表示</h5>
    <label class="tgl"><input type="checkbox" data-ge="ax.grid"${P.grid ? ' checked' : ''}>方眼を表示</label>
    <label class="tgl"><input type="checkbox" data-ge="ax.ticks"${P.ticks ? ' checked' : ''}>目もりの数字を表示</label>
    <label class="tgl"><input type="checkbox" data-ge="ax.ol"${P.ol ? ' checked' : ''}>原点 O を表示</label>
    <div class="row2" style="margin-top:8px"><label>x軸の名前<input data-ge="ax.xl" value="${esc(P.xl)}"></label><label>y軸の名前<input data-ge="ax.yl" value="${esc(P.yl)}"></label></div>
    <h5>1目もりの大きさ</h5><input type="range" min="14" max="44" value="${P.cell}" data-ge="ax.cell" style="width:100%">`;
  }
  host.innerHTML = h;
}
function geRenderAll() { geRenderCanvas(); geUpdateBar(); syncTabs(); geRenderFoot(); }
const geTargetLabel = () => figTargetLabel(GE.target);
function geRenderFoot() {
  const host = $('#geFoot');
  if (!host) return;
  const lab = geTargetLabel();
  if (GE.confirm) { host.innerHTML = `<div class="ed-confirm">変更があります。貼りつけずに閉じますか？<button class="btn sm" data-ga="forceclose">破棄して閉じる</button><button class="btn sm" data-ga="keep">編集を続ける</button></div>`; return; }
  host.innerHTML = `<div class="ft-l ed-ft-opts"><label>図の大きさ</label><input type="range" id="geSc" min="0.5" max="1.6" step="0.05" value="${GE.sc}"><label>位置</label><select id="geAl"><option value="right"${GE.al === 'right' ? ' selected' : ''}>問題文の右</option><option value="c"${GE.al === 'c' ? ' selected' : ''}>中央（下）</option><option value="left"${GE.al === 'left' ? ' selected' : ''}>問題文の左</option></select></div>
    <div class="ft-r"><button class="btn" data-ga="close">キャンセル</button>
    ${GE.editing ? `<button class="btn pri lg" data-ga="paste:update" data-demo="ge-paste">この図を更新（${esc(lab)}）</button>` : `${lab ? `<button class="btn" data-ga="paste:new">新しい問題として追加</button><button class="btn pri lg" data-ga="paste:target" data-demo="ge-paste">${esc(lab)} にはりつける</button>` : `<button class="btn pri lg" data-ga="paste:new" data-demo="ge-paste">${ICON('plus')}図つきの問題として追加</button>`}`}</div>`;
}

/* ---------- 操作 ---------- */
function geClose(force) {
  if (GE.dirty && !force) { GE.confirm = true; geRenderFoot(); return; }
  bigClose();
}
function gePaste(mode) {
  const fig = geToFig();
  let target = null;
  if ((mode === 'update' || mode === 'target') && GE.target) target = GE.target;
  const r = attachFigure(fig, target, '右のグラフについて，次の問いに答えなさい。');
  bigClose();
  toast(r === 'replace' ? '図を更新しました' : '図つきの問題を追加しました。問題文と答えを書き換えてください', { undo: true });
}
function geHandleAction(a) {
  const [act, arg] = a.split(':');
  const i = Number(arg);
  switch (act) {
    case 'close': geClose(false); break;
    case 'forceclose': geClose(true); break;
    case 'keep': GE.confirm = false; geRenderFoot(); break;
    case 'view': GE.view = arg; geUpdateBar(); geRenderCanvas(); break;
    case 'tab': GE.tab = arg; syncTabs(); break;
    case 'undo': geUndo(); break;
    case 'redo': geRedo(); break;
    case 'addfn': geAddFn(arg); break;
    case 'delfn': GE.p.fns.splice(i, 1); GE.sel = null; geChanged('delfn'); break;
    case 'addpt': geAddPt(1, 1); GE.tab = 'pt'; syncTabs(); geChanged('addpt'); break;
    case 'delpt': GE.p.pts.splice(i, 1); GE.sel = null; geChanged('delpt'); break;
    case 'addpoly': {
      const names = ['O'].concat(GE.p.pts.slice(0, 2).map((q) => q.l)).filter(Boolean);
      GE.p.polys.push({ ref: names.join(','), show: 'q', fill: true }); GE.tab = 'poly'; syncTabs(); geChanged('addpoly'); break;
    }
    case 'delpoly': GE.p.polys.splice(i, 1); geChanged('delpoly'); break;
    case 'tool': GE.tool = GE.tool === arg ? 'select' : arg; geUpdateBar(); geRenderCanvas(); { const b = $('#geToolPt2'); if (b) b.classList.toggle('pri', GE.tool === 'point'); } break;
    case 'snap': GE.snap = Number(arg); geUpdateBar(); break;
    case 'inter': {
      const pts = geIntersections();
      if (!pts.length) { toast('交点が見つかりませんでした（表示範囲の外か，交わっていません）'); break; }
      pts.forEach(([x, y]) => { if (!GE.p.pts.some((q) => Math.abs(q.x - x) < 1e-3 && Math.abs(q.y - y) < 1e-3)) GE.p.pts.push({ l: geNextPtLabel(), x, y, show: 'q', g: false, co: false }); });
      GE.tab = 'pt'; syncTabs(); geChanged('inter'); toast(`交点に点を打ちました（${pts.length}か所）`); break;
    }
    case 'onfn': {
      const idx = Number($('#geOnFn').value), x = geNum($('#geOnX').value), f = GE.p.fns[idx], c = f && geFnFunc(f);
      if (x === null || !c || c.vert !== undefined) { toast('この関数の上には点を置けません'); break; }
      const y = c.f(x);
      if (!isFinite(y)) { toast('その x では y が決まりません'); break; }
      GE.p.pts.push({ l: geNextPtLabel(), x, y: Math.round(y * 1000) / 1000, show: 'q', g: false, co: false });
      GE.sel = { k: 'pt', i: GE.p.pts.length - 1 }; geChanged('onfn'); break;
    }
    case 'range': { const v = arg.split(',').map(Number); GE.p.xmin = v[0]; GE.p.xmax = v[1]; GE.p.ymin = v[2]; GE.p.ymax = v[3]; geChanged('range'); break; }
    case 'paste': gePaste(arg); break;
  }
}
function geOnInput(e) {
  const t = e.target;
  if (t.id === 'geSc') { GE.sc = parseFloat(t.value) || 1; GE.dirty = true; return; }
  const key = t.dataset.ge;
  if (!key) return;
  const [grp, field] = key.split('.'), i = Number(t.dataset.i), P = GE.p;
  const isSel = t.tagName === 'SELECT', isChk = t.type === 'checkbox';
  const val = isChk ? t.checked : t.value;
  let structural = false;
  if (grp === 'fn') {
    const f = P.fns[i]; if (!f) return;
    if (field === 'dash') f.dash = val; else f[field] = val;
    if (field === 'k') { const dflt = { prop: { a: '2' }, inv: { a: '6' }, lin: { a: '1', b: '2' }, vx: { b: '3' }, hy: { b: '2' }, expr: {} }[val]; if (f.a === '' && dflt.a) f.a = dflt.a; if (f.b === '' && dflt.b) f.b = dflt.b; if (val === 'expr' && !f.e) f.e = geFnExpr(Object.assign({}, f, { k: f.k === 'expr' ? 'prop' : f.k })).replace(/[()]/g, ''); structural = true; }
    if (field === 'show') structural = true;
    t.classList && t.classList.toggle('bad', false);
  } else if (grp === 'pt') {
    const q = P.pts[i]; if (!q) return;
    if (field === 'x' || field === 'y') { const v = geNum(val); if (v === null) { t.classList.add('bad'); return; } t.classList.remove('bad'); q[field] = v; }
    else if (isChk) q[field] = val; else q[field] = val;
  } else if (grp === 'poly') {
    const pl = P.polys[i]; if (!pl) return;
    if (field === 'fill') pl.fill = val; else pl[field] = val;
    if (field === 'open' && val) pl.fill = false;
    structural = field === 'show' || field === 'fill' || field === 'open';
  } else if (grp === 'ax') {
    if (['xmin', 'xmax', 'ymin', 'ymax'].includes(field)) {
      const v = geNum(val); if (v === null) { t.classList.add('bad'); return; }
      const nv = Object.assign({}, P, { [field]: v });
      if (nv.xmax - nv.xmin < 2 || nv.ymax - nv.ymin < 2 || Math.abs(v) > 40) { t.classList.add('bad'); return; }
      t.classList.remove('bad'); P[field] = v;
    } else if (field === 'cell') P.cell = Number(val);
    else P[field] = val;
  }
  geChanged(`in:${key}:${i}`, !structural && !(grp === 'ax' && isChk));
}
function geOnSelectClick(e) {
  const c = e.target.closest('[data-gsel]');
  if (!c || e.target.closest('input, select, button, label')) return;
  const [k, i] = c.dataset.gsel.split(':');
  GE.sel = { k, i: Number(i) };
  geRenderTab(); geRenderCanvas();
}
function geKey(e) {
  const tag = e.target.tagName, typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  if (e.key === 'Escape') { e.preventDefault(); if (GE.confirm) { GE.confirm = false; geRenderFoot(); } else geClose(false); return; }
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); if (e.shiftKey) geRedo(); else geUndo(); return; }
  if (mod && e.key.toLowerCase() === 'y' && !typing) { e.preventDefault(); geRedo(); return; }
  if (typing) return;
  if ((e.key === 'Delete' || e.key === 'Backspace') && GE.sel) {
    e.preventDefault();
    const { k, i } = GE.sel;
    if (k === 'pt') GE.p.pts.splice(i, 1); else if (k === 'fn') GE.p.fns.splice(i, 1); else if (k === 'poly') GE.p.polys.splice(i, 1);
    GE.sel = null; geChanged('del'); return;
  }
  if (e.key.indexOf('Arrow') === 0 && GE.sel && GE.sel.k === 'pt') {
    e.preventDefault();
    const q = GE.p.pts[GE.sel.i], st = GE.snap || 0.1;
    if (e.key === 'ArrowLeft') q.x -= st; if (e.key === 'ArrowRight') q.x += st; if (e.key === 'ArrowUp') q.y += st; if (e.key === 'ArrowDown') q.y -= st;
    q.x = Math.round(q.x * 1000) / 1000; q.y = Math.round(q.y * 1000) / 1000;
    geChanged('nudge', false);
  }
}

/* ---------- キャンバス上のポインタ操作 ---------- */
function gePointerPos(e) {
  const svg = $('#geSvg'), pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY;
  const q = pt.matrixTransform(svg.getScreenCTM().inverse()), g = GE.geom;
  let x = g.ix(q.x), y = g.iy(q.y);
  if (GE.snap) { x = Math.round(x / GE.snap) * GE.snap; y = Math.round(y / GE.snap) * GE.snap; } else { x = Math.round(x * 100) / 100; y = Math.round(y * 100) / 100; }
  return [Math.max(g.xmin, Math.min(g.xmax, x)), Math.max(g.ymin, Math.min(g.ymax, y))];
}
function geBindCanvas() {
  const svg = $('#geSvg');
  svg.addEventListener('pointerdown', (e) => {
    const h = e.target.closest && e.target.closest('[data-pt]');
    if (h) {
      const i = Number(h.dataset.pt);
      GE.sel = { k: 'pt', i }; GE.drag = { i, moved: false };
      svg.setPointerCapture(e.pointerId);
      if (GE.tab !== 'pt') { GE.tab = 'pt'; syncTabs(); } else geRenderTab();
      geRenderCanvas();
      e.preventDefault(); return;
    }
    if (GE.tool === 'point') {
      const [x, y] = gePointerPos(e);
      geAddPt(x, y); GE.tab = 'pt'; syncTabs(); geChanged('addpt');
      return;
    }
    if (GE.sel) { GE.sel = null; geRenderTab(); geRenderCanvas(); }
  });
  svg.addEventListener('pointermove', (e) => {
    if (!GE.geom) return;
    const [x, y] = gePointerPos(e);
    const rd = $('#geRead'); if (rd) rd.textContent = `x = ${geFmt(x)}　y = ${geFmt(y)}`;
    if (!GE.drag) return;
    const q = GE.p.pts[GE.drag.i]; if (!q) return;
    if (q.x !== x || q.y !== y) {
      q.x = x; q.y = y; GE.drag.moved = true;
      GE.dirty = true;
      const ix = $(`input[data-ge="pt.x"][data-i="${GE.drag.i}"]`), iy = $(`input[data-ge="pt.y"][data-i="${GE.drag.i}"]`);
      if (ix && document.activeElement !== ix) ix.value = geFmt(x);
      if (iy && document.activeElement !== iy) iy.value = geFmt(y);
      geRenderCanvas();
    }
  });
  const end = () => { if (GE.drag) { const mv = GE.drag.moved; GE.drag = null; if (mv) geChanged('drag'); } };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
}

/* ---------- 起動 ---------- */
/* o.fig: 編集する既存の図(座標平面)／o.target: 貼りつけ先 {t:'item'|'block', id} */
function openGraphEditor(o) {
  o = o || {};
  let target = o.target || (S.sel ? { t: S.sel.t, id: S.sel.id } : null);
  const holder = target ? figHolder(target) : null;
  let fig = o.fig || null, editing = false;
  if (!fig && holder && holder.fig && holder.fig.t === 'coord') { fig = holder.fig; editing = true; }
  if (o.fig && target && holder && holder.fig === o.fig) editing = true;
  GE.p = fig ? geFromFig(fig) : geDefault();
  GE.sc = fig && fig.sc ? fig.sc : 1; GE.al = fig && fig.al ? fig.al : 'right';
  GE.view = 'q'; GE.tab = 'fn'; GE.tool = 'select'; GE.sel = null; GE.target = target; GE.editing = editing;
  GE.hist = [geSnap()]; GE.hp = 0; GE.dirty = false; GE.confirm = false; GE.drag = null; GE.lastLabel = '';
  const w = bigOpen('ed ge', `
    <div class="bw-hd">
      <h2>${ICON('graph')}グラフ（関数）編集ツール</h2>
      <div class="seg sm" id="geView"><button data-ga="view:q">問題の図</button><button data-ga="view:a" data-demo="ge-view-a">解答の図</button></div>
      <div class="grp"><button class="btn ghost" id="geUndo" data-ga="undo" title="元に戻す（Ctrl+Z）">${ICON('undo')}</button><button class="btn ghost" id="geRedo" data-ga="redo" title="やり直す">${ICON('redo')}</button></div>
      <button class="bw-x" data-ga="close" title="閉じる（Esc）">${ICON('x')}</button>
    </div>
    <div class="ed-left"><div class="ed-tabs" id="geTabs"><button data-ga="tab:fn" data-demo="ge-tab-fn">グラフ</button><button data-ga="tab:pt" data-demo="ge-tab-pt">点</button><button data-ga="tab:poly">図形</button><button data-ga="tab:axis">目もり</button></div><div class="ed-tab" id="geTab"></div></div>
    <div class="ed-main">
      <div class="ed-bar"><button class="btn sm" id="geToolPt" data-ga="tool:point" data-demo="ge-tool-pt">${ICON('cursor')}クリックで点を打つ</button><span class="lab">吸着</span><div class="seg sm" id="geSnap"><button data-ga="snap:1" data-v="1">1目もり</button><button data-ga="snap:0.5" data-v="0.5">0.5</button><button data-ga="snap:0" data-v="0">なし</button></div><span class="read" id="geRead">点や線をドラッグして動かせます</span></div>
      <div class="ed-canvas" id="geCanvas"><svg id="geSvg" class="cv" xmlns="http://www.w3.org/2000/svg" font-family="'Times New Roman','Hiragino Mincho ProN','Yu Mincho',serif" font-size="15"></svg></div>
    </div>
    <div class="bw-ft" id="geFoot"></div>`, 'graph');
  Big.onKey = geKey;
  w.addEventListener('click', (e) => {
    const a = e.target.closest('[data-ga]');
    if (a) { geHandleAction(a.dataset.ga); return; }
    geOnSelectClick(e);
  });
  w.addEventListener('input', geOnInput);
  w.addEventListener('change', (e) => { if (e.target.id === 'geAl') { GE.al = e.target.value; GE.dirty = true; } });
  geBindCanvas();
  geRenderAll();
  const onResize = () => geRenderCanvas();
  window.addEventListener('resize', onResize);
  Big.onClose = () => window.removeEventListener('resize', onResize);
  requestAnimationFrame(geRenderCanvas);
}

