/* バスケ シーン — つないだ動画（1つの試合に、ピリオドごとの動画を 2本・3本… とつなぐ）
   考え方：試合の時刻は、1本目のはじめを 0 として、つないだ順に「通し」で数える（2本目は、1本目の長さの所から始まる）。
   記録の時刻・場面の時刻・位置のバーは、ぜんぶ この「通しの時刻」。だから、動画が何本でも、記録・場面・スタッツは 1つの試合のまま。

   ■ 試合に保存するもの
     game.parts = [{ name, size, duration, w, h }, …]   つないだ動画（中身は持たない。名前・大きさ・長さだけ）。1本でも入れる
     game.src   = 1本目と同じもの（前の版・もとの「バスケ タップ記録」のため。いつも 1本目に合わせる）
     長さが分からないままにできるのは、最後の 1本だけ（まだ 1回も開いていない試合の 1本目）

   ■ 画面を持たない部分（node のテストからも読める）
     SC.chain.clean(list) / ensure(game) / sync(game) / offs(parts) / total(parts) / locate(parts, t) / span(game, t, dur) / match(parts, info, has)

   ■ SC.chain.create(parts, files, start) → js/lib/media.js の BS.createVideoMedia と同じ形の「動画」（時刻は通し）
     <video> は 1つだけ。動画の境目で、中身（src）を入れかえる（スマホで何本も同時に開かないため・書き出しの音がそのまま続くため）。
     足したもの： part（いまの動画の番号）・has(i)（その動画を選んであるか）・ended（最後まで行って止まったか）・hold（true のあいだは、次の動画へ進まない）
                  scrub(t)（位置のバーを なぞっているとき用の、軽い移動）・on('part', { i, duration, width, height })（その動画が読めた）・on('partchange', i)・on('error', i) */
(function (root) {
  'use strict';
  const BS = root.BS;
  const SC = root.SC = root.SC || {};
  const r1 = (v) => Math.round(v * 10) / 10;
  const D = (p) => (p && +p.duration > 0 ? +p.duration : 0);
  const MAX = 12;            // つなげる動画の数
  const NEAR = 1.5;          // 「同じ長さ」とみなす差（秒）

  /* ---------- 画面を持たない部分 ---------- */
  function cleanPart(p) {
    const o = p && typeof p === 'object' ? p : {};
    const c = { name: String(o.name || '').slice(0, 120), size: +o.size || null, duration: isFinite(o.duration) && +o.duration > 0 ? r1(+o.duration) : null, w: +o.w || null, h: +o.h || null };
    if (typeof o.vid === 'string' && o.vid) c.vid = o.vid.slice(0, 40);          // 撮りながら記録した動画の見分け（中身は、この端末の IndexedDB。js/sc-cam.js）
    return c;
  }
  /* 形をそろえる。長さが分からない動画の後ろは、置けない（時刻が決まらない）ので切る */
  function clean(list) {
    const out = [];
    (Array.isArray(list) ? list : []).slice(0, MAX).some((p) => { const c = cleanPart(p); out.push(c); return !c.duration; });
    return out;
  }
  /* game.src と、もとのアプリ用の videos の 1本目を、1本目に合わせる */
  function sync(game) {
    const p = game && game.parts && game.parts[0];
    if (!p) return;
    game.src = Object.assign(game.src || {}, { name: p.name, size: p.size, duration: p.duration, w: p.w, h: p.h });
    const v = game.videos && game.videos[0];
    if (v && v.file) Object.assign(v, { duration: p.duration, w: p.w, h: p.h, name: p.name || v.name, bytes: p.size || v.bytes });
  }
  /* 試合の parts をそろえる（前の版の試合は、src から 1本目を作る）→ game.parts */
  function ensure(game) {
    if (!game) return [];
    let ps = clean(game.parts);
    if (!ps.length) ps = [cleanPart(game.src)];
    game.parts = ps;
    sync(game);
    return ps;
  }
  /* 動画ごとの、はじめの時刻。o[i]：i 番目のはじめ。o[n]：ぜんぶの長さ */
  function offs(parts) {
    const o = [0];
    (parts || []).forEach((p) => o.push(r1(o[o.length - 1] + D(p))));
    return o;
  }
  function total(parts) { const o = offs(parts); return o[o.length - 1]; }
  /* 通しの時刻 t が入っている動画 → { i, local（その動画の中の秒）, off（その動画のはじめ） }。
     境目ちょうどは、後ろの動画。ぜんぶの長さより後ろは、最後の動画 */
  function locate(parts, t) {
    const n = (parts || []).length, o = offs(parts);
    const x = Math.max(0, +t || 0);
    for (let i = 0; i < n - 1; i++) if (x < o[i + 1]) return { i, local: x - o[i], off: o[i] };
    const k = Math.max(0, n - 1);
    return { i: k, local: x - o[k], off: o[k] };
  }
  /* 時刻 t の記録の場面が、はみ出してはいけない範囲 → { i, lo, hi }。
     動画が 1本なら [0, dur]（dur が 0 なら、終わりは切らない）。後ろに動画が続く所では、終わりを 0.1 秒手前にする（次の動画に入らないように） */
  function span(game, t, dur) {
    const ps = game && Array.isArray(game.parts) ? game.parts : null;
    const end = dur > 0 ? dur : Infinity;
    if (!ps || ps.length < 2) return { i: 0, lo: 0, hi: end };
    const o = offs(ps), k = locate(ps, t).i;
    if (k < ps.length - 1) return { i: k, lo: o[k], hi: r1(o[k + 1] - 0.1) };
    return { i: k, lo: o[k], hi: D(ps[k]) > 0 ? o[k + 1] : end };
  }
  /* 選んだ動画 info（{ name, size, duration }）が、どの動画か → 番号（分からなければ −1）。has[i]：もう動画を選んである所
       1) 名前と大きさが同じ（まだ選んでいない所を先に）
       2) 長さが同じ（1.5 秒まで）で、まだ選んでいない所。… byLen が true のときだけ */
  function match(parts, info, has, byLen) {
    const ps = parts || [], free = (i) => !(has && has[i]);
    const same = (p) => !!p.name && p.name === info.name && (!p.size || !info.size || p.size === info.size);
    let k = ps.findIndex((p, i) => free(i) && same(p));
    if (k < 0) k = ps.findIndex(same);
    if (k >= 0 || !byLen || !(info.duration > 0)) return k;
    return ps.findIndex((p, i) => free(i) && D(p) > 0 && Math.abs(D(p) - info.duration) <= NEAR);
  }
  /* その長さが、その動画と同じとみなせるか */
  function near(part, duration) { return D(part) > 0 && duration > 0 && Math.abs(D(part) - duration) <= NEAR; }

  /* ---------- つないだ動画（<video> は 1つ） ---------- */
  function create(parts, files, start) {
    const n = parts.length;
    let cur = BS.clamp(start || 0, 0, n - 1);
    if (!files[cur]) cur = files.findIndex(Boolean);
    const m = BS.createVideoMedia(files[cur]);          // はじめの 1本（Safari の癖への対策は、この中）
    const el = m.el;
    const urls = files.map((f, i) => (!f ? null : i === cur ? m.url : typeof f === 'string' ? f : URL.createObjectURL(f)));
    const own = urls.map((u, i) => !!u && i !== cur && typeof files[i] !== 'string');      // 自分で作った URL（あとで捨てる）
    const bus = BS.emitter();
    let sw = null;             // 動画を入れかえている最中 { i, local, t, play }
    let tok = 0, loaded = false, readyOnce = false, dead = false, hold = false, rate = 1;
    let live = false;          // 再生している（動画の終わりで自動で止まったのは、止めたうちに入れない）
    const o = () => offs(parts);
    const lastOne = () => cur >= n - 1;
    /* いまの通しの時刻。後ろに動画が続く所では、次の動画の時刻に入らないように、終わりを少し手前で止める */
    const gtime = () => {
      const off = o()[cur], d = D(parts[cur]);
      const t = el.currentTime || 0;
      return off + (!lastOne() && d > 0 ? Math.min(t, d - 0.06) : t);
    };
    const playing = () => (sw ? sw.play : !el.paused && !el.ended);

    /* i 番目の動画の、local 秒へ。play：着いたら再生する。→ Promise（着けたら true） */
    function go(i, local, play) {
      const my = ++tok;
      if (dead || !urls[i]) { sw = null; return Promise.resolve(false); }
      if (i === cur && loaded) {
        sw = null;
        return m.seek(local).then(() => { if (my === tok && play) return m.play().then(() => true); return true; });
      }
      return new Promise((resolve) => {
        sw = { i, local, t: o()[i] + local, play: !!play };
        const mine = sw;
        let done = false, timer = 0;
        const off = () => { el.removeEventListener('loadedmetadata', onMeta); clearTimeout(timer); };
        const onMeta = () => {
          if (done) return;
          done = true; off();
          if (my !== tok || dead) { resolve(false); return; }
          loaded = true;
          el.playbackRate = rate;          // （中身を入れかえると、速さが ×1 に戻るので）
          const settle = () => {
            const want = mine.local;
            m.seek(want).then(() => {
              if (my !== tok || dead) { resolve(false); return; }
              if (mine.local !== want) { settle(); return; }          // 動かしている間に、行き先が変わった（位置のバーを なぞっている）
              const wantPlay = mine.play;
              sw = null;
              bus.emit('partchange', cur);
              bus.emit('time', gtime());
              if (wantPlay) m.play(); else bus.emit('pause');
              resolve(true);
            });
          };
          settle();
        };
        el.addEventListener('loadedmetadata', onMeta);
        timer = setTimeout(() => { if (done) return; done = true; off(); if (my === tok) sw = null; resolve(false); }, 12000);
        m.pause();
        cur = i; loaded = false;
        el.src = urls[i];
        try { el.load(); } catch (e) { /* 無視 */ }
      });
    }

    m.on('ready', (info) => {
      if (dead) return;
      loaded = true;
      bus.emit('part', { i: cur, duration: info.duration, width: info.width, height: info.height });
      if (!readyOnce) { readyOnce = true; bus.emit('ready', { duration: api.duration, width: info.width, height: info.height }); }
    });
    m.on('time', () => { if (!sw && !dead) bus.emit('time', gtime()); });
    m.on('seeked', () => { if (!sw && !dead) bus.emit('seeked', gtime()); });
    /* 再生していて動画の終わりまで来たら、次の動画へ そのまま進む（hold のあいだは、進まない）。
       ブラウザによっては、終わりで「止まった」の知らせが先に来るので、進む直前のそれは外へ伝えない */
    const willAdvance = () => live && !hold && !lastOne() && !!urls[cur + 1];
    m.on('play', () => { live = true; if (!sw && !dead) bus.emit('play'); });
    m.on('pause', () => {
      const atEnd = el.ended;
      if (!atEnd) live = false;
      if (dead || (sw && sw.play) || (atEnd && willAdvance())) return;
      bus.emit('pause');
    });
    m.on('ended', () => {
      if (dead || sw) return;
      if (willAdvance()) { go(cur + 1, 0, true); return; }
      live = false;
      bus.emit('time', gtime());
      bus.emit('ended');
    });
    m.on('rate', (r) => bus.emit('rate', r));
    m.on('notice', (t) => bus.emit('notice', t));
    m.on('error', () => { if (dead) return; const i = cur; sw = null; tok++; bus.emit('error', i); });

    const api = {
      kind: 'video', el, parts,
      get file() { return files[cur]; },
      get part() { return cur; },
      get count() { return n; },
      has(i) { return !!urls[i]; },
      /* ぜんぶの長さ。1本だけのときは、動画そのものの長さ（細かい端数まで。前の版と同じ） */
      get duration() { return n === 1 && loaded && isFinite(el.duration) ? el.duration : total(parts) || (isFinite(el.duration) ? el.duration : 0); },
      get time() { return sw ? sw.t : gtime(); },
      get paused() { return sw ? !sw.play : el.paused; },
      get ended() { return !sw && el.ended; },
      get rate() { return rate; },
      set rate(r) { rate = r; m.rate = r; },
      get width() { return m.width; },
      get height() { return m.height; },
      get ready() { return readyOnce && !dead; },
      get hold() { return hold; },
      set hold(v) { hold = !!v; },
      /* 通しの時刻 t へ。その動画を選んでいなければ、動かずに false */
      seek(t) {
        const k = locate(parts, t);
        if (!urls[k.i]) return Promise.resolve(false);
        const d = D(parts[k.i]);
        return go(k.i, d > 0 ? Math.min(k.local, d) : k.local, k.i !== cur || !loaded ? playing() : false).then((ok) => ok !== false);
      },
      /* 位置のバーを なぞっているとき：同じ動画の中なら、すぐ動かす。ちがう動画なら、入れかえる。選んでいない所なら false */
      scrub(t) {
        const k = locate(parts, t);
        if (!urls[k.i]) return false;
        if (k.i === cur && loaded && !sw) { el.currentTime = k.local; return true; }
        if (sw && sw.i === k.i) { sw.local = k.local; sw.t = k.off + k.local; return true; }
        go(k.i, k.local, playing());
        return true;
      },
      play() {
        if (sw) { sw.play = true; return Promise.resolve(); }
        // 動画の終わりで止まっているとき：次の動画があれば、そこから（同じ動画のはじめには戻らない）
        if (el.ended && !lastOne() && urls[cur + 1] && !hold) return go(cur + 1, 0, true).then(() => undefined);
        return m.play();
      },
      pause() { live = false; if (sw) sw.play = false; m.pause(); },
      frameTo(ctx, w, h) { m.frameTo(ctx, w, h); },
      on: bus.on,
      destroy() {
        dead = true; tok++; sw = null;
        m.destroy();
        urls.forEach((u, i) => { if (own[i]) { try { URL.revokeObjectURL(u); } catch (e) { /* 無視 */ } } });
      }
    };
    return api;
  }

  /* 動画の長さ・大きさだけを調べる（つなぐ前に）→ Promise<{ duration, w, h } | null> */
  function probe(file) {
    return new Promise((resolve) => {
      const v = document.createElement('video');
      const isUrl = typeof file === 'string';
      const url = isUrl ? file : URL.createObjectURL(file);
      let done = false;
      const fin = (r) => { if (done) return; done = true; clearTimeout(timer); v.removeAttribute('src'); try { v.load(); } catch (e) { /* 無視 */ } if (!isUrl) URL.revokeObjectURL(url); resolve(r); };
      const timer = setTimeout(() => fin(null), 15000);
      v.preload = 'metadata'; v.muted = true; v.playsInline = true;
      v.addEventListener('loadedmetadata', () => fin(isFinite(v.duration) && v.duration > 0 ? { duration: r1(v.duration), w: v.videoWidth || null, h: v.videoHeight || null } : null));
      v.addEventListener('error', () => fin(null));
      v.src = url;
      try { v.load(); } catch (e) { /* 無視 */ }          // （iPhone は、こうしないと読み始めないことがある）
    });
  }

  SC.chain = { MAX, NEAR, clean, cleanPart, sync, ensure, offs, total, locate, span, match, near, create, probe };
})(typeof window !== 'undefined' ? window : globalThis);
