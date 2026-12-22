/* バスケ シーン — 場面の編集（文字・スタンプ・線・ズーム・スロー）の、形・計算・絵・再生中に見せる所
   考え方：動画そのものは変えない。「動画のこの時刻に、これを出す」という印（game.fx）を試合に足すだけ。
     ・② 場面で見るとき（1つの場面・続けて再生）と、「1本の動画にする」で、同じ印から 同じ見た目を作る。いつでも直せる・消せる
     ・印は動画の時刻に付くので、重なる場面（シュートと、そのリバウンド など）の どちらで見ても出る
     ・① 記録で動画を見ているときは、何もしない（ズームやスローがかかると、記録のじゃまになる）

   ■ 試合に保存するもの（なくてよい。空になったら消す）
     game.fx = [印…]（t の順）。どれも { id: 'x1', k: 種類, t: はじまり（通しの時刻・秒）, dur: 長さ（動画の秒） } と、種類ごとに：
       text  文字      { text, x, y（まん中の位置。映像の幅・高さを 0〜1 に）, c（色 0〜4）, s（大きさ 1〜3） }
       stamp スタンプ  { st（絵文字）, x, y, s }
       draw  線        { strokes: [{ tool: 'line' | 'arrow' | 'circle', color, pts: [[x, y]…] }] }（形は js/sc-pen.js と同じ）
       zoom  ズーム    { z（倍）, x, y（写す所のまん中） }
       slow  スロー    { r（速さ。0.5・0.25） }

   ■ SC.fx.core（DOM なし。tests/unit-fx.cjs）：KINDS, STAMPS, COLORS, clean, cleanOne, add, update, remove, find, activeAt, hits, rateAt, viewAt, crop, outLen, dropOut
     SC.fx.paint(ctx, r, fx, t, skip)   文字・スタンプ・線を描く（r：映像の所 { x, y, w, h }）
     SC.fx.box(ctx, r, n)               文字・スタンプの まわりの四角（指で つかむ所）
     SC.fx.hooks(fx)                    「1本の動画にする」（js/lib/export.js）に渡すもの { base, over, rate, len }
     SC.fx.edit(on, opts)               編集の画面（js/sc-edit.js）：止めているあいだも、見た目を出す */
(function (root) {
  'use strict';
  const BT = root.BT;
  const SC = root.SC = root.SC || {};
  const MAX = 300, MAXTEXT = 40, MIN = 0.3, LONG = 30, EASE = 0.35;
  const KINDS = {
    text: { ic: '💬', l: '文字', dur: 3 }, stamp: { ic: '👍', l: 'スタンプ', dur: 2 }, draw: { ic: '✏️', l: '線', dur: 3 },
    zoom: { ic: '🔍', l: 'ズーム', dur: 3 }, slow: { ic: '🐢', l: 'スロー', dur: 2 }
  };
  const STAMPS = [['👍', 'いいね'], ['👏', 'ナイス'], ['🔥', 'すごい'], ['💯', '満点'], ['💪', 'がんばった'], ['⭐', 'お手本'], ['❗', 'ここ大事'], ['❓', 'しつもん'],
    ['😮', 'おどろき'], ['🎉', 'おめでとう'], ['⭕', 'OK'], ['❌', 'NG'], ['👀', '見て'], ['🏀', 'バスケ'], ['👑', 'エース'], ['❤️', 'すき']];
  const COLORS = [['#ffffff', '白'], ['#fde047', '黄'], ['#f87171', '赤'], ['#60a5fa', '青'], ['#4ade80', '緑']];
  const ZOOMS = [1.5, 2, 3], SLOWS = [0.5, 0.25];
  const TOOLS = ['line', 'arrow', 'circle'];
  const r2 = (v) => Math.round(v * 100) / 100, r4 = (v) => Math.round(v * 10000) / 10000;
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- 形 ---------- */
  function cleanOne(n) {
    if (!n || typeof n !== 'object' || !KINDS[n.k] || !(num(n.t, -1) >= 0)) return null;
    const o = { id: /^x\d{1,6}$/.test(n.id) ? n.id : null, k: n.k, t: r2(n.t), dur: r2(lim(num(n.dur, KINDS[n.k].dur), MIN, LONG)) };
    const pos = (y) => { o.x = r4(lim(num(n.x, 0.5), 0, 1)); o.y = r4(lim(num(n.y, y), 0, 1)); };
    if (n.k === 'text') {
      o.text = String(n.text == null ? '' : n.text).replace(/\s+/g, ' ').trim().slice(0, MAXTEXT);
      if (!o.text) return null;
      pos(0.82); o.c = COLORS[n.c] ? +n.c : 0; o.s = [1, 2, 3].indexOf(n.s) >= 0 ? n.s : 2;
    } else if (n.k === 'stamp') {
      if (!STAMPS.some((s) => s[0] === n.st)) return null;
      o.st = n.st; pos(0.4); o.s = [1, 2, 3].indexOf(n.s) >= 0 ? n.s : 2;
    } else if (n.k === 'draw') {
      o.strokes = (Array.isArray(n.strokes) ? n.strokes : []).slice(0, 30).map((s) => {
        if (!s || TOOLS.indexOf(s.tool) < 0 || !Array.isArray(s.pts)) return null;
        const pts = s.pts.filter((p) => Array.isArray(p) && isFinite(p[0]) && isFinite(p[1])).slice(0, 400).map((p) => [r4(lim(+p[0], -0.05, 1.05)), r4(lim(+p[1], -0.05, 1.05))]);
        return pts.length ? { tool: s.tool, color: /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : '#facc15', pts } : null;
      }).filter(Boolean);
      if (!o.strokes.length) return null;
    } else if (n.k === 'zoom') { o.z = r2(lim(num(n.z, 2), 1.1, 4)); pos(0.5); } else o.r = r2(lim(num(n.r, 0.5), 0.1, 0.9));
    return o;
  }
  /* 形をそろえる（読めないものは捨てる・id は重ならないように）。1つもなければ null */
  function clean(list) {
    const out = [], used = new Set();
    let seq = 0;
    (Array.isArray(list) ? list : []).slice(0, MAX).forEach((n) => { const o = cleanOne(n); if (o) { out.push(o); if (o.id) seq = Math.max(seq, +o.id.slice(1)); } });
    out.forEach((o) => { if (!o.id || used.has(o.id)) o.id = 'x' + (++seq); used.add(o.id); });
    out.sort((a, b) => a.t - b.t || +a.id.slice(1) - +b.id.slice(1));
    return out.length ? out : null;
  }
  const put = (game, list) => { const c = clean(list); if (c) game.fx = c; else delete game.fx; };
  const find = (game, id) => ((game && game.fx) || []).find((n) => n.id === id) || null;
  function add(game, n) {
    const list = game.fx || [];
    if (list.length >= MAX) return null;
    const id = 'x' + (list.reduce((m, x) => Math.max(m, +x.id.slice(1)), 0) + 1);
    const o = cleanOne(Object.assign({}, n, { id }));
    if (!o) return null;
    put(game, list.concat(o));
    return find(game, id);
  }
  function update(game, id, over) {
    const cur = find(game, id);
    const o = cur && cleanOne(Object.assign({}, cur, over, { id, k: cur.k }));
    if (!o) return null;
    put(game, game.fx.map((n) => (n.id === id ? o : n)));
    return find(game, id);
  }
  function remove(game, id) { if (!find(game, id)) return false; put(game, game.fx.filter((n) => n.id !== id)); return true; }

  /* ---------- 計算 ---------- */
  const on = (n, t) => n.t <= t + 1e-6 && t < n.t + n.dur - 1e-6;
  const activeAt = (fx, t, k) => (fx || []).filter((n) => (!k || n.k === k) && on(n, t));
  /* [t0, t1] の場面に かかる印 */
  const hits = (fx, t0, t1) => (fx || []).filter((n) => n.t < t1 && n.t + n.dur > t0);
  /* その時刻の速さ（1 がふつう。重なったら、いちばん遅いもの） */
  const rateAt = (fx, t) => activeAt(fx, t, 'slow').reduce((m, n) => Math.min(m, n.r), 1);
  /* その時刻の写し方 { z, x, y }（z：倍・x と y：写す所のまん中）。はじめと おわりは、なめらかに */
  function viewAt(fx, t) {
    const n = activeAt(fx, t, 'zoom').pop();
    if (!n) return { z: 1, x: 0.5, y: 0.5 };
    const e = Math.min(EASE, n.dur / 3), k = lim(Math.min((t - n.t) / e, (n.t + n.dur - t) / e), 0, 1), s = k * k * (3 - 2 * k);
    return fit({ z: 1 + (n.z - 1) * s, x: n.x, y: n.y });
  }
  /* 写す所が、映像の外に出ないようにする */
  function fit(v) { const h = 0.5 / v.z; return { z: v.z, x: lim(v.x, h, 1 - h), y: lim(v.y, h, 1 - h) }; }
  /* 写す所（映像を 0〜1 とした四角） */
  function crop(v) { const f = fit(v); return { x: f.x - 0.5 / f.z, y: f.y - 0.5 / f.z, w: 1 / f.z, h: 1 / f.z }; }
  /* [t0, t1] を見る・動画にするのにかかる秒（スローの分だけ長くなる） */
  function outLen(fx, t0, t1) {
    const cuts = [t0, t1];
    (fx || []).forEach((n) => { if (n.k === 'slow') [n.t, n.t + n.dur].forEach((c) => { if (c > t0 && c < t1) cuts.push(c); }); });
    cuts.sort((a, b) => a - b);
    let s = 0;
    for (let i = 1; i < cuts.length; i++) if (cuts[i] > cuts[i - 1]) s += (cuts[i] - cuts[i - 1]) / rateAt(fx, (cuts[i] + cuts[i - 1]) / 2);
    return r2(s);
  }
  const core = { MAX, MAXTEXT, MIN, LONG, KINDS, STAMPS, COLORS, ZOOMS, SLOWS, clean, cleanOne, add, update, remove, find, activeAt, hits, rateAt, viewAt, fit, crop, outLen };

  /* ---------- 絵（画面の上にも、書き出す動画にも、同じ絵） ---------- */
  const FONT = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic", Meiryo, sans-serif';
  const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", ' + FONT;
  const TS = [0, 0.036, 0.052, 0.078], SS = [0, 0.075, 0.12, 0.2];          // 文字・スタンプの大きさ（映像の幅に対して）
  function lines(ctx, text, maxW) {
    const out = [];
    let cur = '';
    Array.from(text).forEach((ch) => { if (cur && ctx.measureText(cur + ch).width > maxW) { out.push(cur); cur = ch; } else cur += ch; });
    if (cur) out.push(cur);
    return out;
  }
  /* 文字・スタンプの並べ方：{ ls, fs, x, y（まん中）, w, h }。映像からはみ出さないように寄せる */
  function layout(ctx, r, n) {
    let ls, fs, w, hh;
    if (n.k === 'stamp') { fs = r.w * SS[n.s]; ls = [n.st]; w = hh = fs * 1.15; } else {
      fs = r.w * TS[n.s];
      ctx.font = `900 ${fs}px ${FONT}`;
      ls = lines(ctx, n.text, r.w * 0.9);
      w = Math.max(...ls.map((l) => ctx.measureText(l).width)) + fs * 0.5; hh = ls.length * fs * 1.22 + fs * 0.2;
    }
    const mid = (c, a, len, size) => (size >= len ? a + len / 2 : lim(c, a + size / 2, a + len - size / 2));
    return { ls, fs, w, h: hh, x: mid(r.x + n.x * r.w, r.x, r.w, w), y: mid(r.y + n.y * r.h, r.y, r.h, hh) };
  }
  function box(ctx, r, n) { ctx.save(); const L = layout(ctx, r, n); ctx.restore(); return { x: L.x - L.w / 2, y: L.y - L.h / 2, w: L.w, h: L.h }; }
  /* still：出方の動き（ふわっと）なし（編集で止めているとき） */
  function paint(ctx, r, fx, t, still) {
    const act = activeAt(fx, t).filter((n) => n.k === 'text' || n.k === 'stamp' || n.k === 'draw');
    act.forEach((n) => {
      const k = t - n.t, left = n.t + n.dur - t;
      ctx.save();
      ctx.globalAlpha = still ? 1 : lim(Math.min(k / 0.15, left / 0.2), 0, 1);
      if (n.k === 'draw') { if (SC.pen && SC.pen.paint) SC.pen.paint(ctx, n.strokes, r); ctx.restore(); return; }
      const L = layout(ctx, r, n), pop = still || k >= 0.25 ? 1 : 0.6 + 0.4 * Math.sin((k / 0.25) * Math.PI / 2);
      ctx.translate(L.x, L.y); ctx.scale(pop, pop);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (n.k === 'stamp') {
        ctx.font = `${L.fs}px ${EMOJI}`;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)'; ctx.shadowBlur = L.fs * 0.12;
        ctx.fillText(n.st, 0, L.fs * 0.04);
      } else {
        ctx.font = `900 ${L.fs}px ${FONT}`;
        ctx.lineJoin = 'round'; ctx.lineWidth = L.fs * 0.24; ctx.strokeStyle = 'rgba(8, 12, 20, 0.92)';
        const y0 = -(L.ls.length - 1) * L.fs * 0.61;
        L.ls.forEach((l, i) => ctx.strokeText(l, 0, y0 + i * L.fs * 1.22));
        ctx.fillStyle = COLORS[n.c][0];
        L.ls.forEach((l, i) => ctx.fillText(l, 0, y0 + i * L.fs * 1.22));
      }
      ctx.restore();
    });
    return act.length;
  }
  /* 「1本の動画にする」に渡すもの（js/lib/export.js の opts.fx）。印がなければ null */
  function hooks(fx) {
    if (!fx || !fx.length) return null;
    return {
      base: (ctx, W, H, el, t) => {
        const v = viewAt(fx, t), vw = el.videoWidth || W, vh = el.videoHeight || H;
        if (v.z <= 1.001) { ctx.drawImage(el, 0, 0, W, H); return; }
        const c = crop(v);
        ctx.drawImage(el, c.x * vw, c.y * vh, c.w * vw, c.h * vh, 0, 0, W, H);
      },
      over: (ctx, W, H, t) => paint(ctx, { x: 0, y: 0, w: W, h: H }, fx, t),
      rate: (t) => rateAt(fx, t),
      len: (t0, t1) => outLen(fx, t0, t1)
    };
  }
  SC.fx = { core, paint, box, hooks };
  if (typeof document === 'undefined' || !SC.app) return;

  /* ================= 再生中に見せる（映像の上） ================= */
  const A = SC.app, S = A.S, { h } = BT.ui;
  /* on：いま見せている / edit：編集の画面（js/sc-edit.js）が開いている { full（ズームをかけずに全体を見せる）, after（描いたあとに呼ぶ） }
     base：もとの速さ / set：自分が入れた速さ（ちがっていたら、利用者が速さを変えた） */
  const V = { on: false, edit: null, base: 1, set: null, cv: null, drawn: false };
  const list = () => (S.game && S.game.fx) || null;
  /* 映像が出ている所（object-fit: contain の中身）。ステージの中の位置 */
  function rect() {
    const m = S.media, el = m && m.el;
    if (!el || !m.width || !m.height || !el.clientWidth) return null;
    const W = el.clientWidth, H = el.clientHeight, k = Math.min(W / m.width, H / m.height), w = m.width * k, hh = m.height * k;
    return { x: el.offsetLeft + (W - w) / 2, y: el.offsetTop + (H - hh) / 2, w, h: hh };
  }
  function canvas() {
    const st = S.W && S.W.stage;
    if (!st) return null;
    if (!V.cv) V.cv = h('canvas', { class: 'sc-fxcv', id: 'scFxCanvas', 'aria-hidden': 'true' });
    if (V.cv.parentNode !== st) st.append(V.cv);
    const dpr = root.devicePixelRatio || 1, W = Math.round(st.clientWidth * dpr), H = Math.round(st.clientHeight * dpr);
    if (V.cv.width !== W || V.cv.height !== H) { V.cv.width = W; V.cv.height = H; }
    const ctx = V.cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }
  /* ズーム：<video> を大きくして、映像の所だけを見せる（まわりの黒い帯には出さない） */
  function look(v, r) {
    const el = S.media && S.media.el;
    if (!el) return;
    if (!v || v.z <= 1.001) { if (el.style.transform) { el.style.transform = ''; el.style.clipPath = ''; el.style.transformOrigin = ''; } return; }
    const c = crop(v), ox = r.x - el.offsetLeft, oy = r.y - el.offsetTop, x0 = ox + c.x * r.w, y0 = oy + c.y * r.h, x1 = x0 + c.w * r.w, y1 = y0 + c.h * r.h;
    el.style.transformOrigin = '0 0';
    el.style.transform = `translate(${(ox - v.z * x0).toFixed(2)}px, ${(oy - v.z * y0).toFixed(2)}px) scale(${v.z.toFixed(4)})`;
    el.style.clipPath = `inset(${y0.toFixed(2)}px ${(el.clientWidth - x1).toFixed(2)}px ${(el.clientHeight - y1).toFixed(2)}px ${x0.toFixed(2)}px)`;
  }
  function speed(t) {
    const m = S.media;
    if (V.set != null && Math.abs(m.rate - V.set) > 1e-6) V.base = m.rate;          // 利用者が、速さのボタンを押した
    const want = Math.max(0.1, r2(V.base * rateAt(list(), t)));
    if (Math.abs(m.rate - want) > 1e-6) m.rate = want;
    V.set = want;
  }
  function tick() {
    if (!V.on || !A.hasVideo() || S.media.live || S.media.hold) return;
    const fx = list(), t = S.media.time, r = rect();
    if (!r) return;
    speed(t);
    look(V.edit && V.edit.full && S.media.paused ? null : viewAt(fx, t), r);
    const need = V.edit || activeAt(fx, t).length;
    if (!need && !V.drawn) return;
    const ctx = canvas();
    if (!ctx) return;
    V.drawn = !!need;
    paint(ctx, r, fx, t, !!V.edit && S.media.paused);
    if (V.edit && V.edit.after) V.edit.after(ctx, r, t);
  }
  function start() { if (V.on) return; V.on = true; V.base = S.media ? S.media.rate : 1; V.set = null; }
  function stop() {
    if (!V.on) return;
    V.on = false; V.drawn = false;
    if (S.media && V.set != null && Math.abs(S.media.rate - V.set) < 1e-6 && Math.abs(V.set - V.base) > 1e-6) S.media.rate = V.base;
    V.set = null;
    look(null);
    if (V.cv) { V.cv.remove(); V.cv = null; }
  }
  /* 場面として見ているあいだだけ（A.playRange(…, { fx: true })）。① 記録の「▶ 見る」・⏪ 10秒 などでは、かけない */
  A.on('range', (R) => { if (V.edit) return; if (R && R.fx && list()) start(); else stop(); });
  A.on('time', tick);
  A.on('media', () => { if (V.edit) { V.set = null; tick(); } else stop(); });
  ['open', 'home', 'leave'].forEach((n) => A.on(n, () => { V.edit = null; stop(); }));
  root.addEventListener('resize', () => { if (V.on) requestAnimationFrame(tick); });

  Object.assign(SC.fx, {
    rect, tick,
    edit(yes, opts) { if (yes) { V.edit = opts || {}; start(); tick(); } else { V.edit = null; stop(); } },
    state: () => ({ on: V.on, edit: !!V.edit, base: V.base })
  });
})(typeof window !== 'undefined' ? window : globalThis);
