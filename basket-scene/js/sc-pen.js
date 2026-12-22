/* バスケ シーン — ✏️ 線を描く（止めた画面に、指で 線・矢印・丸）
   考え方：タイムアウトに、止めた映像の上に 指で描いて、そのまま選手に見せる。動画の下の ✏️ から（タイムアウトの画面の「✏️ 線を描いて説明」からも）。
     撮りながら記録のライブ中は、いままでの録画を出して（見返し）、いちばん新しい所で止めてから描く。録画は止まらない。
   描いた線は、映像の中の位置（動画の幅・高さを 0〜1 に）で持つ。画面の大きさが変わっても、ずれない。試合には保存しない（その場で見せるもの）。
     🖼 保存：その場面の映像と線を、1枚の画像に（チームのグループに送れる）
   おわる：✕ おわる・再生・動画を動かす・動画が変わる・作業の画面を出る

   ■ SC.pen：{ open(done), close(), isOpen(), paint(ctx, strokes, r), strokes()（テスト用） }
     done：場面の編集（js/sc-edit.js）から。「✓ 入れる」で、描いた線を渡す（done(strokes)）。映像の上の線は消える */
(function (root) {
  'use strict';
  const BT = root.BT;
  const SC = root.SC = root.SC || {};
  if (!SC.app || typeof document === 'undefined') return;
  const A = SC.app, S = A.S, { h } = BT.ui;
  const TOOLS = [['line', '〰', '線'], ['arrow', '➜', '矢印'], ['circle', '◯', '丸']];
  const COLORS = [['#ef4444', '赤'], ['#facc15', '黄'], ['#3b82f6', '青'], ['#ffffff', '白']];
  const P = { on: false, tool: 'arrow', color: COLORS[0][0], strokes: [], cur: null, cv: null, bar: null, t: 0, ro: null, busy: false, done: null };

  /* 映像が出ている所（object-fit: contain の中身）。ステージの中の位置 { x, y, w, h } */
  function content() {
    const st = S.W && S.W.stage;
    const W = st ? st.clientWidth : 0, H = st ? st.clientHeight : 0;
    const m = S.media, vw = m && m.width, vh = m && m.height;
    if (!W || !H || !vw || !vh) return { x: 0, y: 0, w: W, h: H };
    const k = Math.min(W / vw, H / vh);
    const w = vw * k, hh = vh * k;
    return { x: (W - w) / 2, y: (H - hh) / 2, w, h: hh };
  }
  /* 線を描く（ctx は、そのまま描ける大きさ。r：映像の所 { x, y, w, h }） */
  function paint(ctx, list, r) {
    const lw = Math.max(3, r.w * 0.007);
    const X = (p) => r.x + p[0] * r.w, Y = (p) => r.y + p[1] * r.h;
    list.forEach((s) => {
      const pts = s.pts;
      if (!pts.length) return;
      const path = () => {
        ctx.beginPath();
        if (s.tool === 'line') {
          ctx.moveTo(X(pts[0]), Y(pts[0]));
          if (pts.length === 1) ctx.lineTo(X(pts[0]) + 0.1, Y(pts[0]));
          for (let i = 1; i < pts.length; i++) ctx.lineTo(X(pts[i]), Y(pts[i]));
        } else if (s.tool === 'circle') {
          const a = pts[0], b = pts[pts.length - 1];
          const cx = (X(a) + X(b)) / 2, cy = (Y(a) + Y(b)) / 2, rx = Math.max(4, Math.abs(X(b) - X(a)) / 2), ry = Math.max(4, Math.abs(Y(b) - Y(a)) / 2);
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        } else {
          const a = pts[0], b = pts[pts.length - 1];
          const x0 = X(a), y0 = Y(a), x1 = X(b), y1 = Y(b);
          const ang = Math.atan2(y1 - y0, x1 - x0), hl = Math.max(14, lw * 4.2);
          ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
          if (Math.hypot(x1 - x0, y1 - y0) > 4) {
            ctx.moveTo(x1 - hl * Math.cos(ang - 0.45), y1 - hl * Math.sin(ang - 0.45)); ctx.lineTo(x1, y1);
            ctx.lineTo(x1 - hl * Math.cos(ang + 0.45), y1 - hl * Math.sin(ang + 0.45));
          }
        }
      };
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      path(); ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)'; ctx.lineWidth = lw + 3; ctx.stroke();          // ふち（明るいコートでも見えるように）
      path(); ctx.strokeStyle = s.color; ctx.lineWidth = lw; ctx.stroke();
    });
  }
  function redraw() {
    const cv = P.cv, st = S.W && S.W.stage;
    if (!cv || !st) return;
    const dpr = root.devicePixelRatio || 1, W = st.clientWidth, H = st.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    paint(ctx, P.strokes.concat(P.cur ? [P.cur] : []), content());
    drawBar();
  }

  /* ---------- 指で描く ---------- */
  function at(ev) {
    const b = P.cv.getBoundingClientRect(), r = content();
    const x = (ev.clientX - b.left - r.x) / (r.w || 1), y = (ev.clientY - b.top - r.y) / (r.h || 1);
    return [Math.round(Math.min(1.05, Math.max(-0.05, x)) * 10000) / 10000, Math.round(Math.min(1.05, Math.max(-0.05, y)) * 10000) / 10000];
  }
  function down(ev) {
    if (!P.on || (ev.button != null && ev.button > 0)) return;
    ev.preventDefault(); ev.stopPropagation();
    try { P.cv.setPointerCapture(ev.pointerId); } catch (e) { /* 無視 */ }
    P.cur = { tool: P.tool, color: P.color, pts: [at(ev)], id: ev.pointerId };
    redraw();
  }
  function move(ev) {
    if (!P.cur || ev.pointerId !== P.cur.id) return;
    ev.preventDefault();
    const p = at(ev), q = P.cur.pts[P.cur.pts.length - 1];
    if (P.cur.tool === 'line') { if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.002) P.cur.pts.push(p); }
    else P.cur.pts[1] = p;
    redraw();
  }
  function up(ev) {
    if (!P.cur || (ev && ev.pointerId !== P.cur.id)) return;
    const s = P.cur;
    P.cur = null;
    delete s.id;
    const a = s.pts[0], b = s.pts[s.pts.length - 1];
    // 丸・矢印：ほとんど動かさなかったら（押しただけ）、描かない
    if (s.tool === 'line' || (b && Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.01)) P.strokes.push(s);
    redraw();
  }

  /* ---------- 道具の帯（動画の下の操作の かわりに出す） ---------- */
  function drawBar() {
    const bar = P.bar;
    if (!bar) return;
    bar.querySelectorAll('[data-pentool]').forEach((b) => { const on = b.dataset.pentool === P.tool; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    bar.querySelectorAll('[data-pencolor]').forEach((b) => { const on = b.dataset.pencolor === P.color; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    const n = P.strokes.length;
    const u = bar.querySelector('#scPenUndo'), c = bar.querySelector('#scPenClear');
    if (u) u.disabled = !n;
    if (c) c.disabled = !n;
  }
  function buildBar() {
    const tb = (id, lab, aria, fn, cls) => h('button', { class: 'sc-pb' + (cls ? ' ' + cls : ''), id, 'aria-label': aria, title: aria, onclick: fn }, lab);
    return h('div', { class: 'sc-pentools', id: 'scPenTools', role: 'toolbar', 'aria-label': '線を描く道具' },
      h('div', { class: 'sc-pgrp', role: 'group', 'aria-label': '描くもの' }, TOOLS.map(([k, ic, lab]) => h('button', { class: 'sc-pb', dataset: { pentool: k }, 'aria-label': lab, title: lab, onclick: () => { P.tool = k; drawBar(); } }, h('b', null, ic), h('small', null, lab)))),
      h('div', { class: 'sc-pgrp', role: 'group', 'aria-label': '色' }, COLORS.map(([c, lab]) => h('button', { class: 'sc-pc', dataset: { pencolor: c }, 'aria-label': lab, title: lab, style: { '--pc': c }, onclick: () => { P.color = c; drawBar(); } }))),
      h('div', { class: 'sc-pgrp' },
        tb('scPenUndo', '↶', 'ひとつ もどす', () => { P.strokes.pop(); redraw(); }),
        tb('scPenClear', '🗑', 'ぜんぶ消す', () => { P.strokes = []; redraw(); }),
        P.done ? null : tb('scPenSave', '🖼', '画像で保存', save),
        P.done ? tb('scPenPut', '✓ 入れる', '描いた線を この場面に入れる', put, 'on') : null,
        tb('scPenEnd', P.done ? '✕' : '✕ おわる', '線を描くのを おわる', close, 'end')));
  }

  /* ---------- 開く・閉じる ---------- */
  /* 描いた線を、場面の編集に渡す */
  function put() {
    const fn = P.done, list = P.strokes.map((s) => ({ tool: s.tool, color: s.color, pts: s.pts }));
    close();
    if (fn && list.length) fn(list);
  }
  async function open(done) {
    const W = S.W, g = S.game;
    if (!W || !g || P.busy) return;
    if (P.on) return;
    if (S.media && S.media.live) {
      P.busy = true;
      const ok = await A.review(null, null);          // ライブ：いままでの録画を出して、いちばん新しい所で止める（録画は続く）
      P.busy = false;
      if (!ok || S.game !== g || S.W !== W) return;
    }
    if (!A.hasVideo() || (S.media && S.media.live)) { BT.ui.toast('線は、動画を出してから描けます', 'warn', 3500); return; }
    if (SC.cine && SC.cine.isOpen && SC.cine.isOpen() && SC.cine.close) SC.cine.close();          // 画面いっぱいでタブを出していたら、引っこめる（映像を大きく）
    A.pause();
    P.on = true; P.done = typeof done === 'function' ? done : null; P.strokes = []; P.cur = null; P.t = A.now();
    P.cv = h('canvas', { class: 'sc-pencv', id: 'scPenCanvas', 'aria-label': '線を描く所（指でなぞる）' });
    P.cv.addEventListener('pointerdown', down);
    P.cv.addEventListener('pointermove', move);
    P.cv.addEventListener('pointerup', up);
    P.cv.addEventListener('pointercancel', up);
    P.cv.addEventListener('click', (e) => e.stopPropagation());
    W.stage.append(P.cv);
    P.bar = buildBar();
    W.under.append(P.bar);
    W.root.classList.add('sc-penon');
    if (root.ResizeObserver) { P.ro = new ResizeObserver(() => redraw()); P.ro.observe(W.stage); }
    redraw();
    if (!(S.prefs.hints && S.prefs.hints.pen)) {
      BT.ui.toast('指でなぞると描けます（〰 線・➜ 矢印・◯ 丸）。✕ おわる で、もとにもどります', 'ok', 5000);
      S.prefs.hints = Object.assign({}, S.prefs.hints, { pen: true });
      SC.store.savePrefs(S.prefs);
    }
  }
  function close() {
    if (!P.on) return;
    P.on = false; P.done = null; P.cur = null; P.strokes = [];
    if (P.ro) { P.ro.disconnect(); P.ro = null; }
    if (P.cv) P.cv.remove();
    if (P.bar) P.bar.remove();
    P.cv = null; P.bar = null;
    if (S.W && S.W.root) S.W.root.classList.remove('sc-penon');
  }

  /* 🖼 保存：映像（動画の大きさ）＋ 線 */
  async function save() {
    const m = S.media, g = S.game;
    if (!m || !g) return;
    const w = Math.min(m.width || 1280, 1920), hh = Math.round(w * ((m.height || 720) / (m.width || 1280)));
    const c = document.createElement('canvas');
    c.width = w; c.height = hh;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, hh);
    try { m.frameTo(ctx, w, hh); } catch (e) { /* 無視 */ }
    paint(ctx, P.strokes, { x: 0, y: 0, w, h: hh });
    const blob = await new Promise((res) => { try { c.toBlob(res, 'image/png'); } catch (e) { res(null); } });
    if (!blob) { BT.ui.toast('画像を作れませんでした', 'err'); return; }
    const name = `${BT.safeName(BT.teamName(g, 0))}_${BT.periodLabel(BT.periodAt(g, P.t))}_${BT.fmtTime(P.t).replace(/:/g, '-')}_線.png`;
    const r = await BT.ui.shareOrDownload(name, blob, true);
    if (r === 'downloaded') BT.ui.toast(`保存しました：${name}`, 'ok', 4000);
    else if (r === 'shared') BT.ui.toast('送りました', 'ok');
  }

  /* ---------- 動画の下の ✏️ ---------- */
  A.on('build', (W) => {
    close();
    W.pen = h('button', { class: 'sc-tb pen', id: 'scPen', 'aria-label': '止めた画面に 線を描く', title: '止めた画面に 線を描く（✏️）', onclick: () => open() }, '✏️');
    W.ctl.insertBefore(W.pen, W.time);
  });
  A.on('play', close);
  A.on('media', close);
  A.on('leave', close);
  A.on('home', close);
  A.on('time', (t) => { if (P.on && Math.abs((+t || 0) - P.t) > 0.15) close(); });          // 動画を動かした（その場面の線ではなくなる）

  SC.pen = { open, close, paint, isOpen: () => P.on, strokes: () => P.strokes.map((s) => ({ tool: s.tool, color: s.color, n: s.pts.length })) };
})(typeof window !== 'undefined' ? window : globalThis);
