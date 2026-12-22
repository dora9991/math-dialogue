/* バスケ シーン — 場面の編集の画面（② 場面の行の ✨ から）
   考え方：上の動画は そのまま。下の「② 場面」の所が、1つの場面の編集に変わる（← で一覧に戻る）。
     入れるもの（💬 文字・👍 スタンプ・✏️ 線・🔍 ズーム・🐢 スロー）を押す → いまの所に入る → その場で直す。「保存」のボタンはない（すぐ残る・↶ で戻す）
     ・時間の帯：場面のはじめ〜おわり。なぞると動画が動く。入れたものは、帯の上の札。札をなぞると時刻、右のはしをなぞると長さが変わる
     ・映像の上：文字・スタンプは指で動かせる。ズームを選んで止めると、写す所の枠が出て、それも指で動かせる
   印の形・絵は js/sc-fx.js。長さ（トリミング）は、場面の手直し（js/sc-scenes.js の openAdj）を そのまま使う

   ■ SC.edit：{ open(記録の id), close(), isOn(), render(el) } */
(function (root) {
  'use strict';
  const BT = root.BT;
  const SC = root.SC = root.SC || {};
  if (!SC.app || !SC.fx || typeof document === 'undefined') return;
  const A = SC.app, S = A.S, { h } = BT.ui, C = SC.fx.core, toast = BT.ui.toast;
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const r1 = (v) => Math.round(v * 10) / 10;
  const WORDS = ['ナイス！', 'ここ！', '声を出そう', 'リバウンド！', '走れ！', 'もう1回 見よう'];
  const UNDO = 30;
  /* on：開いているか / id：記録の id / sel：選んでいる印の id / undo：前の game.fx（文字）/ view：SC.fx に渡しているもの */
  const D = { on: false, id: null, sc: null, el: null, sel: null, undo: [], view: { full: false }, E: {}, g: null, stage: null };
  const fx = () => (S.game && S.game.fx) || [];
  const sel = () => (D.sel ? C.find(S.game, D.sel) : null);
  const now = () => (S.media ? S.media.time : 0);
  const paused = () => !S.media || S.media.paused;

  /* ---------- 変える・戻す ---------- */
  const mark = () => { D.undo.push(JSON.stringify(fx())); if (D.undo.length > UNDO) D.undo.shift(); };
  function saved() { A.save(); draw(); SC.fx.tick(); }
  function undo() {
    if (!D.undo.length) return;
    const list = C.clean(JSON.parse(D.undo.pop()));
    if (list) S.game.fx = list; else delete S.game.fx;
    if (D.sel && !sel()) D.sel = null;
    saved(); panel();
  }
  /* 選んでいる印を変える */
  function set(over) { const n = sel(); if (!n) return; mark(); C.update(S.game, n.id, over); saved(); panel(); }
  const moveTo = (n, t) => ({ t: r1(lim(t, D.sc.t0, Math.max(D.sc.t0, D.sc.t1 - Math.min(n.dur, D.sc.t1 - D.sc.t0)))) });
  const lenTo = (n, d) => ({ dur: r1(lim(d, C.MIN, Math.max(C.MIN, D.sc.t1 - n.t))) });

  function pick(id, stay) {
    D.sel = id;
    const n = sel();
    D.view.full = !!n && n.k === 'zoom';
    draw(); panel();
    if (!n || stay) { SC.fx.tick(); return; }
    A.stopRange(); A.pause();
    const t = now();
    if (t < n.t || t >= n.t + n.dur) A.seek(n.t + Math.min(0.4, n.dur / 2)).then(() => SC.fx.tick()); else SC.fx.tick();
  }
  function addNew(k) {
    if (SC.pen && SC.pen.isOpen()) SC.pen.close();
    A.stopRange(); A.pause();
    const t = r1(lim(now(), D.sc.t0, Math.max(D.sc.t0, D.sc.t1 - 0.5)));
    const dur = r1(lim(C.KINDS[k].dur, C.MIN, D.sc.t1 - t));
    if (k === 'draw') {
      const go = () => SC.pen.open((strokes) => { mark(); const n = C.add(S.game, { k, t, dur, strokes }); if (n) { saved(); pick(n.id); } });
      if (Math.abs(now() - t) > 0.05) A.seek(t).then(go); else go();
      return;
    }
    const base = { text: { text: WORDS[0], c: 0, s: 2 }, stamp: { st: '👏', s: 2 }, zoom: { z: 2 }, slow: { r: 0.5 } }[k];
    mark();
    const n = C.add(S.game, Object.assign({ k, t, dur }, base));
    if (!n) { D.undo.pop(); toast(`1つの試合に入れられるのは ${C.MAX}こまでです`, 'warn'); return; }
    saved(); pick(n.id);
    if (k === 'text') { const i = document.getElementById('edText'); if (i) { i.focus(); i.select(); } }
  }

  /* ---------- 時間の帯 ---------- */
  const name = (n) => (n.k === 'text' ? n.text : n.k === 'stamp' ? n.st : n.k === 'zoom' ? '×' + n.z : n.k === 'slow' ? '×' + n.r : '線');
  const pos = (t) => lim((t - D.sc.t0) / (D.sc.t1 - D.sc.t0), 0, 1) * 100;
  const mine = () => C.hits(fx(), D.sc.t0, D.sc.t1);
  function draw() {
    const E = D.E;
    if (!D.on || !E.tl) return;
    const sc = SC.scenes.scene(D.id);
    if (!sc) { close(); return; }
    D.sc = sc;
    const list = mine(), lanes = [];
    E.tl.querySelectorAll('.ed-b').forEach((b) => b.remove());
    list.forEach((n) => {
      let i = lanes.findIndex((end) => n.t >= end);
      if (i < 0) { i = lanes.length; lanes.push(0); }
      lanes[i] = n.t + Math.max(n.dur, (sc.t1 - sc.t0) * 0.16);          // （短いものも、字が読める幅で並べる）
      const a = pos(n.t), b = pos(n.t + n.dur);
      E.tl.append(h('button', { class: `ed-b ed-k-${n.k}${n.id === D.sel ? ' on' : ''}`, dataset: { ed: n.id }, 'aria-label': `${C.KINDS[n.k].l} ${name(n)}（${BT.fmtTime(n.t)} から ${r1(n.dur)}秒）`,
        style: { left: a + '%', width: Math.max(b - a, 2) + '%', top: 8 + i * 34 + 'px' } }, h('span', null, n.k === 'stamp' ? n.st : C.KINDS[n.k].ic + ' ' + name(n)), h('i', { class: 'ed-hd', 'aria-hidden': 'true' })));
    });
    E.tl.style.height = 16 + Math.max(1, lanes.length) * 34 + 'px';
    E.tl.classList.toggle('empty', !list.length);
    E.t0.textContent = BT.fmtTime(sc.t0); E.t1.textContent = BT.fmtTime(sc.t1);
    const real = C.outLen(fx(), sc.t0, sc.t1), len = sc.t1 - sc.t0;
    E.len.textContent = `${Math.round(len)}秒${real - len > 0.4 ? `（スローで ${Math.round(real)}秒）` : ''}${sc.on ? '' : '・外しています'}`;
    E.undo.disabled = !D.undo.length;
    head();
  }
  function head() { if (D.on && D.E.ph) { D.E.ph.style.left = pos(now()) + '%'; const p = !paused(); D.E.play.textContent = p ? '■ とめる' : '▶ 通して見る'; D.E.play.classList.toggle('stop', p); } }
  function timeline(tl) {
    let G = null;
    const at = (ev) => { const b = tl.getBoundingClientRect(); return D.sc.t0 + lim((ev.clientX - b.left) / b.width, 0, 1) * (D.sc.t1 - D.sc.t0); };
    tl.addEventListener('pointerdown', (ev) => {
      if (ev.button > 0) return;
      const b = ev.target.closest('.ed-b'), n = b && C.find(S.game, b.dataset.ed);
      try { tl.setPointerCapture(ev.pointerId); } catch (e) { /* 無視 */ }
      if (n) G = { id: ev.pointerId, n, mode: ev.target.classList.contains('ed-hd') ? 'len' : 'move', t: at(ev), x: ev.clientX, moved: false, was: JSON.stringify(fx()) };
      else { G = { id: ev.pointerId, mode: 'seek' }; A.stopRange(); A.pause(); S.media.scrub(at(ev)); }
    });
    tl.addEventListener('pointermove', (ev) => {
      if (!G || ev.pointerId !== G.id) return;
      if (G.mode === 'seek') { S.media.scrub(Math.min(at(ev), D.sc.t1 - 0.05)); return; }
      if (!G.moved && Math.abs(ev.clientX - G.x) < 6) return;
      if (!G.moved) { G.moved = true; D.sel = G.n.id; A.stopRange(); A.pause(); }
      const d = at(ev) - G.t;
      C.update(S.game, G.n.id, G.mode === 'len' ? lenTo(G.n, G.n.dur + d) : moveTo(G.n, G.n.t + d));
      draw(); SC.fx.tick();
    });
    const up = (ev) => {
      if (!G || ev.pointerId !== G.id) return;
      const g = G; G = null;
      if (g.mode === 'seek') return;
      if (g.moved) { D.undo.push(g.was); saved(); }
      pick(g.n.id);
    };
    tl.addEventListener('pointerup', up);
    tl.addEventListener('pointercancel', up);
    tl.addEventListener('keydown', (ev) => { const b = ev.target.closest('.ed-b'); if (b && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); ev.stopPropagation(); pick(b.dataset.ed); } });
  }

  /* ---------- 選んだものを直す所 ---------- */
  function panel() {
    const box = D.E.panel, n = sel();
    if (!box) return;
    box.innerHTML = '';
    if (!n) {
      box.append(h('p', { class: 'note', id: 'edHint' }, mine().length ? '帯の札を押すと、直せます。' : '動画を好きな所で止めて、上のボタンを押すと、そこに入ります。'));
      return;
    }
    const group = (lab, kids) => h('div', { class: 'ed-g' }, h('span', { class: 'ed-l' }, lab), h('div', { class: 'ed-os' }, kids));
    const opt = (key, val, lab, onNow, cls, aria) => h('button', { class: 'ed-o' + (cls ? ' ' + cls : '') + (onNow ? ' on' : ''), 'aria-pressed': onNow ? 'true' : 'false', 'aria-label': aria || null, dataset: { [key]: val }, onclick: () => set({ [{ edsize: 's', edcolor: 'c', edzoom: 'z', edslow: 'r', edstamp: 'st' }[key]]: val }) }, lab);
    const size = () => group('大きさ', [[1, '小'], [2, '中'], [3, '大']].map(([v, l]) => opt('edsize', v, l, n.s === v)));
    if (n.k === 'text') {
      let first = true;
      const inp = h('input', { type: 'text', id: 'edText', maxlength: C.MAXTEXT, value: n.text, 'aria-label': '出す文字', enterkeyhint: 'done', autocomplete: 'off',
        oninput: (e) => { if (!e.target.value.trim()) return; if (first) { mark(); first = false; } C.update(S.game, n.id, { text: e.target.value }); draw(); SC.fx.tick(); },
        onchange: (e) => { if (!e.target.value.trim()) { e.target.value = (sel() || n).text; return; } A.save(); },
        onkeydown: (e) => { if (e.key === 'Enter') e.target.blur(); } });
      box.append(inp, h('div', { class: 'ed-os ed-words' }, WORDS.map((w) => h('button', { class: 'ed-o', dataset: { edword: w }, onclick: () => set({ text: w }) }, w))),
        group('色', C.COLORS.map(([c, l], i) => { const b = opt('edcolor', i, '', n.c === i, 'ed-c', l); b.style.setProperty('--ec', c); return b; })), size());
    } else if (n.k === 'stamp') box.append(h('div', { class: 'ed-os ed-stamps' }, C.STAMPS.map(([s, l]) => opt('edstamp', s, s, n.st === s, 'ed-s', l))), size());
    else if (n.k === 'zoom') box.append(group('大きさ', C.ZOOMS.map((z) => opt('edzoom', z, '×' + z, n.z === z))));
    else if (n.k === 'slow') box.append(group('速さ', C.SLOWS.map((r) => opt('edslow', r, r === 0.5 ? '半分（×0.5）' : '4分の1（×0.25）', n.r === r))));
    const btn = (id, lab, aria, fn) => h('button', { class: 'ed-o', id, 'aria-label': aria, onclick: fn }, lab);
    box.append(...[
      group('出る所', [btn('edTm', '−', '0.5秒 早く', () => set(moveTo(n, n.t - 0.5))), h('b', { id: 'edT' }, BT.fmtTime(n.t) + '.' + Math.round((n.t % 1) * 10) % 10), btn('edTp', '＋', '0.5秒 おそく', () => set(moveTo(n, n.t + 0.5))),
        btn('edHere', 'いまの所から', '動画の いまの所から出す', () => set(moveTo(n, now())))]),
      group('長さ', [btn('edDm', '−', '0.5秒 みじかく', () => set(lenTo(n, n.dur - 0.5))), h('b', { id: 'edD' }, r1(n.dur) + '秒'), btn('edDp', '＋', '0.5秒 長く', () => set(lenTo(n, n.dur + 0.5))),
        h('button', { class: 'ed-o ed-del', id: 'edDel', onclick: () => { mark(); C.remove(S.game, n.id); D.sel = null; D.view.full = false; saved(); panel(); } }, '🗑 消す')]),
      n.k === 'text' || n.k === 'stamp' ? h('p', { class: 'note' }, '映像の上を指でなぞると、場所が動きます。') : n.k === 'zoom' ? h('p', { class: 'note' }, '止めているあいだは、写す所が枠で出ます。枠を指で動かせます。▶ で、ズームした見た目を確かめられます。') : null].filter(Boolean));
  }

  /* ---------- 映像の上（指で動かす） ---------- */
  /* 選んでいるものの印（止めているあいだだけ） */
  function after(ctx, r, t) {
    const n = sel();
    if (!n || !paused() || t < n.t - 1e-6 || t >= n.t + n.dur) return;
    let b = null;
    if (n.k === 'text' || n.k === 'stamp') b = SC.fx.box(ctx, r, n);
    else if (n.k === 'zoom') {
      const c = C.crop(n);
      b = { x: r.x + c.x * r.w, y: r.y + c.y * r.h, w: c.w * r.w, h: c.h * r.h };
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.rect(b.x, b.y, b.w, b.h); ctx.fill('evenodd');
    }
    if (!b) return;
    ctx.save(); ctx.setLineDash([7, 5]); ctx.lineWidth = 2; ctx.strokeStyle = '#fde047'; ctx.strokeRect(b.x, b.y, b.w, b.h); ctx.restore();
  }
  let H = null;
  const spot = (ev, r) => { const b = D.stage.getBoundingClientRect(); return [(ev.clientX - b.left - r.x) / r.w, (ev.clientY - b.top - r.y) / r.h]; };
  function down(ev) {
    if (ev.button > 0 || !A.hasVideo() || (SC.pen && SC.pen.isOpen()) || ev.target.closest('button')) return;
    const r = SC.fx.rect(), cv = document.getElementById('scFxCanvas');
    if (!r || !cv) return;
    const p = spot(ev, r), t = now(), ctx = cv.getContext('2d'), px = r.x + p[0] * r.w, py = r.y + p[1] * r.h;
    const z = sel(), hit = C.activeAt(fx(), t).filter((x) => x.k === 'text' || x.k === 'stamp').sort((a, b) => (b.id === D.sel) - (a.id === D.sel) || b.t - a.t).find((x) => { const b = SC.fx.box(ctx, r, x); return px > b.x - 10 && px < b.x + b.w + 10 && py > b.y - 10 && py < b.y + b.h + 10; }) || null;
    const n = z && z.k === 'zoom' && paused() && t >= z.t && t < z.t + z.dur ? z : hit;          // ズームを選んでいるときは、なぞると枠・押すと その文字やスタンプ
    H = { id: ev.pointerId, n, hit, x: ev.clientX, y: ev.clientY, dx: n ? n.x - p[0] : 0, dy: n ? n.y - p[1] : 0, moved: false, was: JSON.stringify(fx()) };
    try { D.stage.setPointerCapture(ev.pointerId); } catch (e) { /* 無視 */ }
    ev.preventDefault();
  }
  function move(ev) {
    if (!H || ev.pointerId !== H.id) return;
    if (!H.moved && Math.hypot(ev.clientX - H.x, ev.clientY - H.y) < 6) return;
    if (!H.moved) { H.moved = true; if (H.n) { A.stopRange(); A.pause(); D.sel = H.n.id; D.view.full = H.n.k === 'zoom'; draw(); panel(); } }
    if (!H.n) return;
    const p = spot(ev, SC.fx.rect());
    let q = { x: lim(p[0] + H.dx, 0, 1), y: lim(p[1] + H.dy, 0, 1) };
    if (H.n.k === 'zoom') { const f = C.fit({ z: H.n.z, x: q.x, y: q.y }); q = { x: f.x, y: f.y }; }
    C.update(S.game, H.n.id, q);
    SC.fx.tick();
  }
  function up(ev) {
    if (!H || ev.pointerId !== H.id) return;
    const g = H; H = null;
    if (g.moved) { if (g.n) { D.undo.push(g.was); saved(); } return; }
    if (g.hit) pick(g.hit.id, true); else if (ev.type === 'pointerup') A.toggle();          // 何もない所を押した：再生・とめる
  }
  const EV = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['click', (e) => { if (!e.target.closest('button')) e.stopPropagation(); }]];
  const bind = (yes) => { if (D.stage) EV.forEach(([k, f]) => D.stage[yes ? 'addEventListener' : 'removeEventListener'](k, f, true)); };

  /* ---------- 開く・閉じる ---------- */
  async function open(id) {
    const g = S.game, sc = SC.scenes.scene(id);
    if (!g || !sc) return;
    if (!A.hasVideo() || !A.videoAt(sc.t0)) { toast('編集は、動画を選んでからできます', 'warn', 5000, { label: '動画を選ぶ', onClick: () => A.pickVideo(A.hasVideo() ? { part: sc.part || 0 } : undefined) }); return; }
    if (g.cam && !(await A.review(null, sc.t1))) return;          // 撮りながら記録：いままでの録画を出してから（録画は続く）
    if (S.game !== g || !A.hasVideo() || S.media.live) return;
    A.stopRange(); A.pause();
    Object.assign(D, { on: true, id, sc, sel: null, undo: [], view: { full: false, after }, g, stage: S.W.stage });
    S.W.root.classList.add('sc-editing');
    bind(true);
    SC.fx.edit(true, D.view);
    D.prev = S.overlay || null; S.overlay = close;          // （スマホの横で、記録のタブを出しているとき：閉じたら、そちらの「戻る」に）
    SC.scenes.redraw();
    A.seek(sc.t0).then(() => { if (D.on) { SC.fx.tick(); head(); } });
  }
  function close(quiet) {
    if (!D.on) return;
    const id = D.id;
    if (SC.pen && SC.pen.isOpen()) SC.pen.close();
    A.stopRange(); A.pause();
    bind(false);
    H = null;
    Object.assign(D, { on: false, id: null, sc: null, sel: null, undo: [], E: {}, stage: null });
    SC.fx.edit(false);
    if (S.W && S.W.root) S.W.root.classList.remove('sc-editing');
    if (S.overlay === close) S.overlay = D.prev || null;
    if (quiet !== true) { SC.scenes.redraw(); A.setTab('scenes', { focus: id }); }
  }
  function render(el) {
    D.el = el;
    el.innerHTML = '';
    const sc = D.sc, E = D.E = {};
    E.undo = h('button', { class: 'btn ed-ic', id: 'edUndo', 'aria-label': 'ひとつ もどす', title: 'ひとつ もどす', onclick: undo }, '↶');
    E.play = h('button', { class: 'btn primary', id: 'edPlay', onclick: () => { if (!paused()) { A.stopRange(); A.pause(); } else { A.playRange(D.sc.t0, D.sc.t1, { fx: true }); } } }, '▶ 通して見る');
    E.ph = h('i', { class: 'ed-ph', 'aria-hidden': 'true' });
    E.tl = h('div', { class: 'ed-tl', id: 'edTl' }, E.ph);
    E.t0 = h('span', null); E.t1 = h('span', null); E.len = h('b', { id: 'edLen' });
    E.panel = h('div', { class: 'ed-panel', id: 'edPanel' });
    const tool = (k) => h('button', { class: 'ed-tool ed-k-' + k, dataset: { edadd: k }, onclick: () => addNew(k) }, h('b', null, C.KINDS[k].ic), h('small', null, C.KINDS[k].l));
    el.append(h('div', { class: 'ed', id: 'edPane' },
      h('div', { class: 'ed-top' }, h('button', { class: 'btn ed-ic', id: 'edBack', 'aria-label': '場面の一覧へ もどる', onclick: () => close() }, '←'),
        h('div', { class: 'ed-title' }, h('b', null, sc.label), h('small', null, sc.sub)), E.undo),
      h('div', { class: 'ed-tools', role: 'toolbar', 'aria-label': '入れるもの' }, ['text', 'stamp', 'draw', 'zoom', 'slow'].map(tool),
        h('button', { class: 'ed-tool', id: 'edTrim', onclick: () => { A.stopRange(); A.pause(); SC.scenes.adjust(D.id); } }, h('b', null, '✂️'), h('small', null, '長さ'))),
      E.tl, h('div', { class: 'ed-scale' }, E.t0, E.len, E.t1),
      E.panel,
      h('div', { class: 'ed-go' }, E.play, h('button', { class: 'btn', id: 'edExport', onclick: () => { const id = D.id; close(true); SC.scenes.exportOne(id); } }, '🎬 この場面を動画に'))));
    timeline(E.tl);
    draw(); panel();
  }

  A.on('time', head);
  A.on('play', head);
  A.on('pause', () => { head(); if (D.on) SC.fx.tick(); });
  A.on('change', () => { if (D.on) draw(); });          // 長さを変えた・記録を直した
  A.on('media', (ok) => { if (D.on && !ok) close(); });
  A.on('tab', (id) => { if (D.on && id !== 'scenes') close(true); });
  ['home', 'leave', 'open'].forEach((n) => A.on(n, () => { if (D.on) { bind(false); Object.assign(D, { on: false, E: {}, stage: null, sel: null }); if (S.overlay === close) S.overlay = null; } }));

  SC.edit = { open, close, isOn: () => D.on, render, selected: () => D.sel };
})(typeof window !== 'undefined' ? window : globalThis);
