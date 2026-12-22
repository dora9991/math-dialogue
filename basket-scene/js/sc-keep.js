/* バスケ シーン — 選んだ動画を、この端末に残す（次からは 選ばずに すぐ開ける）
   考え方：動画を選んで記録すると、記録しているあいだに、その動画を このブラウザの中（IndexedDB）へ 少しずつ写しておく（待たせない）。
     ・次に「これまでの試合」から開くと、残した動画で すぐ開く（動画を選び直さない。iPhone の写真から選ぶときの「準備中」もない）
     ・② 場面の「続けて再生」は、もともと動画を書き出さずに 時刻だけで再生しているので、動画さえ残っていれば、切り取った場面も すぐ見られる
     ・写している途中で ページを閉じても、そこまでは残る。同じ動画を もう一度選ぶと、続きから写す
     ・この端末の保存場所が足りないときは、残さない（いままでどおり、次に開くときに動画を選ぶ）
     ・どこにも送らない。撮りながら記録した試合（js/sc-cam.js）は、もともと この端末に保存しているので、ここでは何もしない

   ■ 保存の形（js/lib/vstore.js の 'bscene-media'。撮りながら記録の動画と同じ場所・同じ形）
     videos：{ vid（'k…'）, gameId, n（その試合の何本目の動画か。1 から）, kind: 'file', name（選んだ動画のファイル名）, bytes（大きさ）, mime, ext, w, h, duration,
               startedAt（写しはじめた時刻）, endedAt, lastModified, chunk（切れはしの大きさ）, chunks（切れはしの数）, saved（写し終えた切れはしの数）, status：'saving' | 'done', plan: null }
     chunks：{ vid, i, blob }（8MB ごと。i の順につなぐと、選んだ動画そのもの）
     試合（記録）には、何も書かない。どの動画かは、試合の動画（game.parts[i]）の 名前・大きさ と n で当てはめる（記録のファイル（JSON）の形も、そのまま）

   ■ 土台（js/sc-app.js）・ほかの部品とのやりとり
     SC.keep.ready(game)：開いた試合の、残した動画を出し終えたか → Promise<true | false>（場面集を ホームから開いて、すぐ再生するとき。js/sc-reels.js）
     SC.keep.waitMedia(game, ms)：動画がつながるまで待つ → Promise<true | false>
     SC.keep.has(gameId)：その試合の動画を、この端末に残してあるか（1本でも）
     SC.keep.forget(gameId)：試合を消したとき、残した動画も消す / prune(game)：外した動画（最後の動画を外した）の分を消す
     S.waitVideo：残した動画を開いているあいだ true（動画の所に「開いています…」を出す。土台の drawWork が見る）
     A.emit('keep')：残した動画の一覧が かわった（ホームの場面集の 💾 の印など）
   ■ 画面を持たない部分（node のテストからも読める）：SC.keep.logic = { CHUNK, MARGIN, count, need, match, sameFile, eligible, stat, extOf } */
(function (root) {
  'use strict';
  const BT = root.BT;
  const SC = root.SC = root.SC || {};
  const DB = 'bscene-media';
  const CHUNK = 8 * 1024 * 1024;          // 1つの切れはし（8MB）
  const MARGIN = 200 * 1024 * 1024;       // 写す前に、動画の大きさより これだけ多く 空いているか（ほかの保存のために残しておく）

  /* ---------- 画面を持たない部分 ---------- */
  const count = (size, chunk) => Math.max(1, Math.ceil((+size || 0) / (chunk || CHUNK)));
  /* まだ写していない分 ＋ 余り（バイト） */
  const need = (size, saved, chunk) => Math.max(0, (+size || 0) - (saved || 0) * (chunk || CHUNK)) + MARGIN;
  /* 残した動画 rec が、その試合の k 番目（0 から）の動画（part）か */
  const match = (rec, part, k) => !!rec && !!part && rec.kind === 'file' && rec.n === k + 1 && !!rec.name && rec.name === part.name && (!part.size || rec.bytes === part.size);
  /* 残した動画 rec が、その試合の k 番目に選んだ動画（file：{ name, size }）と同じか */
  const sameFile = (rec, file, k) => !!rec && !!file && rec.kind === 'file' && rec.n === k + 1 && rec.name === file.name && rec.bytes === file.size;
  /* 動画を残す試合か（動画を選んで記録した試合。見本の試合・撮りながら記録・練習は、外す） */
  const eligible = (g) => !!g && g.mode === 'video' && !g.cam && !g.demo && !g.practice;
  /* 試合の動画（parts）のうち、残してあるもの → { done（残し終えた数）, saving（写している途中の数）, n（動画の数）, bytes } */
  function stat(recs, game) {
    const ps = (game && game.parts) || [];
    const mine = (recs || []).filter((r) => r.kind === 'file' && r.gameId === (game && game.id));
    let done = 0, saving = 0, bytes = 0;
    ps.forEach((p, k) => {
      const r = mine.find((x) => match(x, p, k));
      if (!r) return;
      if (r.status === 'done') { done++; bytes += r.bytes || 0; } else saving++;
    });
    return { done, saving, n: ps.length, bytes };
  }
  const extOf = (name, mime) => {
    const m = /\.([a-z0-9]{2,4})$/i.exec(String(name || ''));
    if (m) return m[1].toLowerCase();
    return /quicktime/.test(mime || '') ? 'mov' : /webm/.test(mime || '') ? 'webm' : 'mp4';
  };
  const logic = { CHUNK, MARGIN, count, need, match, sameFile, eligible, stat, extOf };
  SC.keep = { logic };
  if (typeof document === 'undefined' || !SC.app || !BT.vstore) return;

  /* ================= 画面 ================= */
  const A = SC.app, S = A.S, { h } = BT.ui;
  const toast = BT.ui.toast;
  BT.vstore.use(DB);          // （js/sc-cam.js と同じ場所。どちらが先に開いても同じ）
  const V = BT.vstore;
  const supported = () => V.supported();
  const mb = (n) => (n >= 1e9 ? (n / 1e9).toFixed(1) + 'GB' : Math.max(0, Math.round((n || 0) / 1e6)) + 'MB');
  const CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫';
  /* K.recs：残した動画の一覧（kind: 'file' だけ）/ K.job：いま写している { gid, k, file, saved, total, vid, stop, drop } / K.queue：次に写すもの
     K.kept：残した動画から開いたファイル（もう一度 写さない）/ K.fails：写せなかった（その試合・番号 → { file, why }）
     K.session：このページを開いてから選んだ動画（その試合・番号 → File）。写し終える前に ホームへ戻って、また開いたときも、選び直さずに開く */
  const K = { chunk: CHUNK, slow: 0, recs: [], loaded: false, queue: [], job: null, jobP: null, wait: null, waitId: null, kept: new WeakSet(), fails: new Map(), session: new Map(), persisted: null, asked: false, drawAt: 0, doneFlash: 0, doneGid: null, flashTimer: 0 };
  const keyOf = (gid, k) => gid + ':' + k;
  const isBlob = (f) => typeof Blob !== 'undefined' && f instanceof Blob;
  const on = () => S.prefs.keepVideo !== false;

  /* ---------- 一覧 ---------- */
  async function refresh() {
    if (!supported()) return;
    try { K.recs = (await V.allVideos()).filter((r) => r.kind === 'file'); K.loaded = true; } catch (e) { /* 次の機会に */ }
    A.emit('keep');
    drawHome();
  }
  const has = (gid) => K.recs.some((r) => r.gameId === gid && r.status === 'done');
  const recsOf = (gid) => K.recs.filter((r) => r.gameId === gid);

  /* ---------- 開く ---------- */
  /* この端末に残した、その試合の動画 → [File | null, …]（試合の動画の並び） */
  async function load(g) {
    const ps = (g && g.parts) || [];
    const out = ps.map(() => null);
    if (!supported() || !eligible(g)) return out;
    let recs = [];
    try { recs = (await V.videosOf(g.id)).filter((r) => r.kind === 'file' && r.status === 'done'); } catch (e) { return out; }
    for (let i = 0; i < ps.length; i++) {
      const r = recs.find((x) => match(x, ps[i], i));
      if (!r) continue;
      try {
        const f = await V.file(r.vid);
        if (f && f.size === r.bytes) { out[i] = f; K.kept.add(f); }          // （大きさが合わない＝中身が欠けた動画は、使わない）
      } catch (e) { /* 読めない動画は、とばす */ }
    }
    return out;
  }
  /* 動画がつながるまで待つ（ms まで）→ Promise<true | false> */
  function waitMedia(g, ms) {
    if (A.hasVideo()) return Promise.resolve(true);
    return new Promise((resolve) => {
      let done = false;
      const offs = [];
      const fin = (v) => { if (done) return; done = true; clearTimeout(timer); offs.forEach((f) => { try { f(); } catch (e) { /* 無視 */ } }); resolve(v); };
      const timer = setTimeout(() => fin(A.hasVideo() && S.game === g), ms || 10000);
      offs.push(A.on('media', (ok) => { if (ok && S.game === g && A.hasVideo()) fin(true); }));
      offs.push(A.on('home', () => fin(false)));
      offs.push(A.on('open', () => { if (S.game !== g) fin(false); }));
    });
  }
  /* 試合を開いた（withFile：動画を選んで開いた）：残した動画があれば、それで開く（選んだ動画の所は、選んだほう） */
  function opened(withFile) {
    const g = S.game;
    K.waitId = g ? g.id : null;
    if (!eligible(g) || !supported()) { S.waitVideo = false; K.wait = Promise.resolve(A.hasVideo()); return; }
    K.wait = (async () => {
      const files = await load(g);
      if (S.game !== g) return false;
      const was = S.waitVideo;
      S.waitVideo = false;
      const cur = S.files.slice();
      let add = 0;
      files.forEach((f, i) => { if (f && !cur[i]) { cur[i] = f; add++; } });
      // まだ残し終えていない動画：このページで選んだものがあれば、それで（名前・大きさが同じとき）
      (g.parts || []).forEach((p, i) => {
        const f = K.session.get(keyOf(g.id, i));
        if (!cur[i] && f && f.name === p.name && (!p.size || f.size === p.size)) { cur[i] = f; add++; }
      });
      if (!add) { if (was) A.drawWork(); return A.hasVideo(); }
      const ok = waitMedia(g, 10000);
      A.setFiles(cur, withFile && A.hasVideo() ? A.now() : g.rvPos || 0);
      return ok;
    })();
  }
  /* 開いた試合の、残した動画を出し終えたか */
  function ready(g) { return g && K.waitId === g.id && K.wait ? K.wait : Promise.resolve(A.hasVideo()); }

  /* ---------- 写す ---------- */
  /* いまの試合の動画のうち、まだ残していないものを、写す順番に入れる */
  function scan() {
    const g = S.game;
    if (!eligible(g) || !supported() || !on()) return;
    (g.parts || []).forEach((p, k) => {
      const f = S.files[k];
      if (!isBlob(f) || K.kept.has(f) || !(p.duration > 0)) return;
      K.session.set(keyOf(g.id, k), f);
      enqueue(g, k, f);
    });
  }
  function enqueue(g, k, f) {
    const key = keyOf(g.id, k);
    const same = (j) => j && j.gid === g.id && j.k === k && j.file === f;
    if (same(K.job) || K.queue.some(same)) return;
    const fl = K.fails.get(key);
    if (fl && fl.file === f) return;          // （この動画は、さっき写せなかった。選び直すまで、もう一度はしない）
    K.queue.push({ gid: g.id, k, file: f, name: f.name || ('動画' + (k + 1)), size: f.size, mime: f.type || 'video/mp4', saved: 0, total: count(f.size, K.chunk), vid: null, stop: false, drop: false, game: g });
    pump();
  }
  function pump() {
    if (K.job || !K.queue.length) return;
    const J = K.job = K.queue.shift();
    const p = K.jobP = run(J).catch((e) => fail(J, 'error', e)).finally(() => {
      if (K.job === J) K.job = null;
      if (K.jobP === p) K.jobP = null;
      drawPill(); drawSettings();
      pump();
    });
  }
  /* 写すのを やめるか：やめるように言われた・設定で「残さない」にした・その所の動画を 選び直した */
  function stopped(J) {
    if (J.stop) return true;
    if (!on()) { J.drop = true; return true; }
    if (S.game && S.game.id === J.gid && S.files[J.k] && S.files[J.k] !== J.file && !K.kept.has(S.files[J.k])) { J.drop = true; return true; }
    return false;
  }
  async function persistOnce() {
    if (K.asked) return;
    K.asked = true;
    try {
      const st = root.navigator && navigator.storage;
      if (!st || !st.persist) return;
      K.persisted = (st.persisted ? await st.persisted() : false) || (await st.persist());
    } catch (e) { /* 分からない */ }
  }
  async function run(J) {
    const g = J.game, part = (g.parts || [])[J.k] || {};
    const recs = (await V.videosOf(J.gid)).filter((r) => r.kind === 'file');
    let rec = recs.find((r) => sameFile(r, J.file, J.k)) || null;
    for (const r of recs) if (r.n === J.k + 1 && r !== rec) await V.remove(r.vid);          // その所の、前に選んだ ちがう動画（選び直した）
    if (rec && rec.status === 'done') { await refresh(); return; }
    if (stopped(J)) return;
    // この端末の保存場所の空き（分からなければ、写してみる。いっぱいになったら、そこで やめる）
    const e = await V.estimate();
    if (e && e.quota > 0 && e.quota - e.usage < need(J.size, rec ? rec.saved || 0 : 0, rec ? rec.chunk : K.chunk)) { if (rec) await V.remove(rec.vid); fail(J, 'space', null, e); return; }
    await persistOnce();
    if (!rec) {
      rec = { vid: BT.uid('k'), gameId: J.gid, n: J.k + 1, kind: 'file', name: J.name, bytes: J.size, mime: J.mime, ext: extOf(J.name, J.mime), w: part.w || null, h: part.h || null,
        duration: part.duration || null, startedAt: Date.now(), endedAt: null, lastModified: J.file.lastModified || null, chunk: K.chunk, chunks: count(J.size, K.chunk), saved: 0, status: 'saving', plan: null };
      await V.putVideo(rec);
    }
    const size = rec.chunk || CHUNK;          // （途中から続けるときは、前と同じ大きさで）
    J.vid = rec.vid;
    J.total = count(J.size, size);
    J.saved = Math.min(rec.saved || 0, J.total);
    J.from = J.saved;
    hint();
    await refresh();
    drawPill();
    for (let i = J.saved; i < J.total; i++) {
      if (stopped(J)) { if (J.drop) { await V.remove(rec.vid); await refresh(); } return; }
      if (K.slow) await new Promise((r) => setTimeout(r, K.slow));          // （テストで、写している途中を見るとき）
      if (stopped(J)) { if (J.drop) { await V.remove(rec.vid); await refresh(); } return; }
      const a = i * size, b = Math.min(J.size, a + size);
      const ab = await J.file.slice(a, b).arrayBuffer();          // （いったん読んでから入れる。ファイルのまま入れると、Safari で失敗することがある）
      await V.putChunk(rec.vid, i, new Blob([ab], { type: rec.mime }));
      rec.saved = i + 1;
      await V.putVideo(rec);
      J.saved = i + 1;
      tick(J);
    }
    rec.status = 'done'; rec.endedAt = Date.now();
    if (part.duration > 0) rec.duration = part.duration;
    await V.putVideo(rec);
    K.fails.delete(keyOf(J.gid, J.k));
    await refresh();
    if (S.view === 'work' && S.game && S.game.id === J.gid) {
      K.doneFlash = Date.now(); K.doneGid = J.gid;
      toast('💾 この動画を、この端末に残しました。次からは「これまでの試合」から、選ばずに すぐ開けます', 'ok', 4500);
    }
  }
  /* 写せなかった */
  async function fail(J, why, err, est) {
    const kind = why === 'error' && err ? (err.kind || V.kindOf(err)) : null;
    const w = kind === 'quota' ? 'space' : why;
    K.fails.set(keyOf(J.gid, J.k), { file: J.file, why: w });
    if (w === 'space' && J.vid) { try { await V.remove(J.vid); } catch (e) { /* 無視 */ } }
    await refresh();
    const here = S.game && S.game.id === J.gid;
    if (w === 'space') toast(`この端末の保存場所が足りないので、この動画は残しませんでした${est && est.quota ? `（あと 約${mb(Math.max(0, est.quota - est.usage))}・動画は ${mb(J.size)}）` : ''}。次に開くときは、また動画を選びます。⚙ 設定の「💾」で、前の試合の動画を消すと空きます`, 'warn', 10000);
    else if (here) toast('この動画を、この端末に残せませんでした' + (err && (err.name || err.message) ? `（${[err.name, err.message].filter(Boolean).join('：')}）` : '') + '。次に開くときは、また動画を選びます', 'warn', 8000);
  }
  /* はじめて写すときに 1回だけ */
  function hint() {
    if (S.prefs.hints.keep || !(S.view === 'work' && S.game)) return;
    S.prefs.hints.keep = true;
    SC.store.savePrefs(S.prefs);
    toast('💾 この動画を、この端末に残しています（記録は、そのまま続けられます）。次からは「これまでの試合」から、選ばずに すぐ開けます', 'ok', 8000);
  }
  /* 進み（上の帯の 💾・設定の行）。描くのは 0.5 秒に 1回まで */
  function tick(J) {
    const t = Date.now();
    if (t - K.drawAt < 500 && J.saved < J.total) return;
    K.drawAt = t;
    drawPill();
    const el = document.getElementById('setKeepSt-' + J.k);
    if (el && S.game && S.game.id === J.gid) el.textContent = stText(J.k);
    const row = document.querySelector(`.sc-game[data-id="${J.gid}"] .sc-keepmark`);
    if (row) row.textContent = homeMark(J.gid);
  }
  const pct = (J) => Math.min(99, Math.floor((J.saved / Math.max(1, J.total)) * 100));

  /* ---------- 消す ---------- */
  /* その試合の、写している途中のものを やめる（途中まで写したものも消す）。which(k)：やめる動画（なければ全部） */
  function stopJobs(gid, which) {
    const hit = (id, k) => id === gid && (!which || which(k));
    K.session.forEach((f, key) => { const i = key.lastIndexOf(':'); if (hit(key.slice(0, i), +key.slice(i + 1))) K.session.delete(key); });
    K.queue = K.queue.filter((j) => !hit(j.gid, j.k));
    if (K.job && hit(K.job.gid, K.job.k)) { K.job.stop = true; K.job.drop = true; }
    return Promise.resolve(K.jobP).catch(() => {});
  }
  /* 試合を消したとき */
  function forget(gid) {
    stopJobs(gid).then(() => V.removeGame(gid)).catch(() => {}).then(refresh);
  }
  /* 最後の動画を外したとき：外した動画の分 */
  function prune(g) {
    if (!g) return;
    const n = (g.parts || []).length;
    stopJobs(g.id, (k) => k >= n).then(async () => {
      try { for (const r of (await V.videosOf(g.id)).filter((x) => x.kind === 'file' && x.n > n)) await V.remove(r.vid); } catch (e) { /* 無視 */ }
    }).then(refresh);
  }
  /* 残した動画を消す（記録は残す）。k：その試合の k 番目だけ（なければ全部） */
  async function drop(gid, k) {
    const which = k == null ? null : (i) => i === k;
    await stopJobs(gid, which);
    try { for (const r of (await V.videosOf(gid)).filter((x) => x.kind === 'file' && (k == null || x.n === k + 1))) await V.remove(r.vid); } catch (e) { /* 無視 */ }
    K.fails.forEach((v, key) => { if (key.indexOf(gid + ':') === 0 && (!which || which(+key.slice(key.lastIndexOf(':') + 1)))) K.fails.delete(key); });
    if (S.game && S.game.id === gid) {
      // いま開いている試合：残した動画から開いていたものは外す（消した中身を、再生し続けない）。
      // 選んだ動画のファイルで開いているものは そのまま見られるが、もう一度は写さない（選び直すと、また残す）
      const cur = S.files.map((f, i) => (K.kept.has(f) && (!which || which(i)) ? null : f));
      cur.forEach((f, i) => { if (isBlob(f) && (!which || which(i))) K.fails.set(keyOf(gid, i), { file: f, why: 'dropped' }); });
      if (cur.some((f, i) => f !== S.files[i])) A.setFiles(cur, A.now());
    }
    await refresh();
  }
  /* 一覧にない試合（消した・古くて押し出された）の、残した動画を消す */
  async function sweep() {
    if (!supported()) return;
    try {
      const ids = new Set(SC.store.games().map((x) => x.id));
      for (const r of (await V.allVideos()).filter((x) => x.kind === 'file')) if (!ids.has(r.gameId) && !(K.job && K.job.vid === r.vid)) await V.remove(r.vid);
    } catch (e) { /* 次の機会に */ }
  }

  /* ---------- 上の帯の 💾（写しているあいだ・写し終えた直後）---------- */
  function drawPill() {
    const W = S.W, g = S.game, el = W && W.keep;
    if (!el) return;
    const J = K.job && g && K.job.gid === g.id ? K.job : null;
    const flash = !J && !!g && K.doneGid === g.id && Date.now() - K.doneFlash < 3000;          // （写し終えた その試合だけ）
    el.hidden = !J && !flash;
    if (J) { el.textContent = `💾 ${pct(J)}%`; el.title = `動画を この端末に残しています（${CIRC[J.k] || J.k + 1}）。記録は、そのまま続けられます`; el.classList.remove('done'); }
    else if (flash) {
      el.textContent = '💾 ✓'; el.title = 'この端末に残しました'; el.classList.add('done');
      clearTimeout(K.flashTimer);
      K.flashTimer = setTimeout(drawPill, 3100);
    }
  }

  /* ---------- ⚙ 設定の「💾 この端末に残す動画」 ---------- */
  /* その試合の k 番目の動画の様子（文字） */
  function stText(k) {
    const g = S.game, p = g && (g.parts || [])[k];
    if (!p) return '';
    if (K.job && K.job.gid === g.id && K.job.k === k) return `💾 残しています… ${pct(K.job)}%（記録は、そのまま続けられます）`;
    if (K.queue.some((j) => j.gid === g.id && j.k === k)) return '💾 このあと残します';
    const r = recsOf(g.id).find((x) => match(x, p, k));
    if (r && r.status === 'done') return `💾 この端末に残してあります（${mb(r.bytes)}）`;
    const fl = K.fails.get(keyOf(g.id, k));
    if (fl && fl.why === 'space') return 'この端末の保存場所が足りないので、残していません';
    if (fl && fl.why === 'dropped') return '消しました（この動画を選び直すと、また残します）';
    if (fl) return '残せませんでした（次に開くときは、また選びます）';
    if (r) return `途中まで残しました（${Math.round(((r.saved || 0) / Math.max(1, r.chunks)) * 100)}%）。同じ動画を選ぶと、続きから残します`;
    if (!S.files[k]) return 'まだ選んでいません';
    return on() ? '残していません' : '残していません（上のチェックで、残せます）';
  }
  function drawSettings() {
    const g = S.game;
    if (!g) return;
    (g.parts || []).forEach((p, k) => { const el = document.getElementById('setKeepSt-' + k); if (el) el.textContent = stText(k); });
  }
  function renderSettings(box, redraw) {
    const g = eligible(S.game) ? S.game : null;
    box.append(A.ui.check(S.prefs, 'keepVideo', '選んだ動画を、この端末に残す（次からは 選ばずに すぐ開けます）', () => { if (on()) scan(); redraw(); }));
    if (g) {
      const ps = g.parts || [], n = ps.length;
      box.append(h('div', { class: 'sc-vlist', id: 'setKeepParts' }, ps.map((p, k) => {
        const r = recsOf(g.id).find((x) => match(x, p, k));
        return h('div', { class: 'row', dataset: { keeppart: k } },
          h('span', { class: 'sc-vname' }, h('b', null, `${n > 1 ? (CIRC[k] || k + 1) + ' ' : ''}${p.name || '（まだ選んでいません）'}`), h('small', { class: 'note', id: 'setKeepSt-' + k }, stText(k))),
          r || (K.job && K.job.gid === g.id && K.job.k === k) ? h('button', { class: 'linkbtn', dataset: { keepdel: k }, onclick: () => drop(g.id, k).then(redraw) }, '消す') : null);
      })));
    }
    // ほかの試合も：残した動画の一覧（消して、空きを作る）
    const games = SC.store.games();
    const byGame = new Map();
    K.recs.forEach((r) => { const x = byGame.get(r.gameId) || { bytes: 0, n: 0 }; x.bytes += r.status === 'done' ? r.bytes || 0 : Math.min(r.bytes || 0, (r.saved || 0) * (r.chunk || CHUNK)); x.n++; byGame.set(r.gameId, x); });
    const rows = games.filter((x) => byGame.has(x.id));
    const total = rows.reduce((s, x) => s + byGame.get(x.id).bytes, 0);
    if (rows.length) {
      box.append(h('details', { class: 'sc-keepall', id: 'setKeepAll', open: !g },
        h('summary', null, `この端末に残した動画（${rows.length}試合・${mb(total)}）`),
        h('div', { class: 'sc-vlist' }, rows.map((x) => h('div', { class: 'row', dataset: { keepgame: x.id } },
          h('span', { class: 'sc-vname' }, h('b', null, `${x.date}　${(x.names || [])[0] || ''} − ${(x.names || [])[1] || ''}`),
            h('small', { class: 'note' }, `${mb(byGame.get(x.id).bytes)}${g && g.id === x.id ? '・いま開いている試合' : ''}`)),
          h('button', { class: 'linkbtn', dataset: { keepgamedel: x.id }, onclick: () => BT.ui.confirm('この試合の動画を、この端末から消しますか？', '記録・場面集は、そのまま残ります（動画を選び直せば、また見られます）。もとの動画のファイル（写真・ファイル）は消えません。', '消す', () => drop(x.id).then(() => { toast('残した動画を消しました（記録は、そのままです）', 'ok'); A.openSettings('keep'); }), true) }, '動画を消す'))))));
    }
    box.append(
      h('p', { class: 'note', id: 'setKeepSpace' }, 'この端末の保存場所を調べています…'),
      h('p', { class: 'note' }, '動画は、この端末のブラウザの中だけに残します（どこにも送りません）。1時間の試合の動画は、数GBになることがあります。空きが足りないときは残さず、これまでどおり、開くときに動画を選びます。'),
      h('p', { class: 'note' }, 'Safari で使うときは、ホーム画面に追加して使うと安心です（しばらく開かないと、ブラウザが このページの保存を消すことがあります）。'));
    V.estimate().then((e) => {
      const el = document.getElementById('setKeepSpace');
      if (!el) return;
      el.textContent = e && e.quota ? `このサイトの保存場所：使っている ${mb(e.usage)}・あと 約${mb(Math.max(0, e.quota - e.usage))}${K.persisted ? '（消されにくい保存になっています）' : ''}` : 'この端末の保存場所の空きは、分かりませんでした';
    });
  }

  /* ---------- ホーム：これまでの試合の 💾 の印 ---------- */
  function homeMark(gid) {
    const J = K.job && K.job.gid === gid ? K.job : null;
    if (J) return `💾 動画を残しています ${pct(J)}%`;
    const sum = SC.store.games().find((x) => x.id === gid);
    if (!sum || !has(gid)) return '';
    const ps = Array.isArray(sum.parts) && sum.parts.length > 1 ? sum.parts : null;
    const done = new Set(recsOf(gid).filter((r) => r.status === 'done').map((r) => r.n));
    return ps && done.size < ps.length ? `💾 動画 ${done.size}/${ps.length}本 すぐ開けます` : '💾 動画も すぐ開けます';
  }
  function drawHome() {
    if (S.view !== 'home') return;
    document.querySelectorAll('#scGames .sc-game[data-id]').forEach((row) => {
      const t = homeMark(row.dataset.id);
      let el = row.querySelector('.sc-keepmark');
      if (!t) { if (el) el.remove(); return; }
      if (!el) { el = h('small', { class: 'sc-keepmark' }); row.querySelector('.arr') ? row.insertBefore(el, row.querySelector('.arr')) : row.append(el); }
      el.textContent = t;
    });
  }

  /* ---------- 土台の知らせ ---------- */
  A.on('build', (W) => {
    // 残した動画を開くあいだ、動画の所に「開いています…」（「動画を選ぶ」を一瞬だけ出さない）
    S.waitVideo = eligible(S.game) && supported() && has(S.game.id) && !S.files.some(Boolean);
    W.keep = h('button', { class: 'sc-keeppill', id: 'scKeepPill', hidden: true, onclick: () => A.openSettings('keep') });
    const set = W.bar.querySelector('#scSettings');
    if (set) W.bar.insertBefore(W.keep, set); else W.bar.append(W.keep);
    drawPill();
  });
  A.on('open', (withFile) => opened(!!withFile));
  A.on('media', (ok) => { if (ok) scan(); drawPill(); });
  A.on('leave', () => { S.waitVideo = false; });
  A.on('home', () => { S.waitVideo = false; sweep().then(refresh); });
  A.settings({ id: 'keep', title: '💾 この端末に残す動画', order: 13, when: () => supported() && !(S.game && (S.game.cam || S.game.demo)), render: renderSettings });
  refresh();

  Object.assign(SC.keep, { supported, has, ready, waitMedia, forget, prune, drop, refresh, load,
    test: { chunk: (n) => { K.chunk = n > 0 ? n : CHUNK; }, slow: (ms) => { K.slow = ms || 0; } },
    state: () => ({ job: K.job ? { gid: K.job.gid, k: K.job.k, saved: K.job.saved, total: K.job.total, from: K.job.from, vid: K.job.vid } : null, queue: K.queue.length, recs: K.recs.map((r) => ({ vid: r.vid, gameId: r.gameId, n: r.n, name: r.name, bytes: r.bytes, saved: r.saved, chunks: r.chunks, status: r.status })), persisted: K.persisted }),
    idle: () => Promise.resolve(K.jobP).catch(() => {}).then(() => (K.job || K.queue.length ? SC.keep.idle() : undefined)) });
})(typeof window !== 'undefined' ? window : globalThis);
