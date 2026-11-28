/* ================================================================
   shape_editor.js — 図形編集ツール
   三角形・四角形・円・おうぎ形などの部品／点・線分・多角形・円・おうぎ形・直角記号・角度・長さ・文字を
   クリックで描き，ドラッグで動かし，名前・塗り・破線・「解答にだけ表示」を設定して図として貼りつける。
   ================================================================ */
'use strict';

const SE = { p: null, mode: 'select', snap: 1, sel: null, draft: null, view: 'a', tab: 'parts', target: null, editing: false, sc: 0.85, al: 'right', crop: true, hist: [], hp: 0, dirty: false, lastLabel: '', lastT: 0, confirm: false, geom: null, k: 1, drag: null, nid: 1, hover: null };
const SE_NAMES = 'ABCDEFGHIJKLMNPQRSTUVWXYZ'.split('');
const SE_TYPE = { poly: '多角形', seg: '線分', circle: '円', sector: 'おうぎ形', arc: '弧', pt: '点', text: '文字', ra: '直角記号', ang: '角度', dim: '長さ' };
const SE_MODES = [
  ['select', '選択・移動', 'ふつうの操作：図形や点をクリックして選び，ドラッグで動かします。頂点の■をドラッグすると形を変えられます。'],
  ['pt', '点', 'クリックした場所に点を打ちます（名前は自動でA，B，…）。'],
  ['seg', '線分', '始点をクリック → 終点をクリック。'],
  ['poly', '多角形', '頂点を順にクリック → 最初の点をクリック（または Enter／ダブルクリック）で完成。Esc でやめます。'],
  ['circle', '円', '中心をクリック → 円周上の点をクリック。'],
  ['sector', 'おうぎ形', '中心をクリック → 半径と始めの向きをクリック → 終わりの向きをクリック。'],
  ['ra', '直角記号', '多角形の頂点をクリックすると，その角に直角の記号（┘）をつけます。'],
  ['ang', '角度', '多角形の頂点をクリックすると，その角に角度の弧をつけます（文字は右で変更）。'],
  ['dim', '長さ', '多角形の辺をクリックすると，辺の両はしをむすぶ点線の弧と長さの文字をつけます。辺以外は2点をクリックします。'],
  ['text', '文字', 'クリックした場所に文字（6cm，60° など）を書きます。'],
  ['erase', '消しゴム', '消したい図形をクリック。'],
];

/* ---------- 基本ユーティリティ ---------- */
const seDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function seSegDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
  let t = L2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}
function sePointInPoly(p, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const seRound = (v) => Math.round(v * 1000) / 1000;
/* 多角形の向き（反時計まわりなら +1）→ 長さの注記を外側に付けるための符号 */
function seOutSign(pts) { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a >= 0 ? 1 : -1; }
const seAngle = (c, p) => (Math.atan2(p[1] - c[1], p[0] - c[0]) * 180) / Math.PI;
const seNorm = (a) => ((a % 360) + 360) % 360;
const seNewId = () => 'o' + SE.nid++;
function seUsedNames() {
  const s = new Set();
  SE.p.objs.forEach((o) => { if (o.names) o.names.forEach((n) => n && s.add(n)); if (o.n) s.add(o.n); });
  return s;
}
function seNextNames(n) {
  const used = seUsedNames(), out = [];
  for (const c of SE_NAMES) { if (!used.has(c)) out.push(c); if (out.length >= n) break; }
  while (out.length < n) out.push('');
  return out;
}
const seClone = (o) => JSON.parse(JSON.stringify(o));
const seDefault = () => ({ w: 16, h: 10, u: 30, grid: false, objs: [] });

/* ---------- 形の動かし方 ---------- */
function seShift(o, dx, dy) {
  const mv = (q) => { q[0] = seRound(q[0] + dx); q[1] = seRound(q[1] + dy); };
  if (o.pts) o.pts.forEach(mv);
  ['a', 'b', 'c', 'p', 'v'].forEach((k) => { if (o[k] && Array.isArray(o[k])) mv(o[k]); });
}
function seSyncRefs(poly) {
  SE.p.objs.forEach((o) => {
    if (!o.ref || o.ref.o !== poly.id) return;
    const n = poly.pts.length, i = o.ref.i;
    if (o.t === 'ra' || o.t === 'ang') { o.v = poly.pts[i].slice(); o.a = poly.pts[(i + n - 1) % n].slice(); o.b = poly.pts[(i + 1) % n].slice(); }
    else if (o.t === 'dim') { o.a = poly.pts[i % n].slice(); o.b = poly.pts[(i + 1) % n].slice(); }
  });
}
/* 長さの弧の形（目もり単位）。図にかかれているとおりの形を使う：
   ほかの文字をよけて弧のふくらみや向きが自動で変わった分もふくむ（SE.dimG は seRenderCanvas で作る） */
function seDimGeom(o) {
  const G = SE.dimG && SE.dimG.get(o);
  if (!G) return dimGeomU(o, (SE.p && SE.p.u) || 28);
  const g = drawGeom(SE.p), back = (q) => [g.ix(q[0]), g.iy(q[1])], pts = [];
  for (let i = -8; i <= 8; i++) pts.push(back(dimArcPt(G, i / 8)));
  return { apex: back(G.apex), c: back(G.c), pts, full: G.full };
}
/* 図形の範囲（余白トリミング用） */
function seExtent(o) {
  const out = [];
  if (o.pts) o.pts.forEach((q) => out.push(q));
  ['a', 'b', 'p', 'v'].forEach((k) => { if (o[k] && Array.isArray(o[k])) out.push(o[k]); });
  if (o.t === 'circle') { out.push([o.c[0] - o.r, o.c[1] - o.r], [o.c[0] + o.r, o.c[1] + o.r]); }
  if (o.t === 'sector' || o.t === 'arc') {
    out.push(o.c);
    let a1 = o.a1; if (a1 <= o.a0) a1 += 360;
    for (let t = o.a0; t <= a1 + 0.01; t += 8) out.push([o.c[0] + o.r * Math.cos((t * Math.PI) / 180), o.c[1] + o.r * Math.sin((t * Math.PI) / 180)]);
    out.push([o.c[0] + o.r * Math.cos((a1 * Math.PI) / 180), o.c[1] + o.r * Math.sin((a1 * Math.PI) / 180)]);
  }
  if (o.t === 'text') out.push([o.p[0] - Math.max(0.8, (o.s || '').length * 0.3), o.p[1] - 0.5], [o.p[0] + Math.max(0.8, (o.s || '').length * 0.3), o.p[1] + 0.5]);
  /* 長さ：点線の弧と，その上の文字の広がり */
  if (o.t === 'dim') { const gd = seDimGeom(o); gd.pts.forEach((q) => out.push(q)); out.push([gd.c[0] - 0.9, gd.c[1] - 0.45], [gd.c[0] + 0.9, gd.c[1] + 0.45]); }
  if (o.t === 'pt') out.push([o.p[0] - 0.6, o.p[1] - 0.6], [o.p[0] + 0.6, o.p[1] + 0.6]);
  return out;
}
function seCrop(p) {
  const pts = [];
  p.objs.forEach((o) => seExtent(o).forEach((q) => pts.push(q)));
  if (!pts.length) return p;
  const minx = Math.min(...pts.map((q) => q[0])), maxx = Math.max(...pts.map((q) => q[0])), miny = Math.min(...pts.map((q) => q[1])), maxy = Math.max(...pts.map((q) => q[1]));
  const pad = 1, ox = Math.floor((minx - pad) * 2) / 2, oy = Math.floor((miny - pad) * 2) / 2;
  p.objs.forEach((o) => seShift(o, -ox, -oy));
  p.w = Math.max(3, Math.ceil((maxx + pad - ox) * 2) / 2); p.h = Math.max(3, Math.ceil((maxy + pad - oy) * 2) / 2);
  return p;
}

/* ---------- 部品（スタンプ） ---------- */
const SE_STAMPS = [
  ['tri', '△', '三角形'], ['rtri', '◿', '直角三角形'], ['iso', '▲', '二等辺三角形'], ['equi', '△', '正三角形'],
  ['rect', '▭', '長方形'], ['sq', '□', '正方形'], ['para', '▱', '平行四辺形'], ['trap', '⏢', '台形'],
  ['circ', '○', '円'], ['semi', '◗', '半円'], ['sect', '◔', 'おうぎ形'], ['par2', '≡', '平行線と直線'],
];
function seStamp(kind) {
  const nm = (n) => seNextNames(n);
  const poly = (pts, names) => ({ id: seNewId(), t: 'poly', pts, names, fill: 'none', dash: false, k: 'q' });
  const ra = (pl, i) => { const n = pl.pts.length; return { id: seNewId(), t: 'ra', v: pl.pts[i].slice(), a: pl.pts[(i + n - 1) % n].slice(), b: pl.pts[(i + 1) % n].slice(), ref: { o: pl.id, i }, k: 'q' }; };
  const out = [];
  let n, pl;
  switch (kind) {
    case 'tri': n = nm(3); out.push(poly([[3, 2], [12, 2], [7, 8]], n)); break;
    case 'rtri': n = nm(3); pl = poly([[4, 2], [12, 2], [4, 8]], [n[1], n[2], n[0]]); out.push(pl, ra(pl, 0)); break;
    case 'iso': n = nm(3); out.push(poly([[8, 8], [4, 2], [12, 2]], n)); break;
    case 'equi': n = nm(3); out.push(poly([[8, 8.06], [4.5, 2], [11.5, 2]], n)); break;
    case 'rect': n = nm(4); pl = poly([[3, 2], [13, 2], [13, 7], [3, 7]], n); out.push(pl); break;
    case 'sq': n = nm(4); out.push(poly([[5, 2], [11, 2], [11, 8], [5, 8]], n)); break;
    case 'para': n = nm(4); out.push(poly([[3, 2], [11, 2], [13, 7], [5, 7]], n)); break;
    case 'trap': n = nm(4); out.push(poly([[5, 7], [3, 2], [13, 2], [10, 7]], n)); break;
    case 'circ': out.push({ id: seNewId(), t: 'circle', c: [8, 5], r: 3.5, fill: 'none', dash: false, n: seUsedNames().has('O') ? '' : 'O', k: 'q' }); break;
    case 'semi': n = nm(2); out.push({ id: seNewId(), t: 'sector', c: [8, 3], r: 4.5, a0: 0, a1: 180, fill: 'none', k: 'q' }, { id: seNewId(), t: 'pt', p: [3.5, 3], n: n[0], pos: 'sw', k: 'q' }, { id: seNewId(), t: 'pt', p: [12.5, 3], n: n[1], pos: 'se', k: 'q' }); break;
    case 'sect': out.push({ id: seNewId(), t: 'sector', c: [4, 2], r: 7, a0: 15, a1: 95, fill: 'none', n: seUsedNames().has('O') ? '' : 'O', k: 'q' }); break;
    case 'par2': out.push({ id: seNewId(), t: 'seg', a: [2, 3], b: [14, 3], mk: 'p1', k: 'q' }, { id: seNewId(), t: 'seg', a: [2, 7], b: [14, 7], mk: 'p1', k: 'q' }, { id: seNewId(), t: 'seg', a: [4.5, 1], b: [10.5, 9], k: 'q' }); break;
  }
  return out;
}

/* ---------- 保存形式 ---------- */
function seFromFig(fig) {
  const src = seClone((fig && fig.p) || seDefault());
  const p = Object.assign(seDefault(), src);
  p.objs = (src.objs || []).map((o) => { o.id = o.id || seNewId(); return o; });
  SE.nid = 1 + p.objs.reduce((m, o) => Math.max(m, Number(String(o.id).replace(/\D/g, '')) || 0), 0);
  return p;
}
function seToFig(crop) {
  const p = seClone(SE.p);
  if (crop) seCrop(p);
  return { t: 'draw', p, sc: SE.sc, al: SE.al };
}

/* ---------- 履歴 ---------- */
const seSnap = () => JSON.stringify(SE.p);
function seChanged(label, noProps) {
  SE.dirty = true;
  const s = seSnap(), now = Date.now();
  if (SE.hist[SE.hp] !== s) {
    if (label && label === SE.lastLabel && now - SE.lastT < 900 && SE.hp === SE.hist.length - 1 && SE.hp > 0) SE.hist[SE.hp] = s;
    else { SE.hist = SE.hist.slice(0, SE.hp + 1); SE.hist.push(s); SE.hp = SE.hist.length - 1; }
    SE.lastLabel = label || ''; SE.lastT = now;
  }
  seRenderCanvas(); seUpdateBar();
  if (!noProps) seRenderTab();
}
function seUndo() { if (SE.hp > 0) { SE.hp--; SE.p = JSON.parse(SE.hist[SE.hp]); SE.sel = null; SE.draft = null; seRenderAll(); } }
function seRedo() { if (SE.hp < SE.hist.length - 1) { SE.hp++; SE.p = JSON.parse(SE.hist[SE.hp]); SE.sel = null; SE.draft = null; seRenderAll(); } }

/* ---------- 当たり判定・ハンドル ---------- */
function seHit(o, p, tol) {
  switch (o.t) {
    case 'pt': return seDist(p, o.p) < tol * 1.4;
    case 'text': return Math.abs(p[0] - o.p[0]) < Math.max(0.8, (o.s || '').length * 0.32) && Math.abs(p[1] - o.p[1]) < 0.6;
    case 'seg': return seSegDist(p, o.a, o.b) < tol;
    case 'poly': {
      const n = o.pts.length;
      for (let i = 0; i < n; i++) if (seSegDist(p, o.pts[i], o.pts[(i + 1) % n]) < tol) return true;
      return o.fill && o.fill !== 'none' && sePointInPoly(p, o.pts);
    }
    case 'circle': { const d = seDist(p, o.c); return Math.abs(d - o.r) < tol || (o.fill && o.fill !== 'none' && d < o.r); }
    case 'sector': case 'arc': {
      const d = seDist(p, o.c), a = seNorm(seAngle(o.c, p)), a0 = seNorm(o.a0);
      let span = seNorm(o.a1 - o.a0); if (span === 0) span = 360;
      const inAng = seNorm(a - a0) <= span;
      if (inAng && Math.abs(d - o.r) < tol) return true;
      if (o.t === 'sector') {
        const s0 = [o.c[0] + o.r * Math.cos((o.a0 * Math.PI) / 180), o.c[1] + o.r * Math.sin((o.a0 * Math.PI) / 180)], s1 = [o.c[0] + o.r * Math.cos((o.a1 * Math.PI) / 180), o.c[1] + o.r * Math.sin((o.a1 * Math.PI) / 180)];
        if (seSegDist(p, o.c, s0) < tol || seSegDist(p, o.c, s1) < tol) return true;
        return o.fill && o.fill !== 'none' && inAng && d < o.r;
      }
      return false;
    }
    case 'ra': case 'ang': return seDist(p, o.v) < tol * 2;
    case 'dim': {
      /* 点線の弧か，その文字の近く */
      const gd = seDimGeom(o);
      for (let i = 0; i + 1 < gd.pts.length; i++) if (seSegDist(p, gd.pts[i], gd.pts[i + 1]) < tol * 1.3) return true;
      return seDist(p, gd.c) < tol * 2;
    }
  }
  return false;
}
function seHandles(o) {
  const h = [];
  switch (o.t) {
    case 'poly': o.pts.forEach((q, i) => h.push({ k: 'v', i, x: q[0], y: q[1] })); break;
    case 'seg': h.push({ k: 'a', x: o.a[0], y: o.a[1] }, { k: 'b', x: o.b[0], y: o.b[1] }); break;
    case 'circle': h.push({ k: 'c', x: o.c[0], y: o.c[1] }, { k: 'r', x: o.c[0] + o.r, y: o.c[1] }); break;
    case 'sector': case 'arc': h.push({ k: 'c', x: o.c[0], y: o.c[1] }, { k: 's', x: o.c[0] + o.r * Math.cos((o.a0 * Math.PI) / 180), y: o.c[1] + o.r * Math.sin((o.a0 * Math.PI) / 180) }, { k: 'e', x: o.c[0] + o.r * Math.cos((o.a1 * Math.PI) / 180), y: o.c[1] + o.r * Math.sin((o.a1 * Math.PI) / 180) }); break;
    case 'pt': case 'text': h.push({ k: 'p', x: o.p[0], y: o.p[1] }); break;
    case 'dim': {
      if (!o.ref) h.push({ k: 'a', x: o.a[0], y: o.a[1] }, { k: 'b', x: o.b[0], y: o.b[1] });
      const gd = seDimGeom(o);
      h.push({ k: 'off', x: gd.apex[0], y: gd.apex[1] });
      break;
    }
  }
  return h;
}
function seApplyHandle(o, hk, i, pos, raw) {
  switch (hk) {
    case 'v': o.pts[i] = pos.slice(); seSyncRefs(o); break;
    case 'a': o.a = pos.slice(); break;
    case 'b': o.b = pos.slice(); break;
    case 'p': o.p = pos.slice(); break;
    case 'c': { const dx = pos[0] - o.c[0], dy = pos[1] - o.c[1]; o.c = pos.slice(); void dx; void dy; break; }
    case 'r': o.r = Math.max(0.25, seRound(seDist(o.c, pos))); break;
    case 's': o.r = Math.max(0.25, seRound(seDist(o.c, raw))); o.a0 = Math.round(seNorm(seAngle(o.c, raw))); break;
    case 'e': o.a1 = Math.round(seNorm(seAngle(o.c, raw))); break;
    case 'off': {
      /* 弧のふくらみ：線分からのきょり（a→b の右側が正）。反対側へ引くと弧の向きが変わる */
      const dx = o.b[0] - o.a[0], dy = o.b[1] - o.a[1], L = Math.hypot(dx, dy) || 1, nx = dy / L, ny = -dx / L;
      const mx = (o.a[0] + o.b[0]) / 2, my = (o.a[1] + o.b[1]) / 2, v = seRound((raw[0] - mx) * nx + (raw[1] - my) * ny);
      o.off = Math.abs(v) < 0.1 ? (v < 0 ? -0.1 : 0.1) : v; o.fix = true;
      break;
    }
  }
}

/* ---------- ポインタ→座標 ---------- */
function seRawPos(e) {
  const svg = $('#seSvg'), pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY;
  const q = pt.matrixTransform(svg.getScreenCTM().inverse()), g = SE.geom;
  return [g.ix(q.x), g.iy(q.y)];
}
function seSnapPos(raw) {
  const g = SE.geom;
  let x = raw[0], y = raw[1];
  if (SE.snap) { x = Math.round(x / SE.snap) * SE.snap; y = Math.round(y / SE.snap) * SE.snap; } else { x = seRound(x); y = seRound(y); }
  return [Math.max(0, Math.min(g.w, seRound(x))), Math.max(0, Math.min(g.h, seRound(y)))];
}
const seTol = () => 9 / (SE.geom.u * SE.k);

/* ---------- キャンバスの描画 ---------- */
function seHighlight(o, g) {
  const X = g.X, Y = g.Y, c = 'rgba(43,107,230,.28)', sw = 7;
  switch (o.t) {
    case 'poly': return plg(o.pts.map((q) => [X(q[0]), Y(q[1])]), { c, w: sw, f: 'none' });
    case 'seg': return ln(X(o.a[0]), Y(o.a[1]), X(o.b[0]), Y(o.b[1]), { c, w: sw });
    case 'circle': return cir(X(o.c[0]), Y(o.c[1]), o.r * g.u, { c, w: sw });
    case 'sector': case 'arc': {
      const R = o.r * g.u, cx = X(o.c[0]), cy = Y(o.c[1]); let a1 = o.a1; if (a1 <= o.a0) a1 += 360;
      const x0 = cx + R * Math.cos((o.a0 * Math.PI) / 180), y0 = cy - R * Math.sin((o.a0 * Math.PI) / 180);
      return pth(`M${fx(x0)} ${fx(y0)}` + mArc(cx, cy, R, o.a0, a1, false) + (o.t === 'sector' ? `L${fx(cx)} ${fx(cy)}Z` : ''), { c, w: sw });
    }
    case 'pt': return cir(X(o.p[0]), Y(o.p[1]), 9, { c, w: 4 });
    case 'text': return `<rect x="${fx(X(o.p[0]) - Math.max(20, (o.s || '').length * 8))}" y="${fx(Y(o.p[1]) - 14)}" width="${fx(Math.max(40, (o.s || '').length * 16))}" height="24" rx="5" fill="none" stroke="${c}" stroke-width="4"/>`;
    case 'ra': case 'ang': return cir(X(o.v[0]), Y(o.v[1]), 12, { c, w: 4 });
    case 'dim': {
      const gd = seDimGeom(o);
      return pth('M' + gd.pts.map((q) => fx(X(q[0])) + ' ' + fx(Y(q[1]))).join('L'), { c, w: sw });
    }
  }
  return '';
}
function seDraftSVG(g) {
  const d = SE.draft;
  if (!d) return '';
  const X = g.X, Y = g.Y, st = { c: '#2b6be6', w: 1.8, d: '5 4' };
  let s = '';
  if (d.t === 'seg') s += ln(X(d.a[0]), Y(d.a[1]), X(d.b[0]), Y(d.b[1]), st) + cir(X(d.a[0]), Y(d.a[1]), 4, { f: '#2b6be6', c: '#2b6be6' });
  else if (d.t === 'poly') {
    const pts = d.pts.concat(d.cur ? [d.cur] : []);
    s += pth('M' + pts.map((q) => fx(X(q[0])) + ' ' + fx(Y(q[1]))).join('L'), st);
    d.pts.forEach((q, i) => { s += cir(X(q[0]), Y(q[1]), i === 0 ? 6 : 4, { f: i === 0 ? '#fff' : '#2b6be6', c: '#2b6be6', w: 2 }); });
  } else if (d.t === 'circle') s += cir(X(d.c[0]), Y(d.c[1]), seDist(d.c, d.cur || d.c) * g.u, st) + cir(X(d.c[0]), Y(d.c[1]), 4, { f: '#2b6be6', c: '#2b6be6' });
  else if (d.t === 'sector') {
    s += cir(X(d.c[0]), Y(d.c[1]), 4, { f: '#2b6be6', c: '#2b6be6' });
    if (d.r) {
      const R = d.r * g.u, cx = X(d.c[0]), cy = Y(d.c[1]);
      s += ln(cx, cy, cx + R * Math.cos((d.a0 * Math.PI) / 180), cy - R * Math.sin((d.a0 * Math.PI) / 180), st);
      if (d.cur) { let a1 = seNorm(seAngle(d.c, d.cur)); if (a1 <= d.a0) a1 += 360; s += pth(`M${fx(cx + R * Math.cos((d.a0 * Math.PI) / 180))} ${fx(cy - R * Math.sin((d.a0 * Math.PI) / 180))}` + mArc(cx, cy, R, d.a0, a1, false) + `L${fx(cx)} ${fx(cy)}`, st); }
    } else if (d.cur) s += ln(X(d.c[0]), Y(d.c[1]), X(d.cur[0]), Y(d.cur[1]), st);
  } else if (d.t === 'dim') s += ln(X(d.a[0]), Y(d.a[1]), X((d.cur || d.a)[0]), Y((d.cur || d.a)[1]), st);
  return s;
}
function seView() {
  const p = seClone(SE.p);
  if (SE.view === 'q') p.objs = p.objs.filter((o) => o.k !== 'a');
  return p;
}
function seRenderCanvas() {
  const svg = $('#seSvg'), box = $('#seCanvas');
  if (!svg || !box) return;
  const p = seView(), r = FIG.draw.draw(p, true), g = drawGeom(SE.p);
  /* 長さの弧の実際の形（当たり判定・つまみ・強調表示で使う） */
  SE.dimG = drawNotes(SE.p, true, g).dimG;
  let ov = '';
  if (SE.snap) {
    const st = SE.snap;
    for (let x = 0; x <= g.w + 1e-9; x += st) for (let y = 0; y <= g.h + 1e-9; y += st) ov += `<circle cx="${fx(g.X(x))}" cy="${fx(g.Y(y))}" r="${st === 1 ? 1.4 : 1}" fill="#9aa6c2" opacity="${st === 1 ? 0.55 : 0.4}"/>`;
  }
  ov = `<g pointer-events="none">${ov}</g>`;
  const o = SE.sel !== null ? SE.p.objs[SE.sel] : null;
  let hi = '';
  if (o && !(SE.view === 'q' && o.k === 'a')) {
    hi = seHighlight(o, g);
    seHandles(o).forEach((h) => { hi += `<rect x="${fx(g.X(h.x) - 5)}" y="${fx(g.Y(h.y) - 5)}" width="10" height="10" rx="2" fill="#fff" stroke="#2b6be6" stroke-width="2"/>`; });
  }
  if (SE.hover !== null && SE.hover !== SE.sel && SE.mode === 'erase' && SE.p.objs[SE.hover]) hi += seHighlight(SE.p.objs[SE.hover], g).replace(/rgba\(43,107,230,\.28\)/g, 'rgba(220,50,50,.4)');
  svg.setAttribute('viewBox', `0 0 ${fx(g.W)} ${fx(g.H)}`);
  svg.innerHTML = `<rect x="0" y="0" width="${fx(g.W)}" height="${fx(g.H)}" fill="#fff"/><rect x="${fx(g.m)}" y="${fx(g.m)}" width="${fx(g.w * g.u)}" height="${fx(g.h * g.u)}" fill="none" stroke="#dfe4ee" stroke-dasharray="4 4"/>` + ov + r.body.replace(/^<defs>/, '<defs>') + `<g pointer-events="none">${hi}${seDraftSVG(g)}</g>`;
  const k = Math.max(0.3, Math.min((box.clientWidth - 40) / g.W, (box.clientHeight - 40) / g.H, 2.2));
  svg.setAttribute('width', Math.round(g.W * k)); svg.setAttribute('height', Math.round(g.H * k));
  SE.geom = g; SE.k = k;
  let hint = box.querySelector('.hint');
  const empty = !SE.p.objs.length;
  if (empty && !hint) { hint = el('div', 'hint'); hint.innerHTML = '左の「部品」を押すか，上のツールで描いてみましょう<br><small>例：「多角形」→ 頂点を順にクリック → 最初の点をクリックで完成</small>'; box.appendChild(hint); }
  if (!empty && hint) hint.remove();
  box.dataset.mode = SE.mode;
}
function seUpdateBar() {
  $$('#seModes button').forEach((b) => b.classList.toggle('on', b.dataset.sa === 'mode:' + SE.mode));
  $$('#seSnap button').forEach((b) => b.classList.toggle('on', Number(b.dataset.v) === SE.snap));
  $$('#seView button').forEach((b) => b.classList.toggle('on', b.dataset.sa === 'view:' + SE.view));
  const m = SE_MODES.find((x) => x[0] === SE.mode), hn = $('#seHint');
  if (hn && m) hn.textContent = m[2];
  const u = $('#seUndo'), r = $('#seRedo');
  if (u) u.disabled = SE.hp <= 0;
  if (r) r.disabled = SE.hp >= SE.hist.length - 1;
}

/* ---------- 左のパネル ---------- */
const seLabel = (o) => {
  const ex = o.t === 'poly' ? (o.names || []).join('') : o.t === 'pt' || o.t === 'circle' ? o.n : (o.t === 'text' || o.t === 'ang' || o.t === 'dim') ? o.s : '';
  return SE_TYPE[o.t] + (ex ? '　' + ex : '');
};
function sePropsHTML(o, i) {
  const sel = (f, opts, v) => `<select data-sp="${f}">${opts.map(([val, n]) => `<option value="${val}"${String(v) === String(val) ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
  const num = (f, lab, v, w) => `<label>${lab}<input data-sp="${f}" value="${seRound(v === undefined ? 0 : v)}" style="width:${w || 66}px"></label>`;
  const fillSel = sel('fill', [['none', 'なし'], ['soft', 'うすい色'], ['gray', 'こい色'], ['hatch', '斜線'], ['white', '白ぬき']], o.fill || 'none');
  let h = `<div class="se-prop"><div class="row2" style="grid-template-columns:1fr 1fr">`;
  h += `<label>表示${sel('k', [['q', '問題にも表示'], ['a', '解答にだけ表示']], o.k || 'q')}</label>`;
  if (o.t === 'poly') {
    h += `<label>塗り${fillSel}</label></div><div class="row2" style="grid-template-columns:1fr 1fr"><label>頂点の名前（, 区切り）<input data-sp="names" value="${esc((o.names || []).join(','))}" placeholder="A,B,C"></label><label>線${sel('dash', [['0', '実線'], ['1', '破線']], o.dash ? 1 : 0)}</label></div>`;
    h += `<h5>頂点の座標</h5><div class="se-vs">${o.pts.map((q, j) => `<span>${esc((o.names || [])[j] || j + 1)}</span><input data-sp="vx.${j}" value="${seRound(q[0])}"><input data-sp="vy.${j}" value="${seRound(q[1])}">`).join('')}</div>`;
  } else if (o.t === 'seg') {
    h += `<label>線${sel('dash', [['0', '実線'], ['1', '破線']], o.dash ? 1 : 0)}</label></div><div class="row2" style="grid-template-columns:1fr 1fr"><label>矢印${sel('arrow', [['', 'なし'], ['end', '終点に'], ['both', '両端に']], o.arrow || '')}</label><label>目印${sel('mk', [['', 'なし'], ['t1', '等しい長さ ｜'], ['t2', '等しい長さ ｜｜'], ['t3', '等しい長さ ｜｜｜'], ['p1', '平行 ›'], ['p2', '平行 ››']], o.mk || '')}</label></div>`;
    h += `<div class="row2"><label>始点 x,y<span><input data-sp="ax" value="${seRound(o.a[0])}" style="width:56px"> <input data-sp="ay" value="${seRound(o.a[1])}" style="width:56px"></span></label><label>終点 x,y<span><input data-sp="bx" value="${seRound(o.b[0])}" style="width:56px"> <input data-sp="by" value="${seRound(o.b[1])}" style="width:56px"></span></label></div>`;
  } else if (o.t === 'circle') {
    h += `<label>塗り${fillSel}</label></div><div class="row2"><label>中心の名前<input data-sp="n" value="${esc(o.n || '')}" placeholder="O"></label><label>線${sel('dash', [['0', '実線'], ['1', '破線']], o.dash ? 1 : 0)}</label></div><div class="row2">${num('cx', '中心 x', o.c[0])}${num('cy', '中心 y', o.c[1])}${num('r', '半径', o.r)}</div>`;
  } else if (o.t === 'sector' || o.t === 'arc') {
    h += (o.t === 'sector' ? `<label>塗り${fillSel}</label>` : `<label>線${sel('dash', [['0', '実線'], ['1', '破線']], o.dash ? 1 : 0)}</label>`) + `</div><div class="row2"><label>中心の名前<input data-sp="n" value="${esc(o.n || '')}" placeholder="O"></label></div><div class="row2">${num('cx', '中心 x', o.c[0])}${num('cy', '中心 y', o.c[1])}${num('r', '半径', o.r)}${num('a0', '始めの角(°)', o.a0)}${num('a1', '終わりの角(°)', o.a1)}</div><p class="note">角度は右向きが0°，反時計まわりに増えます。</p>`;
  } else if (o.t === 'pt') {
    h += `<label>名前<input data-sp="n" value="${esc(o.n || '')}"></label></div><div class="row2"><label>名前の位置${sel('pos', [['auto', 'おまかせ'], ['n', '上'], ['s', '下'], ['e', '右'], ['w', '左'], ['ne', '右上'], ['nw', '左上'], ['se', '右下'], ['sw', '左下']].concat(typeof o.pos === 'number' ? [[String(o.pos), 'すきま（自動で決めた向き）']] : []), o.pos || 'auto')}</label><label>●（点の印）${sel('dot', [['auto', 'おまかせ'], ['1', 'かく'], ['0', 'かかない']], o.dot === true ? '1' : o.dot === false ? '0' : 'auto')}</label></div><div class="row2">${num('px', 'x', o.p[0])}${num('py', 'y', o.p[1])}</div><p class="note">●は「おまかせ」のとき，頂点や線が交わる点にはかきません（辺の途中の点・線にのっていない点・円の中心にはかきます）。</p>`;
  } else if (o.t === 'text') {
    h += `<label>大きさ${sel('sz', [['12', '小'], ['15', '中'], ['19', '大'], ['24', '特大']], o.sz || 15)}</label></div><div class="row2" style="grid-template-columns:1fr"><label>文字（普通の文字で）<input data-sp="s" value="${esc(o.s || '')}" id="seTextIn"></label></div><div class="row2">${num('px', 'x', o.p[0])}${num('py', 'y', o.p[1])}</div>`;
  } else if (o.t === 'ang') {
    h += `<label>弧の半径<input data-sp="r" value="${seRound(o.r || 0.9)}" style="width:60px"></label></div><div class="row2" style="grid-template-columns:1fr"><label>角度の文字（例：60° ，x°）<input data-sp="s" value="${esc(o.s || '')}" id="seTextIn"></label></div>`;
  } else if (o.t === 'dim') {
    h += `<label>弧のふくらみ<input data-sp="off" value="${seRound(o.off === undefined ? 0.7 : o.off)}" style="width:60px"></label></div><div class="row2" style="grid-template-columns:1fr"><label>弧の置き方${sel('fix', [['0', 'おまかせ（ほかの文字や線をよける）'], ['1', 'この向き・ふくらみに固定']], o.fix ? 1 : 0)}</label></div><div class="row2" style="grid-template-columns:1fr"><label>長さの文字（例：5cm，x cm）<input data-sp="s" value="${esc(o.s || '')}" id="seTextIn"></label></div><p class="note">線分の両はしを点線の弧でむすび，まん中に長さを書きます。弧のまん中の■をドラッグするか，ふくらみの数（＋と−で向き）を変えると，その位置に固定されます。</p>`;
  } else h += '</div>';
  h += `<div class="acts" style="margin-top:8px"><button class="btn sm" data-sa="dup">${ICON('copy')}複製</button><button class="btn sm danger" data-sa="del:${i}">${ICON('trash')}削除</button></div></div>`;
  return h;
}
function seRenderTab() {
  const host = $('#seTab');
  if (!host) return;
  let h = '';
  if (SE.tab === 'parts') {
    h += `<h5>部品をおく（あとで自由に変形できます）</h5><div class="se-stamps">${SE_STAMPS.map(([k, g, n]) => `<button class="btn" data-sa="stamp:${k}" data-demo="se-stamp-${k}"><span class="sg">${g}</span>${n}</button>`).join('')}</div>`;
    h += `<p class="note">部品をおいたあと，上のツールで「直角記号」「角度」「長さ」「文字」を加えられます。頂点の■をドラッグすると形が変わります。</p>`;
  } else if (SE.tab === 'list') {
    h += `<h5>図形の一覧（クリックで選択）</h5>`;
    h += SE.p.objs.length ? `<div class="se-list">${SE.p.objs.map((o, i) => `<div class="se-row${SE.sel === i ? ' on' : ''}" data-sa="sel:${i}"><span class="tt">${esc(seLabel(o))}</span>${o.k === 'a' ? '<em>解答のみ</em>' : ''}<button class="gc-x" data-sa="del:${i}" title="削除">✕</button></div>`).join('')}</div>` : '<p class="note">まだ図形がありません。</p>';
    if (SE.sel !== null && SE.p.objs[SE.sel]) h += `<h5>選んだ図形の設定：${esc(seLabel(SE.p.objs[SE.sel]))}</h5>` + sePropsHTML(SE.p.objs[SE.sel], SE.sel);
  } else {
    const P = SE.p;
    h += `<h5>キャンバスの大きさ（目もり）</h5><div class="row2"><label>幅<input data-sp="cw" value="${P.w}"></label><label>高さ<input data-sp="ch" value="${P.h}"></label></div>
      <h5>1目もりの大きさ</h5><input type="range" min="18" max="46" value="${P.u}" data-sp="cu" style="width:100%">
      <label class="tgl"><input type="checkbox" data-sp="cgrid"${P.grid ? ' checked' : ''}>印刷する図に方眼も入れる</label>
      <div class="ed-btns" style="margin-top:8px"><button class="btn" data-sa="cropnow">${ICON('fit')}今すぐ余白をつめる</button></div>
      <label class="tgl"><input type="checkbox" data-sp="ccrop"${SE.crop ? ' checked' : ''}>貼りつけるとき余白を自動でつめる</label>`;
  }
  host.innerHTML = h;
}
function seRenderAll() { seRenderCanvas(); seUpdateBar(); $$('#seTabs button').forEach((b) => b.classList.toggle('on', b.dataset.sa === 'tab:' + SE.tab)); seRenderTab(); seRenderFoot(); }
function seRenderFoot() {
  const host = $('#seFoot');
  if (!host) return;
  if (SE.confirm) { host.innerHTML = `<div class="ed-confirm">変更があります。貼りつけずに閉じますか？<button class="btn sm" data-sa="forceclose">破棄して閉じる</button><button class="btn sm" data-sa="keep">編集を続ける</button></div>`; return; }
  const lab = figTargetLabel(SE.target);
  host.innerHTML = `<div class="ft-l ed-ft-opts"><label>図の大きさ</label><input type="range" id="seSc" min="0.4" max="1.6" step="0.05" value="${SE.sc}"><label>位置</label><select id="seAl"><option value="right"${SE.al === 'right' ? ' selected' : ''}>問題文の右</option><option value="c"${SE.al === 'c' ? ' selected' : ''}>中央（下）</option><option value="left"${SE.al === 'left' ? ' selected' : ''}>問題文の左</option></select></div>
    <div class="ft-r"><button class="btn" data-sa="close">キャンセル</button>
    ${SE.editing ? `<button class="btn pri lg" data-sa="paste:update" data-demo="se-paste">この図を更新（${esc(lab)}）</button>` : `${lab ? `<button class="btn" data-sa="paste:new">新しい問題として追加</button><button class="btn pri lg" data-sa="paste:target" data-demo="se-paste">${esc(lab)} にはりつける</button>` : `<button class="btn pri lg" data-sa="paste:new" data-demo="se-paste">${ICON('plus')}図つきの問題として追加</button>`}`}</div>`;
}

/* ---------- 操作 ---------- */
function seClose(force) {
  if (SE.dirty && !force) { SE.confirm = true; seRenderFoot(); return; }
  bigClose();
}
function sePaste(mode) {
  if (!SE.p.objs.length) { toast('図形がまだありません'); return; }
  const fig = seToFig(SE.crop);
  const target = (mode === 'update' || mode === 'target') && SE.target ? SE.target : null;
  const r = attachFigure(fig, target, '右の図について，次の問いに答えなさい。');
  bigClose();
  toast(r === 'replace' ? '図を更新しました' : '図つきの問題を追加しました。問題文と答えを書き換えてください', { undo: true });
}
function seAddObjs(list) {
  list.forEach((o) => SE.p.objs.push(o));
  SE.sel = SE.p.objs.length - 1;
  while (SE.sel > 0 && (SE.p.objs[SE.sel].t === 'ra' || SE.p.objs[SE.sel].t === 'ang')) SE.sel--;
}
function seHandleAction(a) {
  const [act, arg] = a.split(':');
  const i = Number(arg);
  switch (act) {
    case 'close': seClose(false); break;
    case 'forceclose': seClose(true); break;
    case 'keep': SE.confirm = false; seRenderFoot(); break;
    case 'undo': seUndo(); break;
    case 'redo': seRedo(); break;
    case 'tab': SE.tab = arg; seRenderAll(); break;
    case 'view': SE.view = arg; seUpdateBar(); seRenderCanvas(); break;
    case 'mode': SE.mode = arg; SE.draft = null; if (arg !== 'select') SE.sel = SE.sel; seUpdateBar(); seRenderCanvas(); break;
    case 'snap': SE.snap = Number(arg); seUpdateBar(); seRenderCanvas(); break;
    case 'stamp': seAddObjs(seStamp(arg)); SE.tab = 'list'; SE.mode = 'select'; $$('#seTabs button').forEach((b) => b.classList.toggle('on', b.dataset.sa === 'tab:list')); seChanged('stamp'); break;
    case 'sel': SE.sel = i; seRenderTab(); seRenderCanvas(); break;
    case 'del': seDelete(i); break;
    case 'dup': { const o = SE.p.objs[SE.sel]; if (!o || o.ref) break; const c = seClone(o); c.id = seNewId(); seShift(c, 1, -1); if (c.names) c.names = c.names.map(() => ''); if (c.n) c.n = ''; SE.p.objs.push(c); SE.sel = SE.p.objs.length - 1; seChanged('dup'); break; }
    case 'cropnow': { seCrop(SE.p); SE.p.objs.forEach((o) => { if (o.t === 'poly') seSyncRefs(o); }); seChanged('crop'); break; }
    case 'paste': sePaste(arg); break;
  }
}
function seDelete(i) {
  const o = SE.p.objs[i];
  if (!o) return;
  SE.p.objs = SE.p.objs.filter((x, j) => j !== i && !(x.ref && x.ref.o === o.id));
  SE.sel = null;
  seChanged('del');
}
function seOnInput(e) {
  const t = e.target;
  if (t.id === 'seSc') { SE.sc = parseFloat(t.value) || 1; SE.dirty = true; return; }
  const f = t.dataset.sp;
  if (!f) return;
  const P = SE.p, isChk = t.type === 'checkbox', val = isChk ? t.checked : t.value;
  if (f === 'cw' || f === 'ch') { const v = geNum(val); if (v === null || v < 3 || v > 40) { t.classList.add('bad'); return; } t.classList.remove('bad'); if (f === 'cw') P.w = v; else P.h = v; seChanged('canvas', true); return; }
  if (f === 'cu') { P.u = Number(val); seChanged('canvas', true); return; }
  if (f === 'cgrid') { P.grid = val; seChanged('canvas', true); return; }
  if (f === 'ccrop') { SE.crop = val; return; }
  const o = SE.sel !== null ? P.objs[SE.sel] : null;
  if (!o) return;
  let structural = false;
  const numf = (key, set) => { const v = geNum(val); if (v === null) { t.classList.add('bad'); return false; } t.classList.remove('bad'); set(v); return true; };
  if (f === 'names') o.names = String(val).split(/[,、\s]+/).map((x) => x.trim());
  else if (f === 'fill') o.fill = val;
  else if (f === 'k') { o.k = val; structural = true; }
  else if (f === 'dash') o.dash = val === '1';
  else if (f === 'arrow') o.arrow = val;
  else if (f === 'mk') o.mk = val;
  else if (f === 'pos') o.pos = /^-?\d+(\.\d+)?$/.test(val) ? Number(val) : val;
  else if (f === 'dot') { if (val === 'auto') delete o.dot; else o.dot = val === '1'; }
  else if (f === 'n') o.n = val;
  else if (f === 's') o.s = val;
  else if (f === 'sz') o.sz = Number(val);
  else if (/^v[xy]\.\d+$/.test(f)) { const [ax, j] = f.split('.'); if (!numf(f, (v) => { o.pts[Number(j)][ax === 'vx' ? 0 : 1] = v; })) return; seSyncRefs(o); }
  else if (f === 'ax' || f === 'ay' || f === 'bx' || f === 'by') { if (!numf(f, (v) => { o[f[0]][f[1] === 'x' ? 0 : 1] = v; })) return; }
  else if (f === 'cx' || f === 'cy') { if (!numf(f, (v) => { o.c[f === 'cx' ? 0 : 1] = v; })) return; }
  else if (f === 'px' || f === 'py') { if (!numf(f, (v) => { o.p[f === 'px' ? 0 : 1] = v; })) return; }
  else if (f === 'r') { if (!numf(f, (v) => { o.r = Math.max(0.1, v); })) return; }
  else if (f === 'a0') { if (!numf(f, (v) => { o.a0 = v; })) return; }
  else if (f === 'a1') { if (!numf(f, (v) => { o.a1 = v; })) return; }
  else if (f === 'off') { if (!numf(f, (v) => { o.off = v; o.fix = true; })) return; const fx2 = $('#seTab [data-sp="fix"]'); if (fx2) fx2.value = '1'; }
  else if (f === 'fix') { if (val === '1') o.fix = true; else delete o.fix; structural = true; }
  seChanged(`in:${f}:${SE.sel}`, !structural);
  if (structural) { const l = $('#seTab'); void l; }
}

/* 文字入力欄へフォーカス（クリック直後のフォーカス移動に負けないよう少し待つ） */
function seFocusText() { setTimeout(() => { const ti = $('#seTextIn'); if (ti) { ti.focus(); ti.select(); } }, 40); }

/* ---------- ポインタ操作 ---------- */
function seFindVertex(raw, tol) {
  let best = null, bd = tol * 2.2;
  SE.p.objs.forEach((o, oi) => {
    if (o.t !== 'poly' || (SE.view === 'q' && o.k === 'a')) return;
    o.pts.forEach((q, i) => { const d = seDist(raw, q); if (d < bd) { bd = d; best = { o, oi, i }; } });
  });
  return best;
}
function seFindEdge(raw, tol) {
  let best = null, bd = tol * 1.8;
  SE.p.objs.forEach((o, oi) => {
    if (o.t !== 'poly' || (SE.view === 'q' && o.k === 'a')) return;
    const n = o.pts.length;
    for (let i = 0; i < n; i++) { const d = seSegDist(raw, o.pts[i], o.pts[(i + 1) % n]); if (d < bd) { bd = d; best = { o, oi, i }; } }
  });
  return best;
}
function seTopHit(raw, tol) {
  for (let i = SE.p.objs.length - 1; i >= 0; i--) {
    const o = SE.p.objs[i];
    if (SE.view === 'q' && o.k === 'a') continue;
    if (seHit(o, raw, tol)) return i;
  }
  return -1;
}
function seFinishPoly() {
  const d = SE.draft;
  if (!d || d.pts.length < 3) { SE.draft = null; seRenderCanvas(); return; }
  const names = seNextNames(d.pts.length);
  SE.p.objs.push({ id: seNewId(), t: 'poly', pts: d.pts.map((q) => q.slice()), names, fill: 'none', dash: false, k: 'q' });
  SE.sel = SE.p.objs.length - 1; SE.draft = null; SE.mode = 'select'; seChanged('poly');
  seUpdateBar();
}
function seBindCanvas() {
  const svg = $('#seSvg');
  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const raw = seRawPos(e), pos = seSnapPos(raw), tol = seTol(), P = SE.p;
    const g = SE.geom;
    if (SE.mode === 'select') {
      const sel = SE.sel !== null ? P.objs[SE.sel] : null;
      if (sel) {
        for (const h of seHandles(sel)) {
          if (seDist([g.X(h.x), g.Y(h.y)], [g.X(raw[0]), g.Y(raw[1])]) < 11 / SE.k) {
            SE.drag = { kind: 'handle', h, moved: false }; svg.setPointerCapture(e.pointerId); e.preventDefault(); return;
          }
        }
      }
      const hit = seTopHit(raw, tol);
      if (hit >= 0) {
        SE.sel = hit;
        const o = P.objs[hit];
        SE.drag = { kind: 'body', start: pos.slice(), orig: seClone(o), moved: false };
        svg.setPointerCapture(e.pointerId);
        if (SE.tab !== 'list') { SE.tab = 'list'; $$('#seTabs button').forEach((b) => b.classList.toggle('on', b.dataset.sa === 'tab:list')); }
        seRenderTab(); seRenderCanvas(); e.preventDefault(); return;
      }
      if (SE.sel !== null) { SE.sel = null; seRenderTab(); seRenderCanvas(); }
      return;
    }
    if (SE.mode === 'pt') { P.objs.push({ id: seNewId(), t: 'pt', p: pos, n: seNextNames(1)[0], pos: 'auto', k: 'q' }); SE.sel = P.objs.length - 1; seChanged('pt'); return; }
    if (SE.mode === 'seg') {
      if (!SE.draft) { SE.draft = { t: 'seg', a: pos, b: pos }; seRenderCanvas(); return; }
      if (seDist(SE.draft.a, pos) > 0.01) { P.objs.push({ id: seNewId(), t: 'seg', a: SE.draft.a, b: pos, k: 'q' }); SE.sel = P.objs.length - 1; SE.draft = null; seChanged('seg'); } return;
    }
    if (SE.mode === 'poly') {
      if (!SE.draft) { SE.draft = { t: 'poly', pts: [pos], cur: pos }; seRenderCanvas(); return; }
      const d = SE.draft;
      if (d.pts.length >= 3 && seDist(d.pts[0], pos) < Math.max(tol * 1.6, 0.35)) { seFinishPoly(); return; }
      if (seDist(d.pts[d.pts.length - 1], pos) > 0.01) d.pts.push(pos);
      seRenderCanvas(); return;
    }
    if (SE.mode === 'circle') {
      if (!SE.draft) { SE.draft = { t: 'circle', c: pos, cur: pos }; seRenderCanvas(); return; }
      const r = seRound(seDist(SE.draft.c, pos));
      if (r >= 0.25) { P.objs.push({ id: seNewId(), t: 'circle', c: SE.draft.c, r, fill: 'none', dash: false, n: seUsedNames().has('O') ? '' : 'O', k: 'q' }); SE.sel = P.objs.length - 1; SE.draft = null; SE.mode = 'select'; seChanged('circle'); seUpdateBar(); } return;
    }
    if (SE.mode === 'sector') {
      const d = SE.draft;
      if (!d) { SE.draft = { t: 'sector', c: pos, cur: pos }; seRenderCanvas(); return; }
      if (!d.r) { const r = seRound(seDist(d.c, pos)); if (r < 0.25) return; d.r = r; d.a0 = Math.round(seNorm(seAngle(d.c, raw))); d.cur = null; seRenderCanvas(); return; }
      const a1 = Math.round(seNorm(seAngle(d.c, raw)));
      P.objs.push({ id: seNewId(), t: 'sector', c: d.c, r: d.r, a0: d.a0, a1: a1 <= d.a0 ? a1 + 360 : a1, fill: 'none', n: seUsedNames().has('O') ? '' : 'O', k: 'q' });
      SE.sel = P.objs.length - 1; SE.draft = null; SE.mode = 'select'; seChanged('sector'); seUpdateBar(); return;
    }
    if (SE.mode === 'ra' || SE.mode === 'ang') {
      const v = seFindVertex(raw, tol);
      if (!v) { toast('多角形の頂点（角）をクリックしてください'); return; }
      const n = v.o.pts.length, i = v.i;
      const base = { id: seNewId(), v: v.o.pts[i].slice(), a: v.o.pts[(i + n - 1) % n].slice(), b: v.o.pts[(i + 1) % n].slice(), ref: { o: v.o.id, i }, k: 'q' };
      P.objs.push(SE.mode === 'ra' ? Object.assign(base, { t: 'ra' }) : Object.assign(base, { t: 'ang', s: '?°', r: 0.9 }));
      SE.sel = P.objs.length - 1; SE.tab = 'list'; SE.mode = 'select'; seChanged(SE.mode);
      $$('#seTabs button').forEach((b) => b.classList.toggle('on', b.dataset.sa === 'tab:list')); seRenderTab(); seUpdateBar();
      seFocusText();
      return;
    }
    if (SE.mode === 'dim') {
      if (SE.draft) { if (seDist(SE.draft.a, pos) > 0.01) { P.objs.push({ id: seNewId(), t: 'dim', a: SE.draft.a, b: pos, s: '?cm', off: 0.8, k: 'q' }); SE.sel = P.objs.length - 1; SE.draft = null; SE.mode = 'select'; SE.tab = 'list'; seChanged('dim'); seUpdateBar(); seFocusText(); } return; }
      const ed = seFindEdge(raw, tol);
      if (ed) {
        const n = ed.o.pts.length;
        P.objs.push({ id: seNewId(), t: 'dim', a: ed.o.pts[ed.i].slice(), b: ed.o.pts[(ed.i + 1) % n].slice(), s: '?cm', off: 0.8 * seOutSign(ed.o.pts), ref: { o: ed.o.id, i: ed.i }, k: 'q' });
        SE.sel = P.objs.length - 1; SE.mode = 'select'; SE.tab = 'list'; seChanged('dim'); seUpdateBar();
        seFocusText();
        return;
      }
      SE.draft = { t: 'dim', a: pos, cur: pos }; seRenderCanvas(); return;
    }
    if (SE.mode === 'text') { P.objs.push({ id: seNewId(), t: 'text', p: pos, s: '文字', sz: 15, k: 'q' }); SE.sel = P.objs.length - 1; SE.tab = 'list'; SE.mode = 'select'; seChanged('text'); seUpdateBar(); seFocusText(); return; }
    if (SE.mode === 'erase') { const hit = seTopHit(raw, tol); if (hit >= 0) seDelete(hit); }
  });
  svg.addEventListener('pointermove', (e) => {
    if (!SE.geom) return;
    const raw = seRawPos(e), pos = seSnapPos(raw);
    const rd = $('#seRead'); if (rd) rd.textContent = `x = ${seRound(pos[0])}　y = ${seRound(pos[1])}`;
    const d = SE.draft;
    if (d && SE.mode !== 'select') {
      if (d.t === 'seg') d.b = pos; else if (d.t === 'poly') d.cur = pos; else if (d.t === 'circle' || d.t === 'dim') d.cur = pos; else if (d.t === 'sector') d.cur = d.r ? raw : pos;
      seRenderCanvas(); return;
    }
    if (SE.mode === 'erase') { const h = seTopHit(raw, seTol()); if (h !== SE.hover) { SE.hover = h >= 0 ? h : null; seRenderCanvas(); } }
    if (!SE.drag) return;
    const o = SE.p.objs[SE.sel]; if (!o) return;
    if (SE.drag.kind === 'handle') {
      seApplyHandle(o, SE.drag.h.k, SE.drag.h.i, pos, raw); SE.drag.moved = true; SE.dirty = true;
      seRenderCanvas();
    } else if (SE.drag.kind === 'body' && !o.ref) {
      const dx = seRound(pos[0] - SE.drag.start[0]), dy = seRound(pos[1] - SE.drag.start[1]);
      if (dx || dy || SE.drag.moved) {
        const src = SE.drag.orig, c = seClone(src);
        seShift(c, dx, dy);
        Object.keys(c).forEach((k) => { if (k !== 'id') o[k] = c[k]; });
        if (o.t === 'poly') seSyncRefs(o);
        SE.drag.moved = true; SE.dirty = true; seRenderCanvas();
      }
    }
  });
  const end = () => {
    if (!SE.drag) return;
    const mv = SE.drag.moved; SE.drag = null;
    if (mv) { seChanged('drag'); }
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  svg.addEventListener('dblclick', () => { if (SE.mode === 'poly' && SE.draft) { const d = SE.draft; if (d.pts.length > 3 && seDist(d.pts[d.pts.length - 1], d.pts[d.pts.length - 2]) < 0.01) d.pts.pop(); if (d.pts.length >= 3 && seDist(d.pts[d.pts.length - 1], d.pts[d.pts.length - 2]) < 0.01) d.pts.pop(); seFinishPoly(); } });
  svg.addEventListener('pointerleave', () => { if (SE.hover !== null) { SE.hover = null; seRenderCanvas(); } });
}
function seKey(e) {
  const tag = e.target.tagName, typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  if (e.key === 'Escape') {
    e.preventDefault();
    if (SE.confirm) { SE.confirm = false; seRenderFoot(); return; }
    if (SE.draft) { SE.draft = null; seRenderCanvas(); return; }
    if (typing) { e.target.blur(); return; }
    if (SE.mode !== 'select') { SE.mode = 'select'; seUpdateBar(); return; }
    seClose(false); return;
  }
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); if (e.shiftKey) seRedo(); else seUndo(); return; }
  if (mod && e.key.toLowerCase() === 'y' && !typing) { e.preventDefault(); seRedo(); return; }
  if (typing) return;
  if (e.key === 'Enter' && SE.mode === 'poly' && SE.draft) { e.preventDefault(); seFinishPoly(); return; }
  if ((e.key === 'Delete' || e.key === 'Backspace') && SE.sel !== null) { e.preventDefault(); seDelete(SE.sel); return; }
  if (e.key.indexOf('Arrow') === 0 && SE.sel !== null) {
    const o = SE.p.objs[SE.sel];
    if (!o || o.ref) return;
    e.preventDefault();
    const st = SE.snap || 0.1, dx = e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0, dy = e.key === 'ArrowUp' ? st : e.key === 'ArrowDown' ? -st : 0;
    seShift(o, dx, dy); if (o.t === 'poly') seSyncRefs(o); seChanged('nudge', true);
    return;
  }
  const hot = { v: 'select', p: 'pt', l: 'seg', g: 'poly', c: 'circle', t: 'text' }[e.key.toLowerCase()];
  if (hot && !mod) { SE.mode = hot; SE.draft = null; seUpdateBar(); seRenderCanvas(); }
}

/* ---------- 起動 ---------- */
function openShapeEditor(o) {
  o = o || {};
  const target = o.target || (S.sel ? { t: S.sel.t, id: S.sel.id } : null);
  const holder = target ? figHolder(target) : null;
  let fig = o.fig || null, editing = false;
  if (!fig && holder && holder.fig && holder.fig.t === 'draw') { fig = holder.fig; editing = true; }
  if (o.fig && target && holder && holder.fig === o.fig) editing = true;
  SE.nid = 1;
  SE.p = fig ? seFromFig(fig) : seDefault();
  SE.sc = fig && fig.sc ? fig.sc : 0.85; SE.al = fig && fig.al ? fig.al : 'right';
  SE.mode = 'select'; SE.sel = null; SE.draft = null; SE.view = 'a'; SE.tab = fig ? 'list' : 'parts'; SE.target = target; SE.editing = editing;
  SE.hist = [seSnap()]; SE.hp = 0; SE.dirty = false; SE.confirm = false; SE.drag = null; SE.lastLabel = ''; SE.hover = null;
  const w = bigOpen('ed se', `
    <div class="bw-hd">
      <h2>${ICON('shape')}図形編集ツール</h2>
      <div class="seg sm" id="seView" title="解答だけに表示する図形（赤）を隠して確認"><button data-sa="view:q">問題の図</button><button data-sa="view:a">解答の図（赤も表示）</button></div>
      <div class="grp"><button class="btn ghost" id="seUndo" data-sa="undo" title="元に戻す（Ctrl+Z）">${ICON('undo')}</button><button class="btn ghost" id="seRedo" data-sa="redo" title="やり直す">${ICON('redo')}</button></div>
      <button class="bw-x" data-sa="close" title="閉じる（Esc）">${ICON('x')}</button>
    </div>
    <div class="ed-left"><div class="ed-tabs" id="seTabs"><button data-sa="tab:parts" data-demo="se-tab-parts">部品</button><button data-sa="tab:list" data-demo="se-tab-list">一覧・設定</button><button data-sa="tab:canvas">キャンバス</button></div><div class="ed-tab" id="seTab"></div></div>
    <div class="ed-main">
      <div class="ed-bar se-modes" id="seModes">${SE_MODES.map(([k, n]) => `<button class="btn sm" data-sa="mode:${k}" data-demo="se-mode-${k}">${n}</button>`).join('')}<span class="lab" style="margin-left:6px">吸着</span><div class="seg sm" id="seSnap"><button data-sa="snap:1" data-v="1">1</button><button data-sa="snap:0.5" data-v="0.5">0.5</button><button data-sa="snap:0" data-v="0">なし</button></div><span class="read" id="seRead"></span></div>
      <div class="se-hint" id="seHint"></div>
      <div class="ed-canvas" id="seCanvas"><svg id="seSvg" class="cv" xmlns="http://www.w3.org/2000/svg" font-family="'Times New Roman','Hiragino Mincho ProN','Yu Mincho',serif" font-size="15"></svg></div>
    </div>
    <div class="bw-ft" id="seFoot"></div>`, 'shape');
  Big.onKey = seKey;
  w.addEventListener('click', (e) => {
    const a = e.target.closest('[data-sa]');
    if (a) seHandleAction(a.dataset.sa);
  });
  w.addEventListener('input', seOnInput);
  w.addEventListener('change', (e) => { if (e.target.id === 'seAl') { SE.al = e.target.value; SE.dirty = true; } });
  seBindCanvas();
  seRenderAll();
  const onResize = () => seRenderCanvas();
  window.addEventListener('resize', onResize);
  Big.onClose = () => window.removeEventListener('resize', onResize);
  requestAnimationFrame(seRenderCanvas);
}

