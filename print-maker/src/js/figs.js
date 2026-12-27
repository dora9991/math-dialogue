/* ================================================================
   figs.js — 図はすべてコードで描く（SVG文字列／表はHTML）
   draw(p, ans) は {w,h,body} か {html} を返す。ans=true で解答用の赤い書き込みも描く。
   ================================================================ */
'use strict';

const INK = '#111', ANSC = '#c0281c', SOFT = '#eef2fb', GRID = '#d6d9df';
const fx = (v) => Math.round(v * 100) / 100;
const rad = (d) => (d * Math.PI) / 180;
const ln = (x1, y1, x2, y2, o) => { o = o || {}; return `<line x1="${fx(x1)}" y1="${fx(y1)}" x2="${fx(x2)}" y2="${fx(y2)}" stroke="${o.c || INK}" stroke-width="${o.w || 1.4}"${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.cap ? ' stroke-linecap="round"' : ''}/>`; };
const pth = (d, o) => { o = o || {}; return `<path d="${d}" fill="${o.f || 'none'}"${o.fo ? ` fill-opacity="${o.fo}"` : ''} stroke="${o.c || INK}" stroke-width="${o.w || 1.4}"${o.d ? ` stroke-dasharray="${o.d}"` : ''} stroke-linejoin="round"${o.cap ? ' stroke-linecap="round"' : ''}/>`; };
const cir = (x, y, r, o) => { o = o || {}; return `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(r)}" fill="${o.f || 'none'}"${o.fo ? ` fill-opacity="${o.fo}"` : ''} stroke="${o.c || INK}" stroke-width="${o.w || 1.4}"${o.d ? ` stroke-dasharray="${o.d}"` : ''}/>`; };
const txt = (x, y, s, o) => { o = o || {}; return `<text x="${fx(x)}" y="${fx(y)}" text-anchor="${o.a || 'middle'}" fill="${o.c || INK}" stroke="#fff" stroke-width="3.2" stroke-opacity="0.9" stroke-linejoin="round" paint-order="stroke" font-size="${o.s || 15}"${o.i ? ' font-style="italic"' : ''}${o.b ? ' font-weight="bold"' : ''}>${esc(s)}</text>`; };
const plg = (pts, o) => { o = o || {}; return `<polygon points="${pts.map((p) => fx(p[0]) + ',' + fx(p[1])).join(' ')}" fill="${o.f || 'none'}"${o.fo ? ` fill-opacity="${o.fo}"` : ''} stroke="${o.c || INK}" stroke-width="${o.w || 1.4}"${o.d ? ` stroke-dasharray="${o.d}"` : ''} stroke-linejoin="round"/>`; };
const arrowHead = (x, y, ang, c, sz) => { sz = sz || 8; const a = rad(ang), b1 = a + rad(155), b2 = a - rad(155); return plg([[x, y], [x + sz * Math.cos(b1), y + sz * Math.sin(b1)], [x + sz * Math.cos(b2), y + sz * Math.sin(b2)]], { f: c || INK, c: c || INK, w: 0.5 }); };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
/* 数学の角度（反時計回り, y上向き）で円弧パス */
function mArc(cx, cy, R, t1, t2, move) {
  const x1 = cx + R * Math.cos(rad(t1)), y1 = cy - R * Math.sin(rad(t1));
  const x2 = cx + R * Math.cos(rad(t2)), y2 = cy - R * Math.sin(rad(t2));
  return (move === false ? '' : `M${fx(x1)} ${fx(y1)}`) + `A${fx(R)} ${fx(R)} 0 ${Math.abs(t2 - t1) > 180 ? 1 : 0} ${t2 > t1 ? 0 : 1} ${fx(x2)} ${fx(y2)}`;
}
/* 画面座標（y下向き）の角度で円弧パス。a0→a1 は増える向き＝時計回り */
function sArc(cx, cy, r, a0, a1) {
  const x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0));
  const x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1));
  return `M${fx(x0)} ${fx(y0)}A${fx(r)} ${fx(r)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${fx(x1)} ${fx(y1)}`;
}
/* 楕円の前半分(手前)・後半分(奥) */
const ellFront = (cx, cy, rx, ry) => `M${fx(cx - rx)} ${fx(cy)}A${fx(rx)} ${fx(ry)} 0 0 0 ${fx(cx + rx)} ${fx(cy)}`;
const ellBack = (cx, cy, rx, ry) => `M${fx(cx - rx)} ${fx(cy)}A${fx(rx)} ${fx(ry)} 0 0 1 ${fx(cx + rx)} ${fx(cy)}`;
const ellFull = (cx, cy, rx, ry) => `<ellipse cx="${fx(cx)}" cy="${fx(cy)}" rx="${fx(rx)}" ry="${fx(ry)}" fill="none" stroke="${INK}" stroke-width="1.4"/>`;

/* ---------- 式（y=…）を関数にする ---------- */
function exprFn(str) {
  const s = String(str).replace(/\s+/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/[（]/g, '(').replace(/[）]/g, ')');
  let i = 0;
  const peek = () => s[i];
  function atom() {
    const c = s[i];
    if (c === '(') { i++; const v = expr(); if (s[i] === ')') i++; return v; }
    if (c === 'x' || c === 'X') { i++; return (x) => x; }
    if (/[0-9.]/.test(c || '')) { let t = ''; while (/[0-9.]/.test(s[i] || '')) t += s[i++]; const v = parseFloat(t); return () => v; }
    throw new Error('parse');
  }
  function power() { const b = atom(); if (s[i] === '^') { i++; const e = factor(); return (x) => Math.pow(b(x), e(x)); } return b; }
  function factor() {
    if (s[i] === '-') { i++; const f = factor(); return (x) => -f(x); }
    if (s[i] === '+') { i++; return factor(); }
    return power();
  }
  function term() {
    let l = factor();
    for (;;) {
      const c = s[i];
      if (c === '*') { i++; const r = factor(); const a = l; l = (x) => a(x) * r(x); }
      else if (c === '/') { i++; const r = factor(); const a = l; l = (x) => a(x) / r(x); }
      else if (c === 'x' || c === 'X' || c === '(' || /[0-9.]/.test(c || '')) { const r = power(); const a = l; l = (x) => a(x) * r(x); }
      else break;
    }
    return l;
  }
  function expr() {
    let l = term();
    for (;;) {
      const c = s[i];
      if (c === '+') { i++; const r = term(); const a = l; l = (x) => a(x) + r(x); }
      else if (c === '-') { i++; const r = term(); const a = l; l = (x) => a(x) - r(x); }
      else break;
    }
    return l;
  }
  const f = expr();
  if (i < s.length) throw new Error('parse');
  return f;
}
function parseCurve(str) {
  let s = String(str).replace(/\s+/g, '');
  const m = /^x=(-?[0-9.]+)$/.exec(s.replace(/−/g, '-'));
  if (m) return { vert: parseFloat(m[1]) };
  s = s.replace(/^y=/, '');
  return { f: exprFn(s) };
}

/* ================================================================
   図のレジストリ
   ================================================================ */
const FIG = {};

/* ---- 数直線 ---- */
FIG.numline = {
  label: '数直線',
  fields: [
    { k: 'min', l: '左端', t: 'num' }, { k: 'max', l: '右端', t: 'num' },
    { k: 'pts', l: '問題に出す点', t: 'text', hint: 'A:-3, B:2', get: (p) => (p.pts || []).map((q) => q.l + ':' + q.v).join(', '), set: (p, s) => { p.pts = parseLabeled(s); } },
    { k: 'apts', l: '解答にだけ出す点', t: 'text', hint: '-3, 2, 4.5', get: (p) => (p.apts || []).map((q) => q.l + ':' + q.v).join(', '), set: (p, s) => { p.apts = parseLabeled(s); } },
  ],
  draw(p, ans) {
    const min = p.min !== undefined ? p.min : -6, max = p.max !== undefined ? p.max : 6;
    const cell = clamp(Math.floor(470 / (max - min + 1.6)), 24, 46), m = cell * 0.85;
    const W = (max - min) * cell + 2 * m, H = 78, y0 = 42;
    const X = (v) => m + (v - min) * cell;
    let b = ln(6, y0, W - 6, y0, { w: 1.6 }) + arrowHead(W - 4, y0, 0) + arrowHead(4, y0, 180);
    for (let v = Math.ceil(min); v <= max; v++) {
      b += ln(X(v), y0 - 5, X(v), y0 + 5, { w: 1.3 });
      b += txt(X(v), y0 + 23, nm(v), { s: 14, b: v === 0 });
    }
    (p.pts || []).forEach((q) => { b += cir(X(q.v), y0, 4.8, { f: INK }); if (q.l) b += txt(X(q.v), y0 - 12, q.l, { s: 15 }); });
    /* 答えの点の名前がとなりと重なるときは，1 段上に書く */
    const right = [-1e9, -1e9];
    if (ans) (p.apts || []).slice().sort((u, v) => u.v - v.v).forEach((q) => {
      const s = String(q.l || nm(q.v)).replace(/^-/, '−'), x = X(q.v), half = [...s].reduce((w, ch) => w + (ch.charCodeAt(0) > 255 ? 14 : 7.5), 0) / 2;
      const row = x - half < right[0] + 3 && x - half >= right[1] + 3 ? 1 : 0;
      right[row] = x + half;
      b += cir(x, y0, 5.2, { f: ANSC, c: ANSC }); b += txt(x, y0 - 12 - row * 15, s, { s: 14, c: ANSC });
    });
    return { w: W, h: H, body: b };
  },
};
function parseLabeled(s) {
  return String(s || '').split(/[,、，]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const m = /^(?:([^:：]*)[:：])?\s*(-?[0-9.]+|−[0-9.]+)$/.exec(t.replace('−', '-'));
    if (!m) return null;
    return { l: (m[1] || '').trim(), v: parseFloat(m[2]) };
  }).filter(Boolean);
}
function parseCPts(s) {
  const out = [];
  const re = /([A-Za-zア-ン]?)\s*[(（]\s*(-?[0-9.]+)\s*[,，、]\s*(-?[0-9.]+)\s*[)）]/g;
  let m; const t = String(s || '').replace(/−/g, '-');
  while ((m = re.exec(t))) out.push({ l: m[1], x: parseFloat(m[2]), y: parseFloat(m[3]) });
  return out;
}

/* ---- 座標平面 ---- */
/* 座標平面の幾何（描画と，編集ツールの当たり判定で共用） */
function coordGeom(p) {
  const xmin = p.xmin !== undefined ? p.xmin : -6, xmax = p.xmax !== undefined ? p.xmax : 6;
  const ymin = p.ymin !== undefined ? p.ymin : -6, ymax = p.ymax !== undefined ? p.ymax : 6;
  /* sx,sy: 方眼1目もりが表す量（既定1）／cell: 横1目もりのpx／cellY: 縦1目もりのpx（既定はcellと同じ） */
  const c = p.cell || 24, cy = p.cellY || c, sx = p.sx || 1, sy = p.sy || 1, m = 26, mb = p.xl && String(p.xl).length > 1 ? 46 : m;
  /* y 軸が左はしにあるときは，目もりの数字（「3000」など）が切れないよう左の余白を広げる */
  let ml = m;
  if (p.ticks !== false && xmin >= 0) { let w = 0; for (let k = Math.ceil(ymin / sy - 1e-9); k <= Math.floor(ymax / sy + 1e-9); k++) w = Math.max(w, String(Math.round(k * sy * 100) / 100).length); ml = Math.max(m, w * 6.8 + 14); }
  const W = (xmax - xmin) / sx * c + ml + m, H = (ymax - ymin) / sy * cy + m + mb;
  return { xmin, xmax, ymin, ymax, c, cy, sx, sy, m, ml, W, H, VW: W + 16, VH: H, X: (x) => ml + (x - xmin) / sx * c, Y: (y) => m + (ymax - y) / sy * cy, ix: (vx) => xmin + (vx - ml) / c * sx, iy: (vy) => ymax - (vy - m) / cy * sy };
}
const fmtCo = (v) => nm(String(Math.round(v * 100) / 100));
FIG.coord = {
  label: '座標平面（グラフ）',
  editor: 'graph',
  fields: [
    { k: 'xmin', l: 'xの最小', t: 'num' }, { k: 'xmax', l: 'xの最大', t: 'num' },
    { k: 'ymin', l: 'yの最小', t: 'num' }, { k: 'ymax', l: 'yの最大', t: 'num' },
    { k: 'cell', l: '1目もりの大きさ(px)', t: 'num' },
    { k: 'cellY', l: '縦1目もりの大きさ(px)', t: 'num' },
    { k: 'sx', l: '横の1目もりの量', t: 'num' }, { k: 'sy', l: '縦の1目もりの量', t: 'num' },
    { k: 'grid', l: '方眼', t: 'sel', o: [['', 'あり'], ['0', 'なし']], get: (p) => (p.grid === false ? '0' : ''), set: (p, v) => { p.grid = v !== '0'; } },
    { k: 'ticks', l: '目もりの数字', t: 'sel', o: [['', 'あり'], ['0', 'なし']], get: (p) => (p.ticks === false ? '0' : ''), set: (p, v) => { p.ticks = v !== '0'; } },
    { k: 'pts', l: '点', t: 'text', hint: 'A(3,2) B(-2,4)', get: (p) => (p.pts || []).map((q) => q.l + '(' + q.x + ',' + q.y + ')').join(' '), set: (p, s) => { p.pts = parseCPts(s); } },
    { k: 'fns', l: 'グラフ', t: 'text', hint: 'ア:y=2x, イ:y=6/x', get: (p) => (p.fns || []).map((q) => (q.l ? q.l + ':' : '') + q.e).join(', '), set: (p, s) => { p.fns = parseFns(s); } },
    { k: 'apts', l: '解答にだけ出す点', t: 'text', hint: 'P(1,2)', get: (p) => (p.apts || []).map((q) => q.l + '(' + q.x + ',' + q.y + ')').join(' '), set: (p, s) => { p.apts = parseCPts(s); } },
    { k: 'afns', l: '解答にだけ出すグラフ', t: 'text', hint: 'y=-3/2x', get: (p) => (p.afns || []).map((q) => (q.l ? q.l + ':' : '') + q.e).join(', '), set: (p, s) => { p.afns = parseFns(s); } },
  ],
  draw(p, ans) {
    const g = coordGeom(p), { xmin, xmax, ymin, ymax, c, cy, sx, sy, m, W, H, X, Y } = g;
    const grid = p.grid !== false, ticks = p.ticks !== false;
    const xl = p.xl !== undefined ? p.xl : 'x', yl = p.yl !== undefined ? p.yl : 'y';
    const id = 'cp' + (++_uid);
    const kx0 = Math.ceil(xmin / sx - 1e-9), kx1 = Math.floor(xmax / sx + 1e-9), ky0 = Math.ceil(ymin / sy - 1e-9), ky1 = Math.floor(ymax / sy + 1e-9);
    let b = `<defs><clipPath id="${id}"><rect x="${fx(X(xmin))}" y="${fx(Y(ymax))}" width="${fx((xmax - xmin) / sx * c)}" height="${fx((ymax - ymin) / sy * cy)}"/></clipPath></defs>`;
    if (grid) {
      for (let k = kx0; k <= kx1; k++) b += ln(X(k * sx), Y(ymax), X(k * sx), Y(ymin), { c: GRID, w: 0.8 });
      for (let k = ky0; k <= ky1; k++) b += ln(X(xmin), Y(k * sy), X(xmax), Y(k * sy), { c: GRID, w: 0.8 });
    }
    /* ぬった図形は軸より下にかく（原点の O や軸がかくれないように）。頂点の名前はあとでかく */
    (p.polys || []).forEach((pl) => { b += polyShape(pl, INK, SOFT); });
    function polyShape(pl, col, fill) {
      const pts = pl.p.map((q) => [X(q[0]), Y(q[1])]), dd = pl.dash ? '6 4' : undefined;
      /* open:true は閉じない折れ線（グラフの一部分など） */
      return pl.open ? pth('M' + pts.map((q) => fx(q[0]) + ' ' + fx(q[1])).join('L'), { c: col, w: 1.9, d: dd }) : plg(pts, { c: col, f: pl.f === 'none' ? 'none' : fill, w: 1.6, d: dd });
    }
    const ox = X(0), oy = Y(0);
    const hasX = ymin <= 0 && ymax >= 0, hasY = xmin <= 0 && xmax >= 0;
    const ax = hasX ? oy : Y(ymin), ay = hasY ? ox : X(xmin);
    b += ln(X(xmin) - 6, ax, X(xmax) + 10, ax, { w: 1.5 }) + arrowHead(X(xmax) + 12, ax, 0);
    b += ln(ay, Y(ymin) + 6, ay, Y(ymax) - 10, { w: 1.5 }) + arrowHead(ay, Y(ymax) - 12, -90);
    /* 軸の名前：1文字なら右端／上端に斜体，2文字以上（「時間（分）」など）は下／右上に立体で */
    if (xl) b += String(xl).length > 1 ? txt(X(xmax) + 10, ax + 33, xl, { s: 14, a: 'end' }) : txt(X(xmax) + 14, ax + 16, xl, { i: true, s: 15 });
    if (yl) b += String(yl).length > 1 ? txt(ay + 10, Y(ymax) - 9, yl, { s: 14, a: 'start' }) : txt(ay - 12, Y(ymax) - 8, yl, { i: true, s: 15 });
    /* 原点の O：目もりが細かく，数字（1）を書くときは，小さくして軸に寄せる（1 と重なって C に見えるのを防ぐ） */
    const oTight = ticks && c * (p.tkx || p.tk || ((xmax - xmin) / sx > 14 ? 2 : 1)) < 20;
    if (hasX && hasY && p.ol !== false) {
      /* 右下が図形の辺でふさがるときは，あいている側に O を書く */
      const edges = (p.polys || []).flatMap((pl) => pl.p.map((q, i) => (pl.open && i === pl.p.length - 1 ? null : [q, pl.p[(i + 1) % pl.p.length]])).filter(Boolean));
      const crossed = (x, y, h) => edges.some(([a1, a2]) => { for (let t = 0; t <= 1; t += 0.005) { const qx = X(a1[0] + (a2[0] - a1[0]) * t), qy = Y(a1[1] + (a2[1] - a1[1]) * t); if (Math.abs(qx - x) < h * 0.42 && qy > y - h * 0.77 && qy < y + 1) return true; } return false; });
      const at = oTight ? [[6.5, 14, 10.5]] : [[9, 15, 13], [-9, 15, 13], [-9, -5, 13], [9, -5, 13], [-7, 11, 10.5], [-7, -2.5, 10.5]];
      const [dx, dy, fs] = at.find(([ex, ey, h]) => !crossed(ox + ex, oy + ey, h)) || at[0];
      b += txt(ox + dx, oy + dy, 'O', { s: fs });
    }
    if (ticks) {
      const tkx = p.tkx || p.tk || ((xmax - xmin) / sx > 14 ? 2 : 1), tky = p.tky || p.tk || ((ymax - ymin) / sy > 14 ? 2 : 1);
      /* 目もりが細かいと x 軸の −1 と y 軸の −1 が重なって読めないので，x 軸の −1 は書かない */
      const clash = hasX && hasY && ky0 <= -1 && tkx === 1 && tky === 1 && c < 22 && cy < 20;
      for (let k = kx0; k <= kx1; k++) if (k !== 0 && k % tkx === 0 && !(clash && k === -1)) b += txt(X(k * sx), ax + 15, fmtCo(k * sx), { s: 11 });
      for (let k = ky0; k <= ky1; k++) if (k !== 0 && k % tky === 0) b += txt(ay - 6, Y(k * sy) + 4, fmtCo(k * sy), { s: 11, a: 'end' });
    }
    const drawCurve = (cv, col, w) => {
      let body = '';
      const c2 = parseCurveSafe(cv.e);
      if (!c2) return '';
      const dash = cv.dash ? '6 4' : undefined;
      if (c2.vert !== undefined) {
        return `<g clip-path="url(#${id})">${ln(X(c2.vert), Y(ymin), X(c2.vert), Y(ymax), { c: col, w, d: dash })}</g>` + (cv.l ? txt(X(c2.vert) + 10, Y(ymax) + 14, cv.l, { c: col, s: 15 }) : '');
      }
      const segs = []; let cur = [];
      const step = (xmax - xmin) / 600;
      for (let x = xmin; x <= xmax + 1e-9; x += step) {
        const y = c2.f(x);
        if (!isFinite(y) || y > ymax + 2 * sy || y < ymin - 2 * sy) { if (cur.length > 1) segs.push(cur); cur = []; continue; }
        cur.push([X(x), Y(y)]);
      }
      if (cur.length > 1) segs.push(cur);
      const d = segs.map((sg) => 'M' + sg.map((q) => fx(q[0]) + ' ' + fx(q[1])).join('L')).join('');
      body = `<g clip-path="url(#${id})">` + pth(d, { c: col, w, d: dash }) + '</g>';
      /* 名前は，すべての曲線をかいてから置く（重なりをさけるため） */
      drawn.push(segs);
      if (cv.l && segs.length) names.push({ l: cv.l, col, segs });
      return body;
    };
    const drawn = [], names = [];
    /* グラフの名前（ア・イ・ℓ など）：ふつうは右はしのすぐ上。ほかの名前・曲線・軸の目もりと重なるときは，曲線にそって空いた所へ */
    const placeNames = () => {
      const boxes = [], over = (p2, q2) => p2[0] < q2[2] && p2[2] > q2[0] && p2[1] < q2[3] && p2[3] > q2[1];
      const cost = (bx, own) => {
        let k = 0;
        boxes.forEach((o) => { if (over(bx, o)) k += 10; });
        /* 自分の曲線にかぶらないこと。ほかの曲線は，すぐそばにもないこと（どれの名前か分からなくなる） */
        drawn.forEach((ss) => {
          const hit = (pad) => ss.some((sg) => sg.some((q) => q[0] > bx[0] - pad && q[0] < bx[2] + pad && q[1] > bx[1] - pad && q[1] < bx[3] + pad && q[1] >= Y(ymax) && q[1] <= Y(ymin)));
          if (hit(-1)) k += 3;
          if (ss !== own && hit(5)) k += 2;
        });
        if (hasX && over(bx, [0, ax - 1, W, ax + (ticks ? 16 : 1)])) k += 4;
        if (hasY && over(bx, [ay - (ticks ? 20 : 1), 0, ay + 1, H])) k += 4;
        if (bx[0] < 0 || bx[2] > W || bx[1] < 0 || bx[3] > H) k += 20;
        return k;
      };
      let out = '';
      names.forEach(({ l, col, segs }) => {
        /* 目に見える部分の右はし（わくの外にはみ出た所を基準にすると，名前だけがはなれて浮く） */
        const vis = segs.flat().filter((p2) => p2[1] >= Y(ymax) - 0.5 && p2[1] <= Y(ymin) + 0.5);
        const q = vis.length ? vis.reduce((a2, p2) => (p2[0] > a2[0] ? p2 : a2), vis[0]) : segs[0][segs[0].length - 1], tw = 15 * String(l).length * (/^[\x20-\x7e]+$/.test(l) ? 0.55 : 1);
        const mk = (x, y, a) => ({ x, y, a, bx: a === 'end' ? [x - tw, y - 12, x, y + 2] : [x, y - 12, x + tw, y + 2] });
        let pick = mk(clamp(q[0] + 4, m, W - 8), clamp(q[1] - 6, 14, H - 6), q[0] > W - 40 ? 'end' : 'start');
        let bc = cost(pick.bx, segs), bd = 0;
        if (bc > 0) {
          segs.forEach((sg) => sg.forEach((p2, i) => {
            if (i % 8 && i !== sg.length - 1) return;
            if (p2[1] < Y(ymax) || p2[1] > Y(ymin)) return;
            const dist = Math.hypot(p2[0] - q[0], p2[1] - q[1]);
            [[4, -6, 'start'], [4, 15, 'start'], [-4, -6, 'end'], [-4, 15, 'end']].forEach(([dx, dy, a]) => {
              const cd = mk(p2[0] + dx, p2[1] + dy, a), k = cost(cd.bx, segs);
              if (k < bc || (k === bc && bd > 0 && dist < bd)) { pick = cd; bc = k; bd = dist || 0.01; }
            });
          }));
        }
        boxes.push(pick.bx);
        out += txt(pick.x, pick.y, l, { c: col, s: 15, a: pick.a });
      });
      return out;
    };
    function drawPt(q, col) {
      let s2 = '';
      if (q.g) s2 += ln(X(q.x), Y(q.y), X(q.x), ax, { c: '#666', w: 1, d: '3 3' }) + ln(X(q.x), Y(q.y), ay, Y(q.y), { c: '#666', w: 1, d: '3 3' });
      const dx = q.x >= 0 ? 8 : -8, dy = q.y >= 0 ? -8 : 15;
      const label = (q.l || '') + (q.co ? '(' + fmtCo(q.x) + ',' + fmtCo(q.y) + ')' : '');
      let lx = X(q.x) + dx, ly = Y(q.y) + dy, la = q.x >= 0 ? 'start' : 'end';
      if (label) {
        /* 点の名前が曲線と重なるときは，あいている側へ移す */
        const tw = 8.5 * label.length + 2, onCurve = (x, y, a) => { const x0 = a === 'end' ? x - tw : x; return drawn.some((ss) => ss.some((sg) => sg.some((p2) => p2[0] > x0 + 1 && p2[0] < x0 + tw - 1 && p2[1] > y - 11 && p2[1] < y - 1))); };
        if (onCurve(lx, ly, la)) {
          const free = [[8, -8, 'start'], [-8, -8, 'end'], [8, 15, 'start'], [-8, 15, 'end']].find(([ex, ey, a]) => !onCurve(X(q.x) + ex, Y(q.y) + ey, a));
          if (free) { lx = X(q.x) + free[0]; ly = Y(q.y) + free[1]; la = free[2]; }
        }
      }
      return s2 + cir(X(q.x), Y(q.y), 3.6, { f: col, c: col }) + (label ? txt(lx, ly, label, { c: col, s: 15, a: la }) : '');
    }
    function polyNames(pl, col) {
      const pts = pl.p.map((q) => [X(q[0]), Y(q[1])]);
      let s2 = '';
      const cx = pts.reduce((a2, q) => a2 + q[0], 0) / pts.length, cy = pts.reduce((a2, q) => a2 + q[1], 0) / pts.length;
      if (pl.c) s2 += txt(cx, cy + 5, pl.c, { c: col, s: 15 });
      (pl.n || []).forEach((lb, k) => {
        if (!lb) return;
        const dx = pts[k][0] - cx, dy = pts[k][1] - cy, d = Math.hypot(dx, dy) || 1;
        s2 += txt(pts[k][0] + (dx / d) * 11, pts[k][1] + (dy / d) * 11 + 5, lb, { c: col, s: 14 });
      });
      return s2;
    }
    (p.polys || []).forEach((pl) => { b += polyNames(pl, INK); });
    (p.fns || []).forEach((cv) => { b += drawCurve(cv, INK, 1.9); });
    (p.pts || []).forEach((q) => { b += drawPt(q, INK); });
    if (ans) {
      (p.apolys || []).forEach((pl) => { b += polyShape(pl, ANSC, '#fbe3e0') + polyNames(pl, ANSC); });
      (p.afns || []).forEach((cv) => { b += drawCurve(cv, ANSC, 2); });
      (p.apts || []).forEach((q) => { b += drawPt(q, ANSC); });
    }
    b += placeNames();
    return { w: g.VW, h: g.VH, body: b };
  },
};
function parseCurveSafe(e) { try { return parseCurve(e); } catch (er) { return null; } }
function parseFns(s) {
  return String(s || '').split(/[,、，;；]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const m = /^(?:([^:：=]{1,3})[:：])?\s*(.+)$/.exec(t);
    return m ? { l: (m[1] || '').trim(), e: m[2].trim() } : null;
  }).filter(Boolean);
}

/* ---- おうぎ形 ---- */
FIG.sector = {
  label: 'おうぎ形',
  fields: [
    { k: 'deg', l: '中心角(°)', t: 'num' },
    { k: 'rl', l: '半径の表示', t: 'text', hint: '6cm' }, { k: 'dl', l: '中心角の表示', t: 'text', hint: '120°' },
    { k: 'al', l: '弧の表示', t: 'text', hint: '' },
  ],
  draw(p) {
    const deg = p.deg || 120, R = 86;
    const t1 = 90 - deg / 2, t2 = 90 + deg / 2;
    const A = [R * Math.cos(rad(t1)), -R * Math.sin(rad(t1))], B = [R * Math.cos(rad(t2)), -R * Math.sin(rad(t2))];
    let minx = 0, maxx = 0, miny = 0, maxy = 0;
    for (let t = t1; t <= t2 + 0.01; t += 3) { const x = R * Math.cos(rad(t)), y = -R * Math.sin(rad(t)); minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); }
    const mg = 38, ox = mg - minx, oy = mg - miny;
    const W = maxx - minx + 2 * mg, H = maxy - miny + 2 * mg;
    let b = pth(`M${fx(ox)} ${fx(oy)}L${fx(ox + A[0])} ${fx(oy + A[1])}` + mArc(ox, oy, R, t1, t2, false) + 'Z', { f: SOFT });
    /* O の名前：おうぎ形の外（下）に。中心角が 180° より大きいときは，2 本の半径のあいだに入るところまで下げる */
    const od = deg > 180 ? clamp(10 / Math.tan(rad((360 - deg) / 2)) + 9, 17, R * 0.8) : 17;
    b += txt(ox, oy + od, 'O', { s: 15 });
    const lab = (pt, s2, ang) => txt(ox + pt[0] + 13 * Math.cos(rad(ang)), oy + pt[1] - 13 * Math.sin(rad(ang)) + 5, s2, { s: 15 });
    b += lab(A, 'A', t1) + lab(B, 'B', t2);
    // 中心角の小さな弧
    const ar = 24;
    b += pth(mArc(ox, oy, ar, t1, t2), { w: 1.1 });
    if (p.dl) {
      /* 中心角の文字：2 本の半径のあいだに入る高さまで上げる。入らないとき（せまい角）は弧の印の右外に書く */
      const hw = txtW(p.dl, 14) / 2, d = deg >= 180 ? 40 : Math.max(40, (hw + 4) / Math.tan(rad(deg / 2)) + 8);
      if (d <= R - 18) b += txt(ox, oy - d + 5, p.dl, { s: 14 });
      else b += txt(ox + (ar + 6) * Math.cos(rad(t1)) + hw + 7, oy - (ar + 6) * Math.sin(rad(t1)) + 5, p.dl, { s: 14 });
    }
    /* 半径：OB にそった点線の弧。ふつうはおうぎ形の外側，中心角が大きくて外がせまいときは内側 */
    if (p.rl) b += arcLabel([ox, oy], [ox + B[0], oy + B[1]], p.rl, deg > 200 ? 1 : -1);
    if (p.al) b += txt(ox, oy - R - 10, p.al, { s: 14 });
    return { w: W, h: H, body: b };
  },
};

/* ---- 円 ---- */
FIG.circle = {
  label: '円',
  fields: [{ k: 'rl', l: '半径の表示', t: 'text', hint: '5cm' }, { k: 'dm', l: '直径で表す', t: 'sel', o: [['', 'いいえ'], ['1', 'はい']] }],
  draw(p) {
    const R = 62, W = 2 * R + 60, H = 2 * R + 40, cx = W / 2, cy = H / 2;
    let b = cir(cx, cy, R, { f: SOFT });
    if (p.dm) { b += ln(cx - R, cy, cx + R, cy); if (p.rl) b += arcLabel([cx - R, cy], [cx + R, cy], p.rl, -1); }
    else { b += ln(cx, cy, cx + R, cy) + cir(cx, cy, 2.4, { f: INK }) + txt(cx - 2, cy + 16, 'O', { s: 15 }); if (p.rl) b += arcLabel([cx, cy], [cx + R, cy], p.rl, -1); }
    return { w: W, h: H, body: b };
  },
};

/* ---- 求積図形（葉形・正方形−四分円・半円のくり抜き） ---- */
FIG.composite = {
  label: '色のついた部分の図',
  fields: [
    { k: 'kind', l: '種類', t: 'sel', o: [['leaf', '葉形（2つの四分円の重なり）'], ['quarter', '正方形から四分円をのぞく'], ['semis', '半円から2つの半円をのぞく']] },
    { k: 'label', l: '長さの表示', t: 'text', hint: '6cm' },
  ],
  draw(p) {
    const kind = p.kind || 'leaf', s = 128, mg = 34;
    const W = s + 2 * mg, H = s + 2 * mg;
    let b = '';
    if (kind === 'semis') {
      const R = 74, cx = 110, cy = 128;
      const Aa = [cx - R, cy], Bb = [cx + R, cy], Mm = [cx, cy];
      const d = `M${Aa[0]} ${Aa[1]}` + `A${R} ${R} 0 0 1 ${Bb[0]} ${Bb[1]}` + `A${R / 2} ${R / 2} 0 0 0 ${Mm[0]} ${Mm[1]}` + `A${R / 2} ${R / 2} 0 0 0 ${Aa[0]} ${Aa[1]}Z`;
      b += pth(d, { f: '#cfd8ea' });
      b += ln(Aa[0], Aa[1], Bb[0], Bb[1]);
      b += txt(Aa[0] - 8, cy + 5, 'A', { a: 'end' }) + txt(Bb[0] + 8, cy + 5, 'B', { a: 'start' });
      if (p.label) b += arcLabel(Aa, Bb, p.label, 1);
      return { w: 220, h: 170, body: b };
    }
    const x0 = mg, y0 = mg;
    const Aa = [x0, y0 + s], Bb = [x0 + s, y0 + s], Cc = [x0 + s, y0], Dd = [x0, y0];
    if (kind === 'leaf') {
      const d = `M${Bb[0]} ${Bb[1]}` + `A${s} ${s} 0 0 0 ${Dd[0]} ${Dd[1]}` + `A${s} ${s} 0 0 0 ${Bb[0]} ${Bb[1]}Z`;
      b += plg([Aa, Bb, Cc, Dd], {});
      b += pth(d, { f: '#cfd8ea' });
      b += pth(`M${Bb[0]} ${Bb[1]}A${s} ${s} 0 0 0 ${Dd[0]} ${Dd[1]}`, { d: '4 3', w: 1 });
    } else {
      const d = `M${Bb[0]} ${Bb[1]}L${Cc[0]} ${Cc[1]}L${Dd[0]} ${Dd[1]}A${s} ${s} 0 0 1 ${Bb[0]} ${Bb[1]}Z`;
      b += pth(d, { f: '#cfd8ea' });
      b += plg([Aa, Bb, Cc, Dd], {});
    }
    b += txt(Aa[0] - 10, Aa[1] + 16, 'A') + txt(Bb[0] + 10, Bb[1] + 16, 'B') + txt(Cc[0] + 10, Cc[1] - 6, 'C') + txt(Dd[0] - 10, Dd[1] - 6, 'D');
    if (p.label) b += arcLabel(Aa, Bb, p.label, 1);
    return { w: W, h: H + 6, body: b };
  },
};

/* ---- 立体 ---- */
FIG.cylinder = {
  label: '円柱',
  fields: [{ k: 'r', l: '半径（比）', t: 'num' }, { k: 'h', l: '高さ（比）', t: 'num' }, { k: 'rl', l: '半径の表示', t: 'text' }, { k: 'hl', l: '高さの表示', t: 'text' }],
  draw(p) {
    const R = 46, ry = 15, Hh = clamp(R * (p.h || 6) / (p.r || 3), 44, 140);
    const cx = 92, top = 40, bot = top + Hh, W = 200, H = bot + 40;
    let b = ln(cx - R, top, cx - R, bot) + ln(cx + R, top, cx + R, bot);
    b += pth(ellFront(cx, bot, R, ry)) + pth(ellBack(cx, bot, R, ry), { d: '4 3' }) + ellFull(cx, top, R, ry).replace('fill="none"', `fill="${SOFT}"`);
    b += cir(cx, top, 2, { f: INK }) + ln(cx, top, cx + R, top, { d: '4 3', w: 1.1 });
    if (p.rl) b += txt(cx + R / 2, top - ry - 4, p.rl, { s: 14 });
    if (p.hl) b += arcLabel([cx + R, top], [cx + R, bot], p.hl, -1);
    return { w: W + 20, h: H, body: b };
  },
};
FIG.cone = {
  label: '円すい',
  fields: [{ k: 'r', l: '半径（比）', t: 'num' }, { k: 'h', l: '高さ（比）', t: 'num' }, { k: 'rl', l: '半径の表示', t: 'text' }, { k: 'hl', l: '高さの表示', t: 'text' }, { k: 'll', l: '母線の表示', t: 'text' }],
  draw(p) {
    const R = 48, ry = 16, Hh = clamp(R * (p.h || 8) / (p.r || 4), 56, 150);
    /* 高さを表示するときは，左に弧を置く分だけ図を右へ寄せる */
    const cx = p.hl ? 96 + 14 + txtW(p.hl, 14) : 96, top = 22, bot = top + Hh, W = cx + 114, H = bot + 40;
    let b = ln(cx, top, cx - R, bot) + ln(cx, top, cx + R, bot);
    b += pth(ellFront(cx, bot, R, ry)) + pth(ellBack(cx, bot, R, ry), { d: '4 3' });
    b += ln(cx, top, cx, bot, { d: '4 3', w: 1.1 }) + ln(cx, bot, cx + R, bot, { d: '4 3', w: 1.1 }) + cir(cx, bot, 2, { f: INK });
    /* 半径の文字は底面の楕円の下（楕円の線と重ならないように） */
    if (p.rl) b += txt(cx + R / 2, bot + ry + 15, p.rl, { s: 14 });
    /* 高さ：円すいの左外に，頂点の高さから底面の高さまでの弧（細い破線で高さをそろえて示す） */
    if (p.hl) { const xl = cx - R - 14; b += ln(cx, top, xl - 3, top, { d: '3 3', w: 0.8 }) + ln(cx - R, bot, xl - 3, bot, { d: '3 3', w: 0.8 }) + arcLabel([xl, top], [xl, bot], p.hl, 1); }
    /* 母線：右の辺にそった弧 */
    if (p.ll) b += arcLabel([cx, top], [cx + R, bot], p.ll, -1);
    return { w: W, h: H, body: b };
  },
};
FIG.sphere = {
  label: '球',
  fields: [{ k: 'rl', l: '半径の表示', t: 'text' }],
  draw(p) {
    const R = 58, ry = 21, cx = 84, cy = 78;
    let b = cir(cx, cy, R, { f: SOFT }) + pth(ellFront(cx, cy, R, ry), { w: 1.1 }) + pth(ellBack(cx, cy, R, ry), { d: '4 3', w: 1.1 });
    b += cir(cx, cy, 2.2, { f: INK }) + ln(cx, cy, cx + R, cy, { d: '4 3', w: 1.1 });
    if (p.rl) b += txt(cx + R / 2, cy - 4.5, p.rl, { s: 13 });
    return { w: 168, h: 158, body: b };
  },
};
/* 横・高さは同じ縮尺（立方体が正方形に見える），奥行きは斜めに少し短く描く */
function boxGeom(a, b2, c) { const ma = Math.max(a, b2, c), S = 130; return { sw: Math.max(56, S * a / ma), sh: Math.max(46, S * c / ma), d: Math.max(38, 92 * b2 / ma) }; }
FIG.cuboid = {
  label: '直方体',
  fields: [
    { k: 'a', l: '横（比）', t: 'num' }, { k: 'b', l: '奥行（比）', t: 'num' }, { k: 'c', l: '高さ（比）', t: 'num' },
    { k: 'la', l: '横の表示', t: 'text' }, { k: 'lb', l: '奥行の表示', t: 'text' }, { k: 'lc', l: '高さの表示', t: 'text' },
    { k: 'vl', l: '頂点の記号', t: 'sel', o: [['', 'なし'], ['1', 'A〜H']] },
  ],
  draw(p, ans) {
    const g = boxGeom(p.a || 6, p.b || 4, p.c || 3), dx = g.d * 0.75, dy = g.d * 0.5;
    const mx = 46, my = 30, sw = g.sw, sh = g.sh;
    const W = sw + dx + 2 * mx, H = sh + dy + 2 * my;
    const A = [mx, my + dy + sh], B = [mx + sw, my + dy + sh], Ff = [mx + sw, my + dy], E = [mx, my + dy];
    const D = [A[0] + dx, A[1] - dy], C = [B[0] + dx, B[1] - dy], G = [Ff[0] + dx, Ff[1] - dy], Hh = [E[0] + dx, E[1] - dy];
    /* 立体の点 → 図の座標。頂点の記号（'A'〜'H'）か [横, 奥, 高さ]（0〜1 の割合） */
    const VM = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
    const P3 = (v) => { const q = typeof v === 'string' ? VM[v] : Array.isArray(v) ? v : v.p; return [A[0] + q[0] * sw + q[1] * dx, A[1] - q[2] * sh - q[1] * dy]; };
    const tint = p.tint ? ['#d6deee', '#c8d2e6', '#e4e9f4'] : ['#f4f6fb', '#e9edf6', '#fff'];
    let b = plg([E, Ff, G, Hh], { f: tint[0] }) + plg([Ff, B, C, G], { f: tint[1] }) + plg([A, B, Ff, E], { f: tint[2] });
    if (p.grid > 1) {
      /* 見えている 3 つの面を n × n に分ける（小さな立方体に切り分けた図） */
      const n = p.grid, tl = (u1, u2) => { const a1 = P3(u1), a2 = P3(u2); return ln(a1[0], a1[1], a2[0], a2[1], { w: 0.8, c: '#556' }); };
      for (let i = 1; i < n; i++) {
        const t = i / n;
        b += tl([t, 0, 0], [t, 0, 1]) + tl([0, 0, t], [1, 0, t]);
        b += tl([t, 0, 1], [t, 1, 1]) + tl([0, t, 1], [1, t, 1]);
        b += tl([1, t, 0], [1, t, 1]) + tl([1, 0, t], [1, 1, t]);
      }
    }
    b += ln(A[0], A[1], D[0], D[1], { d: '5 3', w: 1.1 }) + ln(D[0], D[1], C[0], C[1], { d: '5 3', w: 1.1 }) + ln(D[0], D[1], Hh[0], Hh[1], { d: '5 3', w: 1.1 });
    /* 立体の中や面の上にひく線：{a, b, dash, w, k:'a'（解答だけ・赤）} */
    (p.lines || []).forEach((L) => {
      if (L.k === 'a' && !ans) return;
      const a1 = P3(L.a), a2 = P3(L.b);
      b += ln(a1[0], a1[1], a2[0], a2[1], { c: L.k === 'a' ? ANSC : INK, w: L.w || 1.9, d: L.dash ? '5 3' : undefined });
    });
    /* 点の ●：向きのちがう線が集まる点（頂点・線の交わるところ）にはかかない（dot:true / false で指定もできる） */
    const segO = [[A, B], [B, C], [C, D], [D, A], [E, Ff], [Ff, G], [G, Hh], [Hh, E], [A, E], [B, Ff], [C, G], [D, Hh]].map(([a1, a2]) => ({ t: 'seg', a: a1, b: a2, k: 'q' }));
    (p.lines || []).forEach((L) => segO.push({ t: 'seg', a: P3(L.a), b: P3(L.b), k: L.k === 'a' ? 'a' : 'q' }));
    if (p.cut && p.cut.length >= 3) p.cut.forEach((v, i) => segO.push({ t: 'seg', a: P3(v), b: P3(p.cut[(i + 1) % p.cut.length]), k: 'q' }));
    const dotAt = (v, q, k) => (typeof v === 'object' && !Array.isArray(v) && (v.dot === true || v.dot === false) ? v.dot : ptNeedsDot({ p: q, k: k === 'a' ? 'a' : 'q' }, segO));
    (p.marks || []).forEach((m) => {
      if (m.k === 'a' && !ans) return;
      const q = P3(m.p), col = m.k === 'a' ? ANSC : INK;
      b += (dotAt(m, q, m.k) ? cir(q[0], q[1], 3, { f: col, c: col }) : '') + (m.n ? txt(q[0] + (m.dx === undefined ? 9 : m.dx), q[1] + (m.dy === undefined ? -6 : m.dy), m.n, { s: 15, a: 'start', c: col }) : '');
    });
    if (p.vl) {
      /* D の名前：横が短い直方体では，右下に置くと辺 BF や右の面の上の文字と重なるので，左上に置く */
      b += txt(A[0] - 10, A[1] + 15, 'A') + (p.la || p.lb ? txt(B[0] + 1, B[1] + 21, 'B') : txt(B[0] + 4, B[1] + 16, 'B')) + txt(C[0] + 12, C[1] + 4, 'C') + (D[0] > B[0] - 16 ? txt(D[0] - 7, D[1] - 5, 'D', { a: 'end' }) : txt(D[0] + 10, D[1] + 15, 'D'));
      /* F から A へ線をひくときは，F の名前が線にかからないように右の面に置く */
      const fa = (p.cut && p.cut.includes('F') && p.cut.includes('A')) || (p.lines || []).some((L) => (L.a === 'F' && L.b === 'A') || (L.a === 'A' && L.b === 'F'));
      b += txt(E[0] - 11, E[1] - 3, 'E') + (fa ? txt(Ff[0] + 9, Ff[1] + 13, 'F') : txt(Ff[0] - 7, Ff[1] + 16, 'F')) + txt(G[0] + 10, G[1] - 3, 'G') + txt(Hh[0] - 2, Hh[1] - 8, 'H');
    }
    if (p.cut && p.cut.length >= 3) {
      /* 切断面：頂点の記号（'A'〜'H'）か {p:[u,v,w], n:'M'}（辺上の点，u,v,w は 0〜1 の割合）を順に結ぶ */
      const VM = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
      const PF = (v) => { const q = typeof v === 'string' ? VM[v] : v.p; return [A[0] + q[0] * sw + q[1] * dx, A[1] - q[2] * sh - q[1] * dy]; };
      b += plg(p.cut.map(PF), { f: '#7f97d6', fo: 0.32, c: INK, w: 1.9 });
      p.cut.forEach((v) => { if (typeof v === 'object' && v.n) { const q = PF(v); b += (dotAt(v, q, 'q') ? cir(q[0], q[1], 3, { f: INK }) : '') + txt(q[0] + (v.dx === undefined ? 9 : v.dx), q[1] + (v.dy === undefined ? -6 : v.dy), v.n, { s: 15, a: 'start' }); } });
    }
    /* 辺の長さ：辺の両はしをむすぶ点線の弧（横は下，高さは左，奥行は右下） */
    if (p.la) b += arcLabel(A, B, p.la, 1);
    if (p.lc) b += arcLabel(E, A, p.lc, 1);
    if (p.lb) b += arcLabel(B, C, p.lb, 1);
    return { w: W, h: H + 12, body: b };
  },
};
FIG.triprism = {
  label: '三角柱',
  fields: [{ k: 'a', l: '底辺（比）', t: 'num' }, { k: 'b', l: '高さ（比）', t: 'num' }, { k: 'la', l: '底辺の表示', t: 'text' }, { k: 'lb', l: '直角をはさむ辺', t: 'text' }, { k: 'lh', l: '柱の高さの表示', t: 'text' }, { k: 'vl', l: '頂点の記号', t: 'sel', o: [['', 'なし'], ['1', 'A〜F']] }],
  draw(p) {
    const ma = Math.max(p.a || 4, p.b || 3);
    const sw = Math.max(60, 130 * (p.a || 4) / ma), sh = Math.max(50, 110 * (p.b || 3) / ma);
    const dx = 60, dy = 34, mx = 46, my = 26;
    const W = sw + dx + 2 * mx, H = sh + dy + 2 * my;
    const A = [mx, my + dy + sh], B = [mx + sw, my + dy + sh], C = [mx, my + dy];
    const D = [A[0] + dx, A[1] - dy], E = [B[0] + dx, B[1] - dy], Fp = [C[0] + dx, C[1] - dy];
    let b = plg([C, Fp, E, B], { f: '#eef1f8' }) + plg([A, B, C], { f: '#fff' });
    b += ln(A[0], A[1], D[0], D[1], { d: '5 3', w: 1.1 }) + ln(D[0], D[1], E[0], E[1], { d: '5 3', w: 1.1 }) + ln(D[0], D[1], Fp[0], Fp[1], { d: '5 3', w: 1.1 });
    b += ln(Fp[0], Fp[1], E[0], E[1]);
    b += ln(A[0] + 10, A[1], A[0] + 10, A[1] - 10, { w: 1 }) + ln(A[0], A[1] - 10, A[0] + 10, A[1] - 10, { w: 1 });
    if (p.vl) {
      b += txt(A[0] - 10, A[1] + 15, 'A') + (p.la || p.lh ? txt(B[0] + 1, B[1] + 21, 'B') : txt(B[0] + 10, B[1] + 15, 'B')) + txt(C[0] - 10, C[1] - 4, 'C');
      b += txt(D[0] + 4, D[1] + 17, 'D') + txt(E[0] + 11, E[1] + 5, 'E') + txt(Fp[0] + 8, Fp[1] - 8, 'F');
    }
    if (p.la) b += arcLabel(A, B, p.la, 1);
    if (p.lb) b += arcLabel(C, A, p.lb, 1);
    if (p.lh) b += arcLabel(B, E, p.lh, 1);
    return { w: W, h: H + 14, body: b };
  },
};
FIG.pyramid = {
  label: '正四角すい',
  fields: [{ k: 'a', l: '底面の1辺（比）', t: 'num' }, { k: 'h', l: '高さ（比）', t: 'num' }, { k: 'la', l: '底面の1辺の表示', t: 'text' }, { k: 'lh', l: '高さの表示', t: 'text' }, { k: 'ls', l: '側面の三角形の高さ（斜高）の表示', t: 'text' }],
  draw(p) {
    /* 斜高の文字を書くときは底面を広くして，文字が奥の辺にかからないようにする */
    const sw = p.ls ? 150 : 110, dx = 52, dy = 34, ph = clamp(sw * (p.h || 6) / (p.a || 6), 60, 140);
    /* 高さを表示するときは，左に弧を置く分だけ図を右へ寄せる */
    const mx = p.lh ? 40 + 18 + txtW(p.lh, 14) : 40, y1 = 30 + ph + dy;
    const A = [mx, y1], B = [mx + sw, y1], C = [B[0] + dx, y1 - dy], D = [A[0] + dx, y1 - dy];
    const cx = (A[0] + C[0]) / 2, cy = (A[1] + C[1]) / 2;
    const Pp = [cx, cy - ph];
    let b = ln(A[0], A[1], D[0], D[1], { d: '5 3', w: 1.1 }) + ln(D[0], D[1], C[0], C[1], { d: '5 3', w: 1.1 }) + ln(Pp[0], Pp[1], D[0], D[1], { d: '5 3', w: 1.1 });
    b += ln(A[0], A[1], B[0], B[1]) + ln(B[0], B[1], C[0], C[1]) + ln(Pp[0], Pp[1], A[0], A[1]) + ln(Pp[0], Pp[1], B[0], B[1]) + ln(Pp[0], Pp[1], C[0], C[1]);
    b += ln(Pp[0], Pp[1], cx, cy, { d: '4 3', w: 1.1 }) + cir(cx, cy, 2, { f: INK });
    b += txt(Pp[0], Pp[1] - 8, 'P', { s: 15 }) + txt(A[0] - 10, A[1] + 15, 'A') + txt(B[0] + 4, B[1] + 16, 'B') + txt(C[0] + 12, C[1] + 4, 'C') + txt(D[0] + 4, D[1] - 6, 'D');
    if (p.la) b += arcLabel(A, B, p.la, 1);
    if (p.ls) {
      const M = [(A[0] + B[0]) / 2, A[1]];
      b += ln(Pp[0], Pp[1], M[0], M[1], { w: 1.3 }) + ln(M[0] - 7, M[1] - 3, M[0] - 1, M[1] - 10, { w: 1 }) + ln(M[0] - 1, M[1] - 10, M[0] + 6, M[1] - 7, { w: 1 });
      /* 斜高の文字：手前の面の下のほう（辺 PA と重ならない広いところ）で，線のすぐ左に書く */
      const t = 20 / (M[1] - Pp[1]);
      b += txt(M[0] + (Pp[0] - M[0]) * t - 5, M[1] - 20 + 5, p.ls, { s: 14, a: 'end' });
    }
    /* 高さ：立体の左外に，頂点の高さから底面の中心の高さまでの弧（細い破線で高さをそろえて示す） */
    if (p.lh) { const xl = A[0] - 16; b += ln(Pp[0], Pp[1], xl - 3, Pp[1], { d: '3 3', w: 0.8 }) + ln(cx, cy, xl - 3, cy, { d: '3 3', w: 0.8 }) + arcLabel([xl, Pp[1]], [xl, cy], p.lh, 1); }
    return { w: sw + dx + mx + 40, h: y1 + 40, body: b };
  },
};

/* ---- 回転体のもとになる平面図形（軸つき） ---- */
FIG.rotate = {
  label: '回転させる図形',
  fields: [
    { k: 'kind', l: '図形', t: 'sel', o: [['tri', '直角三角形'], ['rect', '長方形'], ['trap', '台形']] },
    { k: 'a', l: '軸にそう辺（比）', t: 'num' }, { k: 'b', l: '軸に垂直な辺（比）', t: 'num' },
    { k: 'hl', l: '軸にそう辺の表示', t: 'text' }, { k: 'wl', l: '軸に垂直な辺の表示', t: 'text' }, { k: 'tl', l: '台形の上底の表示', t: 'text' },
  ],
  draw(p) {
    const kind = p.kind || 'tri';
    const Hh = 112, w = clamp(Hh * (p.b || 3) / (p.a || 4), 42, 150);
    const mx = 56, top = 34, bot = top + Hh, W = mx + w + 70, H = bot + 44;
    let b = ln(mx, top - 22, mx, bot + 20, { d: '10 3 2 3', w: 1.2 }) + txt(mx - 10, top - 12, '軸', { s: 13, a: 'end' });
    let pts, names;
    if (kind === 'rect') { pts = [[mx, top], [mx, bot], [mx + w, bot], [mx + w, top]]; names = ['A', 'B', 'C', 'D']; }
    else if (kind === 'trap') { const w2 = clamp(w * (p.t || 0.5), 20, w - 12); pts = [[mx, top], [mx, bot], [mx + w, bot], [mx + w2, top]]; names = ['A', 'B', 'C', 'D']; }
    else { pts = [[mx, top], [mx, bot], [mx + w, bot]]; names = ['A', 'B', 'C']; }
    b += plg(pts, { f: '#cfd8ea', w: 1.7 });
    b += ln(mx, bot - 11, mx + 11, bot - 11, { w: 1 }) + ln(mx + 11, bot - 11, mx + 11, bot, { w: 1 });
    if (kind !== 'tri') b += ln(mx, top + 11, mx + 11, top + 11, { w: 1 }) + ln(mx + 11, top + 11, mx + 11, top, { w: 1 });
    /* 頂点の名前：長さの弧（軸にそう辺は左，下の辺は下，台形の上の辺は上）をよけて置く */
    pts.forEach((q, k) => {
      if (k === 0) b += kind === 'trap' && p.tl ? txt(q[0] - 8, q[1] + 6, names[k], { s: 15, a: 'end' }) : txt(q[0] + 10, q[1] - 6, names[k], { s: 15, a: 'start' });
      else if (k === 1) b += txt(q[0] - 8, q[1] + 17, names[k], { s: 15, a: 'end' });
      else b += txt(q[0] + 10, q[1] + (k === 2 ? 16 : -6), names[k], { s: 15, a: 'start' });
    });
    if (p.hl) b += arcLabel(pts[0], pts[1], p.hl, 1);
    if (p.wl) b += arcLabel(pts[1], pts[2], p.wl, 1);
    if (p.tl && kind === 'trap') b += arcLabel(pts[0], pts[3], p.tl, -1);
    return { w: W, h: H, body: b };
  },
};

/* ---- ヒストグラム ---- */
FIG.hist = {
  label: 'ヒストグラム',
  fields: [
    { k: 'edges', l: '階級の境界', t: 'text', hint: '0,10,20,30,40,50', get: (p) => (p.edges || []).join(','), set: (p, s) => { p.edges = s.split(/[,、，]/).map((v) => parseFloat(v)).filter((v) => !isNaN(v)); } },
    { k: 'freq', l: '度数', t: 'text', hint: '2,5,9,6,3', get: (p) => (p.freq || []).join(','), set: (p, s) => { p.freq = s.split(/[,、，]/).map((v) => parseFloat(v)).filter((v) => !isNaN(v)); } },
    { k: 'xl', l: '横軸の単位', t: 'text' }, { k: 'yl', l: '縦軸の単位', t: 'text' },
    { k: 'poly', l: '度数折れ線', t: 'sel', o: [['', 'かかない'], ['1', 'かく']] },
  ],
  draw(p, ans) {
    const edges = p.edges || [0, 10, 20, 30, 40], freq = p.freq || [3, 6, 8, 4];
    const nb = freq.length, bw = clamp(Math.floor(330 / nb), 30, 56);
    /* 横軸の単位は右はしの数字の後ろに置き，その幅の分だけ右の余白をとる */
    const xlW = p.xl ? [...String(p.xl)].reduce((w, ch) => w + (ch.charCodeAt(0) > 255 ? 12 : 7), 0) : 0, xlOff = String(edges[nb] !== undefined ? edges[nb] : '').length * 3.6 + 6;
    /* 度数折れ線が左右の外まで出るときは，半階級ぶんあける（縦軸の数字に線が重ならないように） */
    const hasPoly = p.poly || p.apoly, padL = hasPoly && freq[0] > 0 ? bw / 2 : 0, padR = hasPoly && freq[nb - 1] > 0 ? bw / 2 : 0;
    const xlX = Math.max(xlOff, padR + 8);
    const ml = 44, mt = 26, mb = 40, mr = Math.round(padR) + (p.xl ? Math.max(30, Math.round(xlX - padR + xlW + 10)) : 30);
    const maxf = Math.max.apply(null, freq);
    const ystep = maxf > 12 ? 2 : 1;
    const ymax = Math.ceil((maxf + 1) / ystep) * ystep;
    const unit = clamp(Math.floor(170 / ymax), 8, 24), chH = ymax * unit;
    const W = ml + padL + nb * bw + mr, H = mt + chH + mb;
    const X = (i) => ml + padL + i * bw, Y = (f) => mt + chH - f * unit;
    let b = '';
    for (let f = 0; f <= ymax; f += ystep) {
      b += ln(ml, Y(f), X(nb) + padR + 6, Y(f), { c: f === 0 ? INK : GRID, w: f === 0 ? 1.5 : 0.8 });
      b += txt(ml - 7, Y(f) + 4, String(f), { s: 12, a: 'end' });
    }
    freq.forEach((f, i) => { b += `<rect x="${fx(X(i))}" y="${fx(Y(f))}" width="${bw}" height="${fx(f * unit)}" fill="${SOFT}" stroke="${INK}" stroke-width="1.3"/>`; });
    b += ln(ml, mt - 6, ml, mt + chH, { w: 1.5 });
    edges.forEach((e, i) => { if (i <= nb) b += txt(X(i), mt + chH + 17, String(e), { s: 12 }); });
    if (p.xl) b += txt(X(nb) + xlX, mt + chH + 17, p.xl, { s: 12, a: 'start' });
    if (p.yl) b += txt(ml - 8, mt - 10, p.yl, { s: 12, a: 'end' });
    if (p.poly || (ans && p.apoly)) {
      const col = p.poly ? INK : ANSC;
      const dots = freq.map((f, i) => [X(i) + bw / 2, Y(f)]);
      /* 両端の階級がすでに度数 0 なら，その外へはのばさない */
      const pts = [].concat(freq[0] > 0 ? [[X(0) - bw / 2, Y(0)]] : [], dots, freq[nb - 1] > 0 ? [[X(nb) + bw / 2, Y(0)]] : []);
      b += pth('M' + pts.map((q) => fx(q[0]) + ' ' + fx(q[1])).join('L'), { c: col, w: 1.8 });
      dots.forEach((q) => { b += cir(q[0], q[1], 3, { f: col, c: col }); });
    }
    return { w: W, h: H, body: b };
  },
};

/* ---- 箱ひげ図 ----
   rows: [{l:'1組', v:[最小値, 第1四分位数, 中央値, 第3四分位数, 最大値], mean?}] ／ arows は解答にだけ赤で出す
   slots: 空欄の行も含めて何行ぶんの場所をとるか（「箱ひげ図をかきなさい」用） */
function parseBoxRows(s) {
  return String(s || '').split('\n').map((t) => t.trim()).filter(Boolean).map((t) => {
    const m = /^(?:([^:：]*)[:：])?\s*(.+)$/.exec(t), v = (m ? m[2] : t).split(/[,、，\s]+/).map(Number).filter((x) => !isNaN(x));
    return v.length === 5 ? { l: m && m[1] ? m[1].trim() : '', v } : null;
  }).filter(Boolean);
}
FIG.boxplot = {
  label: '箱ひげ図',
  fields: [
    { k: 'min', l: '目もりの左端', t: 'num' }, { k: 'max', l: '目もりの右端', t: 'num' }, { k: 'step', l: '目もりの間隔', t: 'num' }, { k: 'lstep', l: '数字を書く間隔', t: 'num' },
    { k: 'rows', l: '箱ひげ図（1行に1つ。名前:最小値,第1四分位数,中央値,第3四分位数,最大値）', t: 'area', get: (p) => (p.rows || []).map((r) => (r.l ? r.l + ':' : '') + r.v.join(',')).join('\n'), set: (p, s) => { p.rows = parseBoxRows(s); } },
    { k: 'arows', l: '解答にだけ出す箱ひげ図', t: 'area', get: (p) => (p.arows || []).map((r) => (r.l ? r.l + ':' : '') + r.v.join(',')).join('\n'), set: (p, s) => { p.arows = parseBoxRows(s); } },
    { k: 'xl', l: '目もりの単位', t: 'text' },
  ],
  draw(p, ans) {
    const min = p.min !== undefined ? p.min : 0, max = p.max !== undefined ? p.max : 100, step = p.step || 10, lstep = p.lstep || step;
    const qs = (p.rows || []).map((r) => Object.assign({ c: INK }, r)), as = (p.arows || []).map((r) => Object.assign({ c: ANSC, k: 'a' }, r));
    const n = Math.max(1, p.slots || 0, qs.length + as.length), RH = 38, mt = 12;
    const labs = qs.concat(as).map((r) => r.l || ''), lw = Math.max(0, ...labs.map((l) => [...l].reduce((w, ch) => w + (ch.charCodeAt(0) > 255 ? 14 : 8), 0)));
    /* 目もりの単位（（点）など）は，右はしの数字の後ろに置き，その幅の分だけ右の余白をとる */
    const xlW = p.xl ? [...String(p.xl)].reduce((w, ch) => w + (ch.charCodeAt(0) > 255 ? 12 : 7), 0) : 0, xlOff = String(fmtCo(max)).length * 3.6 + 6;
    const ml = 18 + (lw ? lw + 10 : 0), mr = p.xl ? Math.round(xlOff + xlW + 10) : 22, WW = clamp(Math.round(((max - min) / step) * 30), 260, 420), u = WW / (max - min);
    const X = (v) => ml + (v - min) * u, yAx = mt + n * RH + 4, W = ml + WW + mr, H = yAx + 30;
    let b = '';
    const k0 = Math.ceil(min / step - 1e-9), k1 = Math.floor(max / step + 1e-9);
    for (let k = k0; k <= k1; k++) {
      const v = k * step, x = X(v);
      b += ln(x, mt - 2, x, yAx, { c: GRID, w: 0.8 });
      b += ln(x, yAx, x, yAx + 5, { w: 1.2 });
      if (Math.abs(v / lstep - Math.round(v / lstep)) < 1e-9) b += txt(x, yAx + 20, fmtCo(v), { s: 12 });
    }
    b += ln(X(min) - 4, yAx, X(max) + 6, yAx, { w: 1.5 });
    if (p.xl) b += txt(X(max) + xlOff, yAx + 20, p.xl, { s: 12, a: 'start' });
    const drawRow = (r, i) => {
      const [mn, q1, q2, q3, mx] = r.v, yc = mt + i * RH + RH / 2, hh = 9, col = r.c;
      let s2 = ln(X(mn), yc, X(q1), yc, { c: col, w: 1.6 }) + ln(X(q3), yc, X(mx), yc, { c: col, w: 1.6 });
      s2 += `<rect x="${fx(X(q1))}" y="${fx(yc - hh)}" width="${fx(X(q3) - X(q1))}" height="${2 * hh}" fill="${r.k === 'a' ? '#fbe3e0' : SOFT}" stroke="${col}" stroke-width="1.6"/>`;
      s2 += ln(X(q2), yc - hh, X(q2), yc + hh, { c: col, w: 2.2 }) + ln(X(mn), yc - 5, X(mn), yc + 5, { c: col, w: 1.4 }) + ln(X(mx), yc - 5, X(mx), yc + 5, { c: col, w: 1.4 });
      if (r.mean !== undefined) s2 += txt(X(r.mean), yc + 5, '+', { c: col, s: 16, b: true });
      if (r.l) s2 += txt(ml - 10, yc + 5, r.l, { c: col, s: 14, a: 'end' });
      return s2;
    };
    qs.forEach((r, i) => { b += drawRow(r, i); });
    if (ans) as.forEach((r, i) => { b += drawRow(r, qs.length + i); });
    return { w: W, h: H, body: b };
  },
};

/* ---- 表（HTML） ---- */
FIG.table = {
  label: '表',
  fields: [
    { k: 'rows', l: '表の中身（1行=1行、セルは | で区切り、?で始まるセルは空欄）', t: 'area', get: (p) => (p.rows || []).map((r) => r.map((c) => (typeof c === 'object' ? (c.b ? '?' : '') + c.v : c)).join('|')).join('\n'), set: (p, s) => { p.rows = s.split('\n').filter((l) => l.trim() !== '').map((l) => l.split('|').map((c) => { c = c.trim(); return c[0] === '?' ? { v: c.slice(1), b: 1 } : c; })); } },
  ],
  draw(p, ans) {
    const rows = p.rows || [['x', '1', '2'], ['y', '?3', '6']];
    const head = p.head !== false;
    let h = '<table class="ftab">';
    rows.forEach((r, ri) => {
      h += '<tr>';
      r.forEach((c, ci) => {
        const isB = typeof c === 'object' && c.b;
        const v = typeof c === 'object' ? c.v : c;
        const tag = (ri === 0 && head) || (ci === 0 && p.fcol !== false) ? 'th' : 'td';
        const inner = isB ? (ans ? `<span class="ansr">${renderText(v)}</span>` : '&nbsp;') : renderText(v);
        h += `<${tag}${isB ? ' class="blankc"' : ''}>${inner}</${tag}>`;
      });
      h += '</tr>';
    });
    return { html: h + '</table>' };
  },
};

/* ---- マッチ棒 ---- */
FIG.match = {
  label: 'マッチ棒の図形',
  fields: [{ k: 'shape', l: '形', t: 'sel', o: [['sq', '正方形'], ['tri', '正三角形'], ['hex', '正六角形']] }, { k: 'n', l: '並べる個数', t: 'num' }],
  draw(p) {
    const shape = p.shape || 'sq', n = p.n || 3, L = 38, gap = 34;
    const stick = (x1, y1, x2, y2) => ln(x1, y1, x2, y2, { c: '#7a5326', w: 3.6, cap: true });
    let b = '', x = 20, maxH = 0, widthTot = 20;
    const groups = [];
    for (let k = 1; k <= n; k++) groups.push(k);
    groups.forEach((k, gi) => {
      let w, h, s = '';
      const ox = widthTot, oy = 24;
      if (shape === 'sq') {
        w = k * L; h = L;
        for (let i = 0; i < k; i++) { s += stick(ox + i * L, oy, ox + (i + 1) * L, oy) + stick(ox + i * L, oy + L, ox + (i + 1) * L, oy + L); }
        for (let i = 0; i <= k; i++) s += stick(ox + i * L, oy, ox + i * L, oy + L);
      } else if (shape === 'tri') {
        const th = L * Math.sqrt(3) / 2; w = (k + 1) * L / 2; h = th;
        const bx = (i) => ox + i * L, tx2 = (i) => ox + (i + 0.5) * L;
        const zig = []; for (let e = 0; e <= k; e++) { const a2 = e % 2 === 0 ? [bx(e / 2), oy + th] : [tx2((e - 1) / 2), oy]; const b2 = e % 2 === 0 ? [tx2(e / 2), oy] : [bx((e + 1) / 2), oy + th]; s += stick(a2[0], a2[1], b2[0], b2[1]); }
        for (let t = 1; t <= k; t++) { if (t % 2 === 1) { const i = (t - 1) / 2; s += stick(bx(i), oy + th, bx(i + 1), oy + th); } else { const i = t / 2 - 1; s += stick(tx2(i), oy, tx2(i + 1), oy); } }
      } else {
        const R = L; const wd = Math.sqrt(3) * R; w = k * wd; h = 2 * R;
        for (let i = 0; i < k; i++) {
          const cx = ox + wd / 2 + i * wd, cy = oy + R;
          const v = []; for (let a2 = 0; a2 < 6; a2++) v.push([cx + R * Math.cos(rad(30 + 60 * a2)), cy - R * Math.sin(rad(30 + 60 * a2))]);
          for (let a2 = 0; a2 < 6; a2++) { if (i > 0 && a2 === 2) continue; s += stick(v[a2][0], v[a2][1], v[(a2 + 1) % 6][0], v[(a2 + 1) % 6][1]); }
        }
      }
      b += s; maxH = Math.max(maxH, h);
      b += txt(ox + w / 2, oy + h + 26, '（' + k + '）', { s: 13 });
      widthTot += w + gap;
    });
    return { w: widthTot, h: maxH + 70, body: b };
  },
};

/* ---- 作図（垂直二等分線など） ---- */
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, k) => [a[0] * k, a[1] * k],
  len: (a) => Math.hypot(a[0], a[1]), unit: (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; }, ang: (a) => (Math.atan2(a[1], a[0]) * 180) / Math.PI,
};
function markArc(c, r, centerAng, span) { return pth(sArc(c[0], c[1], r, centerAng - span, centerAng + span), { c: ANSC, w: 1.3 }); }
FIG.construct = {
  label: '作図（コンパス・定規）',
  fields: [
    { k: 'kind', l: '作図の種類', t: 'sel', o: [['perpbis', '線分の垂直二等分線'], ['angbis', '角の二等分線'], ['perpfrom', '直線外の点から垂線'], ['perpat', '直線上の点で垂線']] },
    { k: 'tilt', l: '傾き（度）', t: 'num' },
  ],
  draw(p, ans) {
    const kind = p.kind || 'perpbis', tilt = p.tilt !== undefined ? p.tilt : 12;
    const W = 320, H = 200;
    let b = '';
    const lab = (pt, s2, dx, dy) => txt(pt[0] + dx, pt[1] + dy, s2, { s: 15 });
    const dot = (pt, col) => cir(pt[0], pt[1], 3, { f: col || INK, c: col || INK });
    if (kind === 'perpbis') {
      const A = [58, 108 + tilt], B = [262, 96 - tilt];
      b += ln(A[0], A[1], B[0], B[1], { w: 1.8 }) + dot(A) + dot(B) + lab(A, 'A', -8, 20) + lab(B, 'B', 6, 20);
      if (ans) {
        const d = V.len(V.sub(B, A)), M = V.mul(V.add(A, B), 0.5), u = V.unit(V.sub(B, A)), nrm = [-u[1], u[0]];
        /* コンパスの弧が図の上下にはみ出さない半径・長さにする */
        const r = 0.6 * d, h = Math.sqrt(r * r - (d / 2) * (d / 2));
        const P = V.add(M, V.mul(nrm, h)), Q = V.sub(M, V.mul(nrm, h));
        [[A, P], [A, Q], [B, P], [B, Q]].forEach(([c, t]) => { b += markArc(c, r, V.ang(V.sub(t, c)), 18); });
        b += ln(P[0] + nrm[0] * 12, P[1] + nrm[1] * 12, Q[0] - nrm[0] * 12, Q[1] - nrm[1] * 12, { c: ANSC, w: 2 }) + dot(M, ANSC) + dot(P, ANSC) + dot(Q, ANSC);
      }
    } else if (kind === 'angbis') {
      const O = [64, 176], a1 = -(14 + tilt / 2), a2 = -(72 + tilt / 2);
      /* 半直線 OY は，傾けても図の上にはみ出さない長さにする */
      const X1 = [O[0] + 230 * Math.cos(rad(a1)), O[1] + 230 * Math.sin(rad(a1))], Y1 = [O[0] + 150 * Math.cos(rad(a2)), O[1] + 150 * Math.sin(rad(a2))];
      b += ln(O[0], O[1], X1[0], X1[1], { w: 1.8 }) + ln(O[0], O[1], Y1[0], Y1[1], { w: 1.8 }) + dot(O) + lab(O, 'O', -12, 16) + lab(X1, 'X', 8, 6) + lab(Y1, 'Y', 6, -6);
      if (ans) {
        const r = 62, P = [O[0] + r * Math.cos(rad(a1)), O[1] + r * Math.sin(rad(a1))], Q = [O[0] + r * Math.cos(rad(a2)), O[1] + r * Math.sin(rad(a2))];
        b += markArc(O, r, a1, 6) + markArc(O, r, a2, 6);
        const pq = V.len(V.sub(P, Q)), s2 = pq * 0.85, M = V.mul(V.add(P, Q), 0.5), u = V.unit(V.sub(Q, P)), nrm = [u[1], -u[0]];
        const hh = Math.sqrt(s2 * s2 - (pq / 2) * (pq / 2));
        const cand = [V.add(M, V.mul(nrm, hh)), V.sub(M, V.mul(nrm, hh))];
        const Rr = cand.reduce((a3, c3) => (V.len(V.sub(c3, O)) > V.len(V.sub(a3, O)) ? c3 : a3));
        b += markArc(P, s2, V.ang(V.sub(Rr, P)), 14) + markArc(Q, s2, V.ang(V.sub(Rr, Q)), 14);
        const dir = V.unit(V.sub(Rr, O));
        b += ln(O[0], O[1], O[0] + dir[0] * 215, O[1] + dir[1] * 215, { c: ANSC, w: 2 }) + dot(P, ANSC) + dot(Q, ANSC) + dot(Rr, ANSC);
      }
    } else if (kind === 'perpfrom') {
      const A = [28, 104 + tilt], B = [292, 96 - tilt], Pp = [160, 26];
      b += ln(A[0], A[1], B[0], B[1], { w: 1.8 }) + lab([300, 96 - tilt], 'ℓ', 4, 18) + dot(Pp) + lab(Pp, 'P', 12, 4);
      if (ans) {
        const u = V.unit(V.sub(B, A)), nrm = [-u[1], u[0]];
        const rel = V.sub(Pp, A), t = rel[0] * u[0] + rel[1] * u[1], foot = V.add(A, V.mul(u, t));
        const dist = V.len(V.sub(Pp, foot)), rho = dist * 1.35, half = Math.sqrt(rho * rho - dist * dist);
        const Cc = V.sub(foot, V.mul(u, half)), Dd = V.add(foot, V.mul(u, half));
        b += markArc(Pp, rho, V.ang(V.sub(Cc, Pp)), 8) + markArc(Pp, rho, V.ang(V.sub(Dd, Pp)), 8);
        const cd = 2 * half, s2 = cd * 0.72;
        const hh = Math.sqrt(s2 * s2 - (cd / 2) * (cd / 2)), below = nrm[1] > 0 ? nrm : [-nrm[0], -nrm[1]];
        const Qq = V.add(foot, V.mul(below, hh));
        b += markArc(Cc, s2, V.ang(V.sub(Qq, Cc)), 14) + markArc(Dd, s2, V.ang(V.sub(Qq, Dd)), 14);
        b += ln(Pp[0], Pp[1], Qq[0] + (Qq[0] - Pp[0]) * 0.15, Qq[1] + (Qq[1] - Pp[1]) * 0.15, { c: ANSC, w: 2 }) + dot(Cc, ANSC) + dot(Dd, ANSC) + dot(Qq, ANSC) + dot(foot, ANSC);
      }
    } else {
      const A = [28, 108 + tilt], B = [292, 98 - tilt];
      const u = V.unit(V.sub(B, A)), Pp = V.add(A, V.mul(u, 150));
      b += ln(A[0], A[1], B[0], B[1], { w: 1.8 }) + lab([300, 98 - tilt], 'ℓ', 4, 18) + dot(Pp) + lab(Pp, 'P', 4, 20);
      if (ans) {
        const nrm = [-u[1], u[0]];
        const rho = 46, Cc = V.sub(Pp, V.mul(u, rho)), Dd = V.add(Pp, V.mul(u, rho));
        b += markArc(Pp, rho, V.ang(V.sub(Cc, Pp)), 10) + markArc(Pp, rho, V.ang(V.sub(Dd, Pp)), 10);
        const s2 = rho * 1.4, hh = Math.sqrt(s2 * s2 - rho * rho);
        const Q1 = V.add(Pp, V.mul(nrm, hh)), Q2 = V.sub(Pp, V.mul(nrm, hh));
        [Cc, Dd].forEach((c) => { b += markArc(c, s2, V.ang(V.sub(Q1, c)), 12) + markArc(c, s2, V.ang(V.sub(Q2, c)), 12); });
        b += ln(Q1[0] + nrm[0] * 16, Q1[1] + nrm[1] * 16, Q2[0] - nrm[0] * 16, Q2[1] - nrm[1] * 16, { c: ANSC, w: 2 }) + dot(Cc, ANSC) + dot(Dd, ANSC) + dot(Q1, ANSC) + dot(Q2, ANSC);
      }
    }
    return { w: W + 24, h: H + 24, body: `<g transform="translate(12,12)">${b}</g>` };
  },
};

/* ---- 自由図形（図形編集ツールで作る） ----
   p = { w, h, u, grid, objs:[…] }  座標は「目もり」単位・左下が原点・上が +y
   objs の種類: poly seg circle sector arc pt text ra ang dim ／ k:'a' は解答にだけ表示（赤） */
function drawGeom(p) {
  const u = p.u || 28, m = 30, w = p.w || 16, h = p.h || 10;
  return { u, m, w, h, W: w * u + 2 * m, H: h * u + 2 * m, X: (x) => m + x * u, Y: (y) => m + (h - y) * u, ix: (vx) => (vx - m) / u, iy: (vy) => h - (vy - m) / u };
}
const dAng = (v, a) => (Math.atan2(a[1] - v[1], a[0] - v[0]) * 180) / Math.PI;
/* 文字の幅（px）の見つもり：全角は文字の大きさ，半角はその 0.54 倍くらい */
const txtW = (s, fs) => [...String(s === undefined || s === null ? '' : s)].reduce((w2, ch) => w2 + (ch.charCodeAt(0) > 255 ? fs : ch === ' ' ? fs * 0.3 : fs * 0.54), 0);
/* 線分 p1-p2 と線分 p3-p4 が（端でなく途中で）交わるか */
function segCross(x1, y1, x2, y2, x3, y3, x4, y4) {
  const d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3); if (Math.abs(d) < 1e-9) return false;
  const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d, s = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d;
  return t > 0.001 && t < 0.999 && s > 0.001 && s < 0.999;
}
/* 線分 (ax,ay)-(bx,by) が箱 B=[x0,y0,x1,y1] にかかるか */
function segHitsBox(ax, ay, bx, by, B) {
  let t0 = 0, t1 = 1; const dx = bx - ax, dy = by - ay;
  const clip = (p2, q) => { if (Math.abs(p2) < 1e-12) return q >= 0; const r = q / p2; if (p2 < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } return true; };
  return clip(-dx, ax - B[0]) && clip(dx, B[2] - ax) && clip(-dy, ay - B[1]) && clip(dy, B[3] - ay);
}
/* ---- 長さの表し方：線分の両はしを点線の弧でむすび，弧のまん中に長さを書く ----
   A, B は px。off（目もり）の符号でふくらむ向き（A→B の右側〈画面〉が正），大きさでふくらみを決める。
   ・|off| が 1 以下：ふくらみは線分の長さに合わせて自動（文字が線にかからない高さ以上）
   ・|off| が 1 より大きい：|off| 目もり分だけふくらませる（ほかの弧や文字をよけたいとき）
   線分が短くて弧のまん中に文字が入らないときは，小さな弧をかいて，その外側に文字を書く（full） */
function dimGeom(A, B, s, off, u, opt) {
  opt = opt || {};
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const of = off === undefined || off === null ? 0.7 : off, sg = (of >= 0 ? 1 : -1) * (opt.flip || 1), a = Math.abs(of), nx = -uy * sg, ny = ux * sg;
  const fs = opt.sz || 14, str = s === undefined || s === null ? '' : String(s), hw = str ? txtW(str, fs) / 2 : 0, hh = str ? fs / 2 : 0;
  const hn = Math.abs(nx) * hw + Math.abs(ny) * hh, hmin = str ? hn + 4 : 6;
  let h = Math.max(hmin, opt.h !== undefined ? opt.h : a > 1 ? a * u : Math.min(Math.max(a, 0.7) * u, 0.18 * L + 4));
  const e0 = str ? Math.min(Math.abs(ux) > 1e-6 ? hw / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-6 ? hh / Math.abs(uy) : 1e9) + 3 : 0;
  let full = false;
  /* hz：文字を線分のまん中の真横に置く（平行線にはさまれたななめの線分など）。弧は浅くかき，文字はその外側 */
  const hz = !!opt.hz && str && Math.abs(uy) > 0.3;
  if (hz) { full = true; h = clamp(0.16 * L, 6, 12); }
  else if (str && (e0 > L / 2 - 5 || hmin > 0.5 * L)) { full = true; h = clamp(0.2 * L, 5, 10); }
  else h = Math.min(h, 0.5 * L);
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
  /* at（0〜1，0.5 がまん中）で文字を弧にそってずらせる。ずらしたときは，文字が線分にかからない高さまで弧をふくらませる */
  const t0 = full || !str ? 0 : clamp(2 * (opt.at === undefined || opt.at === null ? 0.5 : opt.at) - 1, -0.8, 0.8);
  let R = 0, p0 = 0;
  for (let k = 0; k < 4; k++) {
    R = (L * L / 4 + h * h) / (2 * h); p0 = Math.asin(Math.min(1, L / 2 / R));
    if (!t0) break;
    const d = R * Math.cos(p0 * t0) - (R - h); if (d >= hmin - 0.1 || h >= 0.5 * L) break;
    h = Math.min(0.5 * L, h + (hmin - d) * 1.2);
  }
  const cx = mx + nx * (h - R), cy = my + ny * (h - R), apex = [mx + nx * h, my + ny * h];
  const ph = p0 * t0, cs = Math.cos(ph), sn = Math.sin(ph);
  /* 短い線分（full）：小さな弧の外側に文字。hz のときは線分のまん中の真横に置く */
  const c = full ? (hz ? [mx + Math.sign(nx) * (h / Math.abs(uy) + 3 + hw), my] : [apex[0] + nx * (hn + 3), apex[1] + ny * (hn + 3)]) : [cx + R * (nx * cs + ux * sn), cy + R * (ny * cs + uy * sn)];
  /* 弧にそって文字をよける長さ（片側）：文字のところでの弧の向きで測る */
  const tx = ux * cs - nx * sn, ty = uy * cs - ny * sn;
  const e = str ? Math.min(Math.abs(tx) > 1e-6 ? hw / Math.abs(tx) : 1e9, Math.abs(ty) > 1e-6 ? hh / Math.abs(ty) : 1e9) + 3 : 0;
  /* 弧の上で文字のために空ける範囲（t = -1 が A，1 が B） */
  const tg = full || !str ? 0 : Math.min(t0 ? 2 : 0.92, Math.asin(Math.min(1, e / R)) / p0);
  return { A, B, L, ux, uy, nx, ny, sg, h, hmin, R, p0, cx, cy, apex, c, hw, hh, e, t0, tg, full, s: str, fs };
}
/* 弧の上の点（t = -1 が A，0 がまん中，1 が B） */
function dimArcPt(G, t) {
  const ph = G.p0 * t, cs = Math.cos(ph), sn = Math.sin(ph);
  return [G.cx + G.R * (G.nx * cs + G.ux * sn), G.cy + G.R * (G.ny * cs + G.uy * sn)];
}
function dimArcSVG(G, col) {
  const st = { c: col, w: 1.15, d: '2.4 2.6' }, sw = G.sg > 0 ? 0 : 1, R = fx(G.R);
  const arc = (p, q, f) => pth(`M${fx(p[0])} ${fx(p[1])}A${R} ${R} 0 0 ${f} ${fx(q[0])} ${fx(q[1])}`, st);
  if (G.full || !G.s) return arc(G.A, G.B, sw);
  const ta = G.t0 - G.tg, tb = G.t0 + G.tg;
  return (ta > -0.97 ? arc(G.A, dimArcPt(G, ta), sw) : '') + (tb < 0.97 ? arc(G.B, dimArcPt(G, tb), 1 - sw) : '');
}
const dimTextSVG = (G, col) => (G.s ? txt(G.c[0], G.c[1] + (5 * G.fs) / 14, G.s, { c: col, s: G.fs }) : '');
/* 弧つきの長さ（ほかの種類の図からも使う）。side は +1 / -1（A→B の右側〈画面〉が +1），sag はふくらみ(px) */
function arcLabel(A, B, s, side, sag, col) {
  const G = dimGeom(A, B, s, (side || 1) * (sag ? Math.max(1.01, sag / 24) : 0.7), 24);
  return dimArcSVG(G, col || INK) + dimTextSVG(G, col || INK);
}
/* 目もり単位で：長さの弧のまん中（apex）・文字の中心（c）・弧の上の点列（図形編集ツール用） */
function dimGeomU(o, u) {
  const G = dimGeom([o.a[0] * u, -o.a[1] * u], [o.b[0] * u, -o.b[1] * u], o.s, o.off, u, { h: o.fix ? Math.abs(o.off === undefined || o.off === null ? 0.7 : o.off) * u : undefined, at: o.at, sz: o.sz, hz: o.hz }), back = (q) => [q[0] / u, -q[1] / u];
  const pts = []; for (let i = -8; i <= 8; i++) pts.push(back(dimArcPt(G, i / 8)));
  return { apex: back(G.apex), c: back(G.c), pts, full: G.full };
}
/* 点に ● をかくかどうか。dot が true / false ならそのとおり。
   指定がないとき：向きのちがう線が 2 本以上集まる点（頂点・交点）と，線の端には ● をかかない。
   線の途中にある点（辺の上を動く点など）・どの線にものっていない点・円の中心（線が 1 方向だけ）には ● をかく。
   問題の点は，解答にだけ出る線では変えない（問題の図と解答の図で ● が変わらないように） */
function ptNeedsDot(o, objs) {
  if (o.dot === true || o.dot === false) return o.dot;
  const p = o.p, eps = 0.04, out = []; let center = false;
  const push = (dx, dy) => { out.push(((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360); };
  const onSeg = (a, b, both) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1e-9) return false;
    const t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (l * l), 0, 1);
    if (Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t) > eps) return false;
    if (both || t * l > eps) push(-dx, -dy);
    if (both || (1 - t) * l > eps) push(dx, dy);
    return true;
  };
  objs.forEach((q) => {
    if (q === o || (q.k === 'a' && o.k !== 'a')) return;
    if (q.t === 'seg' && q.a && q.b) onSeg(q.a, q.b);
    else if (q.t === 'poly' && q.pts && q.pts.length >= 2) {
      const n = q.pts.length;
      /* 点列でかいた曲線は 1 本の線として数える（通りぬけ） */
      if (q.open && n > 6) { for (let i = 0; i + 1 < n; i++) if (onSeg(q.pts[i], q.pts[i + 1], true)) break; }
      else { for (let i = 0; i + 1 < n; i++) onSeg(q.pts[i], q.pts[i + 1]); if (!q.open && n > 2) onSeg(q.pts[n - 1], q.pts[0]); }
    } else if ((q.t === 'circle' || q.t === 'arc' || q.t === 'sector') && q.c && typeof q.r === 'number') {
      const vx = p[0] - q.c[0], vy = p[1] - q.c[1], d = Math.hypot(vx, vy), a0 = q.a0 || 0; let a1 = q.a1 === undefined ? 90 : q.a1; if (a1 <= a0) a1 += 360;
      if (d < eps) center = true;
      else if (Math.abs(d - q.r) < eps) {
        const t = (((Math.atan2(vy, vx) * 180) / Math.PI - a0) % 360 + 360) % 360;
        if (q.t === 'circle' || t <= a1 - a0 + 1 || t >= 359) { push(-vy, vx); push(vy, -vx); }
      }
      if (q.t === 'sector') [a0, a1].forEach((t) => onSeg(q.c, [q.c[0] + q.r * Math.cos(rad(t)), q.c[1] + q.r * Math.sin(rad(t))]));
    }
  });
  const diff = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
  for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) { const d = diff(out[i], out[j]); if (d > 5 && d < 168) return false; }
  if (center) return true;
  if (out.length && out.every((a) => diff(a, out[0]) <= 5)) return false;
  return true;
}
/* ---- 図の注記（頂点の名前・点・文字・直角・長さ・角度）をかく ----
   body：SVG，boxes：文字の箱 [x0,y0,x1,y1]（px），marks：弧などの広がりを表す点（px），dimG：長さの弧の形。
   文字は，線やほかの文字にかからない場所へ自動でずらす：
   ・長さ：短い線分から順に置く。ほかの文字にかかるときは弧のふくらみを大きくし（全体と部分の長さが同じ側に並ぶときなど），
           それでもかかるときは短い方の弧を線の反対側へ移す。図形の線にかかるときは文字を弧にそって横へずらす。
           fix:true の長さ（図形編集ツールで手で動かしたもの）は，よけずに指定どおりに置く
   ・名前：もとの場所で線や弧にかかるときだけ，点のまわりで向き・きょりを少し変える
   ・角度：角の中に入るときは弧のすぐ外（角の内側）に，入らないときは弧のそばの図の外側に置く
   問題の図と解答の図で場所が変わらないよう，問題の文字は解答にだけ出る線や文字をよける相手に入れない */
function drawNotes(p, ans, g, free) {
  const { u, W, H, X, Y } = g, P = (q) => [X(q[0]), Y(q[1])];
  const objs = (p.objs || []).filter((o) => o.k !== 'a' || ans);
  const colOf = (o) => (o.k === 'a' ? ANSC : INK);
  let lines = [], boxes = []; const marks = [], dimG = new Map(), dots = new Set(); let b = '', hitBox = 0;
  /* 線 [x1,y1,x2,y2,重み,解答だけ,持ち主]／箱 [x0,y0,x1,y1,解答だけ,持ち主,重み] */
  const addLine = (a, c, wgt, o, own) => lines.push([a[0], a[1], c[0], c[1], wgt, o.k === 'a', own || o]);
  const addBox = (cx, cy, hw, hh, o, own, wgt) => { const bx = [cx - hw, cy - hh, cx + hw, cy + hh, o.k === 'a', own || o, wgt || 120]; boxes.push(bx); return bx; };
  const arcLines = (c, R, a0, a1, wgt, o) => { const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 9)); let q0 = null; for (let i = 0; i <= n; i++) { const t = rad(a0 + ((a1 - a0) * i) / n), q = [c[0] + R * Math.cos(t), c[1] - R * Math.sin(t)]; if (q0) addLine(q0, q, wgt, o); q0 = q; } };
  /* 文字の箱（中心 c，半分の幅 hw・高さ hh）が線・ほかの文字・図のふちにかかる度合い（own は自分の線・箱） */
  const hit = (c, hw, hh, o, own, infl, V, be) => {
    const e = infl === undefined ? 1.5 : infl, bx = [c[0] - hw - e, c[1] - hh - e, c[0] + hw + e, c[1] + hh + e], isA = o.k === 'a'; let k = 0; hitBox = 0;
    /* V を指定したときは，V を通る線（その角をつくる線）は数えない */
    const thru = (l) => { const dx = l[2] - l[0], dy = l[3] - l[1], l2 = dx * dx + dy * dy || 1, t = clamp(((V[0] - l[0]) * dx + (V[1] - l[1]) * dy) / l2, 0, 1); return Math.hypot(V[0] - l[0] - dx * t, V[1] - l[1] - dy * t) < 1.5; };
    /* 同じ図形（円を点列にした線・多角形の 2 辺など）は 1 回だけ数える */
    const seen = new Set();
    lines.forEach((l) => { if ((isA || !l[5]) && l[6] !== own && !seen.has(l[6]) && segHitsBox(l[0], l[1], l[2], l[3], bx) && !(V && thru(l))) { k += l[4]; seen.add(l[6]); } });
    /* be：ほかの文字との横のすきまを，その分だけ広くとる（名前と長さの文字が「Ex cm」のようにつながって見えないように） */
    const bw = be || 0;
    boxes.forEach((q) => { if ((isA || !q[4]) && q[5] !== own && bx[0] - bw < q[2] && bx[2] + bw > q[0] && bx[1] < q[3] && bx[3] > q[1]) hitBox += q[6]; });
    if (!free && (bx[0] < 5 || bx[1] < 5 || bx[2] > W - 5 || bx[3] > H - 5)) k += 300;
    return k + hitBox;
  };
  const all = []; objs.forEach((o) => { if (o.t === 'poly' && o.pts) o.pts.forEach((q) => all.push(q)); else if (o.t === 'seg') { all.push(o.a, o.b); } else if (o.t === 'pt') all.push(o.p); });
  const gc = all.length ? [all.reduce((a2, q) => a2 + q[0], 0) / all.length, all.reduce((a2, q) => a2 + q[1], 0) / all.length] : [(p.w || 16) / 2, (p.h || 10) / 2], gcP = P(gc);
  /* 0) 文字がよける相手：図形の線・点の ●・位置を決めて書いた文字。名前はもとの場所を仮に置く */
  const names = [];
  objs.forEach((o) => {
    if (o.t === 'seg' && o.a && o.b) addLine(P(o.a), P(o.b), 100, o);
    else if (o.t === 'poly' && o.pts && o.pts.length >= 2) {
      const q = o.pts.map(P); for (let i = 0; i + 1 < q.length; i++) addLine(q[i], q[i + 1], 100, o); if (!o.open && q.length > 2) addLine(q[q.length - 1], q[0], 100, o);
      if (o.names) {
        const cx = q.reduce((a2, z) => a2 + z[0], 0) / q.length, cy = q.reduce((a2, z) => a2 + z[1], 0) / q.length;
        o.names.forEach((lb, k) => { if (!lb || !q[k]) return; const dx = q[k][0] - cx, dy = q[k][1] - cy, d = Math.hypot(dx, dy) || 1; names.push({ o, q: q[k], c0: [q[k][0] + (dx / d) * 13, q[k][1] + (dy / d) * 13], s: lb, hw: txtW(lb, 16) / 2 }); });
      }
    } else if ((o.t === 'circle' || o.t === 'sector' || o.t === 'arc') && o.c && typeof o.r === 'number') {
      const c = P(o.c), R = o.r * u, a0 = o.t === 'circle' ? 0 : o.a0 || 0; let a1 = o.t === 'circle' ? 360 : o.a1 === undefined ? 90 : o.a1; if (a1 <= a0) a1 += 360;
      arcLines(c, R, a0, a1, 100, o);
      if (o.t === 'sector') [a0, a1].forEach((t) => addLine(c, [c[0] + R * Math.cos(rad(t)), c[1] - R * Math.sin(rad(t))], 100, o));
      if (o.n) addBox(c[0] + 9, c[1] + 11, txtW(o.n, 15) / 2, 7, o);
    } else if (o.t === 'text' && o.p) { const q = P(o.p), sz = o.sz || 15; addBox(q[0], q[1], txtW(o.s || '', sz) / 2, sz * 0.47, o); }
    else if (o.t === 'pt' && o.p) {
      const q = P(o.p);
      if (ptNeedsDot(o, p.objs || [])) { dots.add(o); addBox(q[0], q[1], 3.5, 3.5, o, o); marks.push([q[0] - 4, q[1] - 4], [q[0] + 4, q[1] + 4]); }
      if (o.n) {
        const pos = typeof o.pos === 'number' || (o.pos && o.pos !== 'auto') ? o.pos : null, tw = txtW(o.n, 16);
        let dx, dy, a = 'middle';
        /* pos が数（度・右が 0，上が 90）のときは，その向きに pd px はなれたところに文字の中心を置く（線のすきまに入れる） */
        if (typeof pos === 'number') { const t2 = (pos * Math.PI) / 180, d = o.pd || 15; dx = Math.cos(t2) * d; dy = -Math.sin(t2) * d + 5.5; }
        else if (pos) { const t2 = { n: [0, -10], s: [0, 17], e: [10, 5], w: [-10, 5], ne: [8, -8], nw: [-8, -8], se: [8, 15], sw: [-8, 15] }[pos] || [8, -8]; dx = t2[0]; dy = t2[1]; a = dx > 4 ? 'start' : dx < -4 ? 'end' : 'middle'; }
        else { const vx = o.p[0] - gc[0], vy = o.p[1] - gc[1], d = Math.hypot(vx, vy) || 1; dx = (vx / d) * 12; dy = -(vy / d) * 12 + 5; a = dx > 4 ? 'start' : dx < -4 ? 'end' : 'middle'; }
        names.push({ o, q, c0: [q[0] + dx + (a === 'start' ? tw / 2 : a === 'end' ? -tw / 2 : 0), q[1] + dy - 5.5], s: o.n, hw: tw / 2, raw: [q[0] + dx, q[1] + dy, a] });
      }
    }
  });
  names.forEach((nm2) => addBox(nm2.c0[0], nm2.c0[1], nm2.hw, 6, nm2.o, nm2, 60));
  /* 1) 長さ（点線の弧＋文字）。短い線分から順に */
  const D = objs.filter((o) => o.t === 'dim' && o.a && o.b).map((o) => ({ o, A: P(o.a), B: P(o.b), flip: 1 })).sort((x, y) => Math.hypot(x.B[0] - x.A[0], x.B[1] - x.A[1]) - Math.hypot(y.B[0] - y.A[0], y.B[1] - y.A[1]));
  const arcPts = (G) => { const q = []; for (let i = -8; i <= 8; i++) q.push(dimArcPt(G, i / 8)); return q; };
  const arcHits = (G, bx) => { const q = arcPts(G); for (let i = 0; i + 1 < q.length; i++) if (segHitsBox(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], bx)) return true; return false; };
  /* 弧がほかの文字を横切る度合い＋自分の文字が何かにかかる度合い。箱にかかった分は dBox に入れる */
  let dBox = 0;
  const dCost = (G, o) => {
    const isA = o.k === 'a'; let k = G.s ? hit(G.c, G.hw, G.hh, o, o) : 0; dBox = G.s ? hitBox : 0;
    boxes.forEach((bx) => { if ((isA || !bx[4]) && bx[5] !== o && arcHits(G, bx)) { k += bx[6]; dBox += bx[6]; } });
    return k;
  };
  const dBest = (d, flip) => {
    const op = (x) => Object.assign({ flip, at: d.o.at, sz: d.o.sz, hz: d.o.hz }, x);
    let G = dimGeom(d.A, d.B, d.o.s, d.o.off, u, op()), bc = dCost(G, d.o), col = bc;
    if (bc > 0 && G.s && !G.full) {
      const hs = [], cap = Math.min(54, Math.max(0.24 * G.L, G.h + 14)), G0 = G, box0 = dBox;
      if (!dBox && G.hmin < G.h - 1) hs.push(G.hmin);
      for (let h2 = G.h + 6; h2 <= cap + 0.01; h2 += 6) hs.push(h2);
      hs.forEach((h2, j) => { if (h2 > 0.5 * G0.L) return; const G2 = dimGeom(d.A, d.B, d.o.s, d.o.off, u, op({ h: h2 })), c2 = dCost(G2, d.o), k = c2 + 2 + j * 2; if (k < bc - 1e-9) { bc = k; col = c2; G = G2; } });
      /* 図形の線にかかったままのとき：文字を弧にそって横へずらしてみる */
      if (col > 0 && col > box0 && d.o.at === undefined && !d.o.hz) [0.36, 0.64, 0.26, 0.74].forEach((at, j) => { const G2 = dimGeom(d.A, d.B, d.o.s, d.o.off, u, op({ at })), c2 = dCost(G2, d.o), k = c2 + 5 + j; if (k < bc - 1e-9) { bc = k; col = c2; G = G2; } });
    }
    return { G, cost: col };
  };
  const dAdd = (d) => {
    const G = d.G, q = arcPts(G);
    for (let i = 0; i + 1 < q.length; i++) if (!G.tg || Math.abs((i - 7.5) / 8 - G.t0) > G.tg) addLine(q[i], q[i + 1], 40, d.o);
    if (G.s) addBox(G.c[0], G.c[1], G.hw, G.hh, d.o);
  };
  const dDel = (d) => { lines = lines.filter((l) => l[6] !== d.o); boxes = boxes.filter((q) => q[5] !== d.o); };
  D.forEach((d, i) => {
    /* fix:true（図形編集ツールで手で動かした弧）：自動ではよけず，指定した向き・ふくらみのまま置く */
    if (d.o.fix) { const of = d.o.off === undefined || d.o.off === null ? 0.7 : d.o.off; d.G = dimGeom(d.A, d.B, d.o.s, of, u, { h: Math.abs(of) * u, at: d.o.at, sz: d.o.sz, hz: d.o.hz }); dAdd(d); return; }
    let r = dBest(d, 1);
    if (r.cost > 0) {
      /* ふくらみを変えてもほかの長さの文字にかかるとき：かかっている短い方を，線の反対側へ移してみる */
      const G0 = dimGeom(d.A, d.B, d.o.s, d.o.off, u, { at: d.o.at, sz: d.o.sz, hz: d.o.hz }), me = [G0.c[0] - G0.hw - 1.5, G0.c[1] - G0.hh - 1.5, G0.c[0] + G0.hw + 1.5, G0.c[1] + G0.hh + 1.5];
      let moved = false;
      D.slice(0, i).forEach((s) => {
        if (s.flip !== 1 || s.o.fix || !s.G.s || (s.o.k !== 'a' && d.o.k === 'a')) return;
        const bx = boxes.find((q) => q[5] === s.o); if (!bx) return;
        if (!(arcHits(G0, bx) || (me[0] < bx[2] && me[2] > bx[0] && me[1] < bx[3] && me[3] > bx[1]))) return;
        dDel(s); const rs = dBest(s, -1);
        if (rs.cost === 0) { s.flip = -1; s.G = rs.G; moved = true; }
        dAdd(s);
      });
      if (moved) r = dBest(d, 1);
      /* それでも何かにかかるとき：反対側なら何にもかからないなら，自分を反対側へ */
      if (r.cost > 0 && r.G.s && hit(r.G.c, r.G.hw, r.G.hh, d.o, d.o) - hitBox > 0) { const r2 = dBest(d, -1); if (r2.cost === 0) { r = r2; d.flip = -1; } }
    }
    d.G = r.G; dAdd(d);
  });
  D.forEach((d) => {
    const G = d.G, col = colOf(d.o);
    dimG.set(d.o, G); b += dimArcSVG(G, col) + dimTextSVG(G, col); marks.push(G.apex);
  });
  /* 2) 名前：もとの場所（中心 c0）で何かにかかるときだけ，点 q のまわりで少しずらす */
  boxes = boxes.filter((q) => !names.includes(q[5]));
  names.forEach((nm2) => {
    const { o, q, c0, hw } = nm2, hh = 6, hw2 = Math.max(3, hw - 0.5), col = colOf(o); let best = c0, bc = hit(c0, hw2, hh, o, o, undefined, undefined, 4);
    const v = [c0[0] - q[0], c0[1] - q[1]], r0 = Math.hypot(v[0], v[1]), th0 = Math.atan2(v[1], v[0]);
    if (bc > 0 && r0 > 1) [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6].forEach((k) => [0, 1, 2].forEach((j) => {
      if (!k && !j) return;
      const r = r0 + j * 5, th = th0 + (k * Math.PI) / 12, c = [q[0] + r * Math.cos(th), q[1] + r * Math.sin(th)], kk = hit(c, hw2, hh, o, o, undefined, undefined, 4) + Math.abs(k) * 3 + j * 4;
      if (kk < bc - 1e-9) { bc = kk; best = c; }
    }));
    if (best === c0 && nm2.raw) b += txt(nm2.raw[0], nm2.raw[1], nm2.s, { c: col, s: 16, a: nm2.raw[2] }); else b += txt(best[0], best[1] + 5.5, nm2.s, { c: col, s: 16 });
    addBox(best[0], best[1], hw, 7, o, nm2);
  });
  /* 3) 点の ●・文字・直角 */
  objs.forEach((o) => {
    const col = colOf(o);
    if (o.t === 'pt' && o.p && dots.has(o)) { const q = P(o.p); b += cir(q[0], q[1], 3.2, { f: col, c: col }); }
    else if (o.t === 'text' && o.p) { const q = P(o.p); b += txt(q[0], q[1] + 5, o.s || '', { c: col, s: o.sz || 15 }); }
    else if (o.t === 'ra' && o.v && o.a && o.b) {
      const V = P(o.v), A = P(o.a), B = P(o.b), la = Math.hypot(A[0] - V[0], A[1] - V[1]) || 1, lb2 = Math.hypot(B[0] - V[0], B[1] - V[1]) || 1, s2 = Math.min(0.5 * u, la * 0.5, lb2 * 0.5);
      const ua = [(A[0] - V[0]) / la, (A[1] - V[1]) / la], ub = [(B[0] - V[0]) / lb2, (B[1] - V[1]) / lb2];
      const q1 = [V[0] + ua[0] * s2, V[1] + ua[1] * s2], q2 = [V[0] + (ua[0] + ub[0]) * s2, V[1] + (ua[1] + ub[1]) * s2], q3 = [V[0] + ub[0] * s2, V[1] + ub[1] * s2];
      b += pth(`M${fx(q1[0])} ${fx(q1[1])}L${fx(q2[0])} ${fx(q2[1])}L${fx(q3[0])} ${fx(q3[1])}`, { c: col, w: 1.4 });
      addLine(q1, q2, 60, o); addLine(q2, q3, 60, o);
    }
  });
  /* 4) 角度：先にすべての弧，次に文字 */
  const angs = [];
  objs.forEach((o) => {
    if (o.t !== 'ang' || !o.v || !o.a || !o.b) return;
    const V = P(o.v), ta = dAng(o.v, o.a), tb = dAng(o.v, o.b), R = (o.r || 0.9) * u, d0 = ((tb - ta + 540) % 360) - 180;
    b += pth(mArc(V[0], V[1], R, ta, ta + d0), { c: colOf(o), w: 1.4 });
    arcLines(V, R, ta, ta + d0, 60, o);
    if (o.s) angs.push({ o, V, ta, d0, R });
  });
  angs.forEach(({ o, V, ta, d0, R }) => {
    const s = String(o.s), fs = 14, dirOf = (t) => [Math.cos(rad(t)), -Math.sin(rad(t))];
    /* ●○× などの「等しい角の印」は角の中に置く（外には出さない）。印は字の箱より小さいので，箱も小さく見る */
    const mark = /^[●○×✕△▲□■◎•]+$/.test(s), hw = mark ? 5 * s.length : txtW(s, fs) / 2 + 0.5, hh = mark ? 5 : 6.5;
    const ra = dirOf(ta), rb = dirOf(ta + d0), m = dirOf(ta + d0 / 2), hf = rad(Math.abs(d0) / 2), sup = (n) => Math.abs(n[0]) * hw + Math.abs(n[1]) * hh;
    const na = [-ra[1], ra[0]], nb = [-rb[1], rb[0]];
    const dArc = R + sup(m) + 3, dFit = hf < Math.PI / 2 - 0.01 ? (Math.max(sup(na), sup(nb)) + 2.5) / Math.sin(hf) : 0, dIn = Math.max(dArc, dFit), far = R + (mark ? 80 : 40);
    const cands = [];
    [0, 9, 18, 27].forEach((ex, j) => { const d = dIn + ex; cands.push({ c: [V[0] + m[0] * d, V[1] + m[1] * d], in: true, pen: j * 4 + (d <= far ? 0 : 55 + (d - far) * 0.5) }); });
    [[ra, na], [rb, nb]].forEach(([r, n]) => {
      const sgn = n[0] * m[0] + n[1] * m[1] > 0 ? -1 : 1, no = [n[0] * sgn, n[1] * sgn], gap = sup(n) + 4;
      [R, R + 10, R - 8, R + 22].forEach((t, j) => {
        const c = [V[0] + r[0] * t + no[0] * gap, V[1] + r[1] * t + no[1] * gap];
        /* 図のまん中から遠い側（図の外側）を先に */
        cands.push({ c, pen: (mark ? 75 : 10) + j * 3 - Math.min(4, Math.hypot(c[0] - gcP[0], c[1] - gcP[1]) / 60) });
      });
    });
    cands.push({ c: [V[0] + m[0] * dArc, V[1] + m[1] * dArc], pen: 70 });
    /* かかる度合い＋「すぐそばに別の線や文字がある」度合い（広いところを選ぶ）＋置き場所の好み */
    let best = null, bc = Infinity;
    /* 弧のまん中から文字までの間に別の線があるとき（線をまたいだ向こう側）は，その角の文字に見えないので大きく減点 */
    const am = [V[0] + m[0] * R, V[1] + m[1] * R], isA = o.k === 'a';
    const across = (c) => lines.some((l) => l[4] >= 100 && (isA || !l[5]) && segCross(am[0], am[1], c[0], c[1], l[0], l[1], l[2], l[3]));
    cands.forEach((cd) => { const k = hit(cd.c, hw, hh, o, o) + 0.04 * hit(cd.c, hw, hh, o, o, 8, V) + (cd.in && across(cd.c) ? 80 : 0) + cd.pen; if (k < bc - 1e-9) { bc = k; best = cd; } });
    b += txt(best.c[0], best.c[1] + 5, s, { c: colOf(o), s: fs });
    addBox(best.c[0], best.c[1], hw, hh, o);
  });
  return { body: b, boxes, marks, dimG };
}
FIG.draw = {
  label: '自由図形',
  editor: 'shape',
  fields: [{ k: 'w', l: '幅（目もり）', t: 'num' }, { k: 'h', l: '高さ（目もり）', t: 'num' }, { k: 'u', l: '1目もりの大きさ(px)', t: 'num' }, { k: 'grid', l: '方眼', t: 'sel', o: [['', 'なし'], ['1', 'あり']], get: (p) => (p.grid ? '1' : ''), set: (p, v) => { p.grid = v === '1'; } }],
  draw(p, ans) {
    const g = drawGeom(p), { u, w, h, W, H, X, Y } = g;
    const pid = 'hp' + (++_uid);
    let b = `<defs><pattern id="${pid}k" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#556" stroke-width="1.1"/></pattern><pattern id="${pid}a" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="${ANSC}" stroke-width="1.1"/></pattern></defs>`;
    if (p.grid) {
      for (let x = 0; x <= w; x++) b += ln(X(x), Y(0), X(x), Y(h), { c: GRID, w: 0.8 });
      for (let y = 0; y <= h; y++) b += ln(X(0), Y(y), X(w), Y(y), { c: GRID, w: 0.8 });
    }
    const objs = (p.objs || []).filter((o) => o.k !== 'a' || ans);
    const P = (q) => [X(q[0]), Y(q[1])];
    const colOf = (o) => (o.k === 'a' ? ANSC : INK);
    const fillOf = (f, o) => (f === 'soft' ? (o.k === 'a' ? '#fbe3e0' : SOFT) : f === 'gray' ? (o.k === 'a' ? '#f4c7c1' : '#cfd8ea') : f === 'white' ? '#fff' : f === 'dark' ? (o.k === 'a' ? '#d9786c' : '#5b6170') : f === 'hatch' ? `url(#${pid}${o.k === 'a' ? 'a' : 'k'})` : 'none');
    /* 中心の名前つきの円・おうぎ形：中心の ● は点と同じ決まりでかく */
    const cName = (o, c, col) => (ptNeedsDot({ p: o.c, k: o.k }, p.objs || []) ? cir(c[0], c[1], 2.8, { f: col, c: col }) : '') + txt(c[0] + 9, c[1] + 16, o.n, { c: col, s: 15 });
    /* 1) 図形本体 */
    objs.forEach((o) => {
      const col = colOf(o), dash = o.dash ? '6 4' : undefined, sw = o.w || 1.7;
      if (o.t === 'poly' && o.pts && o.pts.length >= 2) {
        const pts = o.pts.map(P);
        /* open:true は閉じない折れ線（曲線を点列でかくときなど） */
        if (o.open) b += pth('M' + pts.map((q) => fx(q[0]) + ' ' + fx(q[1])).join('L'), { c: col, w: sw, d: dash });
        else b += plg(pts, { c: col, f: fillOf(o.fill, o), w: sw, d: dash });
      } else if (o.t === 'seg') {
        const A = P(o.a), B = P(o.b);
        b += ln(A[0], A[1], B[0], B[1], { c: col, w: sw, d: dash });
        const ang = (Math.atan2(B[1] - A[1], B[0] - A[0]) * 180) / Math.PI;
        if (o.arrow === 'end' || o.arrow === 'both') b += arrowHead(B[0], B[1], ang, col, 9);
        if (o.arrow === 'both') b += arrowHead(A[0], A[1], ang + 180, col, 9);
        if (o.mk) {
          const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, nx = -uy, ny = ux;
          const n = Number(o.mk[1]) || 1;
          if (o.mk[0] === 't') for (let k = 0; k < n; k++) { const off = (k - (n - 1) / 2) * 5; b += ln(mx + ux * off - nx * 5, my + uy * off - ny * 5, mx + ux * off + nx * 5, my + uy * off + ny * 5, { c: col, w: 1.5 }); }
          else for (let k = 0; k < n; k++) { const off = (k - (n - 1) / 2) * 6; const cx0 = mx + ux * off; const cy0 = my + uy * off; b += pth(`M${fx(cx0 - ux * 3 - nx * 4.5)} ${fx(cy0 - uy * 3 - ny * 4.5)}L${fx(cx0 + ux * 3)} ${fx(cy0 + uy * 3)}L${fx(cx0 - ux * 3 + nx * 4.5)} ${fx(cy0 - uy * 3 + ny * 4.5)}`, { c: col, w: 1.5 }); }
        }
      } else if (o.t === 'circle') {
        const c = P(o.c);
        b += `<circle cx="${fx(c[0])}" cy="${fx(c[1])}" r="${fx(o.r * u)}" fill="${fillOf(o.fill, o)}" stroke="${col}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
        if (o.n) b += cName(o, c, col);
      } else if (o.t === 'sector' || o.t === 'arc') {
        const c = P(o.c), R = o.r * u, a0 = o.a0 || 0; let a1 = o.a1 === undefined ? 90 : o.a1;
        if (a1 <= a0) a1 += 360;
        const x0 = c[0] + R * Math.cos((a0 * Math.PI) / 180), y0 = c[1] - R * Math.sin((a0 * Math.PI) / 180);
        if (o.t === 'sector') b += pth(`M${fx(c[0])} ${fx(c[1])}L${fx(x0)} ${fx(y0)}` + mArc(c[0], c[1], R, a0, a1, false) + 'Z', { c: col, f: fillOf(o.fill, o), w: sw, d: dash });
        else b += pth(`M${fx(x0)} ${fx(y0)}` + mArc(c[0], c[1], R, a0, a1, false), { c: col, w: sw, d: dash });
        if (o.n) b += cName(o, c, col);
      }
    });
    /* 2) 目印・注記（直角・角度・長さ・点・文字・頂点名） */
    b += drawNotes(p, ans, g).body;
    return { w: W, h: H, body: b };
  },
};

FIG.numline.al = 'c'; FIG.table.al = 'c'; FIG.match.al = 'c'; FIG.construct.al = 'c';

/* ---- 外から持ってきた図（SVG の文字列のまま）。学推対策（tpl_x/x_gakusui_*.js）の図など。
   p.svg＝'<svg viewBox="…">…</svg>'（線・文字の書式はすべて属性。クラスや外の CSS は使わない）。
   編集はできないので，「図を追加」のメニューには出さない（hidden） ---- */
FIG.svg = {
  label: '図（SVG）', hidden: true, fields: [],
  draw(p) {
    const s = String(p.svg || '');
    const vb = (s.match(/viewBox="([^"]+)"/) || [])[1];
    const v = vb ? vb.trim().split(/[\s,]+/).map(Number) : [0, 0, 200, 150];
    let body = s.replace(/^[\s\S]*?<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    if (v[0] || v[1]) body = `<g transform="translate(${-v[0]} ${-v[1]})">${body}</g>`;
    return { w: v[2], h: v[3], body };
  },
};
/* ---- 枠でかこんだ文（問題の中の「わく」）。p.s＝文（$…$ は数式，\n は改行）。幅いっぱい ---- */
FIG.box = {
  label: '枠の文', hidden: true, fields: [], al: 'c',
  draw(p) { return { html: `<div class="fbox">${renderText(p.s || '')}</div>` }; },
};

/* ---- 汎用の描画入口 ---- */
function figHTML(fig, ans) {
  if (!fig || !FIG[fig.t]) return '';
  let r;
  try { r = FIG[fig.t].draw(fig.p || {}, !!ans); } catch (e) { return '<div class="fig figerr">（図を表示できません）</div>'; }
  const sc = fig.sc || 1, al = fig.al ? ' ' + fig.al : '';
  if (r.html) return `<div class="fig${al}">${r.html}</div>`;
  return `<div class="fig${al}"><svg class="figsvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${fx(r.w)} ${fx(r.h)}" width="${fx(r.w * sc)}" height="${fx(r.h * sc)}" font-family="'Times New Roman','Hiragino Mincho ProN','Yu Mincho',serif" font-size="15">${r.body}</svg></div>`;
}

