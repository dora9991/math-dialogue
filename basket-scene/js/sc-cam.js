/* バスケ シーン — 撮りながら記録する（この端末のカメラ）
   考え方：iPad などを三脚に置いて、試合を撮りながら、そのまま ① 記録。録画は止めずに、いつでも場面を見返せる（タイムアウト・ハーフタイムに）。
     ・録画は 1 秒ごとの切れはしで、このブラウザの IndexedDB（'bscene-media'）に保存する（js/lib/camera.js・vstore.js。途中でページが閉じても、そこまでは残る）
     ・届いた切れはしは、その場で目次だけを読んでおく（js/lib/fmp4.js の live）。見返すときは「いままで」を すぐ 1本の動画にする（中身は読み直さない）
     ・見返しているあいだも、録画は続く。「● ライブにもどる」で、カメラの映像にもどる（録れている所の終わりまで見ても、もどる）
     ・記録の時刻は、いつも「見ている所」の時刻（ライブなら、いま録っている所。見返しているなら、その動画の時刻）
     ・⏪ 直近の失点：相手のシュート成功の 新しいもの 5本を、新しい順に 続けて再生（② 場面）。上の帯に「連続失点」（相手に 6点以上 続けて取られたとき）

   ■ 試合に保存するもの（js/sc-chain.js の parts と同じ並び）
     game.cam = true（撮りながら記録した試合）
     game.parts[i] = { name（保存するときのファイル名）, size, duration（録画を止めるまでは null）, w, h, vid（録画の見分け。中身は IndexedDB） }
     1回の録画（● 録画スタート 〜 ■ 止める）＝ 動画 1本。止めて、また録ると、次の動画（通しの時刻で、前の動画の続き）

   ■ 土台（js/sc-app.js）とのやりとり
     SC.cam.supported() / recording(game) / recVid() / now()（いま録っている所の 通しの時刻）
     SC.cam.opened(game)：試合を開いた（保存した動画を開く。まだ撮っていなければ、カメラを開く）
     SC.cam.openCam()：カメラを開いて、ライブにする / start() / stop()：録画
     SC.cam.stage()：ライブの映像（<video> と、録画スタートのボタン・録画中の印）
     SC.cam.snapshot(need)：いま録っている動画の「いままで」→ Promise<{ file, duration } | null>（need：その動画の中の秒まで、そろうのを少し待つ）
     SC.cam.load(game)：この端末に保存した、その試合の動画 → Promise<[File | null, …]>（途中で閉じた録画は、ここで仕上げる）
     SC.cam.settings(box, redraw)：⚙ 設定の「🎬 動画」の中身 / forget(gameId)：試合を消したとき、その動画も消す
   ■ 画面を持たない部分（node のテストからも読める）：SC.cam.logic = { recent(game, n), run(game) } */
(function (root) {
  'use strict';
  const BT = root.BT;
  const SC = root.SC = root.SC || {};
  const r1 = (v) => Math.round(v * 10) / 10;
  const DB = 'bscene-media';
  const LOST_N = 5;          // ⏪ 直近の失点：何本
  const RUN_MIN = 6;         // 連続失点を出す点数

  /* ---------- 画面を持たない部分 ---------- */
  const OPP_FG = { fg2: 1, fg3: 1 };
  /* 相手のシュート成功（フリースローは入れない）の、新しいもの n 本（新しい順）→ 記録の並び */
  function recent(game, n) {
    const ev = (game && game.events) || [];
    return ev.filter((e) => e.team === 1 && OPP_FG[e.type]).slice().sort((a, b) => b.t - a.t).slice(0, n || LOST_N);
  }
  /* いまの連続失点：自分のチームが最後に点を取ってから、相手が取った点 → { pts, ids（相手の得点の記録・新しい順）} */
  function run(game) {
    const ev = ((game && game.events) || []).filter((e) => e.team != null && (BT.TYPE[e.type] || {}).pts > 0).slice().sort((a, b) => b.t - a.t);
    let pts = 0;
    const ids = [];
    for (const e of ev) {
      if (e.team === 0) break;
      pts += BT.TYPE[e.type].pts;
      ids.push(e.id);
    }
    return { pts, ids };
  }
  const logic = { recent, run, LOST_N, RUN_MIN };
  SC.cam = { logic };
  if (typeof document === 'undefined' || !SC.app || !BT.camera || !BT.vstore || !BT.fmp4) return;

  /* ================= 画面 ================= */
  const A = SC.app, S = A.S, CH = SC.chain, { h } = BT.ui;
  const fmt = BT.fmtTime;
  const toast = BT.ui.toast;
  BT.vstore.use(DB);          // （もとの「バスケ タップ記録」の 'btap-media' とは別の場所）
  const supported = () => !!(BT.camera.supported() && BT.vstore.supported());
  const mb = (n) => (n >= 1e9 ? (n / 1e9).toFixed(2) + 'GB' : Math.max(0, Math.round((n || 0) / 1e6)) + 'MB');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  /* K.rec：いまの録画 { g, vid, k（何本目の動画か）, off（その動画のはじめの通しの時刻）, startedAt, mime, L（fmp4.live）, q（読む順番）, blobs（読んだ切れはし）, snap } */
  const K = { C: null, rec: null, tail: null, stopping: null, busy: false, retry: [], errAt: 0, timer: 0, el: null, video: null, over: null, badge: null, opening: false, denied: false };

  const recording = (g) => !!(K.rec && (!g || K.rec.g === g || (g && K.rec.g && K.rec.g.id === g.id)));
  const recVid = () => (K.rec ? K.rec.vid : null);
  const elapsed = () => (K.rec ? Math.max(0, (Date.now() - K.rec.startedAt) / 1000) : 0);
  const now = () => (K.rec ? r1(K.rec.off + elapsed()) : 0);
  const isLive = () => !!(S.media && S.media.live);
  const camGame = () => !!(S.game && S.game.cam);

  /* ---------- カメラ ---------- */
  function cam() {
    if (K.C) return K.C;
    const C = K.C = BT.camera.create();
    C.on('chunk', onChunk);
    C.on('state', () => { drawStage(); drawBar(); });
    C.on('error', onError);
    C.on('notice', (t) => toast(t, 'warn', 5000));
    C.on('trackended', onLost);
    return C;
  }
  const live = () => !!(K.C && K.C.live());
  /* カメラを開く（まだ録らない）→ Promise<true | false> */
  async function open() {
    if (!supported()) { toast('この端末・ブラウザでは撮影できません（カメラか録画に対応していません）。Safari・Chrome の新しい版で使えます', 'err', 8000); return false; }
    if (live()) return true;
    if (K.opening) return false;
    K.opening = true;
    drawStage();
    try {
      await cam().open({ quality: S.prefs.camQuality === '1080' ? '1080' : '720', audio: S.prefs.camAudio !== false });
      K.denied = false;
      return true;
    } catch (e) {
      K.denied = !!(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError'));
      toast(K.denied ? 'カメラの使用が許可されていません。端末の設定（iPad・iPhone は 設定 → Safari → カメラ）で許可してから、もう一度' : 'カメラを開けませんでした' + (e && e.message ? '（' + e.message + '）' : ''), 'err', 9000);
      return false;
    } finally { K.opening = false; attach(); drawStage(); drawBar(); }
  }
  /* カメラを開いて、ライブにする（⚙・動画の所・記録の案内から） */
  async function openCam() {
    if (!camGame()) return;
    const g = S.game;
    if (!isLive()) A.live();
    const ok = await open();
    if (S.game !== g) return;
    if (ok && !isLive()) A.live();
    drawStage(); drawBar();
  }
  /* カメラを閉じる（録画中なら、止めてから） */
  async function close() {
    if (K.rec) await stop();
    if (K.C) { try { await K.C.close(); } catch (e) { /* もう閉じている */ } }
    attach();
  }

  /* ---------- 録画 ---------- */
  async function start() {
    const g = S.game;
    if (!g || !g.cam || K.rec || K.busy) return false;
    K.busy = true;
    drawStage();
    try {
      if (!live() && !(await open())) return false;
      if (S.game !== g) return false;
      const ps = A.parts();
      let k = ps.length - 1;
      if (ps[k] && (ps[k].vid || ps[k].duration > 0)) {          // 前の動画のあと：次の動画
        if (ps.length >= CH.MAX) { toast(`撮れる動画は、1つの試合で ${CH.MAX}本までです。新しい試合にしてください`, 'warn', 7000); return false; }
        ps.push(CH.cleanPart({}));
        k = ps.length - 1;
      }
      const off = CH.offs(ps)[k];
      const seg = await K.C.start({ gameId: g.id, n: k + 1, base: BT.fileBase(g) });
      K.rec = { g, vid: seg.vid, k, off, startedAt: seg.startedAt, mime: seg.mime, L: BT.fmp4.live(), q: Promise.resolve(), blobs: [], snap: null };
      Object.assign(ps[k], { name: seg.name, vid: seg.vid, duration: null, size: null, w: seg.w || null, h: seg.h || null });
      CH.sync(g);
      A.save();
      if (!isLive()) A.live(); else { A.emit('media', true); A.drawWork(); }
      tick(true);
      BT.ui.haptic();
      return true;
    } catch (e) {
      toast('録画を始められませんでした' + (e && e.message ? '（' + e.message + '）' : ''), 'err', 8000);
      return false;
    } finally { K.busy = false; drawStage(); drawBar(); }
  }
  /* 届いた切れはし：目次だけを、届いた順に読む */
  function onChunk(c) {
    const R = K.rec && K.rec.vid === c.vid ? K.rec : K.tail && K.tail.vid === c.vid ? K.tail : null;          // （止めたあとに届く、最後の切れはしも）
    if (!R) return;
    R.q = R.q.then(() => c.blob.arrayBuffer()).then((ab) => { R.L.push(new Uint8Array(ab)); }).catch(() => { R.bad = true; });
  }
  /* 録画を止めて仕上げる。その動画の長さを、試合に書く → Promise<動画の情報 | null> */
  function stop() {
    if (!K.rec) return K.stopping || Promise.resolve(null);
    const p = K.stopping = stopNow().finally(() => { if (K.stopping === p) K.stopping = null; });
    return p;
  }
  async function stopNow() {
    const R = K.rec;
    if (!R) return null;
    K.rec = null;
    K.tail = R;
    tick(false);
    const g = R.g, at = r1(R.off + Math.max(0, (Date.now() - R.startedAt) / 1000));
    drawStage(); drawBar();
    let done = null;
    // 録画しながら読んだ目次で仕上げる（最後の切れはしまで読み終わるのを待ってから。長い録画でも、すぐ仕上がる）
    const L = R.bad ? null : { settle: () => R.q, plan: () => R.L.plan(), get ok() { return R.L.ok && !R.bad; }, get bytes() { return R.L.bytes; } };
    try { done = await K.C.stop(L); } catch (e) { done = null; }
    if (K.tail === R) K.tail = null;
    const p = (g.parts || [])[R.k];
    if (p && p.vid === R.vid) {
      p.duration = r1(done && done.duration > 0 ? done.duration : Math.max(0.1, at - R.off));
      p.size = done ? done.bytes || null : null;
      if (done) { p.w = done.w || p.w; p.h = done.h || p.h; }
    }
    CH.sync(g);
    if (S.game === g) {
      A.save();
      // 止めたら、撮った動画（仕上げたもの）で見返す
      const files = await load(g);
      if (S.game === g && S.view === 'work') A.setFiles(files, Math.min(at, CH.total(A.parts()) - 0.2));
    } else SC.store.saveGame(g);
    drawStage(); drawBar();
    return done;
  }
  /* いまの録画で、ここまでを仕上げて、次の動画として録画を続ける（保存が一度とぎれたとき） */
  async function split(msg) {
    const g = K.rec && K.rec.g;
    await stop();
    if (g && S.game === g) { await start(); toast(msg, 'warn', 9000); }
  }
  function onError(e) {
    if (Date.now() - K.errAt < 3000) return;
    K.errAt = Date.now();
    const kind = (e && e.kind) || BT.vstore.kindOf(e);
    const stopWith = (msg) => { if (K.rec) stop().then(() => toast(msg, 'err', 12000)); else toast(msg, 'err', 12000); };
    if (kind === 'quota') { stopWith('録画を止めました：このサイトのブラウザの保存場所がいっぱいです（端末の空きとは別の場所）。⚙ 設定の「🎬 動画」で、撮った動画を「📲 写真に保存」してから、前の試合を消すと空きます'); return; }
    const t = Date.now();
    K.retry = K.retry.filter((x) => t - x < 60000);
    if (K.rec && K.retry.length < 2) { K.retry.push(t); split('保存が一度とぎれたので（画面を消した・ほかのアプリに切りかえた など）、ここから次の動画として録画を続けています'); return; }
    stopWith('録画を止めました：動画をうまく保存できませんでした' + (e && (e.name || e.message) ? '（' + [e.name, e.message].filter(Boolean).join('：') + '）' : '') + '。もう一度「● 録画スタート」を押してください');
  }
  /* カメラが止まった（ほかのアプリに切りかえた・画面を消した など） */
  function onLost() {
    if (!K.rec) { attach(); drawStage(); return; }
    stop().then(() => toast('カメラが止まったので、録画を止めました（ほかのアプリに切りかえた・画面を消した など）。「📹 撮影を再開」で、続きを次の動画として録れます', 'warn', 12000));
  }

  /* ---------- 見返し：「いままで」を 1本の動画に ---------- */
  /* need：いま録っている動画の中の秒（そこまで そろうのを、5秒まで待つ）→ Promise<{ file, duration } | null> */
  async function snapshot(need) {
    const R = K.rec;
    if (!R) return null;
    const until = Date.now() + 5000;
    while (need != null && K.rec === R && R.L.duration < need - 0.05 && Date.now() < until) await sleep(200);
    await R.q;
    if (K.rec !== R) return null;
    for (let tries = 0; tries < 6; tries++) {
      const bytes = R.L.bytes;
      if (R.snap && R.snap.bytes === bytes) return R.snap;
      let plan = R.bad ? null : R.L.plan();
      const end = plan && plan.ranges.length ? plan.ranges[plan.ranges.length - 1][1] : 0;
      // 保存し終えた切れはし（まだ読んでいない所だけを足す）
      await K.C.flush();
      try { (await BT.vstore.chunks(R.vid, R.blobs.length)).forEach((b) => R.blobs.push(b)); } catch (e) { return null; }
      if (K.rec !== R) return null;
      const raw = new Blob(R.blobs, { type: R.mime || 'video/mp4' });
      if (plan && raw.size < end) { await sleep(300); continue; }          // 読んだ所が、まだ保存し終わっていない
      if (!plan) {          // 目次を読めなかった：保存した所を全部読んで組み立てる（遅い）
        try { plan = await BT.fmp4.flatten(raw); } catch (e) { plan = null; }
        if (!plan || !plan.flat) return null;
      }
      const out = BT.fmp4.compose(raw, plan, 'video/mp4');
      let file = out;
      try { file = new File([out], 'live.mp4', { type: 'video/mp4' }); } catch (e) { /* Blob のまま */ }
      R.snap = { bytes, file, duration: plan.duration };
      return R.snap;
    }
    return null;
  }

  /* ---------- この端末に保存した動画 ---------- */
  async function load(g) {
    const ps = (g && g.parts) || [];
    const out = ps.map(() => null);
    if (!BT.vstore.supported()) return out;
    let changed = false;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      if (!p.vid || (K.rec && K.rec.vid === p.vid)) continue;
      try {
        let v = await BT.vstore.getVideo(p.vid);
        if (!v) continue;
        if (v.status === 'recording') {          // 録画の途中でページが閉じた：ここで仕上げる
          v = v.chunks ? await BT.camera.finish(Object.assign({}, v, { endedAt: null, duration: null })) : null;
          if (v && v.duration > 0) { p.duration = r1(v.duration); p.size = v.bytes || p.size; changed = true; }
          if (!v || v.gone) { if (!v) await BT.vstore.remove(p.vid); continue; }
        }
        if (v.gone) continue;
        if (!(p.duration > 0) && v.duration > 0) { p.duration = r1(v.duration); changed = true; }
        out[i] = await BT.vstore.file(p.vid);
      } catch (e) { /* 読めない動画は、とばす */ }
    }
    if (changed) { CH.sync(g); SC.store.saveGame(g); }
    return out;
  }
  /* 試合を開いた */
  async function opened(g) {
    const has = (g.parts || []).some((p) => p.vid);
    if (!has) { openCam(); return; }          // まだ撮っていない：カメラへ
    const files = await load(g);
    if (S.game !== g) return;
    if (files.some(Boolean)) A.setFiles(files, g.rvPos || 0);
    else A.drawWork();
  }
  function forget(id) { Promise.resolve(K.stopping).catch(() => {}).then(() => BT.vstore.removeGame(id)).catch(() => {}).then(() => drawHome()); }
  /* この端末の試合の一覧にない試合の動画を消す（古い試合が一覧から押し出されたとき） */
  async function sweep() {
    if (!supported()) return;
    try {
      const ids = new Set(SC.store.games().map((x) => x.id));
      for (const v of await BT.vstore.allVideos()) if (!ids.has(v.gameId) && !(K.rec && K.rec.vid === v.vid)) await BT.vstore.remove(v.vid);
    } catch (e) { /* 次の機会に */ }
  }

  /* ---------- ライブの映像（動画の所に出す） ---------- */
  function stage() {
    if (!K.el) {
      K.video = h('video', { class: 'sc-livev', id: 'scLiveVideo', playsinline: '', autoplay: '' });
      K.video.muted = true; K.video.playsInline = true;
      K.badge = h('div', { class: 'sc-recbadge', id: 'scRecBadge', hidden: true });
      K.over = h('div', { class: 'sc-liveover', id: 'scLiveOver' });
      K.el = h('div', { class: 'sc-live', id: 'scLive' }, K.video, K.badge, K.over);
    }
    attach();
    drawStage();
    return K.el;
  }
  function attach() {
    if (!K.video) return;
    const st = live() ? K.C.stream : null;
    if (K.video.srcObject !== st) K.video.srcObject = st;
    if (st && K.video.paused) K.video.play().catch(() => {});          // （見返しから もどったとき、止まっていることがある：iPhone の Safari）
  }
  function drawStage() {
    if (!K.over) return;
    attach();
    K.over.innerHTML = '';
    K.badge.hidden = !K.rec;
    if (K.rec) { K.badge.textContent = '● 録画 ' + fmt(elapsed()); return; }
    if (!live()) {
      K.over.append(h('div', { class: 'sc-livemsg' },
        h('button', { class: 'btn primary huge', id: 'scCamOpen', disabled: K.opening, onclick: () => openCam() }, K.opening ? 'カメラを開いています…' : '📹 カメラを開く'),
        K.denied ? h('p', null, 'カメラの使用が許可されていません。端末の設定で許可してから、もう一度。') : null));
      return;
    }
    K.over.append(h('div', { class: 'sc-livemsg start' },
      h('button', { class: 'btn huge sc-recbtn', id: 'scRecStart', disabled: K.busy, onclick: () => start() }, K.busy ? '…' : '● 録画スタート'),
      h('p', null, 'コート全体が入るように向きを決めてから。試合の前に押しておくと安心です')));
  }
  /* 録画中は 1秒ごとに、時計を進める */
  function tick(on) {
    clearInterval(K.timer);
    K.timer = 0;
    if (!on) return;
    K.timer = setInterval(() => {
      if (!K.rec) { tick(false); return; }
      if (K.badge) K.badge.textContent = '● 録画 ' + fmt(elapsed());
      const c = document.getElementById('scRecClock');
      if (c) c.textContent = '● 録画 ' + fmt(elapsed());
      if (isLive()) A.emit('time', now());
    }, 1000);
  }

  /* ---------- 動画の下の帯（撮りながら記録の試合だけ）----------
     ライブ・録画中：● 録画 0:00 ｜ ⏪ 10秒 ｜ ⏪ 直近の失点 ｜ ■
     見返し・録画中：● ライブにもどる ｜ ⏪ 直近の失点
     録画していない：📹 撮影を再開 ｜ ⏪ 直近の失点 */
  function drawBar() {
    const W = S.W, g = S.game;
    if (!W || !W.cam || !g || !g.cam) return;
    const lv = isLive(), rec = recording(g);
    W.cam.innerHTML = '';
    const n = recent(g).length;
    const lost = h('button', { class: 'btn sc-cb', id: 'scLost', disabled: !n, title: '相手のシュート成功の 新しいもの' + LOST_N + '本を、新しい順に続けて見る', onclick: playLost }, '⏪ 直近の失点', h('small', null, String(n)));
    // ⏱ タイムアウトの画面（js/sc-timeout.js）。DOM の append に null を渡すと「null」の字が出るので、ないときは空の並び
    const to = SC.timeout ? [h('button', { class: 'btn sc-cb', id: 'scTimeoutBtn', 'aria-label': 'タイムアウトの画面', title: 'タイムアウトの画面（流れ・直近の失点・守り方ごとの失点・相手の得点者・線を描く）', onclick: () => SC.timeout.open() }, '⏱')] : [];
    if (lv && rec) {
      W.cam.append(h('span', { class: 'sc-recclock', id: 'scRecClock' }, '● 録画 ' + fmt(elapsed())),
        h('button', { class: 'btn sc-cb', id: 'scReplay', title: 'いまの 10秒を、もう一度見る（録画は続きます）', onclick: replay }, '⏪ 10秒'), lost, ...to,
        h('button', { class: 'btn sc-cb stop', id: 'scRecStop', 'aria-label': '録画を止める', title: '録画を止める', onclick: askStop }, '■'));
    } else if (rec) {
      W.cam.append(h('button', { class: 'btn sc-cb golive', id: 'scGoLive', onclick: () => A.live() }, '● ライブにもどる'),
        h('span', { class: 'sc-camnote', id: 'scRevNote' }, '見返し中（録画は続いています）。記録の時刻は、見ている所になります'), lost, ...to);
    } else if (lv) {
      const has = A.parts().some((p) => p.vid && p.duration > 0);
      W.cam.append(h('span', { class: 'sc-camnote' }, live() ? '「● 録画スタート」で、録画と記録を始めます' : 'カメラを開くと、撮りながら記録できます'));
      if (has) W.cam.append(lost, h('button', { class: 'btn sc-cb', id: 'scCamBack', onclick: () => A.review(null, null) }, '🎞 撮った動画を見る'));
    } else {
      W.cam.append(h('button', { class: 'btn sc-cb', id: 'scCamResume', onclick: () => openCam() }, '📹 撮影を再開'), lost, ...to);
    }
    drawRun();
  }
  function askStop() {
    BT.ui.confirm('録画を止めますか？', '撮った所までが、この試合の動画になります。また「📹 撮影を再開」で、続きを次の動画として録れます（ハーフタイムなど）。', '止める', () => stop());
  }
  /* ⏪ 10秒：いまの 10秒を、もう一度（見終わったら、ライブにもどる） */
  function replay() {
    const t = now();
    if (t < 1) return;
    A.playRange(Math.max(K.rec ? K.rec.off : 0, t - 10), t, { back: true });
  }
  /* ⏪ 直近の失点：相手のシュート成功の 新しいもの 5本を、新しい順に続けて見る（② 場面） */
  function playLost(ids, title) {
    const g = S.game;
    if (!g) return;
    const list = Array.isArray(ids) ? ids : recent(g).map((e) => e.id);
    if (!list.length) return;
    A.setTab('scenes', { filter: { ids: list }, title: title || `直近の失点 ${list.length}本（新しい順）`, play: 'reel', newest: true });
  }
  /* 上の帯の「連続失点」 */
  function drawRun() {
    const W = S.W, g = S.game;
    if (!W || !W.run || !g) return;
    const r = run(g);
    const fg = r.ids.filter((id) => { const e = BT.findEvent(g, id); return e && OPP_FG[e.type]; });
    W.run.hidden = r.pts < RUN_MIN;
    W.run.innerHTML = '';
    W.run.append(h('b', null, '連続失点 ' + r.pts), h('small', null, '⏪ 見る'));
    W.run.onclick = () => playLost(fg.length ? fg.slice(0, LOST_N) : null, `連続失点 ${r.pts}点（新しい順）`);
    W.run.disabled = !fg.length;
  }

  /* ---------- ⚙ 設定の「🎬 動画」（撮りながら記録した試合） ---------- */
  function settings(box, redraw) {
    const g = S.game, ps = A.parts(), n = ps.length;
    const CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫';
    const list = h('div', { class: 'sc-vlist', id: 'setCamParts' });
    ps.forEach((p, i) => {
      if (!p.vid) return;
      const rec = K.rec && K.rec.vid === p.vid;
      const save = async () => {
        const f = await BT.vstore.file(p.vid).catch(() => null);
        if (!f) { toast('この端末に、この動画が見つかりませんでした', 'warn'); return; }
        const r = await BT.ui.shareOrDownload(p.name || 'バスケ動画.mp4', f, BT.ui.canShareFiles());
        if (r === 'downloaded') toast('保存しました：' + (p.name || ''), 'ok', 4000);
      };
      list.append(h('div', { class: 'row', dataset: { campart: i } },
        h('span', { class: 'sc-vname' }, h('b', null, `${n > 1 ? (CIRC[i] || i + 1) + ' ' : ''}${p.name || '動画'}`),
          h('small', { class: 'note' }, rec ? '録画中' : [p.duration ? fmt(p.duration) : '', p.size ? mb(p.size) : '', S.files[i] ? 'この端末にあります' : 'この端末にありません'].filter(Boolean).join('・'))),
        rec ? null : h('button', { class: 'btn small', dataset: { camsave: i }, disabled: !S.files[i], onclick: save }, BT.ui.canShareFiles() ? '📲 写真に保存' : '⬇ 保存')));
    });
    const recNow = recording(g);
    box.append(list,
      h('div', { class: 'row' },
        recNow ? h('button', { class: 'btn small', id: 'setCamStop', onclick: () => { BT.ui.closeSheet(); askStop(); } }, '■ 録画を止める')
          : h('button', { class: 'btn small', id: 'setCamResume', onclick: () => { BT.ui.closeSheet(); openCam(); } }, '📹 撮影を再開（次の動画として）')),
      h('div', { class: 'field' }, h('small', null, '画質（次に録るときから）'),
        A.ui.choice(S.prefs.camQuality === '1080' ? '1080' : '720', [['720', '720p（ふつう・1時間 約1.4GB）'], ['1080', '1080p（きれい・容量 2倍）']], (v) => { S.prefs.camQuality = v; A.savePrefs(); redraw(); }, 'camq'),
        A.ui.check(S.prefs, 'camAudio', '音も録る')),
      h('p', { class: 'note', id: 'setCamSpace' }, 'この端末の保存場所を調べています…'),
      h('p', { class: 'note' }, '撮った動画は、この端末のブラウザの中だけにあります（どこにも送りません）。残しておきたい動画は「📲 写真に保存」してください。試合を消すと、その動画も消えます。'));
    BT.vstore.estimate().then((e) => {
      const el = document.getElementById('setCamSpace');
      if (el) el.textContent = e && e.quota ? `このサイトの保存場所：使っている ${mb(e.usage)}・あと 約${mb(Math.max(0, e.quota - e.usage))}` : 'この端末の保存場所の空きは、分かりませんでした';
    });
  }

  /* ---------- ホーム ---------- */
  function drawHome() {
    const box = document.getElementById('scHomeCam');
    if (!box) return;
    box.innerHTML = '';
    if (!supported()) return;
    box.append(h('button', { class: 'sc-demo sc-camnew', id: 'scCamNew', onclick: () => A.newGameSheet(null, { cam: true }) },
      h('span', { class: 'mi', 'aria-hidden': 'true' }, '📹'),
      h('span', { class: 'mt' }, h('b', null, '撮りながら記録する'), h('small', null, 'この端末のカメラで撮りながら、タップで記録。録画は止めずに、タイムアウトに すぐ場面を見返せます（⏪ 直近の失点）'))));
  }

  /* ---------- 土台の知らせ ---------- */
  A.on('build', (W) => {
    if (!camGame()) return;
    W.cam = h('div', { class: 'sc-cambar', id: 'scCamBar' });
    W.under.prepend(W.cam);
    W.run = h('button', { class: 'sc-run', id: 'scRun', hidden: true, 'aria-label': '連続失点の場面を見る' });
    W.score.after(W.run);
    W.root.classList.add('sc-camg');
    drawBar();
  });
  A.on('media', () => { drawStage(); drawBar(); });
  A.on('change', () => { drawBar(); });
  A.on('leave', () => { if (K.C || K.rec) close(); });
  A.on('home', () => { drawHome(); sweep(); });
  root.addEventListener('pagehide', () => { if (K.rec) { try { K.C.flush(); } catch (e) { /* 無視 */ } } });

  Object.assign(SC.cam, { supported, recording, recVid, now, opened, openCam, open, close, start, stop, snapshot, load, stage, settings, forget, playLost, state: () => ({ live: live(), rec: !!K.rec, vid: recVid(), part: K.rec ? K.rec.k : null, off: K.rec ? K.rec.off : null, bytes: K.rec ? K.rec.L.bytes : 0, busy: K.busy }) });
})(typeof window !== 'undefined' ? window : globalThis);
