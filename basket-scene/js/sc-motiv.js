/* バスケ シーン — モチベーションビデオ（② 場面の「🔥 モチベーションビデオ」から）
   考え方：開いたら、もう できている。場面・言葉・曲は おまかせで入っているので、「▶ 見る」→「🎬 動画にする」だけ。気になる所だけ直す
     ・場面：自分のチームの いいプレー（得点・アシスト・スティール・ブロック・★）から、長さに合わせて選ぶ。できるだけ いろいろな選手が出るように
     ・流れ：はじめの言葉 → 場面 → あいだの言葉 → 場面 → … → おわりの言葉。決まる所は スロー。場面の編集（js/sc-fx.js の文字・ズームなど）も そのまま入る
     ・曲：内蔵の曲（js/sc-tune.js）か、自分の曲（この端末のファイル。どこにも送らない）。試合の音も 小さく重ねられる
     ・ほかの試合の場面も入れられる（動画を この端末に残した試合。js/sc-keep.js）
     ・見るときも 動画にするときも、同じキャンバスに 同じ絵を描く（動画にするときは それを録る。かかる時間は できる動画の長さと同じ）

   ■ 試合に保存するもの（なくてよい）：game.motiv = { theme, len, who, words, slow, names, sound, ids（自分で選んだとき） }
   ■ SC.motiv.core（DOM なし。tests/unit-motiv.cjs）：THEMES, LENS, clean, cands, auto, plan
     SC.motiv：{ open(), close(), isOpen(), run(record), plan() } */
(function (root) {
  'use strict';
  const BT = root.BT;
  const SC = root.SC = root.SC || {};
  const MAXW = 24;
  const THEMES = {
    hot: { l: '🔥 熱い', color: '#ef4444', before: 3, after: 1.3, words: ['一本に、こだわれ。', '仲間を 信じろ。', '最後まで、走りきれ。'], end: '次も、勝ちにいこう。' },
    fun: { l: '🎵 楽しい', color: '#f59e0b', before: 3, after: 1.5, words: ['いい顔してた！', 'みんなで つないだ1本', '声が、力になる'], end: '次も みんなで 楽しもう！' },
    heart: { l: '🌸 感動', color: '#a78bfa', before: 3.6, after: 2, words: ['はじめは、できなかった。', 'それでも、続けてきた。', 'だから、いまがある。'], end: 'このチームで、よかった。' }
  };
  const LENS = [30, 60, 90];
  const CARD = { open: 2.6, word: 2, end: 2.8 };
  const nWords = (len) => (len <= 30 ? 1 : len <= 60 ? 2 : 3);
  const POINT = { mark: 5, fg3: 4, blk: 4, stl: 3.5, fg2: 3, ast: 2.5, oreb: 2, reb: 1, dreb: 1, ft: 1 };
  const SLOW = { a: 1.1, b: 0.3, r: 0.5 };          // 決まる所（記録した時刻の a 秒前〜b 秒後）を r の速さに
  const str = (v) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, MAXW);
  const r2 = (v) => Math.round(v * 100) / 100;

  /* ---------- 形 ---------- */
  function clean(m, game) {
    const o = m && typeof m === 'object' ? m : {}, theme = THEMES[o.theme] ? o.theme : 'hot', T = THEMES[theme], w = Array.isArray(o.words) ? o.words : [];
    const opp = game ? BT.teamName(game, 1) : '';
    const out = {
      theme, len: LENS.indexOf(o.len) >= 0 ? o.len : 30, who: o.who == null || o.who === '' ? null : String(o.who).slice(0, 4),
      open: o.open === undefined ? (game ? str(BT.teamName(game, 0)) : '') : str(o.open), sub: o.sub === undefined ? (opp && opp !== '相手' ? str('vs ' + opp) : '') : str(o.sub),
      words: [0, 1, 2].map((i) => (w[i] === undefined ? T.words[i] : str(w[i]))), end: o.end === undefined ? T.end : str(o.end),
      slow: o.slow !== false, names: o.names !== false, sound: o.sound !== false, tune: o.tune === 'none' ? 'none' : 'auto'
    };
    if (Array.isArray(o.ids)) out.ids = o.ids.filter((x) => typeof x === 'string').slice(0, 200);
    return out;
  }
  /* 場面の候補（1つの試合から）：[{ id, key（試合をまたいでも重ならない）, t, type, no, who, what, w（点数） }]。off：つないだ動画の中での、その試合のはじめの時刻 */
  function cands(game, theme, off, dur) {
    const T = THEMES[theme], fx = SC.fx ? SC.fx.core : null, o = off || 0;
    return (game.events || []).filter((e) => POINT[e.type] && (e.team === 0 || e.type === 'mark') && !(game.sceneOff && game.sceneOff[e.id]) && !(dur && e.t > dur)).map((e) => {
      const p = e.no != null ? (game.teams[0].players || []).find((x) => String(x.no) === String(e.no)) : null, t0 = Math.max(0, e.t - T.before), t1 = dur ? Math.min(dur, e.t + T.after) : e.t + T.after;
      const ed = fx && game.fx ? fx.hits(game.fx, t0, t1).length : 0;
      return { id: e.id, key: game.id + ':' + e.id, t: e.t + o, t0: r2(t0 + o), t1: r2(t1 + o), type: e.type, no: e.no == null ? null : String(e.no), who: e.no != null && e.type !== 'mark' ? '#' + e.no + (p && p.name ? ' ' + p.name : '') : '', what: e.type === 'mark' ? '★' : (BT.TYPE[e.type].short || BT.TYPE[e.type].label), w: POINT[e.type] + (ed ? 2 : 0) };
    }).filter((c) => c.t1 - c.t0 > 1).sort((a, b) => a.t - b.t);
  }
  /* おまかせで n こ選ぶ：点数の高いものから。同じ選手が続くと 点を下げる（いろいろな選手が出るように）。近い場面（アシストと その得点など）は 1つだけ */
  function auto(list, n, who) {
    const pool = list.filter((c) => who == null || c.no === who), out = [], used = {};
    while (out.length < n) {
      let best = null, bs = -1e9;
      pool.forEach((c, i) => {
        if (out.indexOf(c) >= 0 || out.some((x) => c.t0 < x.t1 && x.t0 < c.t1)) return;
        const s = c.w - (who == null ? (used[c.no] || 0) * 1.6 : 0) + (c.no == null && c.type !== 'mark' ? -0.5 : 0) + i / pool.length * 0.4;
        if (s > bs) { bs = s; best = c; }
      });
      if (!best) break;
      out.push(best); used[best.no] = (used[best.no] || 0) + 1;
    }
    return out.sort((a, b) => a.t - b.t);
  }
  const slowOf = (c) => ({ k: 'slow', t: Math.max(c.t0, r2(c.t - SLOW.a)), dur: r2(Math.min(c.t1, c.t + SLOW.b) - Math.max(c.t0, c.t - SLOW.a)), r: SLOW.r });
  /* 1本の流れ：{ segs: [{ k: 'card', kind: 'open'|'word'|'end', text, sub, dur } | { k: 'clip', c, t0, t1, dur }], fx（通しの時刻）, secs, clips } */
  function plan(cfg, list, fxs) {
    const F = SC.fx.core, nw = nWords(cfg.len), words = cfg.words.slice(0, nw).filter(Boolean);
    const cards = (cfg.open || cfg.sub ? CARD.open : 0) + words.length * CARD.word + (cfg.end ? CARD.end : 0);
    const T = THEMES[cfg.theme], one = T.before + T.after + (cfg.slow ? (SLOW.a + SLOW.b) * (1 / SLOW.r - 1) : 0);
    const pick = cfg.ids ? list.filter((c) => cfg.ids.indexOf(c.key) >= 0) : auto(list, Math.max(2, Math.round((cfg.len - cards) / one)), cfg.who);
    const fx = F.clean((fxs || []).filter((n) => pick.some((c) => n.t < c.t1 && n.t + n.dur > c.t0)).concat(cfg.slow ? pick.filter((c) => c.type !== 'mark').map(slowOf) : []));
    const segs = [];
    const card = (kind, text, sub) => { if (text || sub) segs.push({ k: 'card', kind, text, sub: sub || '', dur: CARD[kind] }); };
    card('open', cfg.open, cfg.sub);
    // 言葉は、場面のあいだに 同じくらいの間で
    const at = words.map((_, i) => Math.round((i + 1) * pick.length / (words.length + 1)));
    pick.forEach((c, i) => {
      segs.push({ k: 'clip', c, t0: c.t0, t1: c.t1, dur: F.outLen(fx, c.t0, c.t1) });
      words.forEach((w, j) => { if (at[j] === i + 1 && i + 1 < pick.length) card('word', w); });
    });
    card('end', cfg.end);
    return { segs, fx, clips: pick, secs: r2(segs.reduce((s, x) => s + x.dur, 0)) };
  }
  SC.motiv = { core: { THEMES, LENS, CARD, clean, cands, auto, plan, nWords } };
  if (typeof document === 'undefined' || !SC.app) return;

  /* ================= 絵 ================= */
  const FONT = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic", Meiryo, sans-serif';
  const ease = (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
  function fitText(ctx, text, size, maxW, weight) { let fs = size; do { ctx.font = `${weight} ${fs}px ${FONT}`; if (ctx.measureText(text).width <= maxW) break; fs *= 0.94; } while (fs > size * 0.35); return fs; }
  function drawCard(ctx, W, H, seg, k, cfg) {
    const s = W / 1280, th = cfg.theme, left = seg.dur - k, C = THEMES[th].color;
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, W, H);
    (th === 'hot' ? ['#090909', '#1a0808', '#4a0d0d'] : th === 'fun' ? ['#fde68a', '#fdba74', '#fb923c'] : ['#0f1230', '#312e63', '#7c4a78']).forEach((c, i) => g.addColorStop(i / 2, c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (th === 'hot') {          // ななめの光
      ctx.globalAlpha = 0.16; ctx.fillStyle = C;
      for (let i = 0; i < 6; i++) { const x = ((i * 0.23 + k * 0.12) % 1.4 - 0.2) * W; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + W * (0.03 + 0.02 * (i % 3)), 0); ctx.lineTo(x - W * 0.17, H); ctx.lineTo(x - W * 0.2, H); ctx.fill(); }
    } else {                     // 丸（ゆっくり上へ）
      for (let i = 0; i < 14; i++) { const x = ((i * 0.377) % 1) * W, y = H * (1.1 - ((i * 0.171 + k * (th === 'fun' ? 0.13 : 0.05)) % 1.2)), r = W * (0.012 + 0.012 * (i % 4)); ctx.globalAlpha = th === 'fun' ? 0.35 : 0.14; ctx.fillStyle = th === 'fun' ? ['#fff', '#f97316', '#0ea5e9', '#fff'][i % 4] : '#fbcfe8'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = Math.min(1, Math.max(0, left / 0.25));
    const big = seg.kind === 'open', a = ease(k / (th === 'heart' ? 0.9 : 0.35)), y = H * (seg.sub ? 0.46 : 0.5);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (seg.text) {
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.translate(W / 2, y + (th === 'fun' ? (1 - a) * 60 * s : 0)); const z = th === 'hot' ? 1 + (1 - a) * 0.7 : th === 'heart' ? 0.97 + 0.03 * a : 1; ctx.scale(z * (1 + k * 0.012), z * (1 + k * 0.012));
      const fs = fitText(ctx, seg.text, (big ? 104 : 74) * s, W * 0.88, 900);
      if (th === 'fun') { ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.2; ctx.strokeStyle = '#fff'; ctx.strokeText(seg.text, 0, 0); ctx.fillStyle = '#9a3412'; } else { ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18 * s; ctx.fillStyle = '#fff'; }
      ctx.fillText(seg.text, 0, 0);
      ctx.restore();
    }
    const b = ease((k - 0.25) / 0.45);
    if (big || seg.kind === 'end') { ctx.fillStyle = th === 'fun' ? '#ea580c' : C; const bw = 260 * s * b; ctx.fillRect(W / 2 - bw / 2, y + (big ? 78 : 62) * s, bw, 7 * s); }
    if (seg.sub) { ctx.globalAlpha *= b; fitText(ctx, seg.sub, 40 * s, W * 0.8, 700); ctx.fillStyle = th === 'fun' ? '#7c2d12' : '#e5e7eb'; ctx.fillText(seg.sub, W / 2, y + 128 * s); }
    ctx.restore();
  }
  /* 場面の左下の名前（「#7 たけし」「3P成功」） */
  function drawName(ctx, W, H, c, k, cfg) {
    if (!c.who && c.what === '★') return;
    const s = W / 1280 * 1.2, a = ease(k / 0.3), x = 40 * s - (1 - a) * 120 * s, y = H - 104 * s, C = THEMES[cfg.theme].color;
    ctx.save();
    ctx.globalAlpha = a; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
    ctx.fillStyle = C; ctx.fillRect(x, y - 26 * s, 9 * s, 88 * s);
    const put = (t, fs, dy, col) => { ctx.font = `900 ${fs * s}px ${FONT}`; ctx.lineWidth = fs * 0.2 * s; ctx.strokeStyle = 'rgba(8,12,20,0.85)'; ctx.strokeText(t, x + 26 * s, y + dy * s); ctx.fillStyle = col; ctx.fillText(t, x + 26 * s, y + dy * s); };
    if (c.who) { put(c.who, 46, 0, '#fff'); put(c.what, 27, 44, '#fde68a'); } else put(c.what, 40, 16, '#fff');
    ctx.restore();
  }
  const fill = (ctx, W, H, col, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); };

  /* ================= 画面 ================= */
  const A = SC.app, S = A.S, BS = root.BS, { h } = BT.ui, toast = BT.ui.toast, CH = SC.chain;
  /* el：画面 / cfg：設定（game.motiv）/ more：いっしょに入れる ほかの試合 [{ g, files }] / media・own：つないだ動画（ほかの試合を入れたとき、自分で作る）
     song：自分の曲 { name, buf, at } / job：見ている・作っている { stop, rec } / out：できた動画 */
  const M = { el: null, g: null, cfg: null, more: [], media: null, own: false, song: null, job: null, out: null, E: {}, seq: 0 };
  const games = () => [{ g: M.g, files: S.files }].concat(M.more);
  function pool() {
    let off = 0;
    const list = [], fx = [];
    games().forEach(({ g }) => {
      const d = CH.total(g.parts) || (g === M.g ? A.dur() : 0);
      list.push(...cands(g, M.cfg.theme, off, d));
      (g.fx || []).forEach((n) => fx.push(Object.assign({}, n, { id: null, t: n.t + off })));
      off += d;
    });
    return { list, fx };
  }
  const now = () => { const p = pool(); return plan(M.cfg, p.list, p.fx); };
  function save() { M.g.motiv = M.cfg; if (S.game === M.g) A.save(); }
  const fmtS = (n) => (n >= 60 ? `${Math.floor(n / 60)}分${Math.round(n % 60) ? Math.round(n % 60) + '秒' : ''}` : Math.round(n) + '秒');

  async function open() {
    const g = S.game;
    if (!g || M.el) return;
    if (!A.hasVideo()) { toast('モチベーションビデオは、動画を選んでから作れます', 'warn', 5000, { label: '動画を選ぶ', onClick: () => A.pickVideo() }); return; }
    if (g.cam && !(await A.review(null))) return;
    if (S.game !== g || !A.hasVideo() || S.media.live) return;
    BT.ui.closeSheet(true);
    A.stopRange(); A.pause();
    Object.assign(M, { g, cfg: clean(g.motiv, g), more: [], media: S.media, own: false, song: null, job: null, out: null, prev: S.overlay || null });
    M.el = h('div', { class: 'mv', id: 'mvScreen', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'モチベーションビデオ', tabindex: '-1' });
    M.el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (!/INPUT|BUTTON/.test(e.target.tagName) || e.key === ' ') e.stopPropagation(); });
    document.body.append(M.el);
    S.overlay = close;
    build();
    try { M.el.focus({ preventScroll: true }); } catch (e) { /* 無視 */ }
    still();
  }
  function close() {
    if (!M.el) return;
    if (M.job && M.job.rec && !M.job.sure) { S.overlay = close; const j = M.job; BT.ui.confirm('動画を作るのを やめますか？', 'いま作っている動画は、残りません。', 'やめる', () => { j.sure = true; close(); }, true); return; }
    stop();
    drop();
    if (M.out) { try { URL.revokeObjectURL(M.out.url); } catch (e) { /* 無視 */ } }
    M.el.remove();
    if (S.overlay === close) S.overlay = M.prev || null;
    Object.assign(M, { el: null, g: null, out: null, song: null, E: {}, more: [], media: null });
  }
  function drop() { if (M.own && M.media) { const m = M.media; if (m._actx) { try { m._actx.close(); } catch (e) { /* 無視 */ } } m.destroy(); } M.own = false; M.media = S.media; }
  /* いっしょに入れる試合を変えた：動画を つなぎ直す（<video> は 1つ。js/sc-chain.js） */
  async function rejoin() {
    drop();
    if (!M.more.length) return;
    const parts = [], files = [];
    games().forEach(({ g, files: f }) => (g.parts || []).forEach((p, i) => { parts.push(p); files.push(f[i] || null); }));
    const m = CH.create(parts, files, 0);
    M.media = m; M.own = true;
    await new Promise((res) => { const t = setTimeout(res, 8000); m.on('ready', () => { clearTimeout(t); res(); }); });
  }

  /* ---------- 流す（見る・動画にする） ---------- */
  function sizeOf(m) { let w = m.width || 1280, hh = m.height || 720; const k = Math.min(1, 1280 / Math.max(w, hh)); w = Math.round(w * k); hh = Math.round(hh * k); return { w: w - (w % 2), h: hh - (hh % 2) }; }
  /* 音の準備（ボタンを押した直後に。Safari などは、操作の直後でないと 音を扱わせない） */
  async function sound(rec) {
    const m = M.media, wake = (c) => (c.state === 'running' ? Promise.resolve() : Promise.race([c.resume(), new Promise((r) => setTimeout(r, 700))]));
    try {
      if (!m._actx) {
        const c = new (root.AudioContext || root.webkitAudioContext)();
        await wake(c);
        if (c.state !== 'running') { try { c.close(); } catch (e) { /* 無視 */ } return null; }
        m._actx = c; m._src = c.createMediaElementSource(m.el); m._src.connect(c.destination);
      } else await wake(m._actx);
      const c = m._actx, dest = rec ? c.createMediaStreamDestination() : null, bus = c.createGain(), game = c.createGain();
      bus.connect(c.destination); if (dest) bus.connect(dest);
      m._src.disconnect(); m._src.connect(game); game.connect(bus);
      game.gain.value = 0;
      const buf = M.song ? M.song.buf : M.cfg.tune === 'none' || !SC.tune.make ? null : await SC.tune.make(M.cfg.theme).catch(() => null);
      let src = null, mg = null;
      return {
        dest,
        start() { if (!buf) return; src = c.createBufferSource(); src.buffer = buf; src.loop = true; mg = c.createGain(); mg.gain.value = M.song ? 0.9 : 0.75; src.connect(mg); mg.connect(bus); src.start(0, M.song ? Math.min(M.song.at, buf.duration - 1) : 0); },
        /* 場面のあいだだけ、試合の音を（曲があるときは 小さく） */
        game(v) { game.gain.setTargetAtTime(v && M.cfg.sound ? (buf ? 0.35 : 1) : 0, c.currentTime, 0.06); },
        fade(sec) { if (mg) mg.gain.setTargetAtTime(0.0001, c.currentTime, sec / 3); },
        end() { try { if (src) src.stop(); } catch (e) { /* 無視 */ } try { m._src.disconnect(); m._src.connect(c.destination); bus.disconnect(); } catch (e) { /* 無視 */ } }
      };
    } catch (e) { return null; }
  }
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  async function run(rec) {
    if (M.job || !M.media) return null;
    const P = now();
    if (!P.clips.length) { toast('場面を 1つ以上 選んでください', 'warn'); return null; }
    const fmt = rec ? BS.exportSupport() : null;
    if (rec && !fmt) { toast('このブラウザは、動画を作るのに対応していません（Safari・Chrome の新しい版で）', 'warn', 5000); return null; }
    const J = M.job = { rec: !!rec, dead: false, i: -1 }, m = M.media, cfg = M.cfg, cv = M.E.cv, { w: W, h: H } = sizeOf(m), heart = cfg.theme === 'heart';
    if (M.out) { try { URL.revokeObjectURL(M.out.url); } catch (e) { /* 無視 */ } M.out = null; }
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d'), fx = SC.fx.hooks(P.fx), rate0 = m.rate, ids = P.clips.map((c) => c.key);
    ui();
    const snd = await sound(rec);
    let mr = null, stopped = null;
    const chunks = [];
    const setRate = (r) => { if (Math.abs(m.rate - r) > 1e-6) m.rate = r; };
    let done = 0, err = null, res = null;
    const tell = (k, seg) => { done = k; if (M.E.bar) M.E.bar.style.width = Math.min(100, k / P.secs * 100) + '%'; const i = seg.k === 'clip' ? ids.indexOf(seg.c.key) : -1; if (i !== J.i) { J.i = i; mark(seg.k === 'clip' ? seg.c.key : null); } };
    try {
      m.pause(); m.hold = false; setRate(1);
      // はじめの場面へ、先に動かしておく（言葉を出しているあいだに）
      const nextClip = (i) => { for (let j = i; j < P.segs.length; j++) if (P.segs[j].k === 'clip') return P.segs[j]; return null; };
      let ready = null;
      const pre = (i) => { const c = nextClip(i); ready = c ? { c, p: m.seek(c.t0) } : null; };
      pre(0);
      if (rec) {
        const st = cv.captureStream(30);
        if (snd && snd.dest) snd.dest.stream.getAudioTracks().forEach((t) => st.addTrack(t));
        mr = new MediaRecorder(st, { mimeType: fmt.mime, videoBitsPerSecond: 6000000 });
        mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        stopped = new Promise((r) => { mr.onstop = r; });
        drawCard(ctx, W, H, P.segs[0].k === 'card' ? P.segs[0] : { kind: 'word', dur: 9 }, 0, cfg);
        mr.start(500);
      }
      if (snd) snd.start();
      let acc = 0;
      for (let i = 0; i < P.segs.length && !J.dead; i++) {
        const g = P.segs[i], lastSeg = i === P.segs.length - 1;
        if (g.k === 'card') {
          if (snd) { snd.game(false); if (lastSeg) snd.fade(g.dur); }
          const t0 = performance.now();
          while (!J.dead) { const k = (performance.now() - t0) / 1000; if (k >= g.dur) break; drawCard(ctx, W, H, g, k, cfg); if (i > 0 && k < 0.12 && !heart) fill(ctx, W, H, '#fff', 1 - k / 0.12); if (heart && k < 0.3) fill(ctx, W, H, '#000', 1 - k / 0.3); if (lastSeg && g.dur - k < 0.5) fill(ctx, W, H, '#000', 1 - (g.dur - k) / 0.5); tell(acc + k, g); await frame(); }
        } else {
          if (!ready || ready.c !== g) pre(i);
          setRate(fx ? fx.rate(g.t0) : 1);
          await ready.p; ready = null;
          if (J.dead) break;
          await m.play();
          if (snd) snd.game(true);
          const t0 = performance.now(), span = g.t1 - g.t0;
          while (!J.dead) {
            const el = (performance.now() - t0) / 1000, vt = m.time;
            if (vt >= g.t1 || el > g.dur + 3 || m.ended) break;
            if (el > 2.5 && vt - g.t0 < 0.02) throw new Error('動画の再生が始まりませんでした。もう一度、押してください');
            if (fx) { setRate(fx.rate(vt)); fx.base(ctx, W, H, m.el, vt); } else ctx.drawImage(m.el, 0, 0, W, H);
            if (cfg.names) drawName(ctx, W, H, g.c, el, cfg);
            if (fx) fx.over(ctx, W, H, vt);
            if (heart) { fill(ctx, W, H, '#000', 1 - el / 0.35); fill(ctx, W, H, '#000', 1 - (g.t1 - vt) / 0.35); } else fill(ctx, W, H, '#fff', 0.85 * (1 - el / 0.16));
            if (lastSeg) fill(ctx, W, H, '#000', 1 - (g.t1 - vt) / 0.5);
            tell(acc + g.dur * Math.min(1, Math.max(0, vt - g.t0) / span), g);
            await frame();
          }
          m.pause(); setRate(1);
          if (snd) snd.game(false);
          pre(i + 1);
        }
        acc += g.dur;
      }
    } catch (e) { err = e; } finally {
      m.pause(); setRate(rate0);
      if (mr) { try { mr.stop(); } catch (e) { stopped = null; } if (stopped) await stopped; cv.getContext('2d'); }
      if (snd) snd.end();
    }
    if (!err && !J.dead && rec) {
      const blob = new Blob(chunks, { type: fmt.mime.split(';')[0] });
      res = { blob, url: URL.createObjectURL(blob), ext: fmt.ext, secs: done, audio: !!(snd && snd.dest) };
    }
    if (M.job === J) M.job = null;
    if (!M.el) { if (res) URL.revokeObjectURL(res.url); return null; }
    if (res) M.out = res;
    if (err) toast(err.message || '作れませんでした。もう一度 押してください', 'warn', 6000);
    mark(null); ui(); if (!res) still();
    return res;
  }
  function stop() { if (M.job) { M.job.dead = true; M.job = null; if (M.media) M.media.pause(); } }
  /* 止まっているときの絵：はじめの言葉 */
  function still() { const cv = M.E.cv; if (!cv || M.job) return; const { w, h: hh } = sizeOf(M.media); if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; } const P = now(), s = P.segs.find((x) => x.k === 'card') || { kind: 'word', text: '', sub: '', dur: 9 }; drawCard(cv.getContext('2d'), w, hh, s, Math.min(1.2, s.dur * 0.6), M.cfg); }
  function saveOut() {
    if (!M.out) return;
    const name = `${M.g.date || ''}_${(M.cfg.open || 'バスケ').replace(/[\\/:*?"<>|\s]+/g, '_')}_モチベーションビデオ.${M.out.ext}`;
    BT.ui.shareOrDownload(name, M.out.blob, BT.ui.canShareFiles()).then((r) => { if (r === 'downloaded') toast('保存しました（ダウンロード）', 'ok', 4000); });
  }

  /* ---------- 組み立て ---------- */
  /* 変えたとき：止めて・残して・描き直す。part：描き直す所だけ（入力の途中で 欄を消さない） */
  function change(over, quiet) {
    stop();
    if (over) Object.assign(M.cfg, over);
    if (M.out) { try { URL.revokeObjectURL(M.out.url); } catch (e) { /* 無視 */ } M.out = null; }
    save();
    if (!quiet) options();
    list(); ui(); still();
  }
  function theme(id) {
    const old = THEMES[M.cfg.theme], c = M.cfg, T = THEMES[id];          // 言葉は、自分で直していない所だけ 入れかえる
    change({ theme: id, words: c.words.map((w, i) => (w === old.words[i] ? T.words[i] : w)), end: c.end === old.end ? T.end : c.end });
    warm();
  }
  const mark = (key) => { if (M.E.list) M.E.list.querySelectorAll('.mv-row').forEach((r) => r.classList.toggle('on', r.dataset.mv === key)); };
  function ui() {
    const E = M.E, J = M.job;
    if (!E.foot) return;
    const P = now();
    E.sum.textContent = P.clips.length ? `${P.clips.length} 場面・${fmtS(P.secs)}` : '場面がありません';
    E.foot.innerHTML = '';
    if (J && J.rec) E.foot.append(h('p', { class: 'mv-wait' }, `🎬 作っています… このまま お待ちください（${fmtS(P.secs)}かかります）`), h('button', { class: 'btn', id: 'mvStop', onclick: () => { stop(); toast('やめました'); } }, 'やめる'));
    else if (M.out) E.foot.append(h('button', { class: 'btn primary', id: 'mvSave', onclick: saveOut }, BT.ui.canShareFiles() ? '⬆ 保存・共有する' : '⬇ 保存する'), h('button', { class: 'btn', id: 'mvAgain', onclick: () => change(null) }, '直す'));
    else E.foot.append(h('button', { class: 'btn', id: 'mvPlay', disabled: !P.clips.length, onclick: () => { if (M.job) { stop(); ui(); still(); } else run(false); } }, J ? '■ とめる' : '▶ 見る'), h('button', { class: 'btn primary', id: 'mvMake', disabled: !P.clips.length || !!J, onclick: () => run(true) }, '🎬 動画にする'));
    if (E.out) E.out.remove();
    E.out = null;
    E.cv.hidden = !!M.out;
    if (M.out) { E.out = h('video', { class: 'mv-cv', id: 'mvOut', src: M.out.url, controls: true, playsinline: true }); E.stage.append(E.out); }
    E.opts.inert = !!(J && J.rec); E.list.inert = !!(J && J.rec);
    E.bar.parentNode.hidden = !J;
    if (!J) E.bar.style.width = '0';
  }
  function list() {
    const E = M.E, P = now(), all = pool().list.filter((c) => M.cfg.who == null || c.no === M.cfg.who || (M.cfg.ids && M.cfg.ids.indexOf(c.key) >= 0)), on = new Set(P.clips.map((c) => c.key)), many = M.more.length > 0;
    E.list.innerHTML = '';
    E.list.append(h('div', { class: 'mv-h' }, h('b', null, '場面'), h('span', { class: 'note' }, M.cfg.ids ? '自分で選んでいます' : 'おまかせで選んでいます。押すと、入れる・外す'),
      M.cfg.ids ? h('button', { class: 'linkbtn', id: 'mvAuto', onclick: () => { delete M.cfg.ids; change(null); } }, 'おまかせに戻す') : null));
    if (!all.length) E.list.append(h('p', { class: 'note' }, '自分のチームの いいプレー（得点・アシスト・スティールなど）の記録がありません。① 記録で付けると、ここに並びます。'));
    all.forEach((c) => E.list.append(h('button', { class: 'mv-row', dataset: { mv: c.key }, 'aria-pressed': on.has(c.key) ? 'true' : 'false', onclick: () => { const ids = P.clips.map((x) => x.key); const i = ids.indexOf(c.key); if (i >= 0) ids.splice(i, 1); else ids.push(c.key); change({ ids }); } },
      h('i', { class: 'mv-ck', 'aria-hidden': 'true' }, on.has(c.key) ? '✓' : ''), h('b', null, c.who || (c.type === 'mark' ? 'あとで見る' : '番号なし')), h('span', null, c.what), many ? h('small', null, gameOf(c.key)) : null, h('small', null, BT.fmtTime(c.t - offOf(c.key))))));
  }
  const gameIx = (key) => games().findIndex(({ g }) => key.indexOf(g.id + ':') === 0);
  const gameOf = (key) => { const x = games()[gameIx(key)]; return x ? 'vs ' + BT.teamName(x.g, 1) : ''; };
  const offOf = (key) => games().slice(0, Math.max(0, gameIx(key))).reduce((s, { g }) => s + (CH.total(g.parts) || 0), 0);
  function options() {
    const E = M.E, c = M.cfg, box = E.opts;
    box.innerHTML = '';
    const row = (lab, id, kids) => h('div', { class: 'mv-g', id }, h('span', { class: 'mv-l' }, lab), h('div', { class: 'mv-os' }, kids));
    const opt = (on, lab, fn, ds) => h('button', { class: 'mv-o' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', dataset: ds || {}, onclick: fn }, lab);
    const nos = Array.from(new Set(pool().list.map((x) => x.no).filter((x) => x != null))).sort((a, b) => a - b);
    const nm = (no) => { const p = M.g.teams[0].players.find((x) => String(x.no) === no); return '#' + no + (p && p.name ? ' ' + p.name : ''); };
    const inp = (id, val, ph, fn) => h('input', { type: 'text', id, value: val, maxlength: MAXW, placeholder: ph, 'aria-label': ph, enterkeyhint: 'done', autocomplete: 'off', oninput: (e) => { fn(str(e.target.value)); change(null, true); }, onkeydown: (e) => { if (e.key === 'Enter') e.target.blur(); } });
    const others = SC.keep && SC.keep.has ? BT_games().filter((g) => g.id !== M.g.id && SC.keep.has(g.id)) : [];
    box.append(
      row('感じ', 'mvTheme', Object.keys(THEMES).map((k) => opt(c.theme === k, THEMES[k].l, () => theme(k), { mvtheme: k }))),
      row('長さ', 'mvLen', LENS.map((n) => opt(c.len === n, `${n}秒`, () => { delete M.cfg.ids; change({ len: n }); }, { mvlen: n }))),
      row('だれの', 'mvWho', [opt(c.who == null, 'チーム', () => { delete M.cfg.ids; change({ who: null, open: c.who != null && c.open === nm(c.who) ? str(BT.teamName(M.g, 0)) : c.open }); }, { mvwho: 'all' })].concat(nos.map((n) => opt(c.who === n, nm(n), () => { delete M.cfg.ids; const was = c.who == null ? str(BT.teamName(M.g, 0)) : nm(c.who); change({ who: n, open: c.open === was ? str(nm(n)) : c.open }); }, { mvwho: n })))),
      others.length ? row('試合', 'mvGames', [h('span', { class: 'mv-o on fixed' }, 'この試合')].concat(others.map((o) => opt(M.more.some((x) => x.g.id === o.id), `＋ ${o.date ? o.date.slice(5).replace('-', '/') : ''} ${o.name}`, () => toggleGame(o.id), { mvgame: o.id })))) : null || '',
      h('div', { class: 'mv-g', id: 'mvWords' }, h('span', { class: 'mv-l' }, '言葉'), h('div', { class: 'mv-ws' },
        inp('mvOpen', c.open, 'はじめの言葉（チーム名など）', (v) => { c.open = v; }), inp('mvSub', c.sub, 'その下の 小さい言葉', (v) => { c.sub = v; }),
        Array.from({ length: nWords(c.len) }, (_, i) => inp('mvWord' + i, c.words[i], `あいだの言葉 ${i + 1}`, (v) => { c.words[i] = v; })), inp('mvEnd', c.end, 'おわりの言葉', (v) => { c.end = v; }))),
      row('曲', 'mvTune', [opt(!M.song && c.tune !== 'none', '内蔵の曲', () => { M.song = null; change({ tune: 'auto' }); }, { mvtune: 'auto' }), opt(!!M.song, M.song ? '♪ ' + M.song.name : '♪ 自分の曲を選ぶ', pickSong, { mvtune: 'own' }), opt(!M.song && c.tune === 'none', 'なし', () => { M.song = null; change({ tune: 'none' }); }, { mvtune: 'none' })]),
      M.song ? h('div', { class: 'mv-g' }, h('span', { class: 'mv-l' }, ''), h('div', { class: 'mv-at' }, h('label', null, '曲のここから：', h('b', { id: 'mvAtV' }, BT.fmtTime(M.song.at)), h('input', { type: 'range', id: 'mvAt', min: 0, max: Math.max(0, Math.floor(M.song.buf.duration - 5)), step: 1, value: M.song.at, oninput: (e) => { M.song.at = +e.target.value; document.getElementById('mvAtV').textContent = BT.fmtTime(M.song.at); }, onchange: () => { stop(); ui(); still(); } })),
        h('p', { class: 'note' }, '市販の曲を入れた動画は、チームの中で見るだけに。ネットに のせるには、許可がいります。'))) : '',
      row('ほか', 'mvEtc', [['slow', '🐢 決まる所をスロー'], ['names', '名前を出す'], ['sound', '試合の音も入れる']].map(([k, l]) => opt(c[k], l, () => change({ [k]: !c[k] }), { mvopt: k }))));
  }
  const BT_games = () => { try { return (SC.store.games() || []).map((g) => ({ id: g.id, date: g.date, name: 'vs ' + ((g.names && g.names[1]) || '相手') })); } catch (e) { return []; } };
  async function toggleGame(id) {
    if (M.busy) return;
    M.busy = true;
    stop();
    const my = M.g, i = M.more.findIndex((x) => x.g.id === id);
    try {
      if (i >= 0) M.more.splice(i, 1);
      else {
        const g = SC.store.loadGame(id);
        if (g) CH.ensure(g);
        const files = g ? await SC.keep.load(g) : [];
        if (!g || !files.length || files.some((f) => !f)) { toast('その試合の動画を、この端末から読めませんでした', 'warn', 4000); return; }
        if (M.g !== my) return;
        M.more.push({ g, files });
      }
      await rejoin();
      if (M.g !== my) { drop(); return; }
      delete M.cfg.ids;
      change(null);
    } finally { M.busy = false; }
  }
  function pickSong() {
    const inp = h('input', { type: 'file', accept: 'audio/*,.mp3,.m4a,.wav,.aac', style: { display: 'none' }, id: 'mvFile' });
    inp.addEventListener('change', async () => {
      const f = inp.files && inp.files[0], my = M.g;
      inp.remove();
      if (!f) return;
      try {
        const AC = root.OfflineAudioContext || root.webkitOfflineAudioContext, c = new AC(2, 44100, 44100), data = await f.arrayBuffer();
        const buf = await new Promise((res, rej) => { const p = c.decodeAudioData(data, res, rej); if (p && p.then) p.then(res, rej); });
        if (M.g !== my || !M.el) return;
        M.song = { name: f.name.replace(/\.[^.]+$/, '').slice(0, 16), buf, at: 0 };
        change({ tune: 'auto' });
      } catch (e) { toast('この曲は読めませんでした（mp3・m4a・wav のファイルを選んでください）', 'warn', 5000); }
    });
    document.body.append(inp);
    inp.click();
  }
  function build() {
    const E = M.E = {};
    E.cv = h('canvas', { class: 'mv-cv', id: 'mvCanvas', width: 1280, height: 720, 'aria-label': 'できあがりの見本' });
    E.bar = h('i', { id: 'mvBar' });
    E.stage = h('div', { class: 'mv-stage' }, E.cv, h('div', { class: 'mv-prog', hidden: true }, E.bar));
    E.sum = h('b', { id: 'mvSum' });
    E.foot = h('div', { class: 'mv-foot' });
    E.opts = h('div', { class: 'mv-opts' }); E.list = h('div', { class: 'mv-list', id: 'mvList' });
    M.el.append(h('div', { class: 'mv-bar' }, h('b', { class: 'mv-title' }, h('span', { class: 'mv-wide' }, '🔥 '), 'モチベーションビデオ'), E.sum, h('button', { class: 'mv-x', id: 'mvClose', onclick: () => close() }, '✕ とじる')),
      h('div', { class: 'mv-main' }, h('div', { class: 'mv-see' }, E.stage, E.foot), h('div', { class: 'mv-side' }, E.opts, E.list)));
    options(); list(); ui(); warm();
  }
  /* 内蔵の曲を、先に作っておく（「▶ 見る」を押したとき、待たせない） */
  const warm = () => { if (!M.song && M.cfg.tune !== 'none' && SC.tune && SC.tune.make) setTimeout(() => { if (M.el) SC.tune.make(M.cfg.theme).catch(() => {}); }, 300); };

  ['home', 'leave', 'open'].forEach((n) => A.on(n, () => { if (M.el) { if (M.job) M.job.sure = true; close(); } }));
  Object.assign(SC.motiv, { open, close, isOpen: () => !!M.el, run, plan: () => (M.el ? now() : null), state: () => ({ job: M.job && { rec: M.job.rec, i: M.job.i }, out: M.out, own: M.own, song: M.song && { name: M.song.name, at: M.song.at, secs: M.song.buf.duration }, more: M.more.length }) });
})(typeof window !== 'undefined' ? window : globalThis);
